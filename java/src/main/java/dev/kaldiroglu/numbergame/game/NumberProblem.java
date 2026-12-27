package dev.kaldiroglu.numbergame.game;

/** The reasons why an input is not a valid number, in the order in which they are checked. */
public enum NumberProblem {
    NOT_FOUR_DIGITS,
    STARTS_WITH_ZERO,
    REPEATED_DIGIT
}
