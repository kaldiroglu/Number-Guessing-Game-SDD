package dev.kaldiroglu.numbergame;

import java.nio.file.Path;
import java.util.Iterator;
import java.util.List;

/** What the host wrote after the program's name when starting it. */
record Options(int port, Path dataFolder, boolean resetAdminPassword, boolean showSecret) {

    static final String USAGE = """
            Options:
              --port <number>          the port of the game's address (without it: 8080)
              --data <folder>          the folder for saved games (without it: NumberGuessingGame
                                       in your home folder)
              --reset-admin-password   choose a new admin password
              --show-secret            for lessons: show every secret in this window, and save no
                                       games""";

    static Options parse(String... args) {
        int port = 8080;
        Path dataFolder = Path.of(System.getProperty("user.home"), "NumberGuessingGame");
        boolean reset = false;
        boolean showSecret = false;

        Iterator<String> remaining = List.of(args).iterator();
        while (remaining.hasNext()) {
            String option = remaining.next();
            switch (option) {
                case "--port" -> port = parsePort(valueOf(option, remaining));
                case "--data" -> dataFolder = Path.of(valueOf(option, remaining));
                case "--reset-admin-password" -> reset = true;
                case "--show-secret" -> showSecret = true;
                default -> throw new IllegalArgumentException("Unknown option: " + option);
            }
        }
        return new Options(port, dataFolder, reset, showSecret);
    }

    private static String valueOf(String option, Iterator<String> remaining) {
        if (!remaining.hasNext()) {
            throw new IllegalArgumentException(option + " needs a value.");
        }
        return remaining.next();
    }

    private static int parsePort(String value) {
        if (value.matches("[0-9]{1,5}")) {
            int port = Integer.parseInt(value);
            if (port >= 1 && port <= 65_535) {
                return port;
            }
        }
        throw new IllegalArgumentException("The port must be a number from 1 to 65535, not " + value + ".");
    }
}
