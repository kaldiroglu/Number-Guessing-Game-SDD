package dev.kaldiroglu.numbergame.history;

import dev.kaldiroglu.numbergame.game.Answer;
import dev.kaldiroglu.numbergame.game.FinishedGame;
import dev.kaldiroglu.numbergame.game.GameNumber;
import dev.kaldiroglu.numbergame.game.PlayerName;
import dev.kaldiroglu.numbergame.game.Result;
import dev.kaldiroglu.numbergame.game.Turn;
import java.time.Duration;
import java.time.LocalDate;
import java.util.List;

/**
 * One line of the file. It is separate from FinishedGame so that the classes of the game can change
 * without making old files unreadable. Times are in milliseconds.
 */
record SavedGame(String id, String player, String date, String secret, Result result,
        long totalMillis, List<SavedTurn> turns) {

    record SavedTurn(String guess, int inPlace, int misplaced, long millis) {
    }

    static SavedGame from(FinishedGame game) {
        List<SavedTurn> turns = game.turns().stream()
                .map(turn -> new SavedTurn(turn.guess().digits(), turn.answer().inPlace(),
                        turn.answer().misplaced(), turn.timeTaken().toMillis()))
                .toList();
        return new SavedGame(game.id(), game.player().text(), game.date().toString(),
                game.secret().digits(), game.result(), game.totalTime().toMillis(), turns);
    }

    FinishedGame toFinishedGame() {
        List<Turn> finishedTurns = turns.stream()
                .map(turn -> new Turn(new GameNumber(turn.guess), new Answer(turn.inPlace, turn.misplaced),
                        Duration.ofMillis(turn.millis)))
                .toList();
        return new FinishedGame(id, new PlayerName(player), LocalDate.parse(date),
                new GameNumber(secret), result, Duration.ofMillis(totalMillis), finishedTurns);
    }
}
