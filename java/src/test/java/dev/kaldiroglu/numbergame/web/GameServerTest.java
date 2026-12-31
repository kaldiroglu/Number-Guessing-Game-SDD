package dev.kaldiroglu.numbergame.web;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import dev.kaldiroglu.numbergame.FreePort;
import dev.kaldiroglu.numbergame.TestClock;
import dev.kaldiroglu.numbergame.admin.AdminPassword;
import dev.kaldiroglu.numbergame.game.FinishedGame;
import dev.kaldiroglu.numbergame.game.GameNumber;
import dev.kaldiroglu.numbergame.game.Guess;
import dev.kaldiroglu.numbergame.game.PlayerName;
import dev.kaldiroglu.numbergame.game.Result;
import dev.kaldiroglu.numbergame.game.Turn;
import dev.kaldiroglu.numbergame.history.GameHistory;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.BindException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.function.IntFunction;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Starts the real server and talks to it over HTTP, as a browser does. */
class GameServerTest {

    private static final String PASSWORD = "first-secret";

    private record Reply(int status, JsonNode body, String text, String cookie) {
        String error() {
            return body.get("error").asString();
        }
    }

    @TempDir
    private Path folder;
    private final TestClock clock = new TestClock();
    private final HttpClient browser = HttpClient.newHttpClient();
    private GameHistory history;
    private AdminPassword password;
    private GameServer server;

    private static GameNumber secretWith(int numberOfDigits) {
        return new GameNumber(List.of("52", "517", "5174", "51740").get(numberOfDigits - 2));
    }

    @BeforeEach
    void start() throws Exception {
        history = new GameHistory(folder.resolve("games.jsonl"), warning -> { });
        password = new AdminPassword(folder.resolve("admin.json"));
        startServer(GameServerTest::secretWith);
    }

    private void startServer(IntFunction<GameNumber> secrets) {
        try {
            server = new GameServer(FreePort.find(), history, password, clock, secrets, false);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
        server.start();
    }

    @AfterEach
    void stop() {
        server.stop();
        browser.close();
    }

    // ---- Starting a game

    @Test
    @DisplayName("NG-Start.1: a game starts with a name and a time limit, and no password")
    void startsAGame() {
        Reply reply = post("/api/games", """
                {"name": " Ada ", "timeLimitSeconds": 60, "numberOfDigits": 4}""");

        assertEquals(201, reply.status());
        assertEquals("Ada", reply.body().get("player").asString());
        assertFalse(reply.body().get("id").asString().isEmpty());
    }

    @ParameterizedTest
    @ValueSource(strings = {"0", "10", "601", "1000000", "3000000000", "9007199254740991", "99999999999999999999999999"})
    @DisplayName("NG-Start.4, NG-Start.11: the time limit can be 0, or any whole number from 10")
    void acceptsTheAllowedTimeLimits(String seconds) {
        assertEquals(201, startWithTimeLimit(seconds).status());
    }

    @ParameterizedTest
    @ValueSource(strings = {"-99999999999999999999999999", "-1", "1", "9", "60.5", "\"60\"", "null"})
    @DisplayName("NG-Start.5: any other time limit is refused")
    void refusesOtherTimeLimits(String seconds) {
        Reply reply = startWithTimeLimit(seconds);

        assertEquals(400, reply.status());
        assertEquals("TIME_LIMIT", reply.error());
    }

    @Test
    @DisplayName("NG-Start.5: a request without a time limit is refused, and does not mean \"no time limit\"")
    void refusesAMissingTimeLimit() {
        assertEquals("TIME_LIMIT", post("/api/games", "{\"name\":\"Ada\",\"numberOfDigits\":4}").error());
    }

    @Test
    @DisplayName("NG-Start.4, NG-Start.11: a time limit of 3 years is not made shorter")
    void keepsALongTimeLimit() {
        long threeYears = 3L * 365 * 24 * 60 * 60;
        String id = startWithTimeLimit("" + threeYears).body().get("id").asString();
        clock.advanceSeconds(threeYears - 1);
        assertFalse(get("/api/games/" + id).body().has("result"));

        clock.advanceSeconds(1);
        assertEquals("ABANDONED", get("/api/games/" + id).body().get("result").asString());
    }

    private Reply startWithTimeLimit(String seconds) {
        return post("/api/games",
                "{\"name\":\"Ada\",\"numberOfDigits\":4,\"timeLimitSeconds\":" + seconds + "}");
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "   ", "1234567890123456789012345678901"})
    @DisplayName("NG-Start.2: an empty or too long name is refused")
    void refusesWrongNames(String name) {
        Reply reply = post("/api/games", "{\"name\":\"" + name + "\",\"timeLimitSeconds\":60,\"numberOfDigits\":4}");

        assertEquals(400, reply.status());
        assertEquals("NAME_LENGTH", reply.error());
    }

