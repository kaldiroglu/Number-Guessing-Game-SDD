package dev.kaldiroglu.numbergame.web;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import dev.kaldiroglu.numbergame.admin.PasswordChange;
import dev.kaldiroglu.numbergame.game.NumberProblem;
import dev.kaldiroglu.numbergame.game.Result;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.TreeSet;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Stream;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

/** Checks the files of the pages. What happens on the screen is checked in a real browser. */
class PagesTest {

    private static final Path WEB = Path.of("src/main/resources/web");
    private static final Path SPEC = Path.of("../spec/spec.md");

    private final Map<String, String> english = texts("en.json");
    private final Map<String, String> turkish = texts("tr.json");

    @Test
    @DisplayName("NG-Lang.2: both languages have the same texts, with the same places for values")
    void languagesAreComplete() {
        assertEquals(new TreeSet<>(english.keySet()), new TreeSet<>(turkish.keySet()));
        for (String key : english.keySet()) {
            assertFalse(turkish.get(key).isBlank(), key);
            assertEquals(placesForValues(english.get(key)), placesForValues(turkish.get(key)), key);
        }
    }

    @Test
    @DisplayName("NG-Lang.2, NG-Gue.2: every text in the spec's tables is used, with its translation")
    void textsAreThoseOfTheSpec() throws IOException {
        String spec = Files.readString(SPEC);
        List<String[]> rows = new ArrayList<>();
        rows.addAll(rowsAfter(spec, "| English | Turkish |"));
        rowsAfter(spec, "| Input | Message in English | Message in Turkish |")
                .forEach(row -> rows.add(new String[] {row[1], row[2]}));
        assertTrue(rows.size() > 25, "The tables were not found");

        for (String[] row : rows) {
            boolean found = english.keySet().stream().anyMatch(key ->
                    withExampleValues(english.get(key)).equals(row[0])
                            && withExampleValues(turkish.get(key)).equals(row[1]));
            assertTrue(found, row[0] + " / " + row[1]);
        }
    }

    @Test
    @DisplayName("NG-Lang.2: every text named in the page exists")
    void pageUsesOnlyExistingTexts() throws IOException {
        Matcher names = Pattern.compile("data-text=\"([^\"]+)\"").matcher(Files.readString(WEB.resolve("index.html")));
        int count = 0;
        while (names.find()) {
            assertTrue(english.containsKey(names.group(1)), names.group(1));
            count++;
        }
        assertTrue(count > 20);
    }

    @Test
    @DisplayName("NG-Lang.2, NG-Lang.5: every code sent by the program has a text")
    void everyCodeHasAText() {
        Stream<String> problems = Stream.concat(
                Arrays.stream(NumberProblem.values()).map(Enum::name),
                Stream.of("NAME_LENGTH", "TIME_LIMIT", "NUMBER_OF_DIGITS", "UNKNOWN_GAME", "SIGN_IN_NEEDED", "INTERNAL",
                        PasswordChange.WRONG_PASSWORD.name(), PasswordChange.TOO_SHORT.name()));
        problems.forEach(code -> assertTrue(english.containsKey("problem." + code), code));
        for (Result result : Result.values()) {
            assertTrue(english.containsKey("result." + result), result.name());
        }
    }

    @Test
    @DisplayName("NG-Start.4, NG-Start.6: the page offers 60 seconds and shows the nickname note")
    void startPageHasItsDefaults() throws IOException {
        String page = Files.readString(WEB.resolve("index.html"));

        assertTrue(page.contains("id=\"time-limit\" value=\"60\""));
        assertTrue(page.contains("data-text=\"nicknameNote\""));
    }

    private static Map<String, String> texts(String file) {
        try {
            return JsonMapper.shared().readValue(Files.readString(WEB.resolve(file)),
                    new TypeReference<Map<String, String>>() { });
        } catch (IOException e) {
            throw new AssertionError(e);
        }
    }

    private static TreeSet<String> placesForValues(String text) {
        TreeSet<String> places = new TreeSet<>();
        Matcher matcher = Pattern.compile("\\{\\w+}").matcher(text);
        while (matcher.find()) {
            places.add(matcher.group());
        }
        return places;
    }

    private static String withExampleValues(String text) {
        return text.replace("{player}", "Ada").replace("{secret}", "5174")
                .replace("{tries}", "3").replace("{time}", "1:14").replace("{count}", "2").replace("{digits}", "4");
    }

    /** The cells of the table rows below this header. */
    private static List<String[]> rowsAfter(String spec, String header) {
        return spec.substring(spec.indexOf(header)).lines()
                .skip(2)
                .takeWhile(line -> line.startsWith("|"))
                .map(line -> line.substring(1, line.lastIndexOf('|')).split("\\|"))
                .map(cells -> Arrays.stream(cells).map(String::strip).toArray(String[]::new))
                .toList();
    }
}
