package dev.kaldiroglu.numbergame.game;

import java.util.Optional;
import java.util.random.RandomGenerator;
import java.util.stream.IntStream;

/**
 * A number that follows the rules of the game: 2 to 5 digits, all different, not starting with 0.
 * The secret and every valid guess are GameNumbers.
 */
public record GameNumber(String digits) {

    public static final int FEWEST_DIGITS = 2;
    public static final int MOST_DIGITS = 5;

    public GameNumber {
        checkNumberOfDigits(digits.length());
        problemIn(digits, digits.length()).ifPresent(problem -> {
            throw new IllegalArgumentException("Not a valid number: " + problem);
        });
    }

    public static boolean isAllowedNumberOfDigits(int number) {
        return number >= FEWEST_DIGITS && number <= MOST_DIGITS;
    }

    public int numberOfDigits() {
        return digits.length();
    }

    /** Returns what is wrong with the input, or nothing if it is a valid number. */
    public static Optional<TurnProblem> problemIn(String input, int numberOfDigits) {
        if (!input.matches("[0-9]{" + numberOfDigits + "}")) {
            return Optional.of(TurnProblem.WRONG_NUMBER_OF_DIGITS);
        }
        if (input.startsWith("0")) {
            return Optional.of(TurnProblem.STARTS_WITH_ZERO);
        }
        if (input.chars().distinct().count() < numberOfDigits) {
            return Optional.of(TurnProblem.REPEATED_DIGIT);
        }
        return Optional.empty();
    }

    /**
     * Chooses a number at random. Drawing again after an invalid number keeps every valid number
     * equally likely. With 4 digits, it draws from 1000 to 9999.
     */
    public static GameNumber random(RandomGenerator random, int numberOfDigits) {
        checkNumberOfDigits(numberOfDigits);
        int smallest = 1;
        for (int i = 1; i < numberOfDigits; i++) {
            smallest *= 10;
        }
        String candidate;
        do {
            candidate = String.valueOf(random.nextInt(smallest, smallest * 10));
        } while (problemIn(candidate, numberOfDigits).isPresent());
        return new GameNumber(candidate);
    }

    /** Compares a guess with this number, which is the secret. Both have the same number of digits. */
    public Answer answerTo(GameNumber guess) {
        int inPlace = 0;
        int misplaced = 0;
        for (int i = 0; i < digits.length(); i++) {
            char digit = guess.digits.charAt(i);
            if (digit == digits.charAt(i)) {
                inPlace++;
            } else if (digits.indexOf(digit) >= 0) {
                misplaced++;
            }
        }
        return new Answer(inPlace, misplaced);
    }

    /** True if this number, which is the secret, has the digit of the question in the same place. */
    public boolean matches(Question question) {
        // An empty place is "_", which is never equal to a digit.
        return IntStream.range(0, digits.length())
                .anyMatch(place -> digits.charAt(place) == question.text().charAt(place));
    }

    private static void checkNumberOfDigits(int number) {
        if (!isAllowedNumberOfDigits(number)) {
            throw new IllegalArgumentException("A number cannot have " + number + " digits");
        }
    }
}
