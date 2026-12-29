# Plan 5: The player chooses the number of digits

**Model:** Claude Opus 5.6
**Created:** 2026-12-29

Status: **accepted by the author, 2026-12-29**, with the changes to the older tests.
Input: `intent/intent-5-choose-the-number-of-digits.md` and version 4 of `spec/spec.md`, both accepted
2026-12-29.

> **About this file.** It describes only what changes. The earlier plans still hold.

## How it will work
- **The rules:** `GameNumber` can have 2 to 5 digits. Checking a guess and choosing a secret now need to know how many. A game reads this from its secret, so it cannot change during the game.
- **A win:** today `Answer` compares with a fixed 4. In future, a guess wins when it is equal to the secret. This is right for every number of digits, so `Answer.isWin()` is removed.
- **The records:** `BestGame` and `GameHistory` look only at games with the same number of digits.
- **The saved games:** the format of the file does not change, because the saved secret shows the number of digits (D35).
- **The server:** the page sends `numberOfDigits` when a game starts. A request without it is refused, like one without a time limit.
- **The page:** four buttons to choose from, of which one is always chosen. It has five places and shows as many as the game needs.
- No new class, no new package and no new library.

## Order of work
1. **Diagrams:** class diagrams 2 and 3, and sequence diagrams 1 to 3. They are drawn together with this plan.
2. **Risky step, the rules and the records (NG-Start.7, NG-Sec.1, NG-Sec.2, NG-Gue.1, NG-Gue.2, NG-End.1, NG-Rec.1, NG-Rec.4):** commit only the failing tests, and wait for the author. Then write the code. Until step 3, the server always asks for 4 digits.
3. **The server (NG-Start.7, NG-Start.9, NG-End.2):** the choice in the request, and the records with the same number of digits.
4. **The page (NG-Start.7, NG-Start.8, NG-Gue.6, NG-Gue.9, NG-Gue.10, NG-Gue.14):** the choice, two to five places, the new texts in both languages, then a check in real Chrome.
5. **The documents:** `README.md` with the note about older versions (concern 7), `Test.md`, and the slide deck with its PDF.

## Test cases the author reviews in step 2
- **Valid guesses:** `52` with 2 digits, `517` with 3, `5174` with 4, `51740` with 5.
- **Wrong number of digits:** `5174` in a game with 2 digits, `52` in a game with 5, and an empty guess: refused, and not counted as a try.
- **The other rules with 2 and 5 digits:** `05` and `01234` start with 0, `55` and `51745` repeat a digit.
- **Answers:** all new examples in section 3 of the spec, for example 51740 and `51234` give `+2 -1`.
- **A win** with 2, 3, 4 and 5 digits. With 3 digits, `+2` is not a win. With 5 digits, `+4` is not a win.
- **Secrets:** with 2, 3, 4 and 5 digits, exactly 81, 648, 4,536 and 27,216 different secrets occur, and none is favored. No secret can have 1 or 6 digits.
- **Records:** a win with 2 digits and 1 try does not change the records with 4 digits, for one player and for all players. Without a won game with 5 digits, there is no record for 5.
- **Saved games:** games with 2, 3, 4 and 5 digits are there again after a new start. A file from version 3 is read as before, and its games count for 4 digits.
- **A damaged line:** a saved game in which a guess and the secret have different numbers of digits is skipped with a warning.
- **Deleting:** after the only won game with 2 digits is deleted, there is no record for 2 digits, and the record for 4 stays.

## Older tests that must change
The author accepted some of these tests earlier, so they change only if the author agrees to this plan. What
they expect stays the same, except for the two points in bold.

- `GameNumberTest`, `BestGameTest`, `GameHistoryTest` and `GamesInProgressTest` also say how many digits they mean: 4. The code `NOT_FOUR_DIGITS` gets the name `WRONG_NUMBER_OF_DIGITS`.
- `GameServerTest` and `MainTest` also send `"numberOfDigits": 4` when they start a game.
- **`AnswerTest` loses its check of `isWin()`,** because the method is removed. The new tests of a win in `GameTest` take its place.
- **The browser test expects the shorter message** "All digits must be different." (D34).

## Risks
- **Riskiest step: 2.** The number 4 is hidden in several places. If one of them is forgotten, a game with 2 digits can never be won, or one with 5 digits is won too early. So each number of digits has its own test of a win.
- **The real saved games:** all tests use temporary folders. Before the author tries version 4, Claude reads a copy of the real file with it and compares every game.
- **Phones:** the browser test simulates a screen that is 360 pixels wide. A real phone is still not tested.
- Until step 4, two tests stay red, because the new requirements have no test yet and the new texts are not on the page.

## Proof
- `cd java && mvn test` must end with `BUILD SUCCESS`, and the browser test with `ALL BROWSER CHECKS PASSED`.
- Every new example in section 3 of the spec becomes a test.
- Deliberate mistakes in a copy, such as a fixed 4 in one place, must be noticed by a test.
- The author plays games with 2, 4 and 5 digits.

## Not chosen
- **Saving the number of digits in the file:** it would say the same thing twice, and the two could contradict each other.
- **A separate class for each number of digits:** the rules are the same, and only one number differs.
- **Using 4 when a request names no number of digits:** a mistake in the page would then start the wrong game without anyone noticing.
