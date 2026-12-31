package dev.kaldiroglu.numbergame.play;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import dev.kaldiroglu.numbergame.TestClock;
import dev.kaldiroglu.numbergame.game.FinishedGame;
import dev.kaldiroglu.numbergame.game.Game;
import dev.kaldiroglu.numbergame.game.GameNumber;
import dev.kaldiroglu.numbergame.game.PlayerName;
import dev.kaldiroglu.numbergame.game.Result;
import dev.kaldiroglu.numbergame.history.GameHistory;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class GamesInProgressTest {

    private static final PlayerName ADA = new PlayerName("Ada");

    @TempDir
    private Path folder;
    private GameHistory history;
    private GamesInProgress games;

    @BeforeEach
    void open() {
        history = new GameHistory(folder.resolve("games.jsonl"), warning -> { });
        games = new GamesInProgress(history, new TestClock(), numberOfDigits -> new GameNumber("5174"), false);
    }

    private Game startGame() {
        return games.start(ADA, 4, Duration.ofSeconds(60));
    }

    @Test
    @DisplayName("NG-His.1: a game that cannot be saved at once is saved later, and only once")
    void savesLater() {
        startGame().giveUp();
        File file = folder.resolve("games.jsonl").toFile();
        assertTrue(file.setReadOnly());

        Game game = startGame();
        game.giveUp();
        games.endExpiredGames();
        assertEquals(Result.GIVEN_UP, games.find(game.id()).orElseThrow().finished().orElseThrow().result());
        assertEquals(1, history.gamesOf(ADA).size());

        assertTrue(file.setWritable(true));
        games.endExpiredGames();
        games.endExpiredGames();
        assertEquals(2, history.gamesOf(ADA).size());
        assertEquals(game.id(), history.gamesOf(ADA).getFirst().id());
        assertTrue(games.find(game.id()).isEmpty());
    }

    @Test
    @DisplayName("NG-Start.10, NG-End.6: a game without a time limit can still be played after 30 days")
    void keepsAGameWithoutATimeLimit() {
        TestClock clock = new TestClock();
        games = new GamesInProgress(history, clock, numberOfDigits -> new GameNumber("5174"), false);
        Game game = games.start(ADA, 4, Game.NO_TIME_LIMIT);
        clock.advanceSeconds(30L * 24 * 60 * 60);
        games.endExpiredGames();

        assertEquals(Optional.of(game), games.find(game.id()));
        assertEquals(List.of(), history.gamesOf(ADA));
    }

    @Test
    @DisplayName("NG-Show.4: with the flag, no result changes the file with the saved games")
    void savesNothingInALesson() throws IOException {
        startGame().giveUp();
        byte[] before = Files.readAllBytes(folder.resolve("games.jsonl"));

        TestClock clock = new TestClock();
        games = new GamesInProgress(history, clock, numberOfDigits -> new GameNumber("5174"), true);
        Game won = startGame();
        won.submit("5174");
        Game givenUp = startGame();
        givenUp.giveUp();
        Game abandoned = startGame();
        clock.advanceSeconds(60);
        games.endExpiredGames();
        games.endExpiredGames();

        assertEquals(List.of(Result.WON, Result.GIVEN_UP, Result.ABANDONED),
                Stream.of(won, givenUp, abandoned).map(game -> game.finished().orElseThrow().result()).toList());
        assertArrayEquals(before, Files.readAllBytes(folder.resolve("games.jsonl")));
        assertEquals(1, history.gamesOf(ADA).size());
    }

    @Test
    @DisplayName("NG-End.4, D32: in a lesson, an ended game can still be shown for 10 minutes, and not longer")
    void keepsAnEndedLessonGameForAWhile() {
        TestClock clock = new TestClock();
        games = new GamesInProgress(history, clock, numberOfDigits -> new GameNumber("5174"), true);
        Game givenUp = startGame();
        Game abandoned = startGame();
        clock.advanceSeconds(60);
        givenUp.giveUp();
        games.endExpiredGames();
        assertEquals(List.of(true, true), canBeShown(givenUp, abandoned));

        clock.advanceSeconds(10 * 60 - 1);
        games.endExpiredGames();
        assertEquals(List.of(true, true), canBeShown(givenUp, abandoned));

        clock.advanceSeconds(1);
        games.endExpiredGames();
        assertEquals(List.of(false, false), canBeShown(givenUp, abandoned));
        assertEquals(List.of(), history.gamesOf(ADA));
    }

    private List<Boolean> canBeShown(Game... ended) {
        return Stream.of(ended).map(game -> games.find(game.id()).isPresent()).toList();
    }

    @Test
    @DisplayName("NG-Del.1: a game that is deleted right after its end does not come back")
    void doesNotSaveADeletedGameAgain() {
        Game game = startGame();
        game.giveUp();
        history.deleteGame(game.id());
        games.endExpiredGames();

        assertEquals(List.of(), history.gamesOf(ADA).stream().map(FinishedGame::id).toList());
    }
}
