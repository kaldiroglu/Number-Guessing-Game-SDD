package dev.kaldiroglu.numbergame.web;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import dev.kaldiroglu.numbergame.admin.AdminPassword;
import dev.kaldiroglu.numbergame.admin.PasswordChange;
import dev.kaldiroglu.numbergame.game.FinishedGame;
import dev.kaldiroglu.numbergame.game.Game;
import dev.kaldiroglu.numbergame.game.GameNumber;
import dev.kaldiroglu.numbergame.game.GuessOutcome;
import dev.kaldiroglu.numbergame.game.PlayerName;
import dev.kaldiroglu.numbergame.history.GameHistory;
import java.io.IOException;
import java.net.BindException;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.time.Clock;
import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.function.IntFunction;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * Connects the browser with the game. Addresses under /api exchange data as JSON. All other addresses
 * are the files of the pages.
 */
public final class GameServer {

    private static final int MIN_TIME_LIMIT = 10;
    private static final int MAX_TIME_LIMIT = 600;

    /** What is sent back: an HTTP status, the data, and a cookie or null. */
    private record Reply(int status, Object data, String cookie) {
        Reply(int status, Object data) {
            this(status, data, null);
        }
    }

    private final GameHistory history;
    private final AdminPassword password;
    private final GamesInProgress games;
    private final AdminSessions sessions = new AdminSessions();
    private final PageFiles pages = new PageFiles();
    private final JsonMapper json = JsonMapper.shared();

    private final HttpServer server;
    private final ExecutorService requestThreads = Executors.newVirtualThreadPerTaskExecutor();
    private final ScheduledExecutorService timer = Executors.newSingleThreadScheduledExecutor();

    /**
     * @param port the port, or 0 for any free one
     * @param secrets gives a secret with this number of digits for each new game
     * @param showSecret whether this is a lesson: secrets are shown to the host, and games are not saved
     * @throws BindException if the port is in use
     */
    public GameServer(int port, GameHistory history, AdminPassword password, Clock clock,
            IntFunction<GameNumber> secrets, boolean showSecret) throws IOException {
        this.history = history;
        this.password = password;
        this.games = new GamesInProgress(history, clock, secrets, showSecret);
        if (port != 0 && isUsedOnThisComputer(port)) {
            throw new BindException("Another program answers at port " + port);
        }
        this.server = HttpServer.create(new InetSocketAddress(port), 0);
        server.setExecutor(requestThreads);
        server.createContext("/", this::handle);
    }

    /**
     * Some programs use a port only for this computer. The operating system then lets the game use the
     * same port, but the browser on this computer would open the other program.
     */
    private static boolean isUsedOnThisComputer(int port) {
        for (String address : List.of("127.0.0.1", "::1")) {
            try (Socket socket = new Socket()) {
                socket.connect(new InetSocketAddress(address, port), 500);
                return true;
            } catch (IOException e) {
                // Nobody answers at this address, so it is free.
            }
        }
        return false;
    }

    public void start() {
        server.start();
        timer.scheduleAtFixedRate(games::endExpiredGames, 1, 1, TimeUnit.SECONDS);
    }

    public void stop() {
        timer.shutdownNow();
        server.stop(0);
        requestThreads.shutdownNow();
    }

    public int port() {
        return server.getAddress().getPort();
    }

    private void handle(HttpExchange exchange) throws IOException {
        try (exchange) {
            exchange.getResponseHeaders().set("X-Content-Type-Options", "nosniff");
            exchange.getResponseHeaders().set("Content-Security-Policy", "default-src 'self'");
            exchange.getResponseHeaders().set("Cache-Control", "no-store");
            String path = exchange.getRequestURI().getPath();
            if (exchange.getRequestMethod().equals("GET") && pages.contains(path)) {
                pages.send(path, exchange);
            } else {
                sendJson(exchange, replyTo(exchange));
            }
        }
    }

