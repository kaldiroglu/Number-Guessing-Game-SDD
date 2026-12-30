package dev.kaldiroglu.numbergame.play;

import dev.kaldiroglu.numbergame.game.FinishedGame;
import dev.kaldiroglu.numbergame.game.Game;

/** A game as the player sees it. */
public sealed interface GameState {

    /** The game is being played. */
    record Playing(Game game) implements GameState {
    }

    /** The game has ended. It comes with the records, which it may have changed. */
    record Ended(FinishedGame game, boolean bestSoFar, Records records) implements GameState {
    }
}
