# Tests of the Number Guessing Game

**Model:** Claude Opus 5.6
**Created:** 2026-12-27

This file is part of Stage 4, Test. It answers one question: how do we know that the game does what
`spec/spec.md` says?

## Three kinds of tests

| Kind | What it does | Where |
|---|---|---|
| Unit test | tests one class alone, without a server or a browser | `game/`, `play/`, `history/`, `admin/` and the start options |
| Integration test | starts the real server and sends requests to it, as a browser would | `web/GameServerTest`, `web/AdminSignInTest` |
| End-to-end test | starts the whole program, as the host does, and plays in a real browser, as a person would | `MainTest`, `java/src/test/browser/check-pages.mjs` |

All Java tests are in `java/src/test/java/` and run with Maven. Unit tests are the fastest and
show most exactly where a mistake is. End-to-end tests are slower, but only they show that all the
parts work together.

## What each test class checks

| Test class | Kind | Subject |
|---|---|---|
| `GameNumberTest` | unit | valid and invalid numbers with 2 to 5 digits, and the random choice of the secret |
| `AnswerTest` | unit | the answers, with the examples of the spec |
| `GameTest` | unit | a whole game: tries, both kinds of time, the three results |
| `TimeLimitTest` | unit | the allowed time limits, from 10 seconds without an upper bound, and games without a time limit |
| `HintTest` | unit | asking about one digit in one place: the answers, refused questions, tries, both kinds of time |
| `GameRaceTest` | unit | two actions that reach a game at the same moment, 500 times each |
| `PlayerNameTest` | unit | the length of names, control characters, and the Turkish letter I |
| `BestGameTest` | unit | which game is the best, with the example of the spec, and only among games with the same number of digits |
| `PackageRuleTest` | unit | the `game` package uses none of the others |
| `PackageArrowsTest` | unit | the packages, and which one uses which, are as in class diagram 1 |
| `GameHistoryTest` | unit | saving, reading again, deleting, a damaged file, and a deletion that fails |
| `SavedHintsTest` | unit | how hints are saved, files from version 4, and damaged hints |
| `AdminPasswordTest` | unit | setting, checking and changing the password, and how it is saved |
| `OptionsTest`, `PasswordPromptTest`, `StartMessageTest` | unit | starting the program |
| `AboutTheDigitsTest` | unit | the page about the digits: counts the possible secrets and plays the games for the averages again |
| `HowToPlayTest` | unit | the page that explains how to play: its example answers and time limits are those of the game |
| `PagesTest` | unit | both languages are complete and match the tables of the spec |
| `GamePlayTest` | unit | use case 1 without a web server: guesses, records, giving up, the time limit, and unknown games |
| `GamesInProgressTest` | unit | a game that cannot be saved at once, and a lesson, in which no game is saved but the ending can still be shown |
| `GameServerTest` | integration | use cases 1 to 4 through the server, the number of digits, questions about one digit, the best games, requests to delete without a sign-in, broken input, and lessons |
| `AdminSignInTest` | integration | every address under `/api/admin` needs a sign-in, also one that does not exist; only signing in and signing out do not |
| `MainTest` | end-to-end | starting the program: the password, the port, the folder, different secrets, and `--show-secret` |
| `RequirementCoverageTest` | unit | every requirement of the spec has a test |

## From a requirement to its test

Every test names the requirement it checks or, if there is none, a decision or a risk, for example:

```java
@DisplayName("NG-End.3: giving up ends the game")
```

To find the tests of a requirement, search for its ID. `RequirementCoverageTest` compares the IDs in
the spec with the IDs in the tests. It fails if a requirement has no test, and also if a test names a
requirement that does not exist.

Some requirements can be seen only on a page: the language switch (NG-Lang.1), a running game that is
not affected by it (NG-Lang.3), the remembered language (NG-Lang.4), the question before deleting
(NG-Del.3), the places for a guess (NG-Gue.6 to NG-Gue.10 and NG-Gue.12 to NG-Gue.14), the number of
digits that is still chosen for the next game (NG-Start.8), the page about the digits (NG-Info.1 and
NG-Info.3 to NG-Info.6), most of the page that explains how to play (NG-How.1, NG-How.2 and NG-How.5 to
NG-How.7), the note about 0 as the time limit (NG-Start.12), times with hours (NG-Time.6), the crossed-out digits
(NG-Cross.1 to NG-Cross.7), and the button for a question (NG-Hint.1, NG-Hint.6 and NG-Hint.10). Only the browser test checks them.

