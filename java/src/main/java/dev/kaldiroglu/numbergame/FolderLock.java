package dev.kaldiroglu.numbergame;

import java.io.IOException;
import java.nio.channels.FileChannel;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

/**
 * Reserves the folder for one running program. Two programs with the same folder would each show only
 * the games that they know.
 */
final class FolderLock {

    /** Kept open while the program runs. The operating system ends the lock when the program stops. */
    private final FileChannel channel;
    private final boolean held;

    FolderLock(Path folder) throws IOException {
        Files.createDirectories(folder);
        channel = FileChannel.open(folder.resolve("in-use.lock"),
                StandardOpenOption.CREATE, StandardOpenOption.WRITE);
        held = channel.tryLock() != null;
    }

    /** False if another program already uses the folder. */
    boolean isHeld() {
        return held;
    }
}
