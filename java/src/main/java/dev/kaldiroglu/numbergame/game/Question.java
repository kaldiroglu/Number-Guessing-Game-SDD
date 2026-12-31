package dev.kaldiroglu.numbergame.game;

import java.util.Optional;

/**
 * One digit in one place, sent to ask whether the secret has this digit there.
 *
 * @param text one character for each place, "_" for an empty one: "__7_" asks about 7 in the third place
 */
public record Question(String text) {

    public Question {
        problemIn(text, text.length()).ifPresent(problem -> {
            throw new IllegalArgumentException("Not a question: " + problem);
        });
    }

    public int numberOfDigits() {
        return text.length();
    }

    /** Returns what is wrong with the input, or nothing if it is an allowed question. */
    public static Optional<TurnProblem> problemIn(String input, int numberOfDigits) {
        boolean fits = input.matches("[0-9_]{" + numberOfDigits + "}");
        if (!fits || input.chars().filter(character -> character != '_').count() != 1) {
            return Optional.of(TurnProblem.NOT_ONE_DIGIT);
        }
        return input.startsWith("0") ? Optional.of(TurnProblem.STARTS_WITH_ZERO) : Optional.empty();
    }
}