    private Reply replyTo(HttpExchange exchange) throws IOException {
        try {
            return route(new Request(exchange));
        } catch (RequestProblem problem) {
            return new Reply(problem.status(), new Replies.Error(problem.getMessage()));
        } catch (RuntimeException e) {
            System.err.println("A request failed: " + e);
            return new Reply(500, new Replies.Error("INTERNAL"));
        }
    }

    private void sendJson(HttpExchange exchange, Reply reply) throws IOException {
        byte[] bytes = json.writeValueAsBytes(reply.data());
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        if (reply.cookie() != null) {
            exchange.getResponseHeaders().set("Set-Cookie", reply.cookie());
        }
        exchange.sendResponseHeaders(reply.status(), bytes.length);
        exchange.getResponseBody().write(bytes);
    }

    private Reply route(Request request) throws IOException {
        if (request.is("POST", "/api/games")) {
            return startGame(request.body());
        } else if (request.is("GET", "/api/games/{id}")) {
            return showGame(request.pathPart(2));
        } else if (request.is("POST", "/api/games/{id}/guesses")) {
            return submitGuess(request.pathPart(2), Request.text(request.body(), "guess"));
        } else if (request.is("POST", "/api/games/{id}/give-up")) {
            return giveUp(request.pathPart(2));
        } else if (request.is("GET", "/api/history")) {
            return showHistory(playerName(request.parameter("name")));
        } else if (request.is("GET", "/api/history/{id}")) {
            return showDetails(request.pathPart(2));
        } else if (request.is("POST", "/api/admin/sign-in")) {
            return signIn(Request.text(request.body(), "password"));
        } else if (request.is("GET", "/api/admin/players")) {
            requireAdmin(request);
            return showPlayers();
        } else if (request.is("POST", "/api/admin/password")) {
            requireAdmin(request);
            return changePassword(request.body());
        } else if (request.is("POST", "/api/admin/sign-out")) {
            return signOut(request.adminToken());
        } else if (request.is("DELETE", "/api/admin/games/{id}")) {
            requireAdmin(request);
            return deleteGame(request.pathPart(3));
        } else if (request.is("DELETE", "/api/admin/players")) {
            requireAdmin(request);
            return deletePlayer(playerName(request.parameter("name")));
        }
        throw new RequestProblem(404, "NOT_FOUND");
    }

    // ---- Use case 1: play the game

    private Reply startGame(JsonNode body) {
        PlayerName player = playerName(Request.text(body, "name"));
        JsonNode seconds = body.path("timeLimitSeconds");
        if (!seconds.isInt() || seconds.asInt() < MIN_TIME_LIMIT || seconds.asInt() > MAX_TIME_LIMIT) {
            throw RequestProblem.badRequest("TIME_LIMIT");
        }
        JsonNode choice = body.path("numberOfDigits");
        if (!choice.isInt() || !GameNumber.isAllowedNumberOfDigits(choice.asInt())) {
            throw RequestProblem.badRequest("NUMBER_OF_DIGITS");
        }
        int numberOfDigits = choice.asInt();
        Replies.BestView yourBest = Replies.BestView.of(history.bestOf(player, numberOfDigits));
        Replies.BestView bestOfAll = Replies.BestView.of(history.bestOfAll(numberOfDigits));
        Game game = games.start(player, numberOfDigits, Duration.ofSeconds(seconds.asInt()));
        return new Reply(201,
                new Replies.StartedView(game.id(), game.player().text(), yourBest, bestOfAll));
    }

    private Reply showGame(String id) {
        return games.find(id)
                .map(game -> {
                    game.endIfTimeLimitPassed();
                    return new Reply(200, viewOf(game));
                })
                .or(() -> endedGame(id, 200))
                .orElseThrow(() -> new RequestProblem(404, "UNKNOWN_GAME"));
    }

