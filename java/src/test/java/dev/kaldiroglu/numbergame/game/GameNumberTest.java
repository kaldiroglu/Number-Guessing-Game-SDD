package dev.kaldiroglu.numbergame.game;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class GameNumberTest {

    @ParameterizedTest(name = "{0} is valid")
    @ValueSource(strings = {"1234", "5174", "9870", "1023"})
    @DisplayName("NG-Gue.1: four different digits that do not start with 0 are valid")
    void acceptsValidNumbers(String digits) {
        assertEquals(Optional.empty(), GameNumber.problemIn(digits));
    }

    @ParameterizedTest(name = "\"{0}\" gives {1}")
    @CsvSource({
        "123, NOT_FOUR_DIGITS",
        "12345, NOT_FOUR_DIGITS",
        "12a4, NOT_FOUR_DIGITS",
        "'', NOT_FOUR_DIGITS",
        "-123, NOT_FOUR_DIGITS",
        "0123, STARTS_WITH_ZERO",
        "1123, REPEATED_DIGIT",
        "1231, REPEATED_DIGIT"
    })
    @DisplayName("NG-Gue.2: an invalid guess is explained")
    void explainsInvalidNumbers(String input, NumberProblem expected) {
        assertEquals(Optional.of(expected), GameNumber.problemIn(input));
    }

    @ParameterizedTest(name = "\"{0}\" gives {1}")
    @CsvSource({"0012, STARTS_WITH_ZERO", "00a, NOT_FOUR_DIGITS"})
    @DisplayName("NG-Gue.2: when several problems apply, the first one in the spec is reported")
    void reportsTheFirstProblem(String input, NumberProblem expected) {
        assertEquals(Optional.of(expected), GameNumber.problemIn(input));
    }

    @Test
    @DisplayName("NG-Gue.1: a GameNumber cannot be made from invalid digits")
    void refusesInvalidDigits() {
        assertThrows(IllegalArgumentException.class, () -> new GameNumber("1123"));
    }

    @Test
    @DisplayName("NG-Sec.1, NG-Sec.2: secrets are valid, all 4,536 occur, and none is favored")
    void choosesEverySecretEquallyOften() {
        // A fixed seed gives the same outcome at every run.
        Random random = new Random(20261227);
        Map<String, Integer> counts = new HashMap<>();
        int averagePerSecret = 100;
        for (int i = 0; i < 4536 * averagePerSecret; i++) {
            counts.merge(GameNumber.random(random).digits(), 1, Integer::sum);
        }

        counts.keySet().forEach(digits -> assertEquals(Optional.empty(), GameNumber.problemIn(digits)));
        assertEquals(4536, counts.size());
        assertTrue(counts.values().stream().allMatch(count -> count > 50 && count < 150));
    }
}
