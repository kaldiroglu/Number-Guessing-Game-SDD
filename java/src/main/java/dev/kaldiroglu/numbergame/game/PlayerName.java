package dev.kaldiroglu.numbergame.game;

import java.nio.charset.StandardCharsets;
import java.text.Normalizer;

/** The name by which a player is known. Spaces at both ends are removed. */
public record PlayerName(String text) {

    private static final int MAX_LENGTH = 30;

    public PlayerName {
        if (!isAllowed(text)) {
            throw new IllegalArgumentException("A name has 1 to " + MAX_LENGTH + " visible characters");
        }
        text = text.strip();
    }

    public static boolean isAllowed(String input) {
        String name = input.strip();
        // Some characters, such as emoji, have two halves in Java. A file cannot hold only one of them.
        boolean complete = StandardCharsets.UTF_8.newEncoder().canEncode(name);
        // A control character could move the cursor in the host's window and erase lines there.
        boolean visible = name.codePoints().noneMatch(Character::isISOControl);
        return complete && visible && !name.isEmpty() && name.codePointCount(0, name.length()) <= MAX_LENGTH;
    }

    /**
     * Compares two names without regard to upper and lower case. In English the small form of I is i,
     * but in Turkish it is ı. equalsIgnoreCase treats I, İ, ı and i as one letter, which is what D15
     * in the spec asks for. Comparing lower-case copies of the names would not.
     */
    public boolean isSamePlayerAs(PlayerName other) {
        return normalized().equalsIgnoreCase(other.normalized());
    }

    /** Some keyboards produce İ as two characters. This form makes them one. */
    private String normalized() {
        return Normalizer.normalize(text, Normalizer.Form.NFC);
    }
}
