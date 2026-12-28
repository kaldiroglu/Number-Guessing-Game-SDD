package dev.kaldiroglu.numbergame.admin;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.attribute.PosixFilePermissions;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class AdminPasswordTest {

    @TempDir
    private Path folder;

    private AdminPassword open() {
        return new AdminPassword(folder.resolve("saved").resolve("admin.json"));
    }

    @Test
    @DisplayName("NG-Adm.1: no password is set before the first start, and it survives a restart")
    void keepsThePasswordAfterARestart() {
        AdminPassword password = open();
        assertFalse(password.isSet());

        password.set("first-secret");

        AdminPassword reopened = open();
        assertTrue(reopened.isSet());
        assertTrue(reopened.matches("first-secret"));
    }

    @Test
    @DisplayName("NG-Adm.4: a wrong password does not match, nor does any password before one is set")
    void refusesWrongPasswords() {
        AdminPassword password = open();
        assertFalse(password.matches(""));

        password.set("first-secret");
        assertFalse(password.matches("First-secret"));
        assertFalse(password.matches(""));
    }

    @Test
    @DisplayName("NG-Adm.2: a password has at least 8 characters")
    void refusesShortPasswords() {
        assertThrows(IllegalArgumentException.class, () -> open().set("1234567"));
        assertFalse(open().isSet());
    }

    @Test
    @DisplayName("NG-Adm.2: the file does not contain the password, and equal passwords look different")
    void protectsTheSavedPassword() throws IOException {
        open().set("first-secret");
        String first = Files.readString(folder.resolve("saved").resolve("admin.json"));
        open().set("first-secret");
        String second = Files.readString(folder.resolve("saved").resolve("admin.json"));

        assertFalse(first.contains("first-secret"));
        assertNotEquals(first, second);
    }

    @Test
    @DisplayName("NG-Adm.2: only the host's own account can read the file")
    void limitsAccessToTheFile() throws IOException {
        assumeTrue(Files.getFileStore(folder).supportsFileAttributeView("posix"));
        open().set("first-secret");

        assertEquals("rw-------", PosixFilePermissions.toString(
                Files.getPosixFilePermissions(folder.resolve("saved").resolve("admin.json"))));
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "null", "{}", "{\"iterations\":600", "{\"iterations\":0,\"salt\":\"\",\"hash\":\"\"}"})
    @DisplayName("NG-Adm.6: a damaged file is noticed, matches no password, and can be replaced")
    void noticesADamagedFile(String content) throws IOException {
        open().set("first-secret");
        assertFalse(open().isDamaged());
        Files.writeString(folder.resolve("saved").resolve("admin.json"), content);

        AdminPassword damaged = open();
        assertTrue(damaged.isDamaged());
        assertFalse(damaged.matches("first-secret"));
        assertFalse(damaged.matches(""));

        damaged.set("second-secret");
        assertFalse(damaged.isDamaged());
        assertTrue(open().matches("second-secret"));
    }

    @Test
    @DisplayName("NG-Adm.5: after a change the new password works and the old one does not")
    void changesThePassword() {
        AdminPassword password = open();
        password.set("first-secret");

        assertEquals(PasswordChange.CHANGED, password.change("first-secret", "second-secret"));
        assertTrue(password.matches("second-secret"));
        assertFalse(password.matches("first-secret"));
        assertTrue(open().matches("second-secret"));
    }

    @Test
    @DisplayName("NG-Adm.5: a wrong current password or a short new one changes nothing")
    void refusesAWrongChange() {
        AdminPassword password = open();
        password.set("first-secret");

        assertEquals(PasswordChange.WRONG_PASSWORD, password.change("wrong-secret", "second-secret"));
        assertEquals(PasswordChange.TOO_SHORT, password.change("first-secret", "short"));
        assertTrue(password.matches("first-secret"));
    }
}
