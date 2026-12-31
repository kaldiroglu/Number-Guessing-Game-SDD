package dev.kaldiroglu.numbergame.web;

import com.fasterxml.jackson.annotation.JsonInclude;
import dev.kaldiroglu.numbergame.game.FinishedGame;
import dev.kaldiroglu.numbergame.game.Game;
import dev.kaldiroglu.numbergame.game.Guess;
import dev.kaldiroglu.numbergame.game.Hint;
import dev.kaldiroglu.numbergame.game.PlayerName;
import dev.kaldiroglu.numbergame.game.Turn;
import dev.kaldiroglu.numbergame.play.GameState;
import dev.kaldiroglu.numbergame.play.Records;
import java.util.List;
import java.util.Optional;

/**
 * The data sent to the browser. Results and errors are sent as codes such as WON, and the page shows
 * them in the player's language. A part that is null is left out.
 */
final class Replies {

    private Replies() {
    }

    record Error(String error) {
    }

    /** A guess with its answer such as "+1 -1", or a question such as "__7_" with its hint, true or false. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    record TurnView(String guess, String answer, Boolean hint, long millis) {

        static List<TurnView> of(List<Turn> turns) {
            return turns.stream().map(TurnView::of).toList();
        }

        private static TurnView of(Turn turn) {
            return switch (turn) {
                case Guess(var number, var answer, var timeTaken) ->
                        new TurnView(number.digits(), answer.toString(), null, timeTaken.toMillis());
                case Hint(var question, var answer, var timeTaken) ->
                        new TurnView(question.text(), null, answer, timeTaken.toMillis());
            };
        }
    }

    record BestView(String player, int tries, long totalMillis) {

        static BestView of(Optional<FinishedGame> best) {
            return best.map(game -> new BestView(game.player().text(), game.tries(),
                    game.totalTime().toMillis())).orElse(null);
        }
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    record StartedView(String id, String player, BestView yourBest, BestView bestOfAll) {

        static StartedView of(Game game, Records records) {
            return new StartedView(game.id(), game.player().text(),
                    BestView.of(records.ofPlayer()), BestView.of(records.ofAll()));
        }
    }

    /** A game on the player's screen. The secret and the records are included only when it has ended. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    record GameView(String player, List<TurnView> turns, int tries, long elapsedMillis,
            String result, String secret, Boolean bestSoFar, BestView yourBest, BestView bestOfAll) {

        static GameView of(GameState state) {
            return switch (state) {
                case GameState.Playing(var game) -> playing(game);
                case GameState.Ended(var game, var bestSoFar, var records) -> ended(game, bestSoFar, records);
            };
        }

        private static GameView playing(Game game) {
            List<TurnView> turns = TurnView.of(game.turns());
            return new GameView(game.player().text(), turns, turns.size(),
                    game.elapsedTime().toMillis(), null, null, null, null, null);
        }

        private static GameView ended(FinishedGame game, boolean bestSoFar, Records records) {
            return new GameView(game.player().text(), TurnView.of(game.turns()), game.tries(),
                    game.totalTime().toMillis(), game.result().name(), game.secret().digits(), bestSoFar,
                    BestView.of(records.ofPlayer()), BestView.of(records.ofAll()));
        }
    }

    /** The player's best game with this number of digits. It is left out if there is none. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    record BestWithDigits(int digits, BestView best) {

        static BestWithDigits of(int digits, Optional<FinishedGame> best) {
            return new BestWithDigits(digits, BestView.of(best));
        }
    }

    record HistoryView(String player, List<BestWithDigits> best, List<HistoryEntry> games) {

        static HistoryView of(PlayerName player, List<BestWithDigits> best, List<FinishedGame> games) {
            return new HistoryView(player.text(), best, games.stream().map(HistoryEntry::of).toList());
        }
    }

    record HistoryEntry(String id, String date, String secret, String result, int tries, long totalMillis) {

        static HistoryEntry of(FinishedGame game) {
            return new HistoryEntry(game.id(), game.date().toString(), game.secret().digits(),
                    game.result().name(), game.tries(), game.totalTime().toMillis());
        }
    }

    record DetailsView(HistoryEntry game, List<TurnView> turns) {
    }

    record PlayersView(List<String> players) {
    }

    record Done(boolean done) {
    }
}
