package dev.kaldiroglu.numbergame.game;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Clock;
import java.time.Duration;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

/** The limits belong to the rules, so they are checked here without a server. */
class TimeLimitTest {

    @ParameterizedTest
    @ValueSource(ints = {10, 60, 600})
    @DisplayName("NG-Start.4: a game can have a time limit of 10 to 600 seconds")
    void allowsTheTimeLimit(int seconds) {
        assertTrue(Game.isAllowedTimeLimit(Duration.ofSeconds(seconds)));
        assertDoesNotThrow(() -> gameWith(seconds));
    }

    @ParameterizedTest
    @ValueSource(ints = {-60, 0, 9, 601, Integer.MAX_VALUE})
    @DisplayName("NG-Start.5: a game with any other time limit cannot be created")
    void refusesOtherTimeLimits(int seconds) {
        assertFalse(Game.isAllowedTimeLimit(Duration.ofSeconds(seconds)));
        assertThrows(IllegalArgumentException.class, () -> gameWith(seconds));
    }

    private static Game gameWith(int seconds) {
        return new Game("game-1", new PlayerName("Ada"), new GameNumber("5174"), Duration.ofSeconds(seconds),
                Clock.systemUTC(), finished -> { });
    }
}