## How the tests were written

The tests came before the code. For each step of the plan, the tests were written and run first, to
see them fail. Then the code was written until they passed. A test that has never failed might not be
checking anything.

This was useful more than once:

- The test for the Turkish letter I did not fail when it was expected to. It showed that Java's own
  comparison already did the work, so a piece of code could be removed.
- All tests passed, but a look at the screens showed old records at the top after a win. No test had
  checked this. A failing test was added first, and then the mistake was corrected.

- In version 2, the browser test found that the admin's history was 11 pixels too wide for a phone.

When version 2 of the spec was accepted, two tests failed at once, although nobody had changed the
code. One found requirements without a test, and the other found texts that were not on the pages. They
passed again when version 2 was built.

In version 3, the author reviewed the tests of two risky steps before the code was written: refusing the
same guess twice in a row, and not saving the games of a lesson. The failing tests and the code are
separate commits, and no accepted test was changed afterwards. Two older tests had to change, because they
sent the same guess again and again. The author agreed to this first.

All tests of version 3 passed, and the author still found something to change by playing: the digits stayed
in their places after the answer, as the spec said, but this was not good to play with. Tests show whether
the game does what the spec says. Only a person can notice that the spec should say something else.

The review before the release of version 2 showed something else: a green test proves only what it checks. The
reviewer made 14 mistakes in the program on purpose, and the tests noticed only 3 of them. The missing
checks were added. `review/review-1.md` has the details.

The review of version 3 found four more problems that no test had noticed. Two of them needed special
conditions: a reply that is lost, and a page that asks a moment too late. The browser test can now lose or
delay a reply on purpose. The reviewer's six deliberate mistakes are noticed too. `review/review-2.md` has the
details.

After the release of version 3, one test failed in a new copy of the project and passed when it was run
again. The system had given the test server a port that another program already used on this computer, and
that program answered the test. The class `FreePort` now finds a port that nobody else uses. The author agreed
to this change, and no expected result was changed. A test that fails only sometimes has a cause too.

In version 4, the author reviewed the tests of one risky step before the code was written: the rules and the
records with 2 to 5 digits. The number 4 had been fixed in several places, so a 4 could easily be forgotten.
To see whether a test would notice this, 37 mistakes were made on purpose, on copies. The tests noticed 35 of
them at once. Two tests were added for the other two:

- Without one check, the program looked for a secret with 0 digits and never stopped.
- A choice of 5 digits came back with the browser's Back button, although the page must then offer 4. The
  first test only loaded the page again. Chrome never restores the choice in that case, so this test could
  not fail.

The tests that the author had accepted were not changed.

The page about the digits shows eight numbers. `AboutTheDigitsTest` does not only compare them with the spec: it
counts the possible secrets and plays 365,000 games, which takes about one second. The games always use the same
random numbers. Without this, the test could fail by chance. For this page, 14 more mistakes were made on
purpose, and the tests noticed all of them.

A test can compare the page *How to play* with the text in the spec, but it cannot see that both leave out the
same rule. This happened, and a reviewer found it by comparing each sentence with the running game. The same
review found a page that was wider than a phone. One new check now measures every page on a phone, in both
languages and with a long name. It found that *My history* was too wide too. `review/review-4.md` has the
details.

After the release of version 4, the structure of the code was corrected, and the game had to stay the same. The tests
that talk to the program from outside, `GameServerTest` and the browser test, did not change at all, so they could
show this. The author reviewed the tests for the admin's sign-in before the code was written. Nobody can test an
address that will be added next year. So the tests use addresses that do not exist: if the program asks for the
sign-in before it looks for the address, a forgotten check cannot open anything.

