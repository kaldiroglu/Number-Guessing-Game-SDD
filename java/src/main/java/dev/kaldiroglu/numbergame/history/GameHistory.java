package dev.kaldiroglu.numbergame.history;

import dev.kaldiroglu.numbergame.game.BestGame;
import dev.kaldiroglu.numbergame.game.FinishedGame;
import dev.kaldiroglu.numbergame.game.PlayerName;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.function.Consumer;
import tools.jackson.databind.json.JsonMapper;

/**
 * All finished games. They are kept in memory and in a text file with one game per line, from the
 * earliest to the latest. Several games can end at the same time, so the methods are synchronized.
 */
public final class GameHistory {

    private final Path file;
    private final JsonMapper json = JsonMapper.shared();
    private final List<FinishedGame> games = new ArrayList<>();
    /** True if the file ends with an incomplete line, so that the next game needs a new line. */
    private boolean endsInsideALine;

    /**
     * Opens the history and reads the games saved earlier.
     *
     * @param warnings receives a message for every line that cannot be read
     */
    public GameHistory(Path file, Consumer<String> warnings) {
        this.file = file;
        try {
            Files.createDirectories(file.toAbsolutePath().getParent());
            if (Files.exists(file)) {
                read(warnings);
            }
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot open the saved games in " + file, e);
        }
    }

    private void read(Consumer<String> warnings) throws IOException {
        String text = Files.readString(file);
        endsInsideALine = !text.isEmpty() && !text.endsWith("\n");
        int lineNumber = 0;
        for (String line : text.lines().toList()) {
            lineNumber++;
            if (line.isBlank()) {
                continue;
            }
            try {
                games.add(json.readValue(line, SavedGame.class).toFinishedGame());
            } catch (RuntimeException e) {
                warnings.accept("Skipped line " + lineNumber + " of " + file + ": it is not a complete game.");
            }
        }
    }

    public synchronized void save(FinishedGame game) {
        String line = json.writeValueAsString(SavedGame.from(game)) + "\n";
        try {
            Files.writeString(file, endsInsideALine ? "\n" + line : line,
                    StandardOpenOption.CREATE, StandardOpenOption.APPEND);
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot save the game in " + file, e);
        }
        endsInsideALine = false;
        games.add(game);
    }

    /** The games of one player, newest first. */
    public synchronized List<FinishedGame> gamesOf(PlayerName player) {
        return earliestFirst(player).reversed();
    }

    public synchronized Optional<FinishedGame> find(String id) {
        return games.stream().filter(game -> game.id().equals(id)).findFirst();
    }

    /** Every player once, with the spelling used first. */
    public synchronized List<PlayerName> players() {
        List<PlayerName> players = new ArrayList<>();
        for (FinishedGame game : games) {
            if (players.stream().noneMatch(game.player()::isSamePlayerAs)) {
                players.add(game.player());
            }
        }
        return players;
    }

    /** The spelling this player used first or, for a new player, the given one. */
    public synchronized PlayerName knownAs(PlayerName player) {
        return earliestFirst(player).stream().findFirst().map(FinishedGame::player).orElse(player);
    }

    public synchronized Optional<FinishedGame> bestOf(PlayerName player) {
        return BestGame.of(earliestFirst(player));
    }

    public synchronized Optional<FinishedGame> bestOfAll() {
        return BestGame.of(games);
    }

    private List<FinishedGame> earliestFirst(PlayerName player) {
        return games.stream().filter(game -> game.player().isSamePlayerAs(player)).toList();
    }
}
