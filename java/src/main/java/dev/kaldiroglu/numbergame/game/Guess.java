package dev.kaldiroglu.numbergame.game;

import java.time.Duration;

/** One valid guess, its answer, and how long the player needed for it. */
public record Guess(GameNumber number, Answer answer, Duration timeTaken) implements Turn {
}
