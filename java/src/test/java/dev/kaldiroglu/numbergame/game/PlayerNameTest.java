package dev.kaldiroglu.numbergame.game;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class PlayerNameTest {

    @ParameterizedTest(name = "{0} and {1}: same player = {2}")
    @CsvSource({
        "Ada, ada, true",
        "Işıl, IŞIL, true",
        "İpek, ipek, true",
        "Ada, Eda, false"
    })
    @DisplayName("NG-Start.3: upper and lower case do not matter, also for the Turkish I")
    void comparesNames(String first, String second, boolean same) {
        assertEquals(same, new PlayerName(first).isSamePlayerAs(new PlayerName(second)));
    }

    @Test
    @DisplayName("NG-Start.3: a letter and its accent typed as two characters are the same letter")
    void comparesComposedLetters() {
        // "I" followed by a combining dot looks exactly like "İ".
        assertTrue(new PlayerName("I\u0307pek").isSamePlayerAs(new PlayerName("\u0130pek")));
    }

    @Test
    @DisplayName("NG-Start.2: spaces at both ends are removed")
    void removesSpacesAtTheEnds() {
        assertEquals("Ada Lovelace", new PlayerName("  Ada Lovelace ").text());
    }

    @Test
    @DisplayName("NG-Start.2: a name has 1 to 30 characters")
    void checksTheLength() {
        assertTrue(PlayerName.isAllowed("A"));
        assertTrue(PlayerName.isAllowed("ş".repeat(30)));
        assertFalse(PlayerName.isAllowed("   "));
        assertFalse(PlayerName.isAllowed("a".repeat(31)));
        assertThrows(IllegalArgumentException.class, () -> new PlayerName(""));
    }

    @Test
    @DisplayName("NG-Start.2, NG-His.1: half of a character, which no file can hold, is not a name")
    void refusesHalfACharacter() {
        assertTrue(PlayerName.isAllowed("Ada \uD83D\uDE00"));
        assertFalse(PlayerName.isAllowed("Ada \uD83D"));
    }
}
