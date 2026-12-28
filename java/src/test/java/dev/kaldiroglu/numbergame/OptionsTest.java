package dev.kaldiroglu.numbergame;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.file.Path;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class OptionsTest {

    @Test
    @DisplayName("NG-Host.1, NG-His.5: without options, port 8080 and a folder in the home folder")
    void hasDefaults() {
        Path home = Path.of(System.getProperty("user.home"));

        assertEquals(new Options(8080, home.resolve("NumberGuessingGame"), false, false), Options.parse());
    }

    @Test
    @DisplayName("NG-Host.1, NG-His.5, NG-Adm.6: the host can choose the port, the folder and a reset")
    void readsAllOptions() {
        assertEquals(new Options(9000, Path.of("/games"), true, false),
                Options.parse("--port", "9000", "--data", "/games", "--reset-admin-password"));
    }

    @Test
    @DisplayName("NG-Show.1, NG-Show.5: the secrets are shown only if the flag is given")
    void readsTheFlagForLessons() {
        assertTrue(Options.parse("--show-secret").showSecret());
        assertTrue(Options.parse("--port", "9000", "--show-secret").showSecret());
        assertFalse(Options.parse("--port", "9000").showSecret());
    }

    @ParameterizedTest
    @ValueSource(strings = {"--port", "--port abc", "--port 0", "--port 70000", "--data", "--unknown"})
    @DisplayName("NG-Host.1: a wrong option is refused with an explanation")
    void refusesWrongOptions(String line) {
        assertThrows(IllegalArgumentException.class, () -> Options.parse(line.split(" ")));
    }
}
