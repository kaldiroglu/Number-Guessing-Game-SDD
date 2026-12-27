package dev.kaldiroglu.numbergame.game;

import static org.junit.jupiter.api.Assertions.assertEquals;

import dev.kaldiroglu.numbergame.TestClock;
import java.time.Duration;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** The risk named in the plan: two actions reach the same game at the same moment. */
class GameRaceTest {

    private static final int REPETITIONS = 500;

    @Test
    @DisplayName("NG-End.5, NG-His.1: a winning guess and a give-up together end the game once")
    void guessAndGiveUpTogether() throws InterruptedException {
        for (int i = 0; i < REPETITIONS; i++) {
            List<FinishedGame> saved = new CopyOnWriteArrayList<>();
            Game game = newGame(new TestClock(), saved);

            runTogether(() -> game.submit("5174"), game::giveUp);

            assertEquals(1, saved.size());
            assertEquals(saved.getFirst(), game.finished().orElseThrow());
        }
    }

    @Test
    @DisplayName("NG-End.4: a guess and the expired time limit together end the game once, as abandoned")
    void guessAndTimeLimitTogether() throws InterruptedException {
        for (int i = 0; i < REPETITIONS; i++) {
            List<FinishedGame> saved = new CopyOnWriteArrayList<>();
            TestClock clock = new TestClock();
            Game game = newGame(clock, saved);
            clock.advanceSeconds(60);

            runTogether(() -> game.submit("5174"), game::endIfTimeLimitPassed);

            assertEquals(1, saved.size());
            assertEquals(Result.ABANDONED, saved.getFirst().result());
        }
    }

    private static Game newGame(TestClock clock, List<FinishedGame> saved) {
        return new Game("race", new PlayerName("Ada"), new GameNumber("5174"), Duration.ofSeconds(60),
                clock, saved::add);
    }

    private static void runTogether(Runnable first, Runnable second) throws InterruptedException {
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> threads = List.of(waitingThread(start, first), waitingThread(start, second));
        start.countDown();
        for (Thread thread : threads) {
            thread.join();
        }
    }

    private static Thread waitingThread(CountDownLatch start, Runnable action) {
        return Thread.ofPlatform().start(() -> {
            try {
                start.await();
                action.run();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });
    }
}
