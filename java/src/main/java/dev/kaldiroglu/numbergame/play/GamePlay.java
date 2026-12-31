package dev.kaldiroglu.numbergame.play;

import dev.kaldiroglu.numbergame.game.FinishedGame;
import dev.kaldiroglu.numbergame.game.Game;
import dev.kaldiroglu.numbergame.game.GameNumber;
import dev.kaldiroglu.numbergame.game.PlayerName;
import dev.kaldiroglu.numbergame.game.TurnOutcome;
import dev.kaldiroglu.numbergame.history.GameHistory;
import java.time.Clock;
import java.time.Duration;
import java.util.Optional;
import java.util.function.Function;
import java.util.function.IntFunction;

/**
 * The use case "Play the game". It knows nothing about a browser. A game that has ended and is no
 * longer in progress is found in the history.
 */
public final class GamePlay {

    private final GameHistory history;
    private final GamesInProgress games;

    /**
     * @param secrets gives a secret with this number of digits for each new game
     * @param showSecret whether this is a lesson: secrets are shown to the host, and games are not saved
     */
    public GamePlay(GameHistory history, Clock clock, IntFunction<GameNumber> secrets, boolean showSecret) {
        this.history = history;
        this.games = new GamesInProgress(history, clock, secrets, showSecret);
    }

    public Records recordsFor(PlayerName player, int numberOfDigits) {
        return new Records(history.bestOf(player, numberOfDigits), history.bestOfAll(numberOfDigits));
    }

    public Game start(PlayerName player, int numberOfDigits, Duration timeLimit) {
        return games.start(player, numberOfDigits, timeLimit);
    }

    /** Returns the game, or nothing if it is unknown. */
    public Optional<GameState> find(String id) {
        return games.find(id)
                .map(game -> {
                    game.endIfTimeLimitPassed();
                    return stateOf(game);
                })
                .or(() -> endedGame(id));
    }

    /** Submits a guess, or returns nothing if the game is unknown. */
    public Optional<TurnReply> submit(String id, String guess) {
        return reply(id, game -> game.submit(guess));
    }

    /** Asks about one digit in one place, or returns nothing if the game is unknown. */
    public Optional<TurnReply> ask(String id, String question) {
        return reply(id, game -> game.ask(question));
    }

    private Optional<TurnReply> reply(String id, Function<Game, TurnOutcome> action) {
        return games.find(id)
                .map(game -> {
                    TurnOutcome outcome = action.apply(game);
                    return new TurnReply(outcome, stateOf(game));
                })
                .or(() -> endedGame(id).map(state -> new TurnReply(new TurnOutcome.GameOver(), state)));
    }

    /** Ends the game, if it has not ended yet, and returns it, or nothing if it is unknown. */
    public Optional<GameState> giveUp(String id) {
        games.find(id).ifPresent(Game::giveUp);
        return find(id);
    }

    /** Has to be called again and again, so that a game ends also when its browser is closed. */
    public void endExpiredGames() {
        games.endExpiredGames();
    }

    private Optional<GameState> endedGame(String id) {
        return history.find(id).map(this::stateOf);
    }

    private GameState stateOf(Game game) {
        return game.finished().map(this::stateOf).orElseGet(() -> new GameState.Playing(game));
    }

    private GameState stateOf(FinishedGame game) {
        Records records = recordsFor(game.player(), game.numberOfDigits());
        boolean bestSoFar = records.ofPlayer().filter(best -> best.id().equals(game.id())).isPresent();
        return new GameState.Ended(game, bestSoFar, records);
    }
}
