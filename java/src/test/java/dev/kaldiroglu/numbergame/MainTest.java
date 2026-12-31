package dev.kaldiroglu.numbergame;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import dev.kaldiroglu.numbergame.admin.AdminPassword;
import java.io.IOException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Starts the whole program as the host does, in its own process and with a temporary folder. */
class MainTest {

    private static final String PASSWORD = "first-secret";
    private static final String TYPED_TWICE = PASSWORD + "\n" + PASSWORD + "\n";
    private static final String LESSON_WARNING = "Every secret is shown in this window, and games are not saved.";

    @TempDir
    private Path folder;
    private final List<Process> programs = new ArrayList<>();

    private record Program(Process process, Path output, int port) {

        String text() throws IOException {
            return Files.readString(output);
        }

        /** Waits until the program has shown this text. */
        void waitFor(String expected) throws Exception {
            for (int i = 0; i < 200 && !text().contains(expected); i++) {
                Thread.sleep(50);
            }
            assertTrue(text().contains(expected), text());
        }

        /** Waits until the program has stopped by itself, and returns everything that it has shown. */
        String textAfterStop() throws Exception {
            assertTrue(process.waitFor(Duration.ofSeconds(10)), "The program did not stop:\n" + text());
            assertEquals(1, process.exitValue());
            return text();
        }
    }

    @AfterEach
    void stopPrograms() throws InterruptedException {
        for (Process process : programs) {
            process.destroy();
            process.waitFor();
        }
    }

    /** Starts the program. It reads the typed text, and after that it waits for more. */
    private Program start(int port, String typed, String... options) throws IOException {
        List<String> command = new ArrayList<>(List.of(
                ProcessHandle.current().info().command().orElseThrow(), "-cp", System.getProperty("java.class.path"),
                Main.class.getName(), "--port", String.valueOf(port), "--data", folder.resolve("data").toString()));
        command.addAll(List.of(options));
        Path output = Files.createTempFile(folder, "output", ".txt");
        Process process = new ProcessBuilder(command).redirectErrorStream(true).redirectOutput(output.toFile()).start();
        programs.add(process);
        process.getOutputStream().write(typed.getBytes());
        process.getOutputStream().flush();
        return new Program(process, output, port);
    }

    private Program startAndWait() throws Exception {
        Program program = start(FreePort.find(), TYPED_TWICE);
        program.waitFor("is running");
        return program;
    }

