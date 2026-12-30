package dev.kaldiroglu.numbergame.play;

import dev.kaldiroglu.numbergame.game.FinishedGame;
import dev.kaldiroglu.numbergame.game.Game;
import dev.kaldiroglu.numbergame.game.GameNumber;
import dev.kaldiroglu.numbergame.game.PlayerName;
import dev.kaldiroglu.numbergame.history.GameHistory;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.IntFunction;

/**
 * The games that are being played now. An ended game stays here until it is saved in the history. In a
 * lesson it is never saved, so it stays for some minutes, in which the page can still ask for its ending.
 */
final class GamesInProgress {

    private static final Duration LESSON_GAME_STAYS = Duration.ofMinutes(10);

    private final Map<String, Game> games = new ConcurrentHashMap<>();
    /** Ended games that could not be saved yet. Usually there are none. */
    private final Map<String, FinishedGame> unsaved = new ConcurrentHashMap<>();
    /** Ended games of a lesson, with the time from which they are no longer needed. */
    private final Map<String, Instant> notSaved = new ConcurrentHashMap<>();
    private final GameHistory history;
    private final Clock clock;
    private final IntFunction<GameNumber> secrets;
    /** In a lesson, the host sees every secret, and no game is saved. */
    private final boolean showSecret;

    GamesInProgress(GameHistory history, Clock clock, IntFunction<GameNumber> secrets, boolean showSecret) {
        this.history = history;
        this.clock = clock;
        this.secrets = secrets;
        this.showSecret = showSecret;
    }

    Game start(PlayerName player, int numberOfDigits, Duration timeLimit) {
        // A random id cannot be guessed, so nobody can play in another player's game.
        String id = UUID.randomUUID().toString();
        GameNumber secret = secrets.apply(numberOfDigits);
        Game game = new Game(id, history.knownAs(player), secret, timeLimit, clock, this::save);
        games.put(id, game);
        if (showSecret) {
            System.out.println(game.player().text() + " started a game. The secret is " + secret.digits() + ".");
        }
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
            if (game.finished().isPresent() && !isStillNeeded(game.id())) {
                games.remove(game.id());
                notSaved.remove(game.id());
            }
        }
    }

    private boolean isStillNeeded(String endedGame) {
        Instant neededUntil = notSaved.get(endedGame);
        return unsaved.containsKey(endedGame) || neededUntil != null && clock.instant().isBefore(neededUntil);
    }

    /** A problem with the file must not disturb the player or the other games, so it is only reported. */
    private void save(FinishedGame game) {
        if (showSecret) {
            notSaved.put(game.id(), clock.instant().plus(LESSON_GAME_STAYS));
            return;
        }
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
