package dev.kaldiroglu.numbergame;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Set;
import java.util.TreeSet;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** Checks that no requirement of the spec was forgotten, and that no test names an invented one. */
class RequirementCoverageTest {

    private static final Pattern DEFINITION = Pattern.compile("(?m)^\\| (NG-\\w+\\.\\d+)[ |]");
    private static final Pattern ID = Pattern.compile("NG-\\w+\\.\\d+");
    private static final Pattern JAVA_TEST_NAME = Pattern.compile("@DisplayName\\(\"([^\"]*)\"");
    private static final Pattern BROWSER_CHECK = Pattern.compile("check\\(\"([^\"]*)\"");

    @Test
    @DisplayName("Plan: every requirement in the spec has a test, and every test names an existing one")
    void specAndTestsMatch() throws IOException {
        String spec = Files.readString(Path.of("../spec/spec.md"));
        String requirements = spec.substring(spec.indexOf("## 2."), spec.indexOf("## 3."));
        Set<String> required = new TreeSet<>();
        Matcher definitions = DEFINITION.matcher(requirements);
        while (definitions.find()) {
            required.add(definitions.group(1));
        }
        assertTrue(required.size() >= 48, "Only " + required.size() + " requirements were found");

        Set<String> tested = idsIn(Path.of("src/test/browser/check-pages.mjs"), BROWSER_CHECK);
        try (var files = Files.walk(Path.of("src/test/java"))) {
            for (Path file : files.filter(path -> path.toString().endsWith("Test.java")).toList()) {
                tested.addAll(idsIn(file, JAVA_TEST_NAME));
            }
        }
        assertEquals(required, tested);
    }

    private static Set<String> idsIn(Path file, Pattern testName) throws IOException {
        Set<String> ids = new TreeSet<>();
        Matcher names = testName.matcher(Files.readString(file));
        while (names.find()) {
            Matcher found = ID.matcher(names.group(1));
            while (found.find()) {
                ids.add(found.group());
            }
        }
        return ids;
    }
}
