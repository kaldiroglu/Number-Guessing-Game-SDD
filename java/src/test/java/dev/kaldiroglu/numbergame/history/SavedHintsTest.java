package dev.kaldiroglu.numbergame.history;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import dev.kaldiroglu.numbergame.game.Answer;
import dev.kaldiroglu.numbergame.game.FinishedGame;
import dev.kaldiroglu.numbergame.game.GameNumber;
import dev.kaldiroglu.numbergame.game.Guess;
import dev.kaldiroglu.numbergame.game.Hint;
import dev.kaldiroglu.numbergame.game.PlayerName;
import dev.kaldiroglu.numbergame.game.Question;
import dev.kaldiroglu.numbergame.game.Result;
import dev.kaldiroglu.numbergame.game.Turn;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

/** How the hints are saved, and what this means for files from other versions. */
class SavedHintsTest {

    private static final PlayerName ADA = new PlayerName("Ada");
    private static final Turn GUESS = new Guess(new GameNumber("1234"), new Answer(1, 1), Duration.ofMillis(18_250));
    private static final Turn TRUE_HINT = new Hint(new Question("__7_"), true, Duration.ofSeconds(9));
    private static final Turn FALSE_HINT = new Hint(new Question("7___"), false, Duration.ofSeconds(4));
    private static final Turn WIN = new Guess(new GameNumber("5174"), new Answer(4, 0), Duration.ofSeconds(5));

    /** A line exactly as version 4 wrote it. */
    private static final String LINE_OF_VERSION_4 = """
            {"id":"old","player":"Ada","date":"2026-12-31","secret":"5174","result":"WON","totalMillis":23250,\
            "turns":[{"guess":"1234","inPlace":1,"misplaced":1,"millis":18250},\
            {"guess":"5174","inPlace":4,"misplaced":0,"millis":5000}]}
            """;

    @TempDir
    private Path folder;
    private final List<String> warnings = new ArrayList<>();

    private Path file() {
        return folder.resolve("games.jsonl");
    }

    private GameHistory open() {
        return new GameHistory(file(), warnings::add);
    }

    private static FinishedGame game(String id, Turn... turns) {
        Duration total = List.of(turns).stream().map(Turn::timeTaken).reduce(Duration.ZERO, Duration::plus);
        return new FinishedGame(id, ADA, LocalDate.of(2026, 12, 31), new GameNumber("5174"), Result.WON, total,
                List.of(turns));
    }

    @Test
    @DisplayName("NG-Hint.9, NG-His.1, NG-His.2: a game with guesses and hints is complete after a new start")
    void keepsTheHints() {
        FinishedGame game = game("1", GUESS, TRUE_HINT, FALSE_HINT, WIN);
        open().save(game);

        assertEquals(List.of(game), open().gamesOf(ADA));
        assertEquals(List.of(), warnings);
    }

    @Test
    @DisplayName("NG-Hint.9: a hint is saved among the guesses, in the form that plan 11 describes")
    void hasTheFormOfThePlan() throws IOException {
        open().save(game("1", TRUE_HINT, WIN));

        String line = Files.readString(file());
        assertTrue(line.contains("[{\"guess\":\"__7_\",\"hint\":true,\"millis\":9000},{\"guess\":\"5174\","), line);
    }

    @Test
    @DisplayName("NG-His.1: a game without hints is saved in the same form as in version 4, letter by letter")
    void savesGamesWithoutHintsAsBefore() throws IOException {
        open().save(game("old", GUESS, WIN));

        assertEquals(LINE_OF_VERSION_4, Files.readString(file()));
    }

    @Test
    @DisplayName("NG-His.2: a game saved by version 4 is read as before")
    void readsAFileOfVersion4() throws IOException {
        Files.writeString(file(), LINE_OF_VERSION_4);

        assertEquals(List.of(game("old", GUESS, WIN)), open().gamesOf(ADA));
        assertEquals(List.of(), warnings);
    }

    @Test
    @DisplayName("NG-Hint.9, NG-Del.1: a game with hints can be deleted, and another one with hints stays")
    void deletesOneGameWithHints() {
        GameHistory history = open();
        history.save(game("1", TRUE_HINT, WIN));
        history.save(game("2", FALSE_HINT, WIN));
        history.deleteGame("1");

        assertEquals(List.of(game("2", FALSE_HINT, WIN)), open().gamesOf(ADA));
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "{\"guess\":\"__7_\",\"millis\":5000}",
        "{\"guess\":\"__7_\",\"hint\":null,\"millis\":5000}",
        "{\"guess\":\"__7_\",\"hint\":\"maybe\",\"millis\":5000}",
        "{\"guess\":\"__7_\",\"inPlace\":1,\"misplaced\":0,\"millis\":5000}",
        "{\"guess\":\"_17_\",\"hint\":true,\"millis\":5000}",
        "{\"guess\":\"____\",\"hint\":true,\"millis\":5000}",
        "{\"guess\":\"__7\",\"hint\":true,\"millis\":5000}",
        "{\"guess\":\"__7_\",\"hint\":true}",
        "{\"guess\":\"1234\",\"hint\":true,\"millis\":5000}",
        "{\"guess\":\"1234\",\"millis\":5000}",
        "{\"guess\":\"1234\",\"inPlace\":1,\"millis\":5000}"})
    @DisplayName("NG-His.2: a damaged turn costs only its own line, and the game with a hint before it is read")
    void skipsADamagedTurn(String damagedTurn) throws IOException {
        open().save(game("1", TRUE_HINT, WIN));
        String damagedLine = LINE_OF_VERSION_4.replaceFirst("\\{\"guess\":\"1234\"[^}]*}", damagedTurn);
        assertTrue(damagedLine.contains(damagedTurn));
        Files.writeString(file(), Files.readString(file()) + damagedLine);

        assertEquals(List.of(game("1", TRUE_HINT, WIN)), open().gamesOf(ADA));
        assertEquals(1, warnings.size());
        assertTrue(warnings.getFirst().contains("line 2"), warnings.getFirst());
    }
}
