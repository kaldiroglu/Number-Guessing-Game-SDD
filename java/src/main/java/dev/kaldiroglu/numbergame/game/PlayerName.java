package dev.kaldiroglu.numbergame.game;

import java.text.Normalizer;
import java.util.Locale;

/** The name by which a player is known. Spaces at both ends are removed. */
public record PlayerName(String text) {

    private static final int MAX_LENGTH = 30;

    public PlayerName {
        if (!isAllowed(text)) {
            throw new IllegalArgumentException("A name has 1 to " + MAX_LENGTH + " characters");
        }
        text = text.strip();
    }

    public static boolean isAllowed(String input) {
        String name = input.strip();
        return !name.isEmpty() && name.codePointCount(0, name.length()) <= MAX_LENGTH;
    }

    public boolean isSamePlayerAs(PlayerName other) {
        return comparisonForm().equals(other.comparisonForm());
    }

    /**
     * The name without the differences that do not matter. In English the small form of I is i, but
     * in Turkish it is ı, so the four letters I, İ, ı and i are treated as one (D15 in the spec).
     */
    private String comparisonForm() {
        return Normalizer.normalize(text, Normalizer.Form.NFC)
                .replaceAll("[Iİı]", "i")
                .toLowerCase(Locale.ROOT);
    }
}
