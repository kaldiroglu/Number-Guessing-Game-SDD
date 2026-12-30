package dev.kaldiroglu.numbergame.play;

import dev.kaldiroglu.numbergame.game.FinishedGame;
import java.util.Optional;

/** The best game of one player and of all players, among games with the same number of digits. */
public record Records(Optional<FinishedGame> ofPlayer, Optional<FinishedGame> ofAll) {
}
