package dev.kaldiroglu.numbergame.web;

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
import java.nio.file.Path;
import java.time.Duration;
import java.util.List;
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
        games = new GamesInProgress(history, new TestClock(), () -> new GameNumber("5174"));
    }

    private Game startGame() {
        return games.start(ADA, Duration.ofSeconds(60));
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
    @DisplayName("NG-Del.1: a game that is deleted right after its end does not come back")
    void doesNotSaveADeletedGameAgain() {
        Game game = startGame();
        game.giveUp();
        history.deleteGame(game.id());
        games.endExpiredGames();

        assertEquals(List.of(), history.gamesOf(ADA).stream().map(FinishedGame::id).toList());
    }
}