    @Test
    @DisplayName("NG-Start.2, D30: a name with terminal commands is refused")
    void refusesANameWithTerminalCommands() {
        // JSON writes the invisible character ESC as \\u001b. The rest means: one line up, erase the line.
        Reply reply = post("/api/games", """
                {"name": "\\u001b[1A\\u001b[2KBob", "timeLimitSeconds": 60, "numberOfDigits": 4}""");

        assertEquals(400, reply.status());
        assertEquals("NAME_LENGTH", reply.error());
    }

    @Test
    @DisplayName("NG-Start.3: a player keeps the spelling used first")
    void keepsTheFirstSpelling() {
        win(startGame("Ada"));

        Reply reply = post("/api/games", """
                {"name": "ADA", "timeLimitSeconds": 60, "numberOfDigits": 4}""");

        assertEquals("Ada", reply.body().get("player").asString());
    }

    @Test
    @DisplayName("NG-Rec.1, NG-Rec.3: a new game comes with both records, or without them if there are none")
    void showsTheRecords() {
        Reply before = post("/api/games", """
                {"name": "Ada", "timeLimitSeconds": 60, "numberOfDigits": 4}""");
        assertFalse(before.body().has("yourBest"));
        assertFalse(before.body().has("bestOfAll"));

        String grace = startGame("Grace");
        clock.advanceSeconds(12);
        win(grace);
        Reply after = post("/api/games", """
                {"name": "Ada", "timeLimitSeconds": 60, "numberOfDigits": 4}""");
        assertFalse(after.body().has("yourBest"));
        assertEquals("Grace", after.body().get("bestOfAll").get("player").asString());
        assertEquals(1, after.body().get("bestOfAll").get("tries").asInt());
        assertEquals(12_000, after.body().get("bestOfAll").get("totalMillis").asLong());
    }

    // ---- The number of digits (version 4)

    @ParameterizedTest(name = "{0} digits")
    @CsvSource({"2, 52, 51", "3, 517, 518", "4, 5174, 5173", "5, 51740, 51743"})
    @DisplayName("NG-Start.7, NG-Start.9: a game has the number of digits that the player chose, from start to end")
    void playsWithTheChosenNumberOfDigits(int numberOfDigits, String secret, String otherGuess) {
        Reply started = start("Ada", String.valueOf(numberOfDigits));
        assertEquals(201, started.status());
        String id = started.body().get("id").asString();

        assertEquals("WRONG_NUMBER_OF_DIGITS", guess(id, secret + "9").error());
        assertFalse(guess(id, otherGuess).body().has("result"));
        Reply won = guess(id, secret);
        assertEquals("WON", won.body().path("result").asString(""));
        assertEquals(secret, won.body().path("secret").asString(""));
        assertEquals(2, won.body().path("tries").asInt());
    }

    @ParameterizedTest(name = "{0}")
    @ValueSource(strings = {"1", "6", "0", "-4", "4.5", "\"4\"", "null", "true", "4294967300", ""})
    @DisplayName("NG-Start.9: any other number of digits, or none, is refused, and no game starts")
    void refusesOtherNumbersOfDigits(String numberOfDigits) {
        List<Integer> chosenSecrets = new ArrayList<>();
        server.stop();
        startServer(digits -> {
            chosenSecrets.add(digits);
            return secretWith(4);
        });
        Reply reply = start("Ada", numberOfDigits);

        assertEquals(400, reply.status());
        assertEquals("NUMBER_OF_DIGITS", reply.error());
        assertEquals(List.of(), chosenSecrets);
    }

    @Test
    @DisplayName("NG-Rec.4, NG-Rec.1: a new game comes with the records for its number of digits")
    void showsTheRecordsForTheChosenNumberOfDigits() {
        win(startGame("Ada"));
        String easy = start("Grace", "2").body().get("id").asString();
        guess(easy, "51");
        guess(easy, "52");

        JsonNode withTwo = start("Grace", "2").body();
        assertEquals("Grace", withTwo.path("bestOfAll").path("player").asString(""));
        assertEquals(2, withTwo.path("yourBest").path("tries").asInt());
        JsonNode withFour = start("Grace", "4").body();
        assertEquals("Ada", withFour.path("bestOfAll").path("player").asString(""));
        assertFalse(withFour.has("yourBest"));
        JsonNode withFive = start("Grace", "5").body();
        assertFalse(withFive.has("bestOfAll"));
        assertFalse(withFive.has("yourBest"));
    }

