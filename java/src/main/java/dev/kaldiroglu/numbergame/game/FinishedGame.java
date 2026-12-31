package dev.kaldiroglu.numbergame.game;

import java.time.Duration;
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;

/** What remains of a game when it has ended. It never changes. */
public record FinishedGame(
        String id,
        PlayerName player,
        LocalDate date,
        GameNumber secret,
        Result result,
        Duration totalTime,
        List<Turn> turns) {

    /** Refuses a game that is not complete. A damaged line of the saved games can lack any of these values. */
    public FinishedGame {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(player, "player");
        Objects.requireNonNull(date, "date");
        Objects.requireNonNull(secret, "secret");
        Objects.requireNonNull(result, "result");
        Objects.requireNonNull(totalTime, "totalTime");
        turns = List.copyOf(turns);
        for (Turn turn : turns) {
            int numberOfDigits = switch (turn) {
                case Guess guess -> guess.number().numberOfDigits();
                case Hint hint -> hint.question().numberOfDigits();
            };
            if (numberOfDigits != secret.numberOfDigits()) {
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
