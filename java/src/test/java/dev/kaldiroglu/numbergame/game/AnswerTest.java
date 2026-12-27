package dev.kaldiroglu.numbergame.game;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class AnswerTest {

    @ParameterizedTest(name = "secret {0}, guess {1}: {2}")
    @CsvSource({
        "5174, 1234, +1 -1",
        "5174, 6890, 0",
        "5174, 5174, +4",
        "5174, 1745, -4",
        "4271, 4129, +1 -2"
    })
    @DisplayName("NG-Ans.1, NG-Ans.2, NG-Ans.3: the answers in section 3 of the spec")
    void answersAsInTheSpec(String secret, String guess, String expected) {
        Answer answer = new GameNumber(secret).answerTo(new GameNumber(guess));

        assertEquals(expected, answer.toString());
    }

    @Test
    @DisplayName("NG-End.1: only +4 is the winning answer")
    void onlyFourInPlaceWins() {
        assertTrue(new Answer(4, 0).isWin());
        assertFalse(new Answer(0, 4).isWin());
        assertFalse(new Answer(2, 2).isWin());
    }
}
