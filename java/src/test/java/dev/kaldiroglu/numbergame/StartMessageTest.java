package dev.kaldiroglu.numbergame;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.file.Path;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class StartMessageTest {

    @Test
    @DisplayName("NG-Host.1, NG-His.5: the start message shows both addresses and the full folder path")
    void showsAddressesAndFolder() {
        String message = StartMessage.running(9000, List.of("192.168.1.20"), Path.of("games"), false);

        assertTrue(message.contains("http://localhost:9000"), message);
        assertTrue(message.contains("http://192.168.1.20:9000"), message);
        assertTrue(message.contains(Path.of("games").toAbsolutePath().toString()), message);
    }

    @Test
    @DisplayName("NG-Host.1: if there is no address for other devices, the message says so")
    void saysThatThereIsNoNetworkAddress() {
        String message = StartMessage.running(9000, List.of(), Path.of("games"), false);

        assertTrue(message.contains("From other devices:   no network address was found"), message);
    }

    @Test
    @DisplayName("NG-Show.3: with the flag, the start message says that secrets are shown and games are not saved")
    void saysThatSecretsAreShown() {
        String line = "Every secret is shown in this window, and games are not saved.";

        assertTrue(StartMessage.running(9000, List.of(), Path.of("games"), true).contains(line));
        assertFalse(StartMessage.running(9000, List.of(), Path.of("games"), false).contains(line));
    }

    @Test
    @DisplayName("NG-Host.1: a port in use is explained with a suggestion")
    void suggestsAnotherPort() {
        assertTrue(StartMessage.portInUse(8080).contains("--port 8081"));
        assertTrue(StartMessage.portInUse(65_535).contains("--port 8080"));
    }
}
