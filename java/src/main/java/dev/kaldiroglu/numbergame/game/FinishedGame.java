package dev.kaldiroglu.numbergame.game;

import java.time.Duration;
import java.time.LocalDate;
import java.util.List;

/** What remains of a game when it has ended. It never changes. */
public record FinishedGame(
        String id,
        PlayerName player,
        LocalDate date,
        GameNumber secret,
        Result result,
        Duration totalTime,
        List<Turn> turns) {

    public FinishedGame {
        turns = List.copyOf(turns);
        for (Turn turn : turns) {
            if (turn.guess().numberOfDigits() != secret.numberOfDigits()) {
                throw new IllegalArgumentException("A guess and the secret have different numbers of digits");
            }
        }
    }

    public int tries() {
        return turns.size();
    }

    public int numberOfDigits() {
        return secret.numberOfDigits();
    }
}