    private static JsonNode post(Program program, String address, String body) throws Exception {
        try (HttpClient browser = HttpClient.newHttpClient()) {
            HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + program.port() + address))
                    .timeout(Duration.ofSeconds(1)).POST(HttpRequest.BodyPublishers.ofString(body)).build();
            return JsonMapper.shared().readTree(browser.send(request, HttpResponse.BodyHandlers.ofString()).body());
        }
    }

    private static String newGame(Program program, String name) throws Exception {
        return newGame(program, name, 4);
    }

    private static String newGame(Program program, String name, int numberOfDigits) throws Exception {
        return post(program, "/api/games", "{\"name\":\"" + name + "\",\"timeLimitSeconds\":60,"
                + "\"numberOfDigits\":" + numberOfDigits + "}").get("id").asString();
    }

    /** Ends the game. Returns the secret, which the program tells only now. */
    private static String giveUp(Program program, String id) throws Exception {
        return post(program, "/api/games/" + id + "/give-up", "{}").get("secret").asString();
    }

    private static void stop(Program program) throws InterruptedException {
        program.process().destroy();
        program.process().waitFor();
    }

    private AdminPassword savedPassword() {
        return new AdminPassword(folder.resolve("data").resolve("admin.json"));
    }

    @Test
    @DisplayName("NG-Adm.1: nobody can play before the admin password has been chosen")
    void waitsForThePassword() throws Exception {
        Program program = start(FreePort.find(), "");
        program.waitFor("Admin password");
        String newGame = """
                {"name": "Ada", "timeLimitSeconds": 60, "numberOfDigits": 4}""";
        assertThrows(IOException.class, () -> post(program, "/api/games", newGame));

        program.process().getOutputStream().write(TYPED_TWICE.getBytes());
        program.process().getOutputStream().flush();
        program.waitFor("is running");
        assertEquals("Ada", post(program, "/api/games", newGame).get("player").asString());
    }

    @Test
    @DisplayName("NG-Sec.2: the program does not use the same secret for every game")
    void choosesDifferentSecrets() throws Exception {
        Program program = startAndWait();
        Set<String> secrets = new HashSet<>();
        for (int i = 0; i < 5; i++) {
            String id = post(program, "/api/games", """
                    {"name": "Ada", "timeLimitSeconds": 60, "numberOfDigits": 4}""").get("id").asString();
            secrets.add(post(program, "/api/games/" + id + "/give-up", "{}").get("secret").asString());
        }
        assertTrue(secrets.size() > 1, secrets.toString());
    }

    @Test
    @DisplayName("NG-Sec.2: after a new start, the program chooses other secrets than before")
    void choosesOtherSecretsAfterANewStart() throws Exception {
        List<List<String>> secrets = new ArrayList<>();
        for (String typed : List.of(TYPED_TWICE, "")) {
            Program program = start(FreePort.find(), typed);
            program.waitFor("is running");
            List<String> ofThisStart = new ArrayList<>();
            for (int i = 0; i < 3; i++) {
                ofThisStart.add(giveUp(program, newGame(program, "Ada", 5)));
            }
            secrets.add(ofThisStart);
            stop(program);
        }
        assertNotEquals(secrets.getFirst(), secrets.getLast());
    }

    @Test
    @DisplayName("NG-Adm.2: the host's window shows no password, also not a wrong one")
    void showsNoPassword() throws Exception {
        Program program = startAndWait();
        program.waitFor("Press Ctrl+C");
        String shown = program.text();
        assertFalse(shown.contains(PASSWORD), shown);

        assertEquals("WRONG_PASSWORD", post(program, "/api/admin/sign-in", """
                {"password": "first-secre"}""").get("error").asString());
        assertTrue(post(program, "/api/admin/sign-in", "{\"password\": \"" + PASSWORD + "\"}").has("done"));
        assertEquals(shown, program.text());
    }

    @Test
    @DisplayName("NG-Start.7, NG-Sec.1: the program chooses a secret with 2, 3, 4 or 5 digits, as the player asked")
    void choosesASecretWithTheChosenNumberOfDigits() throws Exception {
        Program program = startAndWait();
        List<Integer> lengths = new ArrayList<>();
        for (int numberOfDigits : List.of(2, 3, 4, 5)) {
            lengths.add(giveUp(program, newGame(program, "Ada", numberOfDigits)).length());
        }
        assertEquals(List.of(2, 3, 4, 5), lengths);
    }

    @Test
    @DisplayName("NG-Show.1, NG-Show.2, NG-Show.3: with the flag, the host's window warns and shows each secret with the name")
    void showsTheSecretsToTheHost() throws Exception {
        Program program = start(FreePort.find(), TYPED_TWICE, "--show-secret");
        program.waitFor("is running");
        assertTrue(program.text().contains(LESSON_WARNING), program.text());
        String ada = newGame(program, "Ada");
        String grace = newGame(program, "Grace");
        String shown = program.text();

        for (String line : List.of("Ada started a game. The secret is " + giveUp(program, ada) + ".",
                "Grace started a game. The secret is " + giveUp(program, grace) + ".")) {
            assertTrue(shown.contains(line), "Not shown: " + line + "\n" + shown);
        }
    }

    @Test
    @DisplayName("NG-Show.1: with the flag, secrets with 2, 3 and 5 digits are shown too")
    void showsSecretsWithEveryNumberOfDigits() throws Exception {
        Program program = start(FreePort.find(), TYPED_TWICE, "--show-secret");
        program.waitFor("is running");
        for (int numberOfDigits : List.of(2, 3, 5)) {
            String id = newGame(program, "Ada", numberOfDigits);
            String shown = program.text();
            String line = "Ada started a game. The secret is " + giveUp(program, id) + ".";
            assertTrue(shown.contains(line), "Not shown: " + line + "\n" + shown);
        }
    }

    @Test
    @DisplayName("NG-Show.4, NG-Show.5, NG-His.1: only the start with the flag shows secrets and saves no games")
    void theFlagIsForOneStart() throws Exception {
        Path savedGames = folder.resolve("data").resolve("games.jsonl");
        Program before = startAndWait();
        playWithoutANewLine(before);
        stop(before);
        byte[] saved = Files.readAllBytes(savedGames);

        Program lesson = start(FreePort.find(), "", "--show-secret");
        lesson.waitFor("is running");
        giveUp(lesson, newGame(lesson, "Ada"));
        stop(lesson);
        assertArrayEquals(saved, Files.readAllBytes(savedGames));

        Program after = start(FreePort.find(), "");
        playWithoutANewLine(after);
        assertEquals(2, Files.readAllLines(savedGames).size());
    }

    /** Without the flag, the window shows nothing new during a game: no secret and no hint, in whatever words. */
    private static void playWithoutANewLine(Program program) throws Exception {
        program.waitFor("Press Ctrl+C");
        String shown = program.text();
        assertFalse(shown.contains(LESSON_WARNING), shown);
        String id = newGame(program, "Ada");
        assertTrue(post(program, "/api/games/" + id + "/questions", "{\"question\":\"__7_\"}").has("turns"));
        giveUp(program, id);
        assertEquals(shown, program.text());
    }

    @Test
    @DisplayName("NG-Adm.6: --reset-admin-password asks for a new password")
    void resetsThePassword() throws Exception {
        savedPassword().set("forgotten-secret");
        start(FreePort.find(), TYPED_TWICE, "--reset-admin-password").waitFor("is running");

        assertTrue(savedPassword().matches(PASSWORD));
        assertFalse(savedPassword().matches("forgotten-secret"));
    }

    @Test
    @DisplayName("NG-Adm.6: a damaged password file is explained, and the reset replaces it")
    void replacesADamagedPassword() throws Exception {
        Files.createDirectories(folder.resolve("data"));
        Files.writeString(folder.resolve("data").resolve("admin.json"), "{\"iterations\":600");

        String message = start(FreePort.find(), TYPED_TWICE).textAfterStop();
        assertTrue(message.contains("--reset-admin-password"), message);
        assertFalse(message.contains("Exception"), message);

        start(FreePort.find(), TYPED_TWICE, "--reset-admin-password").waitFor("is running");
        assertTrue(savedPassword().matches(PASSWORD));
    }

    @Test
    @DisplayName("NG-Host.1: the start message shows every address for other devices, or says that there is none")
    void showsTheAddressesForOtherDevices() throws Exception {
        List<String> addresses = NetworkInterface.networkInterfaces().flatMap(NetworkInterface::inetAddresses)
                .filter(Main::isForOtherDevices).map(InetAddress::getHostAddress).toList();
        Program program = startAndWait();

        assertEquals(addresses.isEmpty(), program.text().contains("no network address was found"), program.text());
        for (String address : addresses) {
            assertTrue(program.text().contains("http://" + address + ":" + program.port()), program.text());
        }
    }

    @Test
    @DisplayName("NG-Host.1: only addresses that other devices can use are shown, also public ones")
    void choosesTheAddresses() throws Exception {
        for (String address : List.of("192.168.1.20", "10.0.0.5", "139.179.10.20")) {
            assertTrue(Main.isForOtherDevices(InetAddress.getByName(address)), address);
        }
        for (String address : List.of("127.0.0.1", "169.254.10.20", "0.0.0.0", "::1")) {
            assertFalse(Main.isForOtherDevices(InetAddress.getByName(address)), address);
        }
    }

    @Test
    @DisplayName("NG-Host.1: if the port is in use, the program says so, suggests another one and stops")
    void explainsAPortInUse() throws Exception {
        Program first = startAndWait();
        String message = start(first.port(), TYPED_TWICE).textAfterStop();

        assertTrue(message.contains("Port " + first.port() + " is already in use"), message);
        assertTrue(message.contains("--port " + (first.port() + 1)), message);
    }

    @Test
    @DisplayName("NG-Host.1: a port used only for this computer is noticed too")
    void noticesAPortUsedOnThisComputer() throws Exception {
        for (String address : List.of("127.0.0.1", "::1")) {
            try (ServerSocket other = new ServerSocket()) {
                // Port 0 is not used here: for one address, the system may choose a port that is in use.
                other.bind(new InetSocketAddress(address, FreePort.find()));
                String message = start(other.getLocalPort(), TYPED_TWICE).textAfterStop();
                assertTrue(message.contains("is already in use"), message);
            }
        }
    }

    @Test
    @DisplayName("NG-His.3: a second program with the same folder does not start")
    void refusesAFolderInUse() throws Exception {
        Program first = startAndWait();
        String message = start(FreePort.find(), TYPED_TWICE).textAfterStop();
        assertTrue(message.contains("already used by a running game"), message);
        assertTrue(message.contains("--data"), message);

        first.process().destroy();
        first.process().waitFor();
        start(FreePort.find(), "").waitFor("is running");
    }
}
