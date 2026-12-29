package dev.kaldiroglu.numbergame.history;

import dev.kaldiroglu.numbergame.game.BestGame;
import dev.kaldiroglu.numbergame.game.FinishedGame;
import dev.kaldiroglu.numbergame.game.PlayerName;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.ByteBuffer;
import java.nio.channels.SeekableByteChannel;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.nio.file.StandardOpenOption;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.function.Consumer;
import java.util.function.Predicate;
import tools.jackson.databind.json.JsonMapper;

/**
 * All finished games. They are kept in memory and in a text file with one game per line, from the
 * earliest to the latest. Several games can end at the same time, so the methods are synchronized.
 */
public final class GameHistory {

    private final Path file;
    private final JsonMapper json = JsonMapper.shared();
    private final List<FinishedGame> games = new ArrayList<>();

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
        int lineNumber = 0;
        for (String line : fileContent().lines().toList()) {
            lineNumber++;
            if (line.isBlank()) {
                continue;
            }
            Optional<FinishedGame> game = gameIn(line);
            if (game.isPresent()) {
                games.add(game.get());
            } else {
                warnings.accept("Skipped line " + lineNumber + " of " + file + ": it is not a complete game.");
            }
        }
    }

    /**
     * The content of the file with one character for each byte. Reading it as UTF-8 here would fail for
     * the whole file if one letter were damaged. This way, gameIn() finds the damage in its own line.
     */
    private String fileContent() throws IOException {
        return Files.readString(file, StandardCharsets.ISO_8859_1);
    }

    /** The game in this line of fileContent(), or nothing if the line is not a complete game. */
    private Optional<FinishedGame> gameIn(String line) {
        try {
            byte[] bytes = line.getBytes(StandardCharsets.ISO_8859_1);
            String text = StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(bytes)).toString();
            return Optional.of(json.readValue(text, SavedGame.class).toFinishedGame());
        } catch (CharacterCodingException | RuntimeException e) {
            return Optional.empty();
        }
    }

    public synchronized void save(FinishedGame game) {
        String line = json.writeValueAsString(SavedGame.from(game)) + "\n";
        try {
            Files.writeString(file, endsInsideALine() ? "\n" + line : line,
                    StandardOpenOption.CREATE, StandardOpenOption.APPEND);
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot save the game in " + file, e);
        }
        games.add(game);
    }

    /**
     * True if the last line of the file is not complete, so that the next game needs a new line. A full
     * disk can leave half a line behind, and so can a host who edits the file.
     */
    private boolean endsInsideALine() throws IOException {
        if (Files.notExists(file) || Files.size(file) == 0) {
            return false;
        }
        try (SeekableByteChannel content = Files.newByteChannel(file)) {
            ByteBuffer last = ByteBuffer.allocate(1);
            content.position(content.size() - 1).read(last);
            return last.get(0) != '\n';
        }
    }

    /** Deletes one game for good. Does nothing if there is no such game. */
    public synchronized void deleteGame(String id) {
        delete(game -> game.id().equals(id));
    }

    /** Deletes all games of a player for good. The player is then no longer in the list of players. */
    public synchronized void deleteGamesOf(PlayerName player) {
        delete(game -> game.player().isSamePlayerAs(player));
    }

    /**
     * Writes the lines that stay into a new file and then puts it in the place of the old one. The
     * file is therefore always complete, even if the program stops in the middle.
     */
    private void delete(Predicate<FinishedGame> chosen) {
        if (games.stream().noneMatch(chosen)) {
            return;
        }
        Path newFile = file.resolveSibling(file.getFileName() + ".new");
        try {
            StringBuilder staying = new StringBuilder();
            for (String line : fileContent().lines().toList()) {
                // A line that cannot be read stays, because nobody knows whose game it was.
                if (gameIn(line).filter(chosen).isEmpty()) {
                    staying.append(line).append('\n');
                }
            }
            Files.writeString(newFile, staying, StandardCharsets.ISO_8859_1);
            Files.move(newFile, file, StandardCopyOption.ATOMIC_MOVE);
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot delete games in " + file, e);
        }
        games.removeIf(chosen);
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

    public synchronized Optional<FinishedGame> bestOf(PlayerName player, int numberOfDigits) {
        return BestGame.of(earliestFirst(player), numberOfDigits);
    }

    public synchronized Optional<FinishedGame> bestOfAll(int numberOfDigits) {
        return BestGame.of(games, numberOfDigits);
    }

    private List<FinishedGame> earliestFirst(PlayerName player) {
        return games.stream().filter(game -> game.player().isSamePlayerAs(player)).toList();
    }
}
