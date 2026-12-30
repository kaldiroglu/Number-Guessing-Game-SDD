package dev.kaldiroglu.numbergame;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;
import java.util.regex.MatchResult;
import java.util.regex.Pattern;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** Compares class diagram 1 with the code. An arrow means that a package uses another one. */
class PackageArrowsTest {

    private static final Path CODE = Path.of("src/main/java/dev/kaldiroglu/numbergame");
    private static final Path DIAGRAM = Path.of("design/class-1-packages.puml");

    private static final Pattern PACKAGE = Pattern.compile("(?m)^package \"[\\w.]+\" as (\\w+)");
    private static final Pattern ARROW = Pattern.compile("(?m)^(\\w+) \\.\\.> (\\w+)$");
    /** Group 1 is the package, or null for a class that is directly in numbergame. */
    private static final Pattern IMPORT = Pattern.compile(
            "(?m)^import (?:static )?dev\\.kaldiroglu\\.numbergame\\.(?:([a-z]\\w*)\\.)?");

    @Test
    @DisplayName("Plan: the packages in the code are those of class diagram 1")
    void hasThePackagesOfTheDiagram() throws IOException {
        Set<String> drawn = new TreeSet<>(PACKAGE.matcher(Files.readString(DIAGRAM)).results()
                .map(found -> found.group(1)).toList());

        Set<String> inTheCode = new TreeSet<>();
        for (Path file : javaFiles()) {
            inTheCode.add(packageOf(file));
        }
        assertEquals(drawn, inTheCode);
    }

    @Test
    @DisplayName("Plan: a package uses exactly the packages to which class diagram 1 has an arrow")
    void hasTheArrowsOfTheDiagram() throws IOException {
        Set<String> drawn = new TreeSet<>(ARROW.matcher(Files.readString(DIAGRAM)).results()
                .map(found -> found.group(1) + " uses " + found.group(2)).toList());

        Set<String> inTheCode = new TreeSet<>();
        for (Path file : javaFiles()) {
            for (MatchResult found : IMPORT.matcher(Files.readString(file)).results().toList()) {
                inTheCode.add(packageOf(file) + " uses " + (found.group(1) == null ? "root" : found.group(1)));
            }
        }
        assertEquals(drawn, inTheCode);
    }

    private static List<Path> javaFiles() throws IOException {
        try (var files = Files.walk(CODE)) {
            return files.filter(file -> file.toString().endsWith(".java")).toList();
        }
    }

    /** The first folder below numbergame, or "root" for a class that is directly in it. */
    private static String packageOf(Path file) {
        Path inside = CODE.relativize(file);
        return inside.getNameCount() == 1 ? "root" : inside.getName(0).toString();
    }
}
