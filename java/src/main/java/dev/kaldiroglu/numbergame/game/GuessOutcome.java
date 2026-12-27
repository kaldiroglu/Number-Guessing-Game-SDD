package dev.kaldiroglu.numbergame.game;

/** What can happen when a player submits a guess. */
public sealed interface GuessOutcome {

    /** The guess was valid and has been answered. */
    record Answered(Turn turn) implements GuessOutcome {
    }

    /** The guess was invalid. */
    record Refused(NumberProblem problem) implements GuessOutcome {
    }

    /** The game had already ended, or its time limit has passed. */
    record GameOver() implements GuessOutcome {
    }
}