    @Test
    @DisplayName("NG-End.2, NG-Rec.4: the first win with a number of digits is the best one, whatever was won before")
    void comparesAWinOnlyWithTheSameNumberOfDigits() {
        win(startGame("Ada"));
        String id = start("Ada", "5").body().get("id").asString();
        guess(id, "51743");
        guess(id, "51740");

        // The page may also ask for the ending later. The answer must be the same.
        for (Reply reply : List.of(get("/api/games/" + id), guess(id, "51740"))) {
            assertTrue(reply.body().path("bestSoFar").asBoolean(), reply.text());
            assertEquals(2, reply.body().path("yourBest").path("tries").asInt());
            assertEquals(2, reply.body().path("bestOfAll").path("tries").asInt());
        }
    }

    /** Asks for a game. The number of digits is written as it is into the JSON; an empty one is left out. */
    private Reply start(String name, String numberOfDigits) {
        String choice = numberOfDigits.isEmpty() ? "" : ",\"numberOfDigits\":" + numberOfDigits;
        return post("/api/games", "{\"name\":\"" + name + "\",\"timeLimitSeconds\":60" + choice + "}");
    }

    // ---- Playing

    @Test
    @DisplayName("NG-Gue.5, NG-Ans.1: a guess is answered, and earlier guesses stay in the reply")
    void answersGuesses() {
        String id = startGame("Ada");
        guess(id, "1234");
        Reply reply = guess(id, "6890");

        assertEquals(200, reply.status());
        assertEquals(List.of("1234 +1 -1", "6890 0"), turnsOf(reply));
        assertFalse(reply.body().has("result"));
    }

    @ParameterizedTest(name = "{0} gives {1}")
    @CsvSource({"123, WRONG_NUMBER_OF_DIGITS", "0123, STARTS_WITH_ZERO", "1123, REPEATED_DIGIT"})
    @DisplayName("NG-Gue.2: an invalid guess is explained and does not count")
    void explainsInvalidGuesses(String input, String expected) {
        String id = startGame("Ada");
        Reply reply = guess(id, input);

        assertEquals(400, reply.status());
        assertEquals(expected, reply.error());
        assertEquals(List.of(), turnsOf(get("/api/games/" + id)));
    }

    // ---- Asking about one digit

    private Reply ask(String id, String question) {
        return post("/api/games/" + id + "/questions", "{\"question\":\"" + question + "\"}");
    }

    @Test
    @DisplayName("NG-Hint.8, NG-Hint.2, NG-Hint.4: the program answers a question, and it counts as a try")
    void answersAQuestion() {
        String id = startGame("Ada");
        guess(id, "1234");
        clock.advanceSeconds(9);
        Reply reply = ask(id, "__7_");

        assertEquals(200, reply.status());
        assertEquals(2, reply.body().get("tries").asInt());
        assertEquals("{\"guess\":\"__7_\",\"hint\":true,\"millis\":9000}", reply.body().get("turns").get(1).toString());
        assertEquals("{\"guess\":\"1234\",\"answer\":\"+1 -1\",\"millis\":0}", reply.body().get("turns").get(0).toString());
        assertFalse(reply.body().has("result"));
    }

    @Test
    @DisplayName("NG-Hint.3: the reply is the same for a digit in another place and for one that is not in the secret")
    void saysNothingAboutOtherPlaces() {
        String elsewhere = ask(startGame("Ada"), "7___").text();
        String nowhere = ask(startGame("Ada"), "6___").text();

        assertTrue(elsewhere.contains("\"hint\":false"), elsewhere);
        assertEquals(elsewhere.replace("7___", "6___"), nowhere);
    }

    @ParameterizedTest
    @CsvSource({"____, NOT_ONE_DIGIT", "5_7_, NOT_ONE_DIGIT", "0___, STARTS_WITH_ZERO", "_1__, ALREADY_ASKED", "'', NOT_ONE_DIGIT"})
    @DisplayName("NG-Hint.5: a refused question is explained and does not count")
    void explainsRefusedQuestions(String question, String code) {
        String id = startGame("Ada");
        ask(id, "_1__");
        Reply reply = ask(id, question);

        assertEquals(400, reply.status());
        assertEquals(code, reply.error());
        assertEquals(1, get("/api/games/" + id).body().get("tries").asInt());
    }

