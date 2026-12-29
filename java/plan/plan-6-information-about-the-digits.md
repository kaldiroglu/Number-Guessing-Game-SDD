# Plan 6: A page about the number of digits

**Model:** Claude Opus 5.6
**Created:** 2026-12-29

Status: **accepted by the author, 2026-12-29**.
Input: `intent/intent-6-information-about-the-digits.md` and the addition to version 4 of `spec/spec.md`, both
accepted 2026-12-29.

> **About this file.** It describes only what changes. The earlier plans still hold.

## How it will work
- **Only the page changes.** Its files get one more screen, *About the digits*. The server, the rules and the saved games stay as they are.
- **The numbers** are written once, in `app.js`: for each number of digits, how many secrets are possible and the average tries. The browser writes them as usual in the chosen language, so `4536` becomes `4,536` or `4.536`.
- **Opening the screen** hides the start page, but does not empty it. So the name, the number of digits and the time limit are still there after *Back*.
- **The texts** go into `en.json` and `tr.json`, as in the table of the spec.
- No new class in the game, no new package and no new library.

## Order of work
1. **Diagram:** sequence diagram 8, for use case 6. It is drawn together with this plan. The class diagrams do not change.
2. **The numbers (NG-Info.2):** a new test class counts the possible secrets and plays the games again. It fails until the numbers are in `app.js`.
3. **The page (NG-Info.1, NG-Info.3 to NG-Info.6):** first the checks in the browser test, then the screen and its texts, then a look at the pictures of a computer screen and a phone.
4. **The documents:** `README.md`, `Test.md`, and the slide deck with its PDF.

No step is risky in the sense of `CLAUDE.md`: the rules of the game, saving and deleting games, and the admin's access do not change. So Claude writes the tests first, but does not wait for a review of them.

## Test cases
- **Possible secrets:** the test tries every number with 2, 3, 4 and 5 digits and counts the valid ones. The result must be the number on the page.
- **Average tries:** the test plays games with the game's own classes, as D38 describes, and rounds the average to one decimal. The result must be the number on the page. It always uses the same random numbers, so it cannot pass today and fail tomorrow.
- **The table:** the page shows the four rows of the spec, in English and in Turkish.
- **Going back:** the name, 2 digits and 90 seconds are still there.
- **Changing the language:** the page stays open, and `4,536` becomes `4.536`.
- **During a game:** nothing on the page opens *About the digits*.
- **A late reply:** a player presses *Start game* and opens *About the digits* before the program has replied. The page about the digits stays, as the rule in `CLAUDE.md` says.
- **A phone:** with a screen that is 360 pixels wide, nothing is wider than the screen, in both languages.

No older test changes.

## Risks
- **The average of 3 digits is close to a border:** it is 5.16, and below 5.15 the page would have to show 5.1. So the test plays many games with 3 digits. Claude tried this: all four numbers of digits together take about one second.
- **Until step 3, two tests stay red,** because the new requirements have no test yet and the new texts are not on the page.
- **A real phone** is still not tested.

## Proof
- `cd java && mvn test` must end with `BUILD SUCCESS`, and the browser test with `ALL BROWSER CHECKS PASSED`.
- Deliberate mistakes in a copy, such as `5.3` instead of `5.4`, must be noticed by a test.
- The author opens the page in both languages, and tries it together with the rest of version 4.

## Not chosen
- **Asking the server for the numbers:** they are the same for everybody and never change while the program runs.
- **Measuring the averages when the page is opened:** the player would wait, and the last decimal could change every time.
- **Writing the numbers into the texts of both languages:** each number would be there twice, and the two could differ.
