package dev.kaldiroglu.numbergame.game;

/** What can happen when a player submits a guess. */
public sealed interface TurnOutcome {

    /** The guess was valid and has been answered. */
    record Answered(Turn turn) implements TurnOutcome {
    }

    /** The guess was invalid. */
    record Refused(TurnProblem problem) implements TurnOutcome {
    }

    /** The game had already ended, or its time limit has passed. */
    record GameOver() implements TurnOutcome {
    }
}
