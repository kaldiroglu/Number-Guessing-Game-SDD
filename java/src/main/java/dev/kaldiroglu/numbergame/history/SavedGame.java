package dev.kaldiroglu.numbergame.history;

import com.fasterxml.jackson.annotation.JsonInclude;
import dev.kaldiroglu.numbergame.game.Answer;
import dev.kaldiroglu.numbergame.game.FinishedGame;
import dev.kaldiroglu.numbergame.game.GameNumber;
import dev.kaldiroglu.numbergame.game.Guess;
import dev.kaldiroglu.numbergame.game.Hint;
import dev.kaldiroglu.numbergame.game.PlayerName;
import dev.kaldiroglu.numbergame.game.Question;
import dev.kaldiroglu.numbergame.game.Result;
import dev.kaldiroglu.numbergame.game.Turn;
import java.time.Duration;
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;

/**
 * One line of the file. It is separate from FinishedGame so that the classes of the game can change
 * without making old files unreadable. Times are in milliseconds.
 */
record SavedGame(String id, String player, String date, String secret, Result result,
        long totalMillis, List<SavedTurn> turns) {

    /**
     * A guess with inPlace and misplaced, or a question such as "__7_" with hint. The parts that do not belong
     * to it are null and left out. Version 4 skips a game with such a question, because it is not a valid
     * guess, instead of showing the game with too few tries (concern 8).
     */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    record SavedTurn(String guess, Integer inPlace, Integer misplaced, Boolean hint, long millis) {
    }

    static SavedGame from(FinishedGame game) {
        List<SavedTurn> turns = game.turns().stream()
                .map(SavedGame::saved)
                .toList();
        return new SavedGame(game.id(), game.player().text(), game.date().toString(),
                game.secret().digits(), game.result(), game.totalTime().toMillis(), turns);
    }

    private static SavedTurn saved(Turn turn) {
        return switch (turn) {
            case Guess(var number, var answer, var timeTaken) -> new SavedTurn(number.digits(), answer.inPlace(),
                    answer.misplaced(), null, timeTaken.toMillis());
            case Hint(var question, var answer, var timeTaken) -> new SavedTurn(question.text(), null, null,
                    answer, timeTaken.toMillis());
        };
    }

    private static Turn finished(SavedTurn turn) {
        Duration timeTaken = Duration.ofMillis(turn.millis);
        if (turn.hint != null) {
            return new Hint(new Question(turn.guess), turn.hint, timeTaken);
        }
        Objects.requireNonNull(turn.inPlace, "inPlace");
        Objects.requireNonNull(turn.misplaced, "misplaced");
        return new Guess(new GameNumber(turn.guess), new Answer(turn.inPlace, turn.misplaced), timeTaken);
    }

    FinishedGame toFinishedGame() {
        List<Turn> finishedTurns = turns.stream().map(SavedGame::finished).toList();
        return new FinishedGame(id, new PlayerName(player), LocalDate.parse(date),
                new GameNumber(secret), result, Duration.ofMillis(totalMillis), finishedTurns);
    }
}