    @Test
    @DisplayName("NG-End.5: after the end, a question gets no answer, only the ending")
    void answersNoQuestionAfterTheEnd() {
        String id = startGame("Ada");
        win(id);
        Reply reply = ask(id, "__7_");

        assertEquals(409, reply.status());
        assertEquals("WON", reply.body().get("result").asString());
        assertEquals(1, reply.body().get("tries").asInt());
        assertEquals(404, ask("unknown", "__7_").status());
    }

    @Test
    @DisplayName("NG-His.4, NG-Hint.9: the details of a saved game show the guesses and hints in their order")
    void showsTheHintsInTheHistory() {
        String id = startGame("Ada");
        guess(id, "1234");
        clock.advanceSeconds(4);
        ask(id, "7___");
        win(id);

        JsonNode details = get("/api/history/" + id).body();
        assertEquals(3, details.get("game").get("tries").asInt());
        assertEquals("""
                [{"guess":"1234","answer":"+1 -1","millis":0},{"guess":"7___","hint":false,"millis":4000},\
                {"guess":"5174","answer":"+4","millis":0}]""", details.get("turns").toString());
    }

    @Test
    @DisplayName("NG-End.1, NG-End.2: a win shows the number, the tries, the time and the best game")
    void showsAWin() {
        String id = startGame("Ada");
        clock.advanceSeconds(18);
        guess(id, "1234");
        clock.advanceSeconds(56);
        Reply reply = guess(id, "5174");

        assertEquals("WON", reply.body().get("result").asString());
        assertEquals("5174", reply.body().get("secret").asString());
        assertEquals(2, reply.body().get("tries").asInt());
        assertEquals(74_000, reply.body().get("elapsedMillis").asLong());
        assertTrue(reply.body().get("bestSoFar").asBoolean());
    }

    @Test
    @DisplayName("NG-Rec.1: a win updates the records at the top of the page")
    void updatesTheRecordsAfterAWin() {
        String id = startGame("Ada");
        guess(id, "1234");
        Reply reply = guess(id, "5174");

        assertEquals(2, reply.body().path("yourBest").path("tries").asInt());
        assertEquals("Ada", reply.body().path("bestOfAll").path("player").asString(""));
    }

    @Test
    @DisplayName("NG-End.2: a win that is not the player's best is not called the best")
    void doesNotPraiseAWorseGame() {
        win(startGame("Ada"));
        String second = startGame("Ada");
        guess(second, "1234");

        assertFalse(guess(second, "5174").body().get("bestSoFar").asBoolean());
    }

    @Test
    @DisplayName("NG-End.3: giving up shows the number and the tries")
    void canGiveUp() {
        String id = startGame("Ada");
        guess(id, "1234");
        Reply reply = post("/api/games/" + id + "/give-up", "{}");

        assertEquals("GIVEN_UP", reply.body().get("result").asString());
        assertEquals("5174", reply.body().get("secret").asString());
        assertEquals(1, reply.body().get("tries").asInt());
    }

    @Test
    @DisplayName("NG-End.4, NG-End.5: after the time limit the game is over, with its result and number")
    void refusesALateGuess() {
        String id = startGame("Ada");
        clock.advanceSeconds(60);
        Reply reply = guess(id, "1234");

        assertEquals(409, reply.status());
        assertEquals("ABANDONED", reply.body().get("result").asString());
        assertEquals("5174", reply.body().get("secret").asString());
    }

    @Test
    @DisplayName("NG-End.4: a game is abandoned and saved even if the browser never asks again")
    void savesAnAbandonedGameWithoutTheBrowser() throws InterruptedException {
        String id = startGame("Ada");
        clock.advanceSeconds(60);

        PlayerName ada = new PlayerName("Ada");
        for (int i = 0; i < 100 && history.gamesOf(ada).isEmpty(); i++) {
            Thread.sleep(50);
        }
        assertEquals(Result.ABANDONED, history.gamesOf(ada).getFirst().result());
        assertEquals("ABANDONED", get("/api/games/" + id).body().get("result").asString());
    }

    @Test
    @DisplayName("NG-Sec.3: no reply contains the secret or its name before the game has ended")
    void doesNotRevealTheSecret() {
        Reply started = post("/api/games", """
                {"name": "Ada", "timeLimitSeconds": 60, "numberOfDigits": 4}""");
        String id = started.body().get("id").asString();

        List<Reply> replies = List.of(started, guess(id, "1234"), guess(id, "1123"), guess(id, "4175"),
                get("/api/games/" + id), get("/api/history?name=Ada"), get("/api/history/" + id));

        for (Reply reply : replies) {
            assertFalse(reply.text().contains("\"5174\""), reply.text());
            assertFalse(reply.text().contains("\"secret\""), reply.text());
        }
    }

