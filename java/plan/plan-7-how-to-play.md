# Plan 7: A page that explains how to play

**Model:** Claude Opus 5.6
**Created:** 2026-12-30

Status: **accepted by the author, 2026-12-30**.
Input: `intent/intent-7-how-to-play.md` and the second addition to version 4 of `spec/spec.md`, both accepted
2026-12-30.

> **About this file.** It describes only what changes. The earlier plans still hold.

## How it will work
- **Only the page changes,** as in plan 6. It gets one more screen, *How to play*, and one more button on the start page. The rules and the saved games stay as they are.
- **The texts** go into `en.json` and `tr.json`, as in the table of the spec. **The four guesses and their answers** are written once, in `index.html`, because they are the same in both languages.
- **Opening the screen** hides the start page, but does not empty it. So everything is still there after *Back*.
- **In `GameServer`,** the two limits 10 and 600 become visible to the tests of the same package. The program behaves as before.
- No new class in the game, no new package and no new library.

## Order of work
1. **Diagram:** sequence diagram 9, for use case 7. It is drawn together with this plan. The class diagrams do not change.
2. **The example and the times (NG-How.3, NG-How.4):** a new test class compares the page with the game. It fails until the page exists.
3. **The page (NG-How.1, NG-How.2, NG-How.5, NG-How.6):** first the checks in the browser test, then the screen, then a look at the pictures of a computer screen and a phone.
4. **A review of these changes.** Review 3 did not see them. A separate Claude session reads only what changed since then.
5. **The documents and the final program:** `README.md`, `Test.md`, the slide deck with its PDF, and the program. The author's running game is stopped by the author first.

No step is risky in the sense of `CLAUDE.md`: the rules of the game, saving and deleting games, and the admin's access do not change. So Claude writes the tests first, but does not wait for a review of them.

## Test cases
- **The example:** the test takes the secret and the four guesses from the page and asks the game's own class for the answers. They must be the answers on the page.
- **The times:** the numbers 60, 10 and 600 in both languages must be the value that the start page offers and the limits that the program accepts.
- **The texts:** the page shows every text of the spec, in the same order, in English and in Turkish.
- **Going back:** the name, 3 digits and 120 seconds are still there.
- **Changing the language:** the page stays open.
- **During a game:** nothing on the page opens *How to play*.
- **A late reply:** a player presses *Start game* and opens *How to play* before the program has replied. The page stays, as the rule in `CLAUDE.md` says.
- **A phone:** with a screen that is 360 pixels wide, nothing is wider than the screen, in both languages.

No older test changes.

## Risks
- **A test cannot compare a whole sentence with the game.** It checks the numbers and the answers. The sentences, such as "Every guess that you send starts it again", are checked by reading them next to the spec. The review does this once more.
- **Three buttons and *Admin* do not fit in one line on a phone.** They continue on the next line, as they already do for long texts.
- **Until step 3, two tests stay red,** because the new requirements have no test yet and the new texts are not on the page.

## Proof
- `cd java && mvn test` must end with `BUILD SUCCESS`, and the browser test with `ALL BROWSER CHECKS PASSED`.
- Deliberate mistakes in a copy, such as the answer `+1` instead of `+1 -1` or 50 seconds instead of 60, must be noticed by a test.
- The author reads the page in both languages.

## Not chosen
- **One page together with *About the digits*:** one page answers "What are the rules?" and the other "How difficult is it?". Together, the page would be long on a phone.
- **Calculating the example's answers on the page:** the browser would need the rules of the game a second time.
