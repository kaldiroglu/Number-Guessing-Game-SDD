package dev.kaldiroglu.numbergame.admin;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

/**
 * The admin's password. The file does not hold the password itself but a hash: a value that can be
 * computed from the password but not turned back into it. To check a password, its hash is computed
 * again and compared.
 */
public final class AdminPassword {

    public static final int MIN_LENGTH = 8;

    private static final String ALGORITHM = "PBKDF2WithHmacSHA256";
    /** Many rounds make every guess slow for somebody who has stolen the file. */
    private static final int ITERATIONS = 600_000;
    private static final int HASH_BITS = 256;
    private static final int SALT_BYTES = 16;

    /** The salt is random, so that equal passwords do not have equal hashes. */
    private record Saved(int iterations, byte[] salt, byte[] hash) {
        boolean isComplete() {
            return iterations > 0 && salt != null && salt.length > 0 && hash != null && hash.length > 0;
        }
    }

    private final Path file;
    private final JsonMapper json = JsonMapper.shared();
    /** Null until a password has been set, and if the file is damaged. */
    private Saved saved;
    private boolean damaged;

    public AdminPassword(Path file) {
        this.file = file;
        try {
            if (Files.exists(file)) {
                saved = read(Files.readAllBytes(file));
                damaged = saved == null;
            }
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot read the admin password in " + file, e);
        }
    }

    /** The saved password, or null if the content is damaged. */
    private Saved read(byte[] content) {
        try {
            Saved read = json.readValue(content, Saved.class);
            return read != null && read.isComplete() ? read : null;
        } catch (JacksonException e) {
            return null;
        }
    }

    /** True if there is a file, but no password can be read from it. */
    public synchronized boolean isDamaged() {
        return damaged;
    }

    public static boolean isLongEnough(String password) {
        return password.length() >= MIN_LENGTH;
    }

    public synchronized boolean isSet() {
        return saved != null;
    }

    public synchronized void set(String password) {
        if (!isLongEnough(password)) {
            throw new IllegalArgumentException("A password has at least " + MIN_LENGTH + " characters");
        }
        byte[] salt = new byte[SALT_BYTES];
        new SecureRandom().nextBytes(salt);
        Saved replacement = new Saved(ITERATIONS, salt, hash(password, salt, ITERATIONS));
        write(replacement);
        saved = replacement;
        damaged = false;
    }

    public synchronized boolean matches(String password) {
        // isEqual always takes the same time, so its speed gives nothing away.
        return saved != null
                && MessageDigest.isEqual(saved.hash, hash(password, saved.salt, saved.iterations));
    }

    public synchronized PasswordChange change(String current, String replacement) {
        if (!matches(current)) {
            return PasswordChange.WRONG_PASSWORD;
        }
        if (!isLongEnough(replacement)) {
            return PasswordChange.TOO_SHORT;
        }
        set(replacement);
        return PasswordChange.CHANGED;
    }

    private static byte[] hash(String password, byte[] salt, int iterations) {
        try {
            PBEKeySpec spec = new PBEKeySpec(password.toCharArray(), salt, iterations, HASH_BITS);
            return SecretKeyFactory.getInstance(ALGORITHM).generateSecret(spec).getEncoded();
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("This Java installation does not support " + ALGORITHM, e);
        }
    }

    /**
     * Writes a new file first and then puts it in place of the old one, so that a stop in the middle
     * never leaves half a password. A temporary file can be read only by the host's own account.
     */
    private void write(Saved content) {
        try {
            Path folder = file.toAbsolutePath().getParent();
            Files.createDirectories(folder);
            Path temporary = Files.createTempFile(folder, "admin", ".tmp");
            Files.writeString(temporary, json.writeValueAsString(content));
            Files.move(temporary, file, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot save the admin password in " + file, e);
        }
    }
}
