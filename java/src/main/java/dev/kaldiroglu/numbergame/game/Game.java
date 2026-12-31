package dev.kaldiroglu.numbergame.game;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.function.Consumer;

/**
 * One game being played.
 *
 * <p>A guess, a question, a "give up" and the check of the time limit can arrive at the same moment from
 * different threads. Every method is synchronized, so the game handles them one after another and
 * ends only once.
 */
public final class Game {

    /** With this time limit, the game waits as long as the player wants. */
    public static final Duration NO_TIME_LIMIT = Duration.ZERO;
    public static final Duration SHORTEST_TIME_LIMIT = Duration.ofSeconds(10);

    private final String id;
    private final PlayerName player;
    private final GameNumber secret;
    private final Duration timeLimit;
    private final Clock clock;
    private final Consumer<FinishedGame> whenEnded;

    private final Instant startedAt;
    private final List<Turn> turns = new ArrayList<>();

    /** Start of the time taken: the last answer or hint or, before the first one, the start of the game. */
    private Instant lastAnswerAt;
    /** Start of the time limit: the last submitted guess or question, also a refused one. */
    private Instant lastSubmitAt;
    /** Null while the game is being played. */
    private FinishedGame finished;

    /**
     * Starts a game. Its clock runs from this moment.
     *
     * @param whenEnded is called once, when the game ends. The game does not know what it does.
     */
    public Game(String id, PlayerName player, GameNumber secret, Duration timeLimit, Clock clock,
            Consumer<FinishedGame> whenEnded) {
        if (!isAllowedTimeLimit(timeLimit)) {
            throw new IllegalArgumentException("Not an allowed time limit: " + timeLimit.toSeconds() + " seconds");
        }
        this.id = id;
        this.player = player;
        this.secret = secret;
        this.timeLimit = timeLimit;
        this.clock = clock;
        this.whenEnded = whenEnded;
        this.startedAt = clock.instant();
        this.lastAnswerAt = startedAt;
        this.lastSubmitAt = startedAt;
    }

    public static boolean isAllowedTimeLimit(Duration timeLimit) {
        return timeLimit.equals(NO_TIME_LIMIT) || timeLimit.compareTo(SHORTEST_TIME_LIMIT) >= 0;
    }

    public String id() {
        return id;
    }

    public PlayerName player() {
        return player;
    }

    public synchronized TurnOutcome submit(String input) {
        endIfTimeLimitPassed();
        if (finished != null) {
            return new TurnOutcome.GameOver();
        }

        Instant now = clock.instant();
        lastSubmitAt = now;
        Optional<TurnProblem> problem = GameNumber.problemIn(input, secret.numberOfDigits());
        if (problem.isPresent()) {
            return new TurnOutcome.Refused(problem.get());
        }

        GameNumber number = new GameNumber(input);
        if (isLastGuess(number)) {
            return new TurnOutcome.Refused(TurnProblem.SAME_AS_LAST_GUESS);
        }
        Guess guess = new Guess(number, secret.answerTo(number), Duration.between(lastAnswerAt, now));
        turns.add(guess);
        lastAnswerAt = now;
        if (number.equals(secret)) {
            end(Result.WON, now);
        }
        return new TurnOutcome.Answered(guess);
    }

    /** Answers whether one digit is in one place. This counts as a try, but never ends the game. */
    public synchronized TurnOutcome ask(String input) {
        endIfTimeLimitPassed();
        if (finished != null) {
            return new TurnOutcome.GameOver();
        }

        Instant now = clock.instant();
        lastSubmitAt = now;
        Optional<TurnProblem> problem = Question.problemIn(input, secret.numberOfDigits());
        if (problem.isPresent()) {
            return new TurnOutcome.Refused(problem.get());
        }

        Question question = new Question(input);
        if (wasAsked(question)) {
            return new TurnOutcome.Refused(TurnProblem.ALREADY_ASKED);
        }
        Hint hint = new Hint(question, secret.matches(question), Duration.between(lastAnswerAt, now));
        turns.add(hint);
        lastAnswerAt = now;
        return new TurnOutcome.Answered(hint);
    }

    public synchronized void giveUp() {
        endIfTimeLimitPassed();
        if (finished == null) {
            end(Result.GIVEN_UP, clock.instant());
        }
    }

    public synchronized void endIfTimeLimitPassed() {
        if (finished != null || timeLimit.equals(NO_TIME_LIMIT)) {
            return;
        }
        // Only a limit that has passed is added to a date. Adding an enormous one would be an error.
        Duration waited = Duration.between(lastSubmitAt, clock.instant());
        if (waited.compareTo(timeLimit) >= 0) {
            end(Result.ABANDONED, lastSubmitAt.plus(timeLimit));
        }
    }

    public synchronized List<Turn> turns() {
        return List.copyOf(turns);
    }

    /** The time since the start or, for an ended game, its total time. */
    public synchronized Duration elapsedTime() {
        return finished != null ? finished.totalTime() : Duration.between(startedAt, clock.instant());
    }

    /** Returns the finished game, or nothing while the game is being played. */
    public synchronized Optional<FinishedGame> finished() {
        return Optional.ofNullable(finished);
    }

    /**
     * Compares with the last guess that got an answer. An invalid guess is no turn, and a question is not a
     * guess, so neither of them in between changes anything (D49).
     */
    private boolean isLastGuess(GameNumber number) {
        for (Turn turn : turns.reversed()) {
            if (turn instanceof Guess last) {
                return last.number().equals(number);
            }
        }
        return false;
    }

    private boolean wasAsked(Question question) {
        return turns.stream().anyMatch(turn -> turn instanceof Hint hint && hint.question().equals(question));
    }

    private void end(Result result, Instant endedAt) {
        LocalDate date = LocalDate.ofInstant(startedAt, clock.getZone());
        finished = new FinishedGame(id, player, date, secret, result,
                Duration.between(startedAt, endedAt), turns);
        whenEnded.accept(finished);
    }
}
