package dev.kaldiroglu.numbergame.web;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import dev.kaldiroglu.numbergame.admin.AdminPassword;
import dev.kaldiroglu.numbergame.game.Game;
import dev.kaldiroglu.numbergame.game.GameNumber;
import dev.kaldiroglu.numbergame.game.PlayerName;
import dev.kaldiroglu.numbergame.game.TurnOutcome;
import dev.kaldiroglu.numbergame.history.GameHistory;
import dev.kaldiroglu.numbergame.play.GamePlay;
import dev.kaldiroglu.numbergame.play.GameState;
import dev.kaldiroglu.numbergame.play.Records;
import dev.kaldiroglu.numbergame.play.TurnReply;
import java.io.IOException;
import java.math.BigInteger;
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
import java.util.stream.IntStream;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * Connects the browser with the game: reads a request, asks another class to do the work, and sends the
 * reply. Addresses under /api exchange data as JSON. All other addresses are the files of the pages.
 */
public final class GameServer {

    private final GameHistory history;
    private final GamePlay play;
    private final AdminRequests adminRequests;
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
        this.play = new GamePlay(history, clock, secrets, showSecret);
        this.adminRequests = new AdminRequests(history, password);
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
        timer.scheduleAtFixedRate(play::endExpiredGames, 1, 1, TimeUnit.SECONDS);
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
        if (request.isUnder("/api/admin")) {
            return adminRequests.replyTo(request);
        } else if (request.is("POST", "/api/games")) {
            return startGame(request.body());
        } else if (request.is("GET", "/api/games/{id}")) {
            return showGame(request.pathPart(2));
        } else if (request.is("POST", "/api/games/{id}/guesses")) {
            return replyToTurn(play.submit(request.pathPart(2), Request.text(request.body(), "guess")));
        } else if (request.is("POST", "/api/games/{id}/questions")) {
            return replyToTurn(play.ask(request.pathPart(2), Request.text(request.body(), "question")));
        } else if (request.is("POST", "/api/games/{id}/give-up")) {
            return giveUp(request.pathPart(2));
        } else if (request.is("GET", "/api/history")) {
            return showHistory(Request.playerName(request.parameter("name")));
        } else if (request.is("GET", "/api/history/{id}")) {
            return showDetails(request.pathPart(2));
        }
        throw new RequestProblem(404, "NOT_FOUND");
    }

    // ---- Use case 1: play the game

    private Reply startGame(JsonNode body) {
        PlayerName player = Request.playerName(Request.text(body, "name"));
        Duration timeLimit = timeLimitIn(body);
        JsonNode choice = body.path("numberOfDigits");
        if (!choice.isInt() || !GameNumber.isAllowedNumberOfDigits(choice.asInt())) {
            throw RequestProblem.badRequest("NUMBER_OF_DIGITS");
        }
        int numberOfDigits = choice.asInt();
        Records records = play.recordsFor(player, numberOfDigits);
        Game game = play.start(player, numberOfDigits, timeLimit);
        return new Reply(201, Replies.StartedView.of(game, records));
    }

    private static Duration timeLimitIn(JsonNode body) {
        JsonNode seconds = body.path("timeLimitSeconds");
        if (seconds.isIntegralNumber()) {
            // A number that is too large for a Duration becomes the largest one. Nobody can wait that long anyway.
            BigInteger fitting = seconds.bigIntegerValue()
                    .min(BigInteger.valueOf(Long.MAX_VALUE)).max(BigInteger.valueOf(Long.MIN_VALUE));
            Duration timeLimit = Duration.ofSeconds(fitting.longValueExact());
            if (Game.isAllowedTimeLimit(timeLimit)) {
                return timeLimit;
            }
        }
        throw RequestProblem.badRequest("TIME_LIMIT");
    }

    private Reply showGame(String id) {
        return shown(play.find(id).orElseThrow(GameServer::unknownGame));
    }

    /** The reply to a guess or a question. */
    private static Reply replyToTurn(Optional<TurnReply> found) {
        TurnReply reply = found.orElseThrow(GameServer::unknownGame);
        return switch (reply.outcome()) {
            case TurnOutcome.Answered _ -> shown(reply.state());
            case TurnOutcome.Refused(var problem) -> throw RequestProblem.badRequest(problem.name());
            case TurnOutcome.GameOver _ -> new Reply(409, Replies.GameView.of(reply.state()));
        };
    }

    private Reply giveUp(String id) {
        return shown(play.giveUp(id).orElseThrow(GameServer::unknownGame));
    }

    private static Reply shown(GameState state) {
        return new Reply(200, Replies.GameView.of(state));
    }

    private static RequestProblem unknownGame() {
        return new RequestProblem(404, "UNKNOWN_GAME");
    }

    // ---- Use case 2: see my history

    private Reply showHistory(PlayerName player) {
        List<Replies.BestWithDigits> best = IntStream.rangeClosed(GameNumber.FEWEST_DIGITS, GameNumber.MOST_DIGITS)
                .mapToObj(digits -> Replies.BestWithDigits.of(digits, history.bestOf(player, digits)))
                .toList();
        return new Reply(200, Replies.HistoryView.of(history.knownAs(player), best, history.gamesOf(player)));
    }

    private Reply showDetails(String id) {
        return history.find(id)
                .map(game -> new Reply(200, new Replies.DetailsView(
                        Replies.HistoryEntry.of(game), Replies.TurnView.of(game.turns()))))
                .orElseThrow(GameServer::unknownGame);
    }
}