    @Test
    @DisplayName("NG-Time.5: times sent by the browser are ignored")
    void measuresTimeItself() {
        String id = startGame("Ada");
        clock.advanceSeconds(30);
        Reply reply = post("/api/games/" + id + "/guesses", """
                {"guess": "5174", "elapsedMillis": 1, "timeTaken": 1}""");

        assertEquals(30_000, reply.body().get("elapsedMillis").asLong());
    }

    @Test
    @DisplayName("NG-Mul.1: two games at the same time do not affect each other")
    void keepsGamesApart() {
        String ada = startGame("Ada");
        String grace = startGame("Grace");
        guess(ada, "1234");
        win(grace);

        assertFalse(get("/api/games/" + ada).body().has("result"));
        assertEquals(List.of("1234 +1 -1"), turnsOf(get("/api/games/" + ada)));
    }

    // ---- Showing the secret to learners

    /** Starts the program again, now with the flag. The saved games stay. */
    private void startLesson() throws Exception {
        server.stop();
        server = new GameServer(FreePort.find(), history, password, clock, GameServerTest::secretWith, true);
        server.start();
    }

    @Test
    @DisplayName("NG-Show.4, NG-End.2, NG-Rec.1: with the flag, a win with the first guess is not a record")
    void aLessonDoesNotChangeTheRecords() throws Exception {
        String grace = startGame("Grace");
        for (String digits : List.of("1234", "6890", "4175", "5174")) {
            guess(grace, digits);
        }
        startLesson();
        Reply won = guess(startGame("Ada"), "5174");

        assertEquals("WON", won.body().get("result").asString());
        assertFalse(won.body().get("bestSoFar").asBoolean());
        assertEquals("Grace", won.body().path("bestOfAll").path("player").asString(""));
        assertEquals(4, won.body().path("bestOfAll").path("tries").asInt());
        assertEquals(List.of(), idsOf("Ada"));
    }

    @Test
    @DisplayName("NG-Show.2, NG-Sec.3: with the flag too, no reply contains the secret before the game has ended")
    void aLessonDoesNotSendTheSecretToTheBrowser() throws Exception {
        startLesson();
        Reply started = post("/api/games", """
                {"name": "Ada", "timeLimitSeconds": 60, "numberOfDigits": 4}""");
        String id = started.body().get("id").asString();

        for (Reply reply : List.of(started, guess(id, "1234"), guess(id, "1234"), get("/api/games/" + id))) {
            // The random id of the game could contain these digits by chance.
            assertFalse(reply.text().replace(id, "").contains("5174"), reply.text());
        }
    }

    @Test
    @DisplayName("NG-End.4, D32: with the flag too, a late page still gets the ending after the time limit")
    void aLessonGameCanBeShownAfterItsEnd() throws Exception {
        startLesson();
        String id = startGame("Ada");
        clock.advanceSeconds(60);
        Thread.sleep(1500); // Once a second, the server ends the games whose time limit has passed.

        for (Reply reply : List.of(get("/api/games/" + id), guess(id, "1234"))) {
            assertEquals("ABANDONED", reply.body().path("result").asString(""), reply.text());
            assertEquals("5174", reply.body().path("secret").asString(""));
        }
        assertEquals(List.of(), idsOf("Ada"));
    }

    // ---- History

    @Test
    @DisplayName("NG-His.3, NG-His.4: a player's list, and the details of one game")
    void showsTheHistory() {
        String id = startGame("Işıl");
        clock.advanceSeconds(18);
        guess(id, "1234");
        clock.advanceSeconds(20);
        win(id);
        win(startGame("Grace"));

        JsonNode list = get("/api/history?name=" + encode("IŞIL")).body();
        assertEquals("Işıl", list.get("player").asString());
        assertEquals(1, list.get("games").size());
        JsonNode game = list.get("games").get(0);
        assertEquals("2026-12-27", game.get("date").asString());
        assertEquals("5174", game.get("secret").asString());
        assertEquals("WON", game.get("result").asString());
        assertEquals(2, game.get("tries").asInt());
        assertEquals(38_000, game.get("totalMillis").asLong());

        JsonNode turn = get("/api/history/" + game.get("id").asString()).body().get("turns").get(0);
        assertEquals("1234", turn.get("guess").asString());
        assertEquals("+1 -1", turn.get("answer").asString());
        assertEquals(18_000, turn.get("millis").asLong());
    }