In version 5, the author reviewed the tests of two risky steps before the code was written: the time limit without an
upper bound, and the hints with their place in the saved games. One accepted test was wrong: it said that the question
`__7` is never allowed, but it is right in a game with 3 digits. The code was right, and the spec showed it. Claude
did not change the test on its own. It stayed red until the author agreed to correct it.

Before the review, 20 mistakes were made on purpose, on copies, and the tests noticed all of them. A copy of the real
saved games was read and saved again with version 5, and every line stayed the same. The released version 4 was started
with an invented game that has a hint: it skips this game and says so.

The review of version 5 found a mistake that no test could see, because no test pressed twice on the same point of the
screen: on a phone, a message disappeared, the buttons moved, and the second tap gave up the game. The browser test now
does this too. The reviewer also made 12 mistakes that no test noticed. Tests were added, and each mistake was made
again to prove that it is noticed now. `review/review-5.md` has the details.

Two checks in the browser test failed only sometimes, when the computer was busy or by chance. In each case the page
was right and the check allowed too little time.

No test uses the real saved games. Every test works in its own temporary folder.

No test waits for a time limit of 60 seconds. The game receives its clock from outside, and the tests
use `TestClock`, which moves only when a test tells it to.

## Results

| Version | Date | Java tests | Checks in Google Chrome |
|---|---|---|---|
| 1 | 2026-12-27 | 119, all passed | 36, all passed |
| 2 | 2026-12-28 | 133, all passed | 50, all passed |
| 2, after review 1 | 2026-12-28 | 154, all passed | 61, all passed |
| 3 | 2026-12-28 | 168, all passed | 84, all passed |
| 3, after the author's check | 2026-12-28 | 168, all passed | 86, all passed |
| 3, after review 2 | 2026-12-28 | 182, all passed | 104, all passed |
| 4 | 2026-12-29 | 255, all passed | 128, all passed |
| 4, with the page about the digits | 2026-12-29 | 257, all passed | 140, all passed |
| 4, after review 3 | 2026-12-30 | 273, all passed | 146, all passed |
| 4, with the page that explains how to play | 2026-12-30 | 277, all passed | 159, all passed |
| 4, after review 4 | 2026-12-30 | 277, all passed | 160, all passed |
| 4, with the corrected structure | 2026-12-30 | 309, all passed | 160, all passed |
| 5 | 2026-12-31 | 384, all passed | 222, all passed |
| 5, after review 5 | 2026-12-31 | 389, all passed | 232, all passed |

## Try the game yourself

Automatic tests check only what somebody thought of. A person who plays also notices what nobody
wrote down, so this check belongs to Stage 4 too.

Build the program and start it:

```bash
cd java
mvn package
java -jar target/number-game.jar
```

1. At the first start, the program asks for a new admin password of at least 8 characters, twice.
   Nothing appears while you type. This is intended.
2. When you see `Number Guessing Game is running.`, open http://localhost:8080 in a browser. Leave the
   terminal window open, because the game runs there.
3. Type a name, press **Start game** and play until you win. Look at the records at the top.
4. Start another game and press **Give up**. Start a third one and wait until the time limit is over.
   A limit of 10 seconds makes this quick.
5. Open **My history**. It must show all three games, with their details.
6. Switch the language to Turkish and look at the same pages again.
7. Open **Admin**, sign in with the password from point 1 and look at the games of all players.
8. Delete one game, and cancel once to see that nothing happens. Then delete a player whom you made up
   for this test. The other players' games must still be there.
9. Press **Sign out**, then **Admin**. The page must ask for the password again.
10. Press Ctrl+C in the terminal to stop the program.

New in version 3:

1. Start a game, choose the third place and enter a digit there first. Fill the other places in any order.
2. Send the guess. After the answer, the four places must be empty and the first one chosen. Enter the same
   guess again: the game must refuse it, the digits must stay, and the list must still show one guess.
3. Do the same on a real phone. The terminal shows the address for other devices. Look closely at the
   Backspace key: it must empty the chosen place and, in an empty place, go one place to the left. The
   browser test only simulates a phone, so this check is important.
4. Copy a number such as 5174, choose the first place and paste. The digits must fill all four places.
   Then try the Delete key and Cut in one place. The browser test does not use the real clipboard.
