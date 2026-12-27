package dev.kaldiroglu.numbergame.history;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import dev.kaldiroglu.numbergame.game.Answer;
import dev.kaldiroglu.numbergame.game.FinishedGame;
import dev.kaldiroglu.numbergame.game.GameNumber;
import dev.kaldiroglu.numbergame.game.PlayerName;
import dev.kaldiroglu.numbergame.game.Result;
import dev.kaldiroglu.numbergame.game.Turn;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.time.Duration;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class GameHistoryTest {

    private static final PlayerName ADA = new PlayerName("Ada");

    @TempDir
    private Path folder;
    private Path file;
    private final List<String> warnings = new ArrayList<>();

    @BeforeEach
    void chooseFile() {
        file = folder.resolve("saved").resolve("games.jsonl");
    }

    private GameHistory open() {
        return new GameHistory(file, warnings::add);
    }

    @Test
    @DisplayName("NG-His.1, NG-His.2: a saved game is complete after the program starts again")
    void keepsGamesAfterARestart() {
        FinishedGame game = game("1", "Işıl", Result.WON, 74);
        open().save(game);

        assertEquals(List.of(game), open().gamesOf(new PlayerName("Işıl")));
        assertEquals(List.of(), warnings);
    }

    @Test
    @DisplayName("NG-His.1: games that were not won are saved too")
    void savesEveryResult() {
        GameHistory history = open();
        history.save(game("1", "Ada", Result.GIVEN_UP, 10));
        history.save(game("2", "Ada", Result.ABANDONED, 60));

        assertEquals(List.of(Result.ABANDONED, Result.GIVEN_UP),
                open().gamesOf(ADA).stream().map(FinishedGame::result).toList());
    }

    @Test
    @DisplayName("NG-His.3: a player's list has only that player's games, newest first")
    void listsOnePlayersGames() {
        GameHistory history = open();
        history.save(game("1", "Ada", Result.WON, 10));
        history.save(game("2", "Grace", Result.WON, 10));
        history.save(game("3", "ADA", Result.WON, 10));

        assertEquals(List.of("3", "1"), history.gamesOf(ADA).stream().map(FinishedGame::id).toList());
    }

    @Test
    @DisplayName("NG-His.4: one game can be found with its guesses, answers and times")
    void findsOneGame() {
        GameHistory history = open();
        FinishedGame game = game("1", "Ada", Result.WON, 74);
        history.save(game);

        assertEquals(Optional.of(game), history.find("1"));
        assertEquals(Optional.empty(), history.find("2"));
    }

    @Test
    @DisplayName("NG-Rec.1: the best game of one player and of all players")
    void findsTheRecords() {
        GameHistory history = open();
        history.save(game("1", "Ada", Result.WON, 80));
        history.save(game("2", "Grace", Result.WON, 70));

        assertEquals("1", history.bestOf(ADA).orElseThrow().id());
        assertEquals("2", history.bestOfAll().orElseThrow().id());
        assertEquals(Optional.empty(), history.bestOf(new PlayerName("Eda")));
    }

    @Test
    @DisplayName("NG-Adm.3, NG-Start.3: every player is listed once, with the spelling used first")
    void listsThePlayers() {
        GameHistory history = open();
        history.save(game("1", "Ada", Result.WON, 80));
        history.save(game("2", "Grace", Result.WON, 70));
        history.save(game("3", "ada", Result.WON, 70));

        assertEquals(List.of(ADA, new PlayerName("Grace")), history.players());
        assertEquals(ADA, history.knownAs(new PlayerName("aDa")));
        assertEquals(new PlayerName("Eda"), history.knownAs(new PlayerName("Eda")));
    }

    @Test
    @DisplayName("NG-His.2: an incomplete last line is reported, and later games are still saved")
    void survivesAnIncompleteLine() throws IOException {
        open().save(game("1", "Ada", Result.WON, 80));
        Files.writeString(file, "{\"id\":\"2\",\"pla", StandardOpenOption.APPEND);

        GameHistory reopened = open();
        reopened.save(game("3", "Ada", Result.WON, 80));

        assertEquals(1, warnings.size());
        assertTrue(warnings.getFirst().contains("line 2"), warnings.getFirst());
        assertEquals(List.of("3", "1"), open().gamesOf(ADA).stream().map(FinishedGame::id).toList());
    }

    @Test
    @DisplayName("NG-Lang.5: the file holds the kind of result, not a word in one language")
    void savesNoTranslatedText() throws IOException {
        open().save(game("1", "Ada", Result.GIVEN_UP, 80));

        String text = Files.readString(file);
        assertTrue(text.contains("\"GIVEN_UP\""), text);
        assertFalse(text.contains("Given up"), text);
        assertEquals(1, text.lines().count());
    }

    @Test
    @DisplayName("NG-Mul.1: games that end at the same time are all saved")
    void savesGamesFromSeveralThreads() throws InterruptedException {
        GameHistory history = open();
        List<Thread> threads = new ArrayList<>();
        for (int i = 0; i < 50; i++) {
            FinishedGame game = game("game-" + i, "Ada", Result.WON, 80);
            threads.add(Thread.startVirtualThread(() -> history.save(game)));
        }
        for (Thread thread : threads) {
            thread.join();
        }

        assertEquals(50, open().gamesOf(ADA).size());
        assertEquals(List.of(), warnings);
    }

    private static FinishedGame game(String id, String player, Result result, int seconds) {
        return new FinishedGame(id, new PlayerName(player), LocalDate.of(2026, 12, 27),
                new GameNumber("5174"), result, Duration.ofSeconds(seconds), List.of(
                        new Turn(new GameNumber("1234"), new Answer(1, 1), Duration.ofMillis(18_250)),
                        new Turn(new GameNumber("6890"), new Answer(0, 0), Duration.ofSeconds(25))));
    }
}
