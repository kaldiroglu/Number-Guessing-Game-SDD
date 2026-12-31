package dev.kaldiroglu.numbergame.game;

import java.time.Duration;

/** One question, its answer, and how long the player needed for it. */
public record Hint(Question question, boolean answer, Duration timeTaken) implements Turn {
}
