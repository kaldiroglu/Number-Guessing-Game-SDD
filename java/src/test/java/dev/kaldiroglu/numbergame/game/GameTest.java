package dev.kaldiroglu.numbergame.game;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertTrue;

import dev.kaldiroglu.numbergame.TestClock;
import java.time.Duration;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class GameTest {

    private final TestClock clock = new TestClock();
    private final List<FinishedGame> saved = new ArrayList<>();
    private final Game game = new Game("game-1", new PlayerName("Ada"), new GameNumber("5174"),
            Duration.ofSeconds(60), clock, saved::add);

    @Test
    @DisplayName("NG-Gue.5: valid guesses and their answers are kept in order")
    void keepsTheTurns() {
        game.submit("1234");
        game.submit("6890");

        assertEquals(List.of("1234 +1 -1", "6890 0"),
                game.turns().stream().map(GameTest::written).toList());
    }

    private static String written(Turn turn) {
        return switch (turn) {
            case Guess(var number, var answer, _) -> number.digits() + " " + answer;
            case Hint(var question, var answer, _) -> question.text() + " " + answer;
        };
    }

    @Test
    @DisplayName("NG-Gue.2: an invalid guess is refused and does not count as a try")
    void refusesInvalidGuesses() {
        TurnOutcome outcome = game.submit("1123");

        assertEquals(new TurnOutcome.Refused(TurnProblem.REPEATED_DIGIT), outcome);
        assertEquals(List.of(), game.turns());
    }

    @Test
    @DisplayName("NG-Gue.3: a repeated valid guess is a new try, if another guess came between")
    void countsRepeatedGuesses() {
        game.submit("1234");
        game.submit("6890");
        game.submit("1234");

        assertEquals(3, game.turns().size());
    }

    @ParameterizedTest(name = "{0}: {1} tries, the last guess is {2}")
    @CsvSource(delimiter = '|', textBlock = """
            # The secret is 5174, and 1123 is not a valid number.
            # Guesses              | Tries | The last guess is
            1234, 1234             | 1     | REFUSED
            1234, 1234, 1234       | 1     | REFUSED
            1234, 1123, 1234       | 1     | REFUSED
            1234, 1234, 6890       | 2     | ANSWERED
            1234, 6890, 1234       | 3     | ANSWERED
            1234, 6890, 1234, 1234 | 3     | REFUSED
            """)
    @DisplayName("NG-Gue.11: the same guess as the last answered one is refused and is not a try")
    void refusesTheSameGuessTwiceInARow(String guesses, int tries, String lastGuess) {
        TurnOutcome outcome = null;
        for (String guess : guesses.split(", ")) {
            outcome = game.submit(guess);
        }

        assertEquals(tries, game.turns().size());
        if (lastGuess.equals("REFUSED")) {
            assertEquals(new TurnOutcome.Refused(TurnProblem.SAME_AS_LAST_GUESS), outcome);
        } else {
            assertInstanceOf(TurnOutcome.Answered.class, outcome);
        }
    }

    @Test
    @DisplayName("NG-Gue.11, NG-Time.3, NG-Time.4: a refused repeat restarts the time limit but not the time taken")
    void refusedRepeatRestartsOnlyTheTimeLimit() {
        game.submit("1234");
        clock.advanceSeconds(40);
        game.submit("1234");
        clock.advanceSeconds(30);
        TurnOutcome outcome = game.submit("6890");

        assertInstanceOf(TurnOutcome.Answered.class, outcome);
        assertEquals(Duration.ofSeconds(70), game.turns().getLast().timeTaken());
    }

    @Test
    @DisplayName("NG-Gue.4: the number of tries has no limit")
    void hasNoLimitOnTries() {
        for (int i = 0; i < 1000; i++) {
            String guess = i % 2 == 0 ? "1234" : "6890";
            assertInstanceOf(TurnOutcome.Answered.class, game.submit(guess));
        }
        assertEquals(1000, game.turns().size());
    }

    @Test
    @DisplayName("NG-Time.2: the first time taken starts with the game, the others with the previous answer")
    void measuresTheTimeTaken() {
        clock.advanceSeconds(18);
        game.submit("1234");
        clock.advanceSeconds(25);
        game.submit("6890");

        assertEquals(List.of(Duration.ofSeconds(18), Duration.ofSeconds(25)),
                game.turns().stream().map(Turn::timeTaken).toList());
    }

    @Test
    @DisplayName("NG-Time.3, NG-Time.4: an invalid guess restarts the time limit but not the time taken")
    void invalidGuessRestartsOnlyTheTimeLimit() {
        clock.advanceSeconds(40);
        game.submit("1123");
        clock.advanceSeconds(30);
        TurnOutcome outcome = game.submit("1234");

        assertInstanceOf(TurnOutcome.Answered.class, outcome);
        assertEquals(Duration.ofSeconds(70), game.turns().getFirst().timeTaken());
    }

    @Test
    @DisplayName("NG-Time.4: a guess after 59 of 60 seconds is accepted and restarts the time limit")
    void acceptsAGuessJustInTime() {
        clock.advanceSeconds(59);
        assertInstanceOf(TurnOutcome.Answered.class, game.submit("1234"));
        clock.advanceSeconds(59);
        assertInstanceOf(TurnOutcome.Answered.class, game.submit("6890"));
    }

    @Test
    @DisplayName("NG-Time.1: the elapsed time grows during the game and stops when it ends")
    void elapsedTimeStopsAtTheEnd() {
        clock.advanceSeconds(10);
        assertEquals(Duration.ofSeconds(10), game.elapsedTime());

        game.giveUp();
        clock.advanceSeconds(100);
        assertEquals(Duration.ofSeconds(10), game.elapsedTime());
    }

    @Test
    @DisplayName("NG-End.1, NG-His.1: +4 wins, and the finished game holds everything to be saved")
    void winsWithFourInPlace() {
        clock.advanceSeconds(18);
        game.submit("1234");
        clock.advanceSeconds(25);
        game.submit("6890");
        clock.advanceSeconds(31);
        game.submit("5174");

        FinishedGame finished = saved.getFirst();
        assertEquals(1, saved.size());
        assertEquals("game-1", finished.id());
        assertEquals(new PlayerName("Ada"), finished.player());
        assertEquals(LocalDate.of(2026, 12, 27), finished.date());
        assertEquals(new GameNumber("5174"), finished.secret());
        assertEquals(Result.WON, finished.result());
        assertEquals(3, finished.tries());
        assertEquals(Duration.ofSeconds(74), finished.totalTime());
        assertEquals(finished.totalTime(),
                finished.turns().stream().map(Turn::timeTaken).reduce(Duration.ZERO, Duration::plus));
    }

    @Test
    @DisplayName("NG-End.3: giving up ends the game")
    void canGiveUp() {
        game.submit("1234");
        game.giveUp();

        assertEquals(Result.GIVEN_UP, saved.getFirst().result());
        assertEquals(1, saved.getFirst().tries());
    }

    @Test
    @DisplayName("NG-End.4: the game is abandoned when the time limit is reached, not before")
    void isAbandonedAtTheTimeLimit() {
        clock.advanceSeconds(59);
        game.endIfTimeLimitPassed();
        assertEquals(Optional.empty(), game.finished());

        clock.advanceSeconds(1);
        game.endIfTimeLimitPassed();
        assertEquals(Result.ABANDONED, game.finished().orElseThrow().result());
    }

    @Test
    @DisplayName("NG-End.4: a guess that arrives too late ends the game as abandoned")
    void lateGuessIsNotAccepted() {
        clock.advanceSeconds(90);

        assertInstanceOf(TurnOutcome.GameOver.class, game.submit("5174"));
        assertEquals(Result.ABANDONED, saved.getFirst().result());
        // The total time stops at the limit, not when somebody noticed it.
        assertEquals(Duration.ofSeconds(60), saved.getFirst().totalTime());
    }

    @Test
    @DisplayName("NG-End.4: giving up after the time limit does not change the result")
    void lateGiveUpIsAbandoned() {
        clock.advanceSeconds(60);
        game.giveUp();

        assertEquals(Result.ABANDONED, saved.getFirst().result());
    }

    @Test
    @DisplayName("NG-End.5: an ended game accepts no guesses and is saved only once")
    void refusesGuessesAfterTheEnd() {
        game.submit("5174");

        assertInstanceOf(TurnOutcome.GameOver.class, game.submit("1234"));
        game.giveUp();
        clock.advanceSeconds(600);
        game.endIfTimeLimitPassed();

        assertEquals(1, saved.size());
        assertEquals(Result.WON, saved.getFirst().result());
        assertTrue(game.turns().size() == 1);
    }

    // ---- The number of digits (version 4)

    private Game gameWith(String secret) {
        return new Game("game-2", new PlayerName("Ada"), new GameNumber(secret), Duration.ofSeconds(60), clock,
                saved::add);
    }

    @ParameterizedTest(name = "secret {0}, guess {1} wins")
    @CsvSource({"52, 25, +2", "517, 547, +3", "5174, 5170, +4", "51740, 51746, +5"})
    @DisplayName("NG-End.1: with every number of digits, only the secret itself wins")
    void winsWithEveryNumberOfDigits(String secret, String otherGuess, String winningAnswer) {
        Game played = gameWith(secret);

        played.submit(otherGuess);
        assertEquals(Optional.empty(), played.finished());

        played.submit(secret);
        assertEquals(Result.WON, played.finished().orElseThrow().result());
        assertEquals(winningAnswer, assertInstanceOf(Guess.class, played.turns().getLast()).answer().toString());
        assertEquals(secret.length(), played.finished().orElseThrow().numberOfDigits());
        assertEquals(1, saved.size());
    }

    @ParameterizedTest(name = "secret {0}, guess {1}")
    @CsvSource({"52, 5174", "52, 5", "517, 5174", "5174, 517", "5174, 51740", "51740, 5174", "51740, 52"})
    @DisplayName("NG-Gue.1, NG-Gue.2: a guess with another number of digits than the secret is refused and is not a try")
    void refusesAnotherNumberOfDigits(String secret, String guess) {
        Game played = gameWith(secret);

        assertEquals(new TurnOutcome.Refused(TurnProblem.WRONG_NUMBER_OF_DIGITS), played.submit(guess));
        assertEquals(List.of(), played.turns());
    }
}
