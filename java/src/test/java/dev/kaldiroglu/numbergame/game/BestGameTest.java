package dev.kaldiroglu.numbergame.game;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Duration;
import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class BestGameTest {

    private final FinishedGame a = game("A", Result.WON, 5, 130);
    private final FinishedGame b = game("B", Result.WON, 4, 185);
    private final FinishedGame c = game("C", Result.WON, 4, 112);
    private final FinishedGame d = game("D", Result.GIVEN_UP, 2, 40);

    @Test
    @DisplayName("NG-Rec.2: the example in section 3 of the spec")
    void choosesAsInTheSpec() {
        assertEquals(Optional.of(c), BestGame.of(List.of(a, b, c, d)));
    }

    @Test
    @DisplayName("NG-Rec.2: with equal tries and time, the earlier game keeps the record")
    void earlierGameWinsATie() {
        FinishedGame later = game("later", Result.WON, 4, 112);

        assertEquals(Optional.of(c), BestGame.of(List.of(c, later)));
    }

    @Test
    @DisplayName("NG-Rec.3: without a won game there is no best game")
    void canBeMissing() {
        assertEquals(Optional.empty(), BestGame.of(List.of(d)));
        assertEquals(Optional.empty(), BestGame.of(List.of()));
    }

    private static FinishedGame game(String id, Result result, int tries, int seconds) {
        Turn turn = new Turn(new GameNumber("1234"), new Answer(1, 1), Duration.ofSeconds(1));
        return new FinishedGame(id, new PlayerName("Ada"), LocalDate.of(2026, 12, 27),
                new GameNumber("5174"), result, Duration.ofSeconds(seconds), Collections.nCopies(tries, turn));
    }
}
