package dev.kaldiroglu.numbergame;

import java.nio.file.Path;
import java.util.List;

/** The messages that the host sees when the program starts. */
final class StartMessage {

    private StartMessage() {
    }

    static String running(int port, List<String> networkAddresses, Path dataFolder, boolean showSecret) {
        StringBuilder message = new StringBuilder("Number Guessing Game is running.\n");
        message.append("  On this computer:     http://localhost:").append(port).append('\n');
        if (networkAddresses.isEmpty()) {
            message.append("  From other devices:   no network address was found\n");
        }
        for (String address : networkAddresses) {
            message.append("  From other devices:   http://").append(address).append(':').append(port).append('\n');
        }
        message.append("  Saved games:          ").append(dataFolder.toAbsolutePath()).append('\n');
        if (showSecret) {
            message.append("Every secret is shown in this window, and games are not saved.\n");
        }
        message.append("Press Ctrl+C to stop. Games in progress are not saved.");
        return message.toString();
    }

    static String portInUse(int port) {
        int suggestion = port == 65_535 ? 8080 : port + 1;
        return "Port " + port + " is already in use, perhaps because the game is already running. "
                + "Try another one: --port " + suggestion;
    }

    static String folderInUse(Path dataFolder) {
        return "The folder " + dataFolder.toAbsolutePath() + " is already used by a running game. "
                + "Stop that game first, or choose another folder: --data <folder>";
    }
}
