package dev.kaldiroglu.numbergame.game;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/**
 * Finds the best game: a won game with the fewest tries and, if equal, the shortest time. Only games
 * with the same number of digits are compared, because another number of digits is another difficulty.
 */
public final class BestGame {

    private static final Comparator<FinishedGame> BEST_FIRST =
            Comparator.comparingInt(FinishedGame::tries).thenComparing(FinishedGame::totalTime);

    private BestGame() {
    }

    /**
     * @param games from the earliest to the latest. If two games are equally good, min() keeps the
     *     first one it meets, so the earlier game keeps the record.
     */
    public static Optional<FinishedGame> of(List<FinishedGame> games, int numberOfDigits) {
        return games.stream()
                .filter(game -> game.result() == Result.WON && game.numberOfDigits() == numberOfDigits)
                .min(BEST_FIRST);
    }
}
