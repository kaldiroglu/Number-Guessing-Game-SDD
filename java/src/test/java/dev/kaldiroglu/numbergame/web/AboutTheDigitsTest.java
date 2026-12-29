package dev.kaldiroglu.numbergame.web;

import static org.junit.jupiter.api.Assertions.assertEquals;

import dev.kaldiroglu.numbergame.game.Answer;
import dev.kaldiroglu.numbergame.game.GameNumber;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.SplittableRandom;
import java.util.TreeMap;
import java.util.random.RandomGenerator;
import java.util.regex.Pattern;
import java.util.stream.IntStream;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** Counts and measures again what the page "About the digits" tells the player. */
class AboutTheDigitsTest {

    private static final Pattern FACT =
            Pattern.compile("\\{ digits: (\\d+), secrets: (\\d+), averageTries: (\\d+\\.\\d) }");

    /**
     * How many games are played for each number of digits. The average for 3 digits, 5.16, is close to 5.15,
     * where the rounded number changes, so it needs the most games.
     */
    private static final Map<Integer, Integer> GAMES = Map.of(2, 40_000, 3, 300_000, 4, 20_000, 5, 5_000);

    private record Fact(int secrets, double averageTries) { }

    @Test
    @DisplayName("NG-Info.2: the page shows how many secrets are possible with 2, 3, 4 and 5 digits")
    void possibleSecretsAreCounted() throws IOException {
        Map<Integer, Integer> counted = new TreeMap<>();
        GAMES.keySet().forEach(digits -> counted.put(digits, allNumbersWith(digits).size()));

        Map<Integer, Integer> shown = new TreeMap<>();
        factsOnThePage().forEach((digits, fact) -> shown.put(digits, fact.secrets()));
        assertEquals(counted, shown);
    }

    @Test
    @DisplayName("NG-Info.2, D38: the page shows the average tries of a program that guesses only possible numbers")
    void averagesAreMeasured() throws IOException {
        Map<Integer, Double> measured = new TreeMap<>();
        GAMES.forEach((digits, games) -> measured.put(digits, averageTries(allNumbersWith(digits), games)));

        Map<Integer, Double> shown = new TreeMap<>();
        factsOnThePage().forEach((digits, fact) -> shown.put(digits, fact.averageTries()));
        assertEquals(measured, shown);
    }

    /** The average, rounded to one decimal. Each game has its own fixed random numbers, so it never changes. */
    private static double averageTries(List<GameNumber> all, int games) {
        double average = IntStream.range(0, games).parallel()
                .map(game -> triesInOneGame(all, new SplittableRandom(game)))
                .average().orElseThrow();
        return Math.round(average * 10) / 10.0;
    }

    private static int triesInOneGame(List<GameNumber> all, RandomGenerator random) {
        GameNumber secret = all.get(random.nextInt(all.size()));
        List<GameNumber> possible = all;
        int tries = 1;
        GameNumber guess = possible.get(random.nextInt(possible.size()));
        while (!guess.equals(secret)) {
            GameNumber last = guess;
            Answer answer = secret.answerTo(last);
            possible = possible.stream().filter(number -> number.answerTo(last).equals(answer)).toList();
            guess = possible.get(random.nextInt(possible.size()));
            tries++;
        }
        return tries;
    }

    private static List<GameNumber> allNumbersWith(int digits) {
        int smallest = (int) Math.pow(10, digits - 1);
        return IntStream.range(smallest, smallest * 10)
                .mapToObj(String::valueOf)
                .filter(number -> GameNumber.problemIn(number, digits).isEmpty())
                .map(GameNumber::new)
                .toList();
    }

    private static Map<Integer, Fact> factsOnThePage() throws IOException {
        Map<Integer, Fact> facts = new TreeMap<>();
        FACT.matcher(Files.readString(Path.of("src/main/resources/web/app.js"))).results().forEach(found ->
                facts.put(Integer.parseInt(found.group(1)),
                        new Fact(Integer.parseInt(found.group(2)), Double.parseDouble(found.group(3)))));
        return facts;
    }
}
