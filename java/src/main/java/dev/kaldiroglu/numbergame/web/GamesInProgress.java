package dev.kaldiroglu.numbergame.web;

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

/** The games that are being played now. An ended game is saved in the history and removed here. */
final class GamesInProgress {

    private final Map<String, Game> games = new ConcurrentHashMap<>();
    private final GameHistory history;
    private final Clock clock;
    private final Supplier<GameNumber> secrets;

    GamesInProgress(GameHistory history, Clock clock, Supplier<GameNumber> secrets) {
        this.history = history;
        this.clock = clock;
        this.secrets = secrets;
    }

    Game start(PlayerName player, Duration timeLimit) {
        // A random id cannot be guessed, so nobody can play in another player's game.
        String id = UUID.randomUUID().toString();
        Game game = new Game(id, history.knownAs(player), secrets.get(), timeLimit, clock, history::save);
        games.put(id, game);
        return game;
    }

    Optional<Game> find(String id) {
        return Optional.ofNullable(games.get(id));
    }

    /** Ends the games whose time limit has passed, also when their browser is closed. */
    void endExpiredGames() {
        for (Game game : games.values()) {
            try {
                game.endIfTimeLimitPassed();
            } catch (RuntimeException e) {
                // One game that cannot be saved must not stop the check of the others.
                System.err.println("A game could not be saved: " + e.getMessage());
            }
            if (game.finished().isPresent()) {
                games.remove(game.id());
            }
        }
    }
}
