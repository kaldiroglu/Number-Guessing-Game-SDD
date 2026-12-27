package dev.kaldiroglu.numbergame.game;

import java.util.Optional;
import java.util.random.RandomGenerator;

/**
 * A number that follows the rules of the game: 4 digits, all different, not starting with 0.
 * The secret and every valid guess are GameNumbers.
 */
public record GameNumber(String digits) {

    static final int LENGTH = 4;

    public GameNumber {
        problemIn(digits).ifPresent(problem -> {
            throw new IllegalArgumentException("Not a valid number: " + problem);
        });
    }

    /** Returns what is wrong with the input, or nothing if it is a valid number. */
    public static Optional<NumberProblem> problemIn(String input) {
        if (!input.matches("[0-9]{" + LENGTH + "}")) {
            return Optional.of(NumberProblem.NOT_FOUR_DIGITS);
        }
        if (input.startsWith("0")) {
            return Optional.of(NumberProblem.STARTS_WITH_ZERO);
        }
        if (input.chars().distinct().count() < LENGTH) {
            return Optional.of(NumberProblem.REPEATED_DIGIT);
        }
        return Optional.empty();
    }

    /**
     * Chooses a number at random. Drawing again after an invalid number keeps every valid number
     * equally likely.
     */
    public static GameNumber random(RandomGenerator random) {
        String candidate;
        do {
            candidate = String.valueOf(random.nextInt(1000, 10_000));
        } while (problemIn(candidate).isPresent());
        return new GameNumber(candidate);
    }

    /** Compares a guess with this number, which is the secret. */
    public Answer answerTo(GameNumber guess) {
        int inPlace = 0;
        int misplaced = 0;
        for (int i = 0; i < LENGTH; i++) {
            char digit = guess.digits.charAt(i);
            if (digit == digits.charAt(i)) {
                inPlace++;
            } else if (digits.indexOf(digit) >= 0) {
                misplaced++;
            }
        }
        return new Answer(inPlace, misplaced);
    }
}
