package dev.kaldiroglu.numbergame.game;

/**
 * What the game says about a valid guess.
 *
 * @param inPlace how many digits are in the correct place
 * @param misplaced how many digits are in the secret but in the wrong place
 */
public record Answer(int inPlace, int misplaced) {

    public boolean isWin() {
        return inPlace == GameNumber.LENGTH;
    }

    /** The answer as the player sees it, for example "+1 -2", "+4" or "0". */
    @Override
    public String toString() {
        if (inPlace == 0 && misplaced == 0) {
            return "0";
        }
        String plus = inPlace > 0 ? "+" + inPlace : "";
        String minus = misplaced > 0 ? "-" + misplaced : "";
        return (plus + " " + minus).strip();
    }
}
