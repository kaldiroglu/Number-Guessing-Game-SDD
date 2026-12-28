package dev.kaldiroglu.numbergame.web;

import dev.kaldiroglu.numbergame.game.FinishedGame;
import dev.kaldiroglu.numbergame.game.Game;
import dev.kaldiroglu.numbergame.game.GameNumber;
import dev.kaldiroglu.numbergame.game.PlayerName;
import dev.kaldiroglu.numbergame.history.GameHistory;
import java.time.Clock;
import java.time.Duration;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Supplier;

/** The games that are being played now. An ended game stays here until it is saved in the history. */
final class GamesInProgress {

    private final Map<String, Game> games = new ConcurrentHashMap<>();
    /** Ended games that could not be saved yet. Usually there are none. */
    private final Map<String, FinishedGame> unsaved = new ConcurrentHashMap<>();
    private final GameHistory history;
    private final Clock clock;
    private final Supplier<GameNumber> secrets;

    GamesInProgress(GameHistory history, Clock clock, Supplier<GameNumber> secrets, boolean showSecret) {
        this.history = history;
        this.clock = clock;
        this.secrets = secrets;
    }

    Game start(PlayerName player, Duration timeLimit) {
        // A random id cannot be guessed, so nobody can play in another player's game.
        String id = UUID.randomUUID().toString();
        Game game = new Game(id, history.knownAs(player), secrets.get(), timeLimit, clock, this::save);
        games.put(id, game);
        return game;
    }

    Optional<Game> find(String id) {
        return Optional.ofNullable(games.get(id));
    }

    /**
     * Ends the games whose time limit has passed, also when their browser is closed. Tries again to
     * save the games that could not be saved before.
     */
    void endExpiredGames() {
        unsaved.values().forEach(this::save);
        for (Game game : games.values()) {
            game.endIfTimeLimitPassed();
            if (game.finished().isPresent() && !unsaved.containsKey(game.id())) {
                games.remove(game.id());
            }
        }
    }

    /** A problem with the file must not disturb the player or the other games, so it is only reported. */
    private void save(FinishedGame game) {
        try {
            history.save(game);
            unsaved.remove(game.id());
        } catch (RuntimeException e) {
            if (unsaved.put(game.id(), game) == null) {
                System.err.println(e.getMessage() + ". The program tries again every second.");
            }
        }
    }
}
