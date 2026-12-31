package dev.kaldiroglu.numbergame.game;

import java.util.Optional;

/**
 * One digit in one place, sent to ask whether the secret has this digit there.
 *
 * @param text one character for each place, "_" for an empty one: "__7_" asks about 7 in the third place
 */
public record Question(String text) {

    public int numberOfDigits() {
        return text.length();
    }

    /** Returns what is wrong with the input, or nothing if it is an allowed question. */
    public static Optional<TurnProblem> problemIn(String input, int numberOfDigits) {
        return Optional.empty(); // Not written yet: the author reviews the tests first.
    }
}