    @Test
    @DisplayName("NG-His.6, NG-His.7, NG-His.8: the history comes with the best game for each number of digits")
    void showsTheBestGames() {
        saveAdasGames();
        history.save(ended("graces", "Grace", "5174", Result.WON, 1, 10));

        assertEquals(List.of("2: 6 tries, 74000", "3: none", "4: 5 tries, 185000", "5: none"), bestGamesOf("Ada"));
        for (String digits : List.of("2", "3", "4", "5")) {
            JsonNode record = start("Ada", digits).body().path("yourBest");
            JsonNode inHistory = get("/api/history?name=Ada").body().get("best").get(Integer.parseInt(digits) - 2).path("best");
            assertEquals(record, inHistory, "The record at the top of a game with " + digits + " digits");
        }
    }

    @Test
    @DisplayName("NG-His.9, NG-Del.5: after the admin deletes the best game, the next best one is shown")
    void showsTheNextBestGameAfterADeletion() {
        saveAdasGames();
        password.set(PASSWORD);
        String cookie = signIn(PASSWORD).cookie();

        assertEquals(200, send("DELETE", "/api/admin/games/won-with-5", null, cookie).status());
        assertEquals(List.of("2: 6 tries, 74000", "3: none", "4: 7 tries, 130000", "5: none"), bestGamesOf("Ada"));
    }

    /** The games of the example in section 3 of the spec. */
    private void saveAdasGames() {
        history.save(ended("won-with-5", "Ada", "5174", Result.WON, 5, 185)); // The best one is not the latest one.
        history.save(ended("won-with-7", "Ada", "5174", Result.WON, 7, 130));
        history.save(ended("given-up", "Ada", "5174", Result.GIVEN_UP, 2, 40));
        history.save(ended("easy", "Ada", "52", Result.WON, 6, 74));
        history.save(ended("difficult", "Ada", "51740", Result.ABANDONED, 4, 150));
    }

    private static FinishedGame ended(String id, String player, String secret, Result result, int tries, int seconds) {
        GameNumber number = new GameNumber(secret);
        Turn turn = new Guess(number, number.answerTo(number), Duration.ofSeconds(1));
        return new FinishedGame(id, new PlayerName(player), LocalDate.of(2026, 12, 31), number, result,
                Duration.ofSeconds(seconds), Collections.nCopies(tries, turn));
    }

    private List<String> bestGamesOf(String player) {
        return get("/api/history?name=" + player).body().path("best").valueStream()
                .map(entry -> entry.get("digits").asInt() + ": " + (entry.has("best")
                        ? entry.get("best").get("tries").asInt() + " tries, " + entry.get("best").get("totalMillis").asLong()
                        : "none"))
                .toList();
    }

    // ---- Admin

    @Test
    @DisplayName("NG-End.4, NG-His.4, NG-Del.1: a damaged line of Eve does not disturb a game of Ada")
    void aDamagedLineDisturbsNobodyElse() throws Exception {
        adminWithGamesOf("Eve", "Ada");
        Path file = folder.resolve("games.jsonl");
        Files.writeString(file, Files.readString(file).replaceFirst("\"id\"", "\"ix\""));
        server.stop();
        history = new GameHistory(file, warning -> { });
        startServer(GameServerTest::secretWith);
        String cookie = signIn(PASSWORD).cookie();

        String won = idsOf("Ada").getFirst();
        Reply details = get("/api/history/" + won);
        assertEquals(200, details.status(), details.text());

        String abandoned = startGame("Ada");
        clock.advanceSeconds(60);
        Thread.sleep(1500); // Once a second, the server ends the games whose time limit has passed.
        Reply ending = get("/api/games/" + abandoned);
        assertEquals("ABANDONED", ending.body().path("result").asString(""), ending.text());

        assertEquals(200, send("DELETE", "/api/admin/games/" + won, null, cookie).status());
        assertEquals(List.of(abandoned), idsOf("Ada"));
    }

    @Test
    @DisplayName("NG-Adm.3: the admin sees all players")
    void showsAllPlayersToTheAdmin() {
        password.set(PASSWORD);
        win(startGame("Ada"));
        win(startGame("Grace"));

        Reply reply = send("GET", "/api/admin/players", null, signIn(PASSWORD).cookie());

        assertEquals(List.of("Ada", "Grace"),
                StreamSupport.stream(reply.body().get("players").spliterator(), false)
                        .map(JsonNode::asString).toList());
    }

