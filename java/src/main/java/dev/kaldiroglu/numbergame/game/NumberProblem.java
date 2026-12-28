package dev.kaldiroglu.numbergame.game;

/** The reasons why a guess is not valid, in the order in which they are checked. */
public enum NumberProblem {
    NOT_FOUR_DIGITS,
    STARTS_WITH_ZERO,
    REPEATED_DIGIT,
    SAME_AS_LAST_GUESS
}
