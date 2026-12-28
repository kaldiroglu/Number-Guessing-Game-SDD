package dev.kaldiroglu.numbergame;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.ServerSocket;

/** Finds a port for a test server. */
public final class FreePort {

    private FreePort() {
    }

    /**
     * A port that no other program uses, not even on one address of this computer only. The system can
     * offer such a port as free, and then the other program would answer the test.
     */
    public static int find() throws IOException {
        while (true) {
            int port;
            try (ServerSocket socket = new ServerSocket(0)) {
                port = socket.getLocalPort();
            }
            if (isFree("127.0.0.1", port) && isFree("::1", port)) {
                return port;
            }
        }
    }

    private static boolean isFree(String address, int port) {
        try (ServerSocket socket = new ServerSocket()) {
            socket.bind(new InetSocketAddress(address, port));
            return true;
        } catch (IOException e) {
            return false;
        }
    }
}
