package dev.kaldiroglu.numbergame;

import dev.kaldiroglu.numbergame.admin.AdminPassword;
import dev.kaldiroglu.numbergame.game.GameNumber;
import dev.kaldiroglu.numbergame.history.GameHistory;
import dev.kaldiroglu.numbergame.web.GameServer;
import java.io.BufferedReader;
import java.io.Console;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.UncheckedIOException;
import java.net.BindException;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.security.SecureRandom;
import java.time.Clock;
import java.util.List;
import java.util.function.UnaryOperator;

/** Starts the game program. */
public final class Main {

    /** The lock ends if nothing refers to it any more, so it is kept here. */
    private static FolderLock folderLock;

    private Main() {
    }

    public static void main(String[] args) {
        try {
            start(Options.parse(args));
        } catch (IllegalArgumentException e) {
            stopWith(e.getMessage() + "\n\n" + Options.USAGE);
        } catch (IllegalStateException | UncheckedIOException | IOException e) {
            stopWith(e.getMessage());
        }
    }

    private static void start(Options options) throws IOException {
        folderLock = new FolderLock(options.dataFolder());
        GameHistory history = new GameHistory(options.dataFolder().resolve("games.jsonl"), System.err::println);
        AdminPassword password = new AdminPassword(options.dataFolder().resolve("admin.json"));
        SecureRandom random = new SecureRandom();

        GameServer server;
        try {
            server = new GameServer(options.port(), history, password, Clock.systemDefaultZone(),
                    numberOfDigits -> GameNumber.random(random, numberOfDigits), options.showSecret());
        } catch (BindException e) {
            stopWith(StartMessage.portInUse(options.port()));
            return;
        }
        if (!folderLock.isHeld()) {
            stopWith(StartMessage.folderInUse(options.dataFolder()));
        }
        new PasswordPrompt(hostInput(), System.out::println)
                .ensurePasswordIsSet(password, options.resetAdminPassword());
        server.start();
        System.out.println(StartMessage.running(server.port(), networkAddresses(), options.dataFolder(),
                options.showSecret()));
    }

    /** Reads what the host types. In a terminal, a typed password is not shown. */
    private static UnaryOperator<String> hostInput() {
        Console console = System.console();
        if (console != null && console.isTerminal()) {
            return question -> {
                char[] typed = console.readPassword(question);
                return typed == null ? null : new String(typed);
            };
        }
        BufferedReader input = new BufferedReader(new InputStreamReader(System.in));
        return question -> {
            System.out.println(question);
            try {
                return input.readLine();
            } catch (IOException e) {
                throw new UncheckedIOException(e);
            }
        };
    }

    /** The addresses by which other devices on the same network can reach this computer. */
    private static List<String> networkAddresses() throws IOException {
        return NetworkInterface.networkInterfaces()
                .flatMap(NetworkInterface::inetAddresses)
                .filter(Main::isForOtherDevices)
                .map(address -> address.getHostAddress())
                .distinct()
                .toList();
    }

    /** Leaves out the addresses that work only on this computer or only without a real network. */
    static boolean isForOtherDevices(InetAddress address) {
        return address instanceof Inet4Address && !address.isLoopbackAddress()
                && !address.isLinkLocalAddress() && !address.isAnyLocalAddress();
    }

    private static void stopWith(String message) {
        System.err.println(message);
        System.exit(1);
    }
}
