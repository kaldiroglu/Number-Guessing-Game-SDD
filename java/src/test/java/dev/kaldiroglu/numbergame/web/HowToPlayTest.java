package dev.kaldiroglu.numbergame.web;

import static org.junit.jupiter.api.Assertions.assertEquals;

import dev.kaldiroglu.numbergame.game.Game;
import dev.kaldiroglu.numbergame.game.GameNumber;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.regex.MatchResult;
import java.util.regex.Pattern;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import tools.jackson.databind.json.JsonMapper;

/** Compares what the page "How to play" tells the player with the real game. */
class HowToPlayTest {

    private static final Pattern NUMBER = Pattern.compile("\\d+");
    private static final Pattern EXAMPLE = Pattern.compile("<tr><td>(\\d+)</td><td>([^<]+)</td><td data-text=\"example");
    private static final Pattern SUGGESTED_TIME_LIMIT = Pattern.compile("id=\"time-limit\" value=\"(\\d+)\"");

    @ParameterizedTest
    @ValueSource(strings = {"en.json", "tr.json"})
    @DisplayName("NG-How.4, D40: the answers in the example are those that the game gives")
    void showsTheAnswersOfTheGame(String language) throws IOException {
        List<MatchResult> rows = EXAMPLE.matcher(read("index.html")).results().toList();
        assertEquals(List.of("6890", "1234", "1745", "5174"), rows.stream().map(row -> row.group(1)).toList());

        GameNumber secret = new GameNumber(numbersIn(language, "ifTheSecretIs").getFirst());
        for (MatchResult row : rows) {
            assertEquals(secret.answerTo(new GameNumber(row.group(1))).toString(), row.group(2), row.group(1));
        }
    }

    @ParameterizedTest
    @ValueSource(strings = {"en.json", "tr.json"})
    @DisplayName("NG-How.3: the page names the suggested time limit and the range that the program accepts")
    void showsTheTimeLimitsOfTheGame(String language) throws IOException {
        String suggested = SUGGESTED_TIME_LIMIT.matcher(read("index.html")).results().findFirst().orElseThrow().group(1);

        assertEquals(List.of(suggested, "" + Game.SHORTEST_TIME_LIMIT.toSeconds(), "" + Game.LONGEST_TIME_LIMIT.toSeconds()),
                numbersIn(language, "timeLimitRange"));
    }

    private static List<String> numbersIn(String language, String text) throws IOException {
        String found = JsonMapper.shared().readTree(read(language)).path(text).asString("");
        return NUMBER.matcher(found).results().map(MatchResult::group).toList();
    }

    private static String read(String file) throws IOException {
        return Files.readString(Path.of("src/main/resources/web").resolve(file));
    }
}
