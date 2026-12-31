package dev.kaldiroglu.numbergame.game;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import dev.kaldiroglu.numbergame.TestClock;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

/** The limits belong to the rules, so they are checked here without a server. */
class TimeLimitTest {

    private static final long THIRTY_DAYS = Duration.ofDays(30).toSeconds();

    private final TestClock clock = new TestClock();
    private final List<FinishedGame> saved = new ArrayList<>();

    /** A game with the secret 5174. */
    private Game gameWith(long seconds) {
        return new Game("game-1", new PlayerName("Ada"), new GameNumber("5174"), Duration.ofSeconds(seconds),
                clock, saved::add);
    }

    @ParameterizedTest
    @ValueSource(longs = {0, 10, 60, 601, 1_000_000, Long.MAX_VALUE})
    @DisplayName("NG-Start.4, NG-Start.11: a time limit can be 0, or 10 seconds and more without an upper bound")
    void allowsTheTimeLimit(long seconds) {
        assertTrue(Game.isAllowedTimeLimit(Duration.ofSeconds(seconds)));
        assertDoesNotThrow(() -> gameWith(seconds));
    }

    @ParameterizedTest
    @ValueSource(longs = {Long.MIN_VALUE, -60, -1, 1, 9})
    @DisplayName("NG-Start.5: a game with any other time limit cannot be created")
    void refusesOtherTimeLimits(long seconds) {
        assertFalse(Game.isAllowedTimeLimit(Duration.ofSeconds(seconds)));
        assertThrows(IllegalArgumentException.class, () -> gameWith(seconds));
    }

    // ---- No time limit

    @Test
    @DisplayName("NG-Start.10, NG-End.6: without a time limit, a game does not end by itself and is not saved")
    void waitsWithoutATimeLimit() {
        Game game = gameWith(0);
        game.endIfTimeLimitPassed();
        clock.advanceSeconds(THIRTY_DAYS);
        game.endIfTimeLimitPassed();

        assertEquals(Optional.empty(), game.finished());
        assertEquals(List.of(), saved);
    }

    @Test
    @DisplayName("NG-Start.10, NG-Time.7: without a time limit, a guess after 30 days is accepted, with its time taken")
    void acceptsALateGuessWithoutATimeLimit() {
        Game game = gameWith(0);
        clock.advanceSeconds(THIRTY_DAYS);

        assertInstanceOf(GuessOutcome.Answered.class, game.submit("1234"));
        assertEquals(List.of(Duration.ofDays(30)), game.turns().stream().map(Turn::timeTaken).toList());
    }

    @Test
    @DisplayName("NG-Time.7: without a time limit, a game can be won, with the right total time")
    void canBeWonWithoutATimeLimit() {
        Game game = gameWith(0);
        clock.advanceSeconds(5_000);
        game.submit("1234");
        clock.advanceSeconds(2_540);
        game.submit("5174");

        assertEquals(Result.WON, saved.getFirst().result());
        assertEquals(Duration.ofSeconds(7_540), saved.getFirst().totalTime());
    }

    @Test
    @DisplayName("NG-End.3: without a time limit, the player can give up")
    void canBeGivenUpWithoutATimeLimit() {
        Game game = gameWith(0);
        clock.advanceSeconds(THIRTY_DAYS);
        game.giveUp();

        assertEquals(Result.GIVEN_UP, saved.getFirst().result());
        assertEquals(Duration.ofDays(30), saved.getFirst().totalTime());
    }

    // ---- A large time limit

    @Test
    @DisplayName("NG-Start.11, NG-End.4: a time limit of 1,000,000 seconds ends the game after exactly this time")
    void endsAfterALargeTimeLimit() {
        Game game = gameWith(1_000_000);
        clock.advanceSeconds(999_999);
        game.endIfTimeLimitPassed();
        assertEquals(Optional.empty(), game.finished());

        clock.advanceSeconds(1);
        game.endIfTimeLimitPassed();
        assertEquals(Result.ABANDONED, saved.getFirst().result());
        assertEquals(Duration.ofSeconds(1_000_000), saved.getFirst().totalTime());
    }

    @Test
    @DisplayName("NG-Start.11: the largest time limit works for a guess, for the check every second and for giving up")
    void worksWithTheLargestTimeLimit() {
        Game game = gameWith(Long.MAX_VALUE);
        clock.advanceSeconds(THIRTY_DAYS);
        game.endIfTimeLimitPassed();
        assertInstanceOf(GuessOutcome.Answered.class, game.submit("1234"));
        game.giveUp();

        assertEquals(Result.GIVEN_UP, saved.getFirst().result());
    }
}