5. Stop the program and start it with the flag:

   ```bash
   java -jar target/number-game.jar --show-secret
   ```

   Start a game. The terminal must show the secret with the player's name, and the page must not. Finish
   the game. It must not be in **My history**, and the records must be as before. Start another game with
   a limit of 10 seconds and wait: the page must show the ending and the number.
6. Stop the program and start it without the flag. The terminal must not show a secret any more.

New in version 4:

1. Start a game with 2 digits. The page must show two places and "Records with 2 digits". Win the game, and
   look at the message about your best game.
2. Press **Play again**. The 2 must still be chosen. Choose 5 and play again: five places, and other records.
3. Play with 4 digits. Your record from before version 4 must still be there.
4. Load the page again. The 4 must be chosen.
5. Start a game with 5 digits on a real phone. All five places must be next to each other. The browser test
   only simulates a screen that is 360 pixels wide.
6. On the start page, enter a name, choose 2 digits and press **About the digits**. Read the page in English and
   in Turkish, and go back. The name and the 2 digits must still be there.
7. Press **How to play** and read the page in both languages. Then start a game with a limit of 10 seconds and
   check the rules about the time: a guess that is not allowed starts the limit again, and without a guess the
   game ends and shows the number.
8. If you know a child who can read numbers: let the child play with 2 digits. No test can show whether
   this is fun.

New in version 5:

1. Enter 0 as the time limit and start a game. Leave it for some minutes, come back and guess. The game must go on.
2. Start a game with a limit of 1000000. Give up and look at the details in **My history**.
3. Look at **Best games** in **My history**. Compare the four lines with the games in the list below.
4. During a game, click some digits below the buttons. Each one gets a red X, and a second click removes it. Send a
   guess with a crossed digit: this must still be possible. In the next game, no digit may be crossed.
5. Enter one digit in one place and press **Ask about one digit**. The list must show the question with true or false,
   and it must count as one try. Ask the same again: the game must refuse it.
6. Enter one digit and press the Enter key. This is a guess with missing digits, not a question, so it must cost no try.
7. Win a game with some questions, and look at its details in **My history**, in both languages.
8. Read the two new parts of **How to play** in both languages.
9. On a real phone, press **Guess** with one digit, so that a message appears. Then tap the right part of **Ask about one
   digit** twice, quickly. The game must go on. The browser test only simulates a phone.

The games are saved in the folder `NumberGuessingGame` in your home folder. To try the game without
using that folder, start it with `--data` and the path of another one.

**The author's check of version 2, 2026-12-28.** The author deleted the player xxx, who had been made up
for a test, in the real saved games. The four games of the other player are still there, and the file
no longer contains xxx. The author then accepted version 2.

**The author's check after review 1, 2026-12-28.** The author tried the corrected game and accepted it
for release.

**The author's check of version 3, 2026-12-28.** The author tried version 3 and asked for one change: the
places must be cleared after the answer. The author tried the changed game and accepted version 3.

**The author's check after review 2, 2026-12-28.** The author was asked to try the corrected game, and
accepted version 3 for release. No check on a real phone has been reported.

**The author's check of version 4, 2026-12-29.** The author played with 2 and 5 digits, and asked for a page about
the digits. After that page was built, the author accepted version 4. No check on a real phone, or with a
child, has been reported.

**The author's check before the release of version 4, 2026-12-30.** The author was asked to try the final program,
answered "nop, it is fine for now" to the question about changes, and accepted version 4 for release. No check on a
real phone, and no check with a child, has been reported.

**The author's check of version 5, 2026-12-31.** The author tried the program after the corrections of review 5, asked
for no change, and accepted version 5, and then its release. No check on a real phone has been reported.

## Run the tests

Java tests. The last lines must contain `BUILD SUCCESS`:

```bash
cd java && mvn test
```

Browser test. It needs Node.js and Google Chrome, and takes about 45 seconds. It uses its own port and
a temporary folder, so it does not touch real saved games:

```bash
cd java && mvn package
cd src/test/browser && npm install --no-save puppeteer-core
node check-pages.mjs screenshots
```

The last line must be `ALL BROWSER CHECKS PASSED`. If Chrome is installed in another place, set its
path in the variable `CHROME`.