    private Reply submitGuess(String id, String input) {
        Game game = games.find(id).orElse(null);
        if (game == null) {
            return endedGame(id, 409).orElseThrow(() -> new RequestProblem(404, "UNKNOWN_GAME"));
        }
        return switch (game.submit(input)) {
            case GuessOutcome.Answered _ -> new Reply(200, viewOf(game));
            case GuessOutcome.Refused(var problem) -> throw RequestProblem.badRequest(problem.name());
            case GuessOutcome.GameOver _ -> new Reply(409, viewOf(game));
        };
    }

    private Reply giveUp(String id) {
        games.find(id).ifPresent(Game::giveUp);
        return showGame(id);
    }

    /** A game that has ended and is no longer in progress is found in the history. */
    private Optional<Reply> endedGame(String id, int status) {
        return history.find(id).map(game -> new Reply(status, viewOf(game)));
    }

    private Replies.GameView viewOf(Game game) {
        return game.finished().map(this::viewOf).orElseGet(() -> Replies.GameView.playing(game));
    }

    private Replies.GameView viewOf(FinishedGame game) {
        Optional<FinishedGame> yourBest = history.bestOf(game.player(), game.numberOfDigits());
        boolean bestSoFar = yourBest.filter(best -> best.id().equals(game.id())).isPresent();
        return Replies.GameView.ended(game, bestSoFar, Replies.BestView.of(yourBest),
                Replies.BestView.of(history.bestOfAll(game.numberOfDigits())));
    }

    // ---- Use case 2: see my history

    private Reply showHistory(PlayerName player) {
        return new Reply(200, Replies.HistoryView.of(history.knownAs(player), history.gamesOf(player)));
    }

    private Reply showDetails(String id) {
        return history.find(id)
                .map(game -> new Reply(200, new Replies.DetailsView(
                        Replies.HistoryEntry.of(game), Replies.TurnView.of(game.turns()))))
                .orElseThrow(() -> new RequestProblem(404, "UNKNOWN_GAME"));
    }

    // ---- Use case 3: see all history

    private Reply signIn(String typed) {
        if (!password.matches(typed)) {
            throw new RequestProblem(401, "WRONG_PASSWORD");
        }
        return signedIn();
    }

    private Reply showPlayers() {
        return new Reply(200, new Replies.PlayersView(
                history.players().stream().map(PlayerName::text).toList()));
    }

    private Reply changePassword(JsonNode body) {
        PasswordChange change = password.change(
                Request.text(body, "current"), Request.text(body, "replacement"));
        if (change != PasswordChange.CHANGED) {
            throw RequestProblem.badRequest(change.name());
        }
        // Whoever signed in with the old password has to sign in again.
        sessions.closeAll();
        return signedIn();
    }

    private Reply signedIn() {
        return new Reply(200, new Replies.Done(true), adminCookie(sessions.open()));
    }

    private Reply signOut(String token) {
        sessions.close(token);
        return new Reply(200, new Replies.Done(true), adminCookie("") + "; Max-Age=0");
    }

    /** The page's own JavaScript cannot read an HttpOnly cookie, and other sites cannot use it. */
    private static String adminCookie(String token) {
        return Request.ADMIN_COOKIE + "=" + token + "; Path=/api/admin; HttpOnly; SameSite=Strict";
    }

    // ---- Use case 4: delete saved games

    /** If the game is already gone, the admin has what they wanted, so this is not an error. */
    private Reply deleteGame(String id) {
        history.deleteGame(id);
        return new Reply(200, new Replies.Done(true));
    }

    private Reply deletePlayer(PlayerName player) {
        history.deleteGamesOf(player);
        return new Reply(200, new Replies.Done(true));
    }

    private void requireAdmin(Request request) {
        if (!sessions.isOpen(request.adminToken())) {
            throw new RequestProblem(401, "SIGN_IN_NEEDED");
        }
    }

    private static PlayerName playerName(String input) {
        if (!PlayerName.isAllowed(input)) {
            throw RequestProblem.badRequest("NAME_LENGTH");
        }
        return new PlayerName(input);
    }
}
