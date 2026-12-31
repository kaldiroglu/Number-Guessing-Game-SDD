package dev.kaldiroglu.numbergame.play;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertTrue;

import dev.kaldiroglu.numbergame.TestClock;
import dev.kaldiroglu.numbergame.game.FinishedGame;
import dev.kaldiroglu.numbergame.game.Game;
import dev.kaldiroglu.numbergame.game.GameNumber;
import dev.kaldiroglu.numbergame.game.Guess;
import dev.kaldiroglu.numbergame.game.PlayerName;
import dev.kaldiroglu.numbergame.game.Result;
import dev.kaldiroglu.numbergame.game.TurnOutcome;
import dev.kaldiroglu.numbergame.game.TurnProblem;
import dev.kaldiroglu.numbergame.history.GameHistory;
import java.nio.file.Path;
import java.time.Duration;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

/** Plays without a web server and without a browser. */
class GamePlayTest {

    private static final PlayerName ADA = new PlayerName("Ada");
    private static final PlayerName GRACE = new PlayerName("Grace");

    @TempDir
    private Path folder;
    private final TestClock clock = new TestClock();
    private GamePlay play;

    @BeforeEach
    void open() {
        GameHistory history = new GameHistory(folder.resolve("games.jsonl"), warning -> { });
        play = new GamePlay(history, clock,
                numberOfDigits -> new GameNumber(numberOfDigits == 2 ? "52" : "5174"), false);
    }

    private Game start(PlayerName player) {
        return play.start(player, 4, Duration.ofSeconds(60));
    }

    private TurnReply submit(Game game, String input) {
        return play.submit(game.id(), input).orElseThrow();
    }

    private static GameState.Ended ended(GameState state) {
        return assertInstanceOf(GameState.Ended.class, state);
    }

    private static Optional<String> idOf(Optional<FinishedGame> game) {
        return game.map(FinishedGame::id);
    }

    @Test
    @DisplayName("NG-Gue.5: after a guess, the game goes on with its answer")
    void answersAGuess() {
        Game game = start(ADA);

        TurnReply reply = submit(game, "1234");

        assertInstanceOf(TurnOutcome.Answered.class, reply.outcome());
        Game playing = assertInstanceOf(GameState.Playing.class, reply.state()).game();
        assertEquals(List.of("+1 -1"), playing.turns().stream()
                .map(turn -> assertInstanceOf(Guess.class, turn).answer().toString()).toList());
        assertInstanceOf(GameState.Playing.class, play.find(game.id()).orElseThrow());
    }

    @Test
    @DisplayName("NG-Gue.2: an invalid guess is refused, and the game goes on")
    void refusesAnInvalidGuess() {
        TurnReply reply = submit(start(ADA), "1123");

        assertEquals(new TurnOutcome.Refused(TurnProblem.REPEATED_DIGIT), reply.outcome());
        assertInstanceOf(GameState.Playing.class, reply.state());
    }

    @Test
    @DisplayName("NG-End.2, NG-Rec.1: a win comes with the records, and says whether it is the player's best game")
    void comparesAWinWithTheRecords() {
        Game withTwoTries = start(ADA);
        submit(withTwoTries, "1234");
        GameState.Ended first = ended(submit(withTwoTries, "5174").state());
        assertEquals(Result.WON, first.game().result());
        assertTrue(first.bestSoFar());

        Game withOneTry = start(GRACE);
        submit(withOneTry, "5174");
        Game withThreeTries = start(ADA);
        submit(withThreeTries, "1234");
        submit(withThreeTries, "6890");
        GameState.Ended last = ended(submit(withThreeTries, "5174").state());

        assertFalse(last.bestSoFar());
        assertEquals(Optional.of(withTwoTries.id()), idOf(last.records().ofPlayer()));
        assertEquals(Optional.of(withOneTry.id()), idOf(last.records().ofAll()));
    }

    @Test
    @DisplayName("NG-Rec.4: the records are those for the chosen number of digits")
    void keepsTheRecordsOfEachNumberOfDigitsApart() {
        Game won = start(ADA);
        submit(won, "5174");

        assertEquals(Optional.of(won.id()), idOf(play.recordsFor(ADA, 4).ofPlayer()));
        assertEquals(Optional.of(won.id()), idOf(play.recordsFor(GRACE, 4).ofAll()));
        assertEquals(new Records(Optional.empty(), Optional.empty()), play.recordsFor(ADA, 2));
    }

    @Test
    @DisplayName("NG-End.3: giving up ends the game, and a second time changes nothing")
    void givesUp() {
        Game game = start(ADA);

        assertEquals(Result.GIVEN_UP, ended(play.giveUp(game.id()).orElseThrow()).game().result());
        assertEquals(Result.GIVEN_UP, ended(play.giveUp(game.id()).orElseThrow()).game().result());
    }

    @Test
    @DisplayName("NG-End.4: who looks at a game after its time limit sees the ending at once")
    void endsAGameThatIsLookedAt() {
        Game game = start(ADA);
        clock.advanceSeconds(60);

        assertEquals(Result.ABANDONED, ended(play.find(game.id()).orElseThrow()).game().result());
    }

    @Test
    @DisplayName("NG-End.5: a guess after the end gets the ending, also when the game is only in the history")
    void refusesALateGuess() {
        Game game = start(ADA);
        clock.advanceSeconds(60);
        TurnReply atOnce = submit(game, "5174");
        assertEquals(new TurnOutcome.GameOver(), atOnce.outcome());
        assertEquals(Result.ABANDONED, ended(atOnce.state()).game().result());

        play.endExpiredGames();
        TurnReply later = submit(game, "5174");
        assertEquals(new TurnOutcome.GameOver(), later.outcome());
        assertEquals(Result.ABANDONED, ended(later.state()).game().result());
    }

    @Test
    @DisplayName("Robustness: an unknown game is not found, whatever is asked")
    void doesNotFindAnUnknownGame() {
        assertEquals(Optional.empty(), play.find("unknown"));
        assertEquals(Optional.empty(), play.submit("unknown", "1234"));
        assertEquals(Optional.empty(), play.giveUp("unknown"));
    }
}
