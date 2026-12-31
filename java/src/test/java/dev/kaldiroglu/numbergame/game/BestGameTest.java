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
        assertEquals(Optional.of(c), BestGame.of(List.of(a, b, c, d), 4));
    }

    @Test
    @DisplayName("NG-Rec.2: with equal tries and time, the earlier game keeps the record")
    void earlierGameWinsATie() {
        FinishedGame later = game("later", Result.WON, 4, 112);

        assertEquals(Optional.of(c), BestGame.of(List.of(c, later), 4));
    }

    @Test
    @DisplayName("NG-Rec.3: without a won game there is no best game")
    void canBeMissing() {
        assertEquals(Optional.empty(), BestGame.of(List.of(d), 4));
        assertEquals(Optional.empty(), BestGame.of(List.of(), 4));
    }

    @Test
    @DisplayName("NG-Rec.4: only games with the same number of digits are compared")
    void comparesOnlyTheSameNumberOfDigits() {
        FinishedGame twoDigits = gameWith("52", 1);
        FinishedGame fiveDigits = gameWith("51740", 2);
        List<FinishedGame> games = List.of(a, twoDigits, c, fiveDigits);

        assertEquals(Optional.of(twoDigits), BestGame.of(games, 2));
        assertEquals(Optional.empty(), BestGame.of(games, 3));
        assertEquals(Optional.of(c), BestGame.of(games, 4));
        assertEquals(Optional.of(fiveDigits), BestGame.of(games, 5));
    }

    private static FinishedGame gameWith(String secret, int tries) {
        GameNumber number = new GameNumber(secret);
        Turn turn = new Guess(number, new Answer(secret.length(), 0), Duration.ofSeconds(1));
        return new FinishedGame(secret, new PlayerName("Ada"), LocalDate.of(2026, 12, 29), number, Result.WON,
                Duration.ofSeconds(tries), Collections.nCopies(tries, turn));
    }

    private static FinishedGame game(String id, Result result, int tries, int seconds) {
        Turn turn = new Guess(new GameNumber("1234"), new Answer(1, 1), Duration.ofSeconds(1));
        return new FinishedGame(id, new PlayerName("Ada"), LocalDate.of(2026, 12, 27),
                new GameNumber("5174"), result, Duration.ofSeconds(seconds), Collections.nCopies(tries, turn));
    }
}
