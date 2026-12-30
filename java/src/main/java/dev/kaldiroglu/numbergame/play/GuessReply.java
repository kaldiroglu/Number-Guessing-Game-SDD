package dev.kaldiroglu.numbergame.play;

import dev.kaldiroglu.numbergame.game.GuessOutcome;

/** What happened to a guess, and the game after it. */
public record GuessReply(GuessOutcome outcome, GameState state) {
}
