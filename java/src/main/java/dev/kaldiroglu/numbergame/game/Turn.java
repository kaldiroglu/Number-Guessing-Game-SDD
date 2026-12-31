package dev.kaldiroglu.numbergame.game;

import java.time.Duration;

/** One try of the player: something that was sent to the game and got an answer. */
public sealed interface Turn permits Guess, Hint {

    /** How long the player needed for it. */
    Duration timeTaken();
}
