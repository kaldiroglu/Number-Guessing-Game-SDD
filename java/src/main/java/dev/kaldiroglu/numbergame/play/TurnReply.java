package dev.kaldiroglu.numbergame.play;

import dev.kaldiroglu.numbergame.game.TurnOutcome;

/** What happened to a guess, and the game after it. */
public record TurnReply(TurnOutcome outcome, GameState state) {
}
