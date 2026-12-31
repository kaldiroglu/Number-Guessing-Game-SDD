package dev.kaldiroglu.numbergame.history;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import dev.kaldiroglu.numbergame.game.Answer;
import dev.kaldiroglu.numbergame.game.FinishedGame;
import dev.kaldiroglu.numbergame.game.GameNumber;
import dev.kaldiroglu.numbergame.game.Guess;
import dev.kaldiroglu.numbergame.game.PlayerName;
import dev.kaldiroglu.numbergame.game.Result;
import dev.kaldiroglu.numbergame.game.Turn;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.time.Duration;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class GameHistoryTest {

    private static final PlayerName ADA = new PlayerName("Ada");
    private static final PlayerName GRACE = new PlayerName("Grace");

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

        assertEquals("1", history.bestOf(ADA, 4).orElseThrow().id());
        assertEquals("2", history.bestOfAll(4).orElseThrow().id());
        assertEquals(Optional.empty(), history.bestOf(new PlayerName("Eda"), 4));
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
    @DisplayName("NG-His.2: a damaged letter costs only its own line, also when a player is deleted")
    void survivesADamagedLetter() throws IOException {
        GameHistory history = open();
        history.save(game("1", "Ada", Result.WON, 80));
        history.save(game("2", "Işıl", Result.WON, 80));
        history.save(game("3", "Grace", Result.WON, 80));
        byte[] bytes = Files.readAllBytes(file);
        // The letter ş takes two bytes in the file. The second one is damaged here.
        int damaged = new String(bytes, StandardCharsets.ISO_8859_1).indexOf('\u00c5') + 1;
        bytes[damaged] = 'x';
        Files.write(file, bytes);

        GameHistory reopened = open();
        assertEquals(List.of(ADA, GRACE), reopened.players());
        assertEquals(1, warnings.size());
        assertTrue(warnings.getFirst().contains("line 2"), warnings.getFirst());

        String damagedLine = Files.readString(file, StandardCharsets.ISO_8859_1).lines().toList().get(1);
        reopened.deleteGamesOf(ADA);
        assertEquals(damagedLine, Files.readString(file, StandardCharsets.ISO_8859_1).lines().toList().getFirst());
        assertEquals(List.of(GRACE), open().players());
    }

    /** Eve's game is damaged: this word in its line has another last letter. Ada's game is not damaged. */
    private GameHistory openWithDamagedWord(String word) throws IOException {
        GameHistory history = open();
        history.save(game("1", "Eve", Result.WON, 70));
        history.save(game("2", "Ada", Result.WON, 80));
        String saved = Files.readString(file);
        String damaged = saved.replaceFirst("\"" + word + "\"", "\"" + word.substring(0, word.length() - 1) + "x\"");
        assertNotEquals(saved, damaged, "The word is not in the file: " + word);
        Files.writeString(file, damaged);
        return open();
    }

    @ParameterizedTest
    @ValueSource(strings = {"id", "player", "date", "secret", "result", "totalMillis", "turns", "guess", "inPlace",
        "misplaced", "millis"})
    @DisplayName("NG-His.2: a line in which one word is damaged is skipped with a warning")
    void skipsALineWithADamagedWord(String word) throws IOException {
        GameHistory reopened = openWithDamagedWord(word);

        assertEquals(1, warnings.size());
        assertTrue(warnings.getFirst().contains("line 1"), warnings.getFirst());
        assertEquals(List.of(ADA), reopened.players());
        assertEquals("2", reopened.bestOfAll(4).orElseThrow().id());
    }

    @Test
    @DisplayName("NG-His.4, NG-Del.1: a game without an id does not disturb the details and the deletion of another one")
    void aDamagedIdCostsOnlyItsOwnGame() throws IOException {
        GameHistory reopened = openWithDamagedWord("id");
        assertEquals(ADA, reopened.find("2").orElseThrow().player());
        assertEquals(Optional.empty(), reopened.find("1"));

        String damagedLine = Files.readAllLines(file).getFirst();
        reopened.deleteGame("2");
        assertEquals(List.of(damagedLine), Files.readAllLines(file));
    }

    @Test
    @DisplayName("NG-His.1: after a save that failed in the middle of a line, the next game is saved")
    void savesAfterHalfALine() throws IOException {
        GameHistory history = open();
        history.save(game("1", "Ada", Result.WON, 80));
        assertTrue(file.toFile().setReadOnly());
        assertThrows(UncheckedIOException.class, () -> history.save(game("2", "Ada", Result.WON, 80)));
        assertTrue(file.toFile().setWritable(true));
        // What a full disk can leave behind.
        Files.writeString(file, "{\"id\":\"2\",\"pla", StandardOpenOption.APPEND);

        history.save(game("3", "Ada", Result.WON, 80));

        assertEquals(List.of("3", "1"), idsOf(open(), ADA));
    }

    @Test
    @DisplayName("NG-His.1: if the host has edited the file and its last line is not complete, the next game is saved")
    void savesAfterTheHostEditedTheFile() throws IOException {
        GameHistory history = open();
        history.save(game("1", "Ada", Result.WON, 80));
        Files.writeString(file, "a note", StandardOpenOption.APPEND);

        history.save(game("2", "Ada", Result.WON, 80));

        assertEquals(List.of("2", "1"), idsOf(open(), ADA));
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

    // ---- Deleting. The games are those of the examples in section 3 of the spec.

    private GameHistory openWithThreeGames() {
        GameHistory history = open();
        history.save(wonGame("ada-3", "Ada", 3));
        history.save(wonGame("grace-4", "Grace", 4));
        history.save(wonGame("ada-5", "Ada", 5));
        return history;
    }

    @Test
    @DisplayName("NG-Del.1, NG-Del.4: one game is deleted, also from the file, and the others stay")
    void deletesOneGame() throws IOException {
        openWithThreeGames().deleteGame("ada-5");

        GameHistory reopened = open();
        assertEquals(List.of("ada-3"), idsOf(reopened, ADA));
        assertEquals(List.of("grace-4"), idsOf(reopened, GRACE));
        assertFalse(Files.readString(file).contains("ada-5"));
    }

    @Test
    @DisplayName("NG-Del.2, NG-Del.4: deleting a player deletes all of that player's games, also after a new start")
    void deletesAPlayer() {
        GameHistory history = openWithThreeGames();
        history.deleteGamesOf(new PlayerName("ADA"));

        for (GameHistory each : List.of(history, open())) {
            assertEquals(List.of(GRACE), each.players());
            assertEquals(List.of(), idsOf(each, ADA));
            assertEquals(List.of("grace-4"), idsOf(each, GRACE));
        }
    }

    @Test
    @DisplayName("NG-Del.5: after a deletion the next best game takes the place of a deleted record")
    void findsTheRecordsAgain() {
        GameHistory history = openWithThreeGames();
        assertEquals("ada-3", history.bestOfAll(4).orElseThrow().id());

        history.deleteGame("ada-3");
        assertEquals("ada-5", history.bestOf(ADA, 4).orElseThrow().id());
        assertEquals("grace-4", history.bestOfAll(4).orElseThrow().id());

        history.deleteGame("ada-5");
        history.deleteGame("grace-4");
        assertEquals(Optional.empty(), history.bestOfAll(4));
    }

    @Test
    @DisplayName("NG-Del.7: if the new file cannot be written, nothing is deleted")
    void keepsEverythingIfWritingFails() throws IOException {
        GameHistory history = openWithThreeGames();
        String before = Files.readString(file);
        // A folder with this name makes it impossible to write the file.
        Files.createDirectories(newFile().resolve("in the way"));

        assertThrows(UncheckedIOException.class, () -> history.deleteGamesOf(ADA));

        assertEquals(before, Files.readString(file));
        assertEquals(List.of("ada-5", "ada-3"), idsOf(history, ADA));
    }

    @Test
    @DisplayName("NG-Del.7: a half-written new file from an interrupted deletion does no harm")
    void ignoresAHalfWrittenNewFile() throws IOException {
        openWithThreeGames();
        Files.writeString(newFile(), "{\"id\":\"grace-4\",\"pla");

        GameHistory reopened = open();
        assertEquals(List.of("ada-5", "ada-3"), idsOf(reopened, ADA));
        assertEquals(List.of("grace-4"), idsOf(reopened, GRACE));
        assertEquals(List.of(), warnings);

        reopened.deleteGame("ada-5");
        assertEquals(List.of("ada-3"), idsOf(open(), ADA));
        assertFalse(Files.exists(newFile()));
    }

    @Test
    @DisplayName("NG-Del.7: a line that cannot be read is kept, and games can still be saved after it")
    void keepsALineItCannotRead() throws IOException {
        openWithThreeGames();
        Files.writeString(file, "not a complete ga", StandardOpenOption.APPEND);

        GameHistory history = open();
        history.deleteGamesOf(ADA);
        history.save(wonGame("grace-2", "Grace", 2));

        assertTrue(Files.readString(file).contains("not a complete ga\n"));
        assertEquals(List.of("grace-2", "grace-4"), idsOf(open(), GRACE));
        assertEquals(List.of(), idsOf(open(), ADA));
    }

    @Test
    @DisplayName("NG-Del.8: deleting what is already gone changes nothing")
    void deletesNothingTwice() throws IOException {
        GameHistory history = openWithThreeGames();
        history.deleteGame("ada-5");
        String before = Files.readString(file);

        history.deleteGame("ada-5");
        history.deleteGamesOf(new PlayerName("Eda"));

        assertEquals(before, Files.readString(file));
        assertEquals(List.of("ada-3"), idsOf(history, ADA));
    }

    @Test
    @DisplayName("NG-Del.7, NG-Mul.1: games that end during a deletion are not lost")
    void savesGamesDuringDeletions() throws InterruptedException {
        GameHistory history = open();
        for (int i = 0; i < 50; i++) {
            history.save(wonGame("ada-" + i, "Ada", 3));
        }
        List<Thread> threads = new ArrayList<>();
        for (int i = 0; i < 50; i++) {
            String number = String.valueOf(i);
            threads.add(Thread.startVirtualThread(() -> history.deleteGame("ada-" + number)));
            threads.add(Thread.startVirtualThread(() -> history.save(wonGame("grace-" + number, "Grace", 4))));
        }
        for (Thread thread : threads) {
            thread.join();
        }

        GameHistory reopened = open();
        assertEquals(List.of(), idsOf(reopened, ADA));
        assertEquals(50, reopened.gamesOf(GRACE).size());
        assertEquals(List.of(), warnings);
    }

    // ---- The number of digits (version 4)

    @Test
    @DisplayName("NG-His.2, NG-Start.7: games with 2, 3, 4 and 5 digits are complete after a new start")
    void keepsGamesWithEveryNumberOfDigits() {
        List<FinishedGame> games = List.of(wonWith("52", "Ada"), wonWith("517", "Ada"), wonWith("5174", "Ada"),
                wonWith("51740", "Ada"));
        GameHistory history = open();
        games.forEach(history::save);

        assertEquals(games.reversed(), open().gamesOf(ADA));
        assertEquals(List.of(), warnings);
    }

    @Test
    @DisplayName("NG-Rec.1, NG-Rec.4: a win with 2 digits changes no record with 4 digits, and there is none with 5")
    void keepsTheRecordsApart() {
        GameHistory history = open();
        history.save(wonGame("ada-5", "Ada", 5));
        history.save(wonGame("grace-4", "Grace", 4));
        history.save(wonWith("52", "Ada"));

        for (GameHistory each : List.of(history, open())) {
            assertEquals("ada-5", each.bestOf(ADA, 4).orElseThrow().id());
            assertEquals("grace-4", each.bestOfAll(4).orElseThrow().id());
            assertEquals("Ada-52", each.bestOf(ADA, 2).orElseThrow().id());
            assertEquals("Ada-52", each.bestOfAll(2).orElseThrow().id());
            assertEquals(Optional.empty(), each.bestOf(GRACE, 2));
            assertEquals(Optional.empty(), each.bestOfAll(5));
        }
    }

    @Test
    @DisplayName("NG-Del.5, NG-Rec.4: after the only win with 2 digits is deleted, the record with 4 digits stays")
    void deletesTheRecordOfOneNumberOfDigits() {
        GameHistory history = open();
        history.save(wonGame("ada-5", "Ada", 5));
        history.save(wonWith("52", "Ada"));

        history.deleteGame("Ada-52");

        assertEquals(Optional.empty(), history.bestOfAll(2));
        assertEquals("ada-5", history.bestOfAll(4).orElseThrow().id());
    }

    @Test
    @DisplayName("NG-Rec.4: a game saved by version 3 is read as before and counts for 4 digits")
    void readsAGameOfVersion3() throws IOException {
        Files.createDirectories(file.getParent());
        Files.writeString(file, """
                {"id":"old","player":"Ada","date":"2026-12-28","secret":"5174","result":"WON","totalMillis":74000,\
                "turns":[{"guess":"1234","inPlace":1,"misplaced":1,"millis":43000},\
                {"guess":"5174","inPlace":4,"misplaced":0,"millis":31000}]}
                """);

        GameHistory history = open();

        assertEquals(List.of(), warnings);
        assertEquals("old", history.bestOf(ADA, 4).orElseThrow().id());
        assertEquals(2, history.bestOfAll(4).orElseThrow().tries());
        assertEquals(Optional.empty(), history.bestOfAll(2));
    }

    @Test
    @DisplayName("NG-His.2: a line in which a guess and the secret have different numbers of digits is skipped")
    void skipsAGameWithDifferentNumbersOfDigits() throws IOException {
        GameHistory history = open();
        history.save(game("1", "Ada", Result.WON, 80));
        history.save(game("2", "Ada", Result.WON, 80));
        Files.writeString(file, Files.readString(file).replaceFirst("\"guess\":\"6890\"", "\"guess\":\"68\""));

        assertEquals(List.of("2"), idsOf(open(), ADA));
        assertEquals(1, warnings.size());
        assertTrue(warnings.getFirst().contains("line 1"), warnings.getFirst());
    }

    /** A game won with the first guess. Its id is made from the player and the secret, for example Ada-52. */
    private static FinishedGame wonWith(String secret, String player) {
        GameNumber number = new GameNumber(secret);
        return new FinishedGame(player + "-" + secret, new PlayerName(player), LocalDate.of(2026, 12, 29), number,
                Result.WON, Duration.ofSeconds(9),
                List.of(new Guess(number, new Answer(secret.length(), 0), Duration.ofSeconds(9))));
    }

    private Path newFile() {
        return file.resolveSibling("games.jsonl.new");
    }

    private static List<String> idsOf(GameHistory history, PlayerName player) {
        return history.gamesOf(player).stream().map(FinishedGame::id).toList();
    }

    private static FinishedGame wonGame(String id, String player, int tries) {
        List<Turn> turns = new ArrayList<>(Collections.nCopies(tries - 1,
                new Guess(new GameNumber("1234"), new Answer(1, 1), Duration.ofSeconds(10))));
        turns.add(new Guess(new GameNumber("5174"), new Answer(4, 0), Duration.ofSeconds(10)));
        return new FinishedGame(id, new PlayerName(player), LocalDate.of(2026, 12, 28),
                new GameNumber("5174"), Result.WON, Duration.ofSeconds(10L * tries), turns);
    }

    private static FinishedGame game(String id, String player, Result result, int seconds) {
        return new FinishedGame(id, new PlayerName(player), LocalDate.of(2026, 12, 27),
                new GameNumber("5174"), result, Duration.ofSeconds(seconds), List.of(
                        new Guess(new GameNumber("1234"), new Answer(1, 1), Duration.ofMillis(18_250)),
                        new Guess(new GameNumber("6890"), new Answer(0, 0), Duration.ofSeconds(25))));
    }
}
