package dev.kaldiroglu.numbergame.game;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertThrows;

import dev.kaldiroglu.numbergame.TestClock;
import java.time.Duration;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.function.Supplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

/** The rules for asking about one digit in one place. */
class HintTest {

    private final TestClock clock = new TestClock();
    private final List<FinishedGame> saved = new ArrayList<>();
    private final Game game = gameWith("5174");

    private Game gameWith(String secret) {
        return new Game("game-1", new PlayerName("Ada"), new GameNumber(secret), Duration.ofSeconds(60), clock,
                saved::add);
    }

    /** Asks and returns the answer. Fails if the question was not answered. */
    private static boolean ask(Game game, String question) {
        TurnOutcome.Answered answered = assertInstanceOf(TurnOutcome.Answered.class, game.ask(question), question);
        return assertInstanceOf(Hint.class, answered.turn()).answer();
    }

    /** The turns as the player sees them, for example "1234 +1 -1" and "__7_ true". */
    private static List<String> turnsOf(List<Turn> turns) {
        return turns.stream().map(turn -> switch (turn) {
            case Guess(var number, var answer, _) -> number.digits() + " " + answer;
            case Hint(var question, var answer, _) -> question.text() + " " + answer;
        }).toList();
    }

    private static TurnOutcome refused(TurnProblem problem) {
        return new TurnOutcome.Refused(problem);
    }

    // ---- The answers

    @Test
    @DisplayName("NG-Hint.2, NG-Hint.5: the questions of the table in the spec, one after the other in the same game")
    void answersTheQuestionsOfTheSpec() {
        assertEquals(true, ask(game, "__7_"));
        assertEquals(false, ask(game, "7___"));
        assertEquals(false, ask(game, "_6__"));

        assertEquals(refused(TurnProblem.ALREADY_ASKED), game.ask("__7_"));
        assertEquals(refused(TurnProblem.STARTS_WITH_ZERO), game.ask("0___"));
        assertEquals(refused(TurnProblem.NOT_ONE_DIGIT), game.ask("____"));
        assertEquals(refused(TurnProblem.NOT_ONE_DIGIT), game.ask("5_7_"));

        assertEquals(List.of("__7_ true", "7___ false", "_6__ false"), turnsOf(game.turns()));
    }

    @Test
    @DisplayName("NG-Hint.2: for every digit in every place, the answer is true exactly if the secret has it there")
    void answersEveryPossibleQuestion() {
        List<String> trueAnswers = new ArrayList<>();
        for (int place = 0; place < 4; place++) {
            for (int digit = place == 0 ? 1 : 0; digit <= 9; digit++) {
                String question = "_".repeat(place) + digit + "_".repeat(3 - place);
                if (ask(game, question)) {
                    trueAnswers.add(question);
                }
            }
        }

        assertEquals(List.of("5___", "_1__", "__7_", "___4"), trueAnswers);
        assertEquals(39, game.turns().size());
    }

    @Test
    @DisplayName("NG-Hint.2, NG-Hint.7: with all digits of the secret known, the game goes on until the guess")
    void doesNotEndTheGame() {
        Game easy = gameWith("52");
        assertEquals(true, ask(easy, "5_"));
        assertEquals(true, ask(easy, "_2"));
        assertEquals(Optional.empty(), easy.finished());

        easy.submit("52");
        assertEquals(Result.WON, saved.getFirst().result());
        assertEquals(3, saved.getFirst().tries());
    }

    @Test
    @DisplayName("NG-Hint.2: with 5 digits, a question about the fifth place is answered")
    void answersForFiveDigits() {
        Game difficult = gameWith("51740");

        assertEquals(true, ask(difficult, "____0"));
        assertEquals(false, ask(difficult, "____4"));
    }

    // ---- Refused questions