    @Test
    @DisplayName("NG-Adm.4: without the correct password the admin pages show nothing")
    void hidesTheAdminPages() {
        password.set(PASSWORD);
        win(startGame("Ada"));

        assertEquals(401, signIn("wrong-secret").status());
        for (String cookie : new String[] {null, "admin=invented"}) {
            Reply players = send("GET", "/api/admin/players", null, cookie);
            assertEquals(401, players.status());
            assertFalse(players.text().contains("Ada"));
            assertEquals(401, changePassword(PASSWORD, "second-secret", cookie).status());
        }
        assertTrue(password.matches(PASSWORD));
    }

    @Test
    @DisplayName("NG-Adm.5: a changed password works at once, and old sign-ins end")
    void changesThePassword() {
        password.set(PASSWORD);
        String elsewhere = signIn(PASSWORD).cookie();
        String here = signIn(PASSWORD).cookie();

        Reply changed = changePassword(PASSWORD, "second-secret", here);

        assertEquals(200, changed.status());
        assertEquals(200, send("GET", "/api/admin/players", null, changed.cookie()).status());
        assertEquals(401, send("GET", "/api/admin/players", null, elsewhere).status());
        assertEquals(401, signIn(PASSWORD).status());
        assertEquals(200, signIn("second-secret").status());
    }

    @Test
    @DisplayName("NG-Adm.5: a failed change is explained")
    void explainsAFailedChange() {
        password.set(PASSWORD);
        String cookie = signIn(PASSWORD).cookie();

        assertEquals("WRONG_PASSWORD", changePassword("wrong-secret", "second-secret", cookie).error());
        assertEquals("TOO_SHORT", changePassword(PASSWORD, "short", cookie).error());
    }

    // ---- Deleting

    @Test
    @DisplayName("NG-Del.1: the admin deletes one game, and the player's other game stays")
    void deletesOneGame() {
        String admin = adminWithGamesOf("Ada", "Ada", "Grace");
        String newest = idsOf("Ada").getFirst();
        String oldest = idsOf("Ada").getLast();

        assertEquals(200, send("DELETE", "/api/admin/games/" + newest, null, admin).status());

        assertEquals(List.of(oldest), idsOf("Ada"));
        assertEquals(1, idsOf("Grace").size());
    }

    @Test
    @DisplayName("NG-Del.2: the admin deletes a player with all games, also if the name has special characters")
    void deletesAPlayer() {
        String admin = adminWithGamesOf("Işıl / & ?", "Işıl / & ?", "Grace");

        assertEquals(200, deletePlayer("Işıl / & ?", admin).status());

        assertEquals(List.of(), idsOf("Işıl / & ?"));
        assertEquals(List.of("Grace"), players(admin));
    }

    @Test
    @DisplayName("NG-Del.6: without the admin's sign-in, a request to delete is refused and deletes nothing")
    void refusesToDeleteForOthers() {
        adminWithGamesOf("Ada");
        String id = idsOf("Ada").getFirst();

        for (String cookie : new String[] {null, "admin=invented"}) {
            assertEquals(401, send("DELETE", "/api/admin/games/" + id, null, cookie).status());
            assertEquals(401, deletePlayer("Ada", cookie).status());
        }
        // The addresses that players use cannot delete either.
        assertEquals(404, send("DELETE", "/api/history/" + id, null, null).status());
        assertEquals(404, send("DELETE", "/api/games/" + id, null, null).status());
        assertEquals(List.of(id), idsOf("Ada"));
    }

    @Test
    @DisplayName("NG-Del.8: deleting what is already gone is not an error and deletes nothing more")
    void deletesTwice() {
        String admin = adminWithGamesOf("Ada", "Ada", "Grace");
        String id = idsOf("Ada").getFirst();

        assertEquals(200, send("DELETE", "/api/admin/games/" + id, null, admin).status());
        assertEquals(200, send("DELETE", "/api/admin/games/" + id, null, admin).status());
        assertEquals(1, idsOf("Ada").size());

        assertEquals(200, deletePlayer("Ada", admin).status());
        assertEquals(200, deletePlayer("Ada", admin).status());
        assertEquals(List.of("Grace"), players(admin));
    }

    @Test
    @DisplayName("NG-Del.9: a player who is deleted during a game can finish it, and it is saved")
    void doesNotEndARunningGame() {
        String admin = adminWithGamesOf("Ada", "Ada");
        String running = startGame("Ada");
        guess(running, "1234");

        assertEquals(200, deletePlayer("Ada", admin).status());
        assertEquals(List.of(), players(admin));
        Reply won = guess(running, "5174");

        assertEquals(2, won.body().get("tries").asInt());
        assertEquals(List.of(running), idsOf("Ada"));
        assertEquals(List.of("Ada"), players(admin));
    }

