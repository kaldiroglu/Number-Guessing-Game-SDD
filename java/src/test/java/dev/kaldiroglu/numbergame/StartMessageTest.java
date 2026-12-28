package dev.kaldiroglu.numbergame;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.file.Path;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class StartMessageTest {

    @Test
    @DisplayName("NG-Host.1, NG-His.5: the start message shows both addresses and the full folder path")
    void showsAddressesAndFolder() {
        String message = StartMessage.running(9000, List.of("192.168.1.20"), Path.of("games"));

        assertTrue(message.contains("http://localhost:9000"), message);
        assertTrue(message.contains("http://192.168.1.20:9000"), message);
        assertTrue(message.contains(Path.of("games").toAbsolutePath().toString()), message);
    }

    @Test
    @DisplayName("NG-Host.1: if there is no address for other devices, the message says so")
    void saysThatThereIsNoNetworkAddress() {
        String message = StartMessage.running(9000, List.of(), Path.of("games"));

        assertTrue(message.contains("From other devices:   no network address was found"), message);
    }

    @Test
    @DisplayName("NG-Host.1: a port in use is explained with a suggestion")
    void suggestsAnotherPort() {
        assertTrue(StartMessage.portInUse(8080).contains("--port 8081"));
        assertTrue(StartMessage.portInUse(65_535).contains("--port 8080"));
    }
}
