package dev.kaldiroglu.numbergame.game;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTimeoutPreemptively;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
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
        assertEquals(Optional.empty(), GameNumber.problemIn(digits, 4));
    }

    @ParameterizedTest(name = "\"{0}\" gives {1}")
    @CsvSource({
        "123, WRONG_NUMBER_OF_DIGITS",
        "12345, WRONG_NUMBER_OF_DIGITS",
        "12a4, WRONG_NUMBER_OF_DIGITS",
        "'', WRONG_NUMBER_OF_DIGITS",
        "-123, WRONG_NUMBER_OF_DIGITS",
        "0123, STARTS_WITH_ZERO",
        "1123, REPEATED_DIGIT",
        "1231, REPEATED_DIGIT"
    })
    @DisplayName("NG-Gue.2: an invalid guess is explained")
    void explainsInvalidNumbers(String input, NumberProblem expected) {
        assertEquals(Optional.of(expected), GameNumber.problemIn(input, 4));
    }

    @ParameterizedTest(name = "\"{0}\" gives {1}")
    @CsvSource({"0012, STARTS_WITH_ZERO", "00a, WRONG_NUMBER_OF_DIGITS"})
    @DisplayName("NG-Gue.2: when several problems apply, the first one in the spec is reported")
    void reportsTheFirstProblem(String input, NumberProblem expected) {
        assertEquals(Optional.of(expected), GameNumber.problemIn(input, 4));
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
            counts.merge(GameNumber.random(random, 4).digits(), 1, Integer::sum);
        }

        counts.keySet().forEach(digits -> assertEquals(Optional.empty(), GameNumber.problemIn(digits, 4)));
        assertEquals(4536, counts.size());
        assertTrue(counts.values().stream().allMatch(count -> count > 50 && count < 150));
    }

    // ---- The number of digits (version 4)

    @ParameterizedTest(name = "{0} is valid with {1} digits")
    @CsvSource({"52, 2", "10, 2", "517, 3", "5174, 4", "51740, 5", "98765, 5"})
    @DisplayName("NG-Start.7, NG-Gue.1: a number with 2, 3, 4 or 5 different digits is valid")
    void acceptsEveryAllowedNumberOfDigits(String digits, int numberOfDigits) {
        assertEquals(Optional.empty(), GameNumber.problemIn(digits, numberOfDigits));
        assertEquals(numberOfDigits, new GameNumber(digits).numberOfDigits());
    }

    @ParameterizedTest(name = "\"{0}\" with {1} digits gives {2}")
    @CsvSource({
        "5174, 2, WRONG_NUMBER_OF_DIGITS",
        "5, 2, WRONG_NUMBER_OF_DIGITS",
        "'', 2, WRONG_NUMBER_OF_DIGITS",
        "5_, 2, WRONG_NUMBER_OF_DIGITS",
        "05, 2, STARTS_WITH_ZERO",
        "55, 2, REPEATED_DIGIT",
        "5174, 3, WRONG_NUMBER_OF_DIGITS",
        "52, 5, WRONG_NUMBER_OF_DIGITS",
        "5174, 5, WRONG_NUMBER_OF_DIGITS",
        "517403, 5, WRONG_NUMBER_OF_DIGITS",
        "01234, 5, STARTS_WITH_ZERO",
        "51745, 5, REPEATED_DIGIT"
    })
    @DisplayName("NG-Gue.2: an invalid guess is explained for every number of digits")
    void explainsInvalidNumbersForEveryNumberOfDigits(String input, int numberOfDigits, NumberProblem expected) {
        assertEquals(Optional.of(expected), GameNumber.problemIn(input, numberOfDigits));
    }

    @ParameterizedTest(name = "{0} digits: {1}")
    @CsvSource({"-1, false", "0, false", "1, false", "2, true", "3, true", "4, true", "5, true", "6, false"})
    @DisplayName("NG-Start.7: only 2, 3, 4 and 5 digits are allowed")
    void allowsTwoToFiveDigits(int number, boolean allowed) {
        assertEquals(allowed, GameNumber.isAllowedNumberOfDigits(number));
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"", "5", "517403"})
    @DisplayName("NG-Start.7: a GameNumber cannot have fewer than 2 or more than 5 digits")
    void refusesOtherNumbersOfDigits(String digits) {
        assertThrows(IllegalArgumentException.class, () -> new GameNumber(digits));
    }

    @ParameterizedTest(name = "{0} digits: {1} secrets")
    @CsvSource({"2, 81", "3, 648", "5, 27216"})
    @DisplayName("NG-Sec.1, NG-Sec.2: with 2, 3 and 5 digits, every secret occurs, and none is favored")
    void choosesEverySecretEquallyOftenForEveryNumberOfDigits(int numberOfDigits, int secrets) {
        // A fixed seed gives the same outcome at every run.
        Random random = new Random(20261229);
        Map<String, Integer> counts = new HashMap<>();
        int averagePerSecret = 100;
        for (int i = 0; i < secrets * averagePerSecret; i++) {
            counts.merge(GameNumber.random(random, numberOfDigits).digits(), 1, Integer::sum);
        }

        counts.keySet().forEach(digits ->
                assertEquals(Optional.empty(), GameNumber.problemIn(digits, numberOfDigits), digits));
        assertEquals(secrets, counts.size());
        assertTrue(counts.values().stream().allMatch(count -> count > 50 && count < 150));
    }

    @ParameterizedTest(name = "{0} digits")
    @ValueSource(ints = {1, 6})
    @DisplayName("NG-Start.7: no secret is chosen for a number of digits that is not allowed")
    void choosesNoSecretWithAnotherNumberOfDigits(int numberOfDigits) {
        assertThrows(IllegalArgumentException.class, () -> GameNumber.random(new Random(1), numberOfDigits));
    }

    @Test
    @DisplayName("NG-Start.7: asking for a secret with 0 digits is refused at once, instead of searching forever")
    void doesNotSearchForeverForASecretWithoutDigits() {
        assertTimeoutPreemptively(Duration.ofSeconds(5), () ->
                assertThrows(IllegalArgumentException.class, () -> GameNumber.random(new Random(1), 0)));
    }
}