    @Test
    @DisplayName("NG-Adm.7: signing out ends this sign-in, and other browsers stay signed in")
    void signsOut() {
        password.set(PASSWORD);
        String elsewhere = signIn(PASSWORD).cookie();
        String here = signIn(PASSWORD).cookie();

        assertEquals(200, send("POST", "/api/admin/sign-out", "{}", here).status());

        assertEquals(401, send("GET", "/api/admin/players", null, here).status());
        assertEquals(200, send("GET", "/api/admin/players", null, elsewhere).status());
        // Signing out twice, or after the program was started again, is not an error.
        assertEquals(200, send("POST", "/api/admin/sign-out", "{}", here).status());
    }

    // ---- The server itself

    @Test
    @DisplayName("NG-Host.1: a port that is in use is reported")
    void reportsAPortInUse() {
        assertThrows(BindException.class,
                () -> new GameServer(server.port(), history, password, clock, GameServerTest::secretWith, false));
    }

    @Test
    @DisplayName("Robustness: unknown addresses and broken input get an error, not a stopped server")
    void survivesBrokenInput() {
        assertEquals(404, get("/api/games/unknown").status());
        assertEquals(404, get("/../../pom.xml").status());
        assertEquals(400, post("/api/games", "not json").status());
        assertEquals(400, post("/api/games", "[]").status());
        assertEquals(400, post("/api/games", "{\"name\":\"" + "a".repeat(20_000) + "\"}").status());
        assertEquals(400, get("/api/history").status());
        assertEquals(201, post("/api/games", """
                {"name": "Ada", "timeLimitSeconds": 60, "numberOfDigits": 4}""").status());
    }

    // ---- Helpers

    private String startGame(String name) {
        return post("/api/games", "{\"name\":\"" + name + "\",\"timeLimitSeconds\":60,\"numberOfDigits\":4}")
                .body().get("id").asString();
    }

    private Reply guess(String id, String digits) {
        return post("/api/games/" + id + "/guesses", "{\"guess\":\"" + digits + "\"}");
    }

    private void win(String id) {
        assertEquals("WON", guess(id, "5174").body().get("result").asString());
    }

    /** Saves one won game for each name and signs in. Returns the admin's cookie. */
    private String adminWithGamesOf(String... names) {
        password.set(PASSWORD);
        for (String name : names) {
            win(startGame(name));
        }
        return signIn(PASSWORD).cookie();
    }

    private Reply deletePlayer(String name, String cookie) {
        return send("DELETE", "/api/admin/players?name=" + encode(name), null, cookie);
    }

    /** The games of a player, newest first. */
    private List<String> idsOf(String player) {
        return StreamSupport.stream(get("/api/history?name=" + encode(player)).body().get("games").spliterator(), false)
                .map(game -> game.get("id").asString()).toList();
    }

    private List<String> players(String cookie) {
        return StreamSupport.stream(send("GET", "/api/admin/players", null, cookie).body().get("players").spliterator(), false)
                .map(JsonNode::asString).toList();
    }

    private Reply signIn(String typed) {
        return post("/api/admin/sign-in", "{\"password\":\"" + typed + "\"}");
    }

    private Reply changePassword(String current, String replacement, String cookie) {
        return send("POST", "/api/admin/password",
                "{\"current\":\"" + current + "\",\"replacement\":\"" + replacement + "\"}", cookie);
    }

    private static List<String> turnsOf(Reply reply) {
        return StreamSupport.stream(reply.body().get("turns").spliterator(), false)
                .map(turn -> turn.get("guess").asString() + " " + turn.get("answer").asString()).toList();
    }

    private static String encode(String text) {
        return URLEncoder.encode(text, StandardCharsets.UTF_8);
    }

    private Reply get(String address) {
        return send("GET", address, null, null);
    }

    private Reply post(String address, String body) {
        return send("POST", address, body, null);
    }

    private Reply send(String method, String address, String body, String cookie) {
        HttpRequest.Builder request = HttpRequest.newBuilder(
                URI.create("http://localhost:" + server.port() + address));
        request.method(method, body == null
                ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body));
        if (cookie != null) {
            request.header("Cookie", cookie);
        }
        try {
            HttpResponse<String> response = browser.send(request.build(), HttpResponse.BodyHandlers.ofString());
            String setCookie = response.headers().firstValue("Set-Cookie").orElse("").split(";")[0];
            return new Reply(response.statusCode(), JsonMapper.shared().readTree(response.body()),
                    response.body(), setCookie);
        } catch (Exception e) {
            throw new AssertionError(method + " " + address + " failed", e);
        }
    }
}
