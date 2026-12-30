package dev.kaldiroglu.numbergame.web;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import dev.kaldiroglu.numbergame.FreePort;
import dev.kaldiroglu.numbergame.TestClock;
import dev.kaldiroglu.numbergame.admin.AdminPassword;
import dev.kaldiroglu.numbergame.game.GameNumber;
import dev.kaldiroglu.numbergame.history.GameHistory;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Path;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

/**
 * Checks that the sign-in is asked for in one place, for every address under /api/admin. An address that does
 * not exist stands for one that somebody adds later and for which they forget the check.
 */
class AdminSignInTest {

    private static final String PASSWORD = "first-secret";
    private static final String SIGN_IN_NEEDED = "{\"error\":\"SIGN_IN_NEEDED\"}";
    private static final String NOT_FOUND = "{\"error\":\"NOT_FOUND\"}";

    @TempDir
    private Path folder;
    private final HttpClient browser = HttpClient.newHttpClient();
    private AdminPassword password;
    private GameServer server;

    @BeforeEach
    void start() throws Exception {
        password = new AdminPassword(folder.resolve("admin.json"));
        password.set(PASSWORD);
        GameHistory history = new GameHistory(folder.resolve("games.jsonl"), warning -> { });
        server = new GameServer(FreePort.find(), history, password, new TestClock(),
                numberOfDigits -> new GameNumber("5174"), false);
        server.start();
    }

    @AfterEach
    void stop() {
        server.stop();
        browser.close();
    }

    @ParameterizedTest
    @CsvSource({
            "GET, /api/admin/players",
            "DELETE, /api/admin/players?name=Ada",
            "DELETE, /api/admin/games/any-game",
            "POST, /api/admin/password"})
    @DisplayName("NG-Adm.4, NG-Del.6: without a sign-in, every address of the admin is refused")
    void refusesTheAddressesOfTheAdmin(String method, String address) throws Exception {
        assertRefusedWithoutSignIn(method, address);
    }

    @ParameterizedTest
    @CsvSource({
            "GET, /api/admin/something-new",
            "DELETE, /api/admin/something-new/any-id",
            "GET, /api/admin/games/any-game",
            "GET, /api/admin/sign-in",
            "GET, /api/admin"})
    @DisplayName("NG-Adm.4: without a sign-in, an address under /api/admin that does not exist is refused too")
    void refusesUnknownAddressesUnderAdmin(String method, String address) throws Exception {
        assertRefusedWithoutSignIn(method, address);
    }

    @ParameterizedTest
    @CsvSource({
            "GET, /api/admin/something-new",
            "GET, /api/admin/games/any-game",
            "GET, /api/admin"})
    @DisplayName("NG-Adm.4: a signed-in admin is told that such an address does not exist")
    void tellsTheAdminThatAnAddressDoesNotExist(String method, String address) throws Exception {
        HttpResponse<String> reply = send(method, address, "{}", signIn());

        assertEquals(404, reply.statusCode());
        assertEquals(NOT_FOUND, reply.body());
    }

    @Test
    @DisplayName("NG-Adm.3, NG-Adm.7: signing in and signing out need no sign-in")
    void signsInAndOutWithoutASignIn() throws Exception {
        assertTrue(signIn().startsWith("admin="));
        assertEquals(200, send("POST", "/api/admin/sign-out", "{}", null).statusCode());
    }

    @Test
    @DisplayName("NG-Adm.4: an address that only looks like one of the admin does not ask for a sign-in")
    void doesNotAskPlayersForASignIn() throws Exception {
        assertEquals(NOT_FOUND, send("GET", "/api/administrator", null, null).body());
        assertEquals(NOT_FOUND, send("GET", "/api/games/admin/players", null, null).body());
    }

    /** Tries it without a cookie and with an invented one. */
    private void assertRefusedWithoutSignIn(String method, String address) throws Exception {
        for (String cookie : new String[] {null, "admin=invented"}) {
            HttpResponse<String> reply = send(method, address, "{}", cookie);
            assertEquals(SIGN_IN_NEEDED, reply.body());
            assertEquals(401, reply.statusCode());
        }
    }

    /** Signs in and returns the cookie. */
    private String signIn() throws Exception {
        HttpResponse<String> reply = send("POST", "/api/admin/sign-in", "{\"password\":\"" + PASSWORD + "\"}", null);
        assertEquals(200, reply.statusCode());
        return reply.headers().firstValue("Set-Cookie").orElseThrow().split(";")[0];
    }

    private HttpResponse<String> send(String method, String address, String body, String cookie) throws Exception {
        HttpRequest.Builder request = HttpRequest.newBuilder(
                URI.create("http://localhost:" + server.port() + address))
                .method(method, body == null
                        ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body));
        if (cookie != null) {
            request.header("Cookie", cookie);
        }
        return browser.send(request.build(), HttpResponse.BodyHandlers.ofString());
    }
}