    @ParameterizedTest
    @ValueSource(strings = {"", "_", "7", "__7", "__7__", "__a_", "__٧_", "__7 ", " _7_", "5174", "____", "77__", "0__7"})
    @DisplayName("NG-Hint.5: anything but one digit and otherwise empty places is refused and is no try")
    void refusesWhatIsNoQuestion(String input) {
        assertEquals(refused(TurnProblem.NOT_ONE_DIGIT), game.ask(input));
        assertEquals(List.of(), game.turns());
    }

    @Test
    @DisplayName("NG-Hint.5: 0 is refused only in the first place")
    void refusesZeroOnlyInTheFirstPlace() {
        assertEquals(refused(TurnProblem.STARTS_WITH_ZERO), game.ask("0___"));
        assertEquals(false, ask(game, "_0__"));
    }

    @Test
    @DisplayName("NG-Hint.5, D47: the same question is refused for the whole game, but not the same digit elsewhere")
    void refusesTheSameQuestionAgain() {
        ask(game, "__7_");
        game.submit("1234");
        ask(game, "___7");
        game.submit("6890");

        assertEquals(refused(TurnProblem.ALREADY_ASKED), game.ask("__7_"));
        assertEquals(4, game.turns().size());
    }

    @ParameterizedTest
    @ValueSource(strings = {"____", "5_7_", "0___", "__a_"})
    @DisplayName("NG-Hint.5: a question that is not allowed cannot be created")
    void cannotBeCreated(String text) {
        assertThrows(IllegalArgumentException.class, () -> new Question(text));
    }

    // ---- Tries and records

    @Test
    @DisplayName("NG-Hint.4, NG-Gue.5: 4 valid guesses and 2 hints are 6 tries, kept in their order")
    void countsAsATry() {
        game.submit("1234");
        ask(game, "__7_");
        game.submit("6890");
        game.submit("1123");
        game.ask("____");
        ask(game, "7___");
        game.submit("5178");
        game.submit("5174");

        FinishedGame finished = saved.getFirst();
        assertEquals(6, finished.tries());
        assertEquals(List.of("1234 +1 -1", "__7_ true", "6890 0", "7___ false", "5178 +3", "5174 +4"),
                turnsOf(finished.turns()));
    }

    @Test
    @DisplayName("NG-Hint.4, NG-Rec.2: a win with 5 guesses is better than one with 4 guesses and 2 hints")
    void countsForTheRecord() {
        FinishedGame withHints = wonWith(4, 2, 30);
        FinishedGame withoutHints = wonWith(5, 0, 90);

        assertEquals(Optional.of(withoutHints), BestGame.of(List.of(withHints, withoutHints), 4));
    }

    @Test
    @DisplayName("NG-Hint.4, NG-Rec.2: a win with 3 guesses and 1 hint is better than one with 5 guesses")
    void canBeTheRecordWithHints() {
        FinishedGame withAHint = wonWith(3, 1, 90);
        FinishedGame withoutHints = wonWith(5, 0, 30);

        assertEquals(Optional.of(withAHint), BestGame.of(List.of(withoutHints, withAHint), 4));
    }

    private static FinishedGame wonWith(int guesses, int hints, int seconds) {
        GameNumber secret = new GameNumber("5174");
        List<Turn> turns = new ArrayList<>();
        for (int i = 0; i < hints; i++) {
            turns.add(new Hint(new Question("__7_"), true, Duration.ofSeconds(1)));
        }
        for (int i = 0; i < guesses; i++) {
            turns.add(new Guess(secret, secret.answerTo(secret), Duration.ofSeconds(1)));
        }
        return new FinishedGame(guesses + "-" + hints, new PlayerName("Ada"), LocalDate.of(2026, 12, 31), secret,
                Result.WON, Duration.ofSeconds(seconds), turns);
    }

    @Test
    @DisplayName("NG-Gue.11, D49: the same guess is still refused if a question came in between")
    void doesNotAllowTheSameGuessAgain() {
        game.submit("1234");
        ask(game, "__7_");
        ask(game, "5___");

        assertEquals(refused(TurnProblem.SAME_AS_LAST_GUESS), game.submit("1234"));
        assertEquals(3, game.turns().size());
    }

