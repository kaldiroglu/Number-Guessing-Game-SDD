package dev.kaldiroglu.numbergame.game;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** Checks a rule of the plan rather than a requirement of the spec. */
class PackageRuleTest {

    @Test
    @DisplayName("Plan: the game package uses none of the other packages")
    void gameUsesOnlyTheJavaLibrary() throws IOException {
        Path folder = Path.of("src/main/java/dev/kaldiroglu/numbergame/game");
        List<Path> files;
        try (var found = Files.list(folder)) {
            files = found.filter(file -> file.toString().endsWith(".java")).toList();
        }
        assertFalse(files.isEmpty());

        for (Path file : files) {
            List<String> otherImports = Files.readAllLines(file).stream()
                    .filter(line -> line.startsWith("import "))
                    .filter(line -> !line.startsWith("import java."))
                    .toList();
            assertEquals(List.of(), otherImports, file.toString());
        }
    }
}
