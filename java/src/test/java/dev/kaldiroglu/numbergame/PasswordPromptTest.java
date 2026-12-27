package dev.kaldiroglu.numbergame;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import dev.kaldiroglu.numbergame.admin.AdminPassword;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class PasswordPromptTest {

    @TempDir
    private Path folder;
    private final Deque<String> typed = new ArrayDeque<>();
    private final List<String> shown = new ArrayList<>();

    private AdminPassword password() {
        return new AdminPassword(folder.resolve("admin.json"));
    }

    private PasswordPrompt prompt() {
        return new PasswordPrompt(question -> typed.poll(), shown::add);
    }

    @Test
    @DisplayName("NG-Adm.1: the first start asks for a password")
    void asksAtTheFirstStart() {
        typed.addAll(List.of("first-secret", "first-secret"));
        prompt().ensurePasswordIsSet(password(), false);

        assertTrue(password().matches("first-secret"));
    }

    @Test
    @DisplayName("NG-Adm.1: a later start does not ask")
    void doesNotAskAgain() {
        password().set("first-secret");
        typed.add("not read");
        prompt().ensurePasswordIsSet(password(), false);

        assertEquals(1, typed.size());
        assertTrue(password().matches("first-secret"));
    }

    @Test
    @DisplayName("NG-Adm.1, NG-Adm.2: it asks again after a short password or two different ones")
    void asksUntilThePasswordIsUsable() {
        typed.addAll(List.of("short", "first-secret", "other-secret", "third-secret", "third-secret"));
        prompt().ensurePasswordIsSet(password(), false);

        assertTrue(password().matches("third-secret"));
        assertFalse(shown.isEmpty());
        assertTrue(shown.stream().noneMatch(line -> line.contains("secret")));
    }

    @Test
    @DisplayName("NG-Adm.6: the host can replace a forgotten password, and saved games stay")
    void resetsAForgottenPassword() throws Exception {
        Path games = folder.resolve("games.jsonl");
        Files.writeString(games, "unchanged");
        password().set("forgotten-secret");
        typed.addAll(List.of("second-secret", "second-secret"));
        prompt().ensurePasswordIsSet(password(), true);

        assertTrue(password().matches("second-secret"));
        assertFalse(password().matches("forgotten-secret"));
        assertEquals("unchanged", Files.readString(games));
    }

    @Test
    @DisplayName("NG-Adm.1: without any input the program does not start without a password")
    void stopsWhenThereIsNoInput() {
        assertThrows(IllegalStateException.class,
                () -> prompt().ensurePasswordIsSet(password(), false));
        assertFalse(password().isSet());
    }
}