    // ---- Time

    @ParameterizedTest(name = "the question {0}")
    @CsvSource({"__7_", "____"})
    @DisplayName("NG-Time.4: a question restarts the time limit, also if it is refused")
    void restartsTheTimeLimit(String question) {
        clock.advanceSeconds(50);
        game.ask(question);
        clock.advanceSeconds(50);
        game.endIfTimeLimitPassed();

        assertEquals(Optional.empty(), game.finished());

        clock.advanceSeconds(10);
        game.endIfTimeLimitPassed();
        assertEquals(Duration.ofSeconds(110), saved.getFirst().totalTime());
    }

    @Test
    @DisplayName("NG-Time.4: a question that was already asked restarts the time limit too")
    void restartsTheTimeLimitAlsoIfItWasAsked() {
        ask(game, "__7_");
        clock.advanceSeconds(50);
        game.ask("__7_");
        clock.advanceSeconds(50);
        game.endIfTimeLimitPassed();

        assertEquals(Optional.empty(), game.finished());
    }

    @Test
    @DisplayName("NG-Time.2, NG-Time.3: a hint has its time taken, and only an answered question restarts it")
    void measuresTheTimeTaken() {
        clock.advanceSeconds(20);
        ask(game, "__7_");
        clock.advanceSeconds(5);
        game.ask("__7_");
        clock.advanceSeconds(6);
        game.submit("1234");
        clock.advanceSeconds(7);
        game.submit("1123");
        clock.advanceSeconds(8);
        ask(game, "5___");
        clock.advanceSeconds(9);
        game.submit("5174");

        FinishedGame finished = saved.getFirst();
        assertEquals(List.of(20L, 11L, 15L, 9L), finished.turns().stream().map(turn -> turn.timeTaken().toSeconds()).toList());
        assertEquals(Duration.ofSeconds(55), finished.totalTime());
    }

    @Test
    @DisplayName("NG-End.4: a question that comes after the time limit gets no answer")
    void getsNoAnswerAfterTheTimeLimit() {
        ask(game, "__7_");
        clock.advanceSeconds(60);

        assertEquals(new TurnOutcome.GameOver(), game.ask("5___"));
        assertEquals(Result.ABANDONED, saved.getFirst().result());
        assertEquals(1, saved.getFirst().tries());
    }

    @Test
    @DisplayName("NG-End.5: a question after the end gets no answer")
    void getsNoAnswerAfterTheEnd() {
        ask(game, "__7_");
        game.submit("5174");

        assertEquals(new TurnOutcome.GameOver(), game.ask("5___"));
        assertEquals(2, game.turns().size());
        assertEquals(1, saved.size());
    }

    // ---- At the same moment

    @Test
    @DisplayName("NG-Hint.4, NG-Gue.5: a question and a guess at the same moment are both handled, one after the other")
    void questionAndGuessTogether() throws InterruptedException {
        for (int i = 0; i < 200; i++) {
            Game together = gameWith("5174");
            CountDownLatch start = new CountDownLatch(1);
            List<TurnOutcome> outcomes = new CopyOnWriteArrayList<>();
            List<Thread> threads = List.of(
                    Thread.ofPlatform().start(() -> outcomes.add(afterThe(start, () -> together.ask("__7_")))),
                    Thread.ofPlatform().start(() -> outcomes.add(afterThe(start, () -> together.submit("1234")))));
            start.countDown();
            for (Thread thread : threads) {
                thread.join();
            }

            assertEquals(2, outcomes.stream().filter(TurnOutcome.Answered.class::isInstance).count());
            assertEquals(List.of("1234 +1 -1", "__7_ true"), turnsOf(together.turns()).stream().sorted().toList());
        }
    }

    private static TurnOutcome afterThe(CountDownLatch start, Supplier<TurnOutcome> action) {
        try {
            start.await();
            return action.get();
        } catch (InterruptedException e) {
            throw new IllegalStateException(e);
        }
    }
}
