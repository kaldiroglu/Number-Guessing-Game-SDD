# Tests of the Number Guessing Game

**Model:** Claude Opus 5.6
**Created:** 2026-12-27

This file is part of Stage 4, Test. It answers one question: how do we know that the game does what
`spec/spec.md` says?

## Three kinds of tests

| Kind | What it does | Where |
|---|---|---|
| Unit test | tests one class alone, without a server or a browser | `game/`, `history/`, `admin/` and the start options |
| Integration test | starts the real server and sends requests to it, as a browser would | `web/GameServerTest` |
| End-to-end test | starts the finished program and plays in a real browser, as a person would | `java/src/test/browser/check-pages.mjs` |

The first two kinds are in `java/src/test/java/` and run with Maven. Unit tests are the fastest and
show most exactly where a mistake is. End-to-end tests are slower, but only they show that all the
parts work together.

## What each test class checks

| Test class | Kind | Subject |
|---|---|---|
| `GameNumberTest` | unit | valid and invalid numbers, and the random choice of the secret |
| `AnswerTest` | unit | the answers, with the examples of the spec |
| `GameTest` | unit | a whole game: tries, both kinds of time, the three results |
| `GameRaceTest` | unit | two actions that reach a game at the same moment, 500 times each |
| `PlayerNameTest` | unit | the length of names, and the Turkish letter I |
| `BestGameTest` | unit | which game is the best, with the example of the spec |
| `PackageRuleTest` | unit | the `game` package uses none of the others |
| `GameHistoryTest` | unit | saving, reading again, and a damaged file |
| `AdminPasswordTest` | unit | setting, checking and changing the password, and how it is saved |
| `OptionsTest`, `PasswordPromptTest`, `StartMessageTest` | unit | starting the program |
| `PagesTest` | unit | both languages are complete and match the tables of the spec |
| `GameServerTest` | integration | all three use cases through the server, and broken input |
| `RequirementCoverageTest` | unit | every requirement of the spec has a test |

## From a requirement to its test

Every test names the requirement it checks, for example:

```java
@DisplayName("NG-End.3: giving up ends the game")
```

To find the tests of a requirement, search for its ID. `RequirementCoverageTest` compares the IDs in
the spec with the IDs in the tests. It fails if a requirement has no test, and also if a test names a
requirement that does not exist.

Some requirements can be seen only on a page: the language switch (NG-Lang.1), a running game that is
not affected by it (NG-Lang.3), and the remembered language (NG-Lang.4). Only the browser test checks
them.

## How the tests were written

The tests came before the code. For each step of the plan, the tests were written and run first, to
see them fail. Then the code was written until they passed. A test that has never failed might not be
checking anything.

This was useful more than once:

- The test for the Turkish letter I did not fail when it was expected to. It showed that Java's own
  comparison already did the work, so a piece of code could be removed.
- All tests passed, but a look at the screens showed old records at the top after a win. No test had
  checked this. A failing test was added first, and then the mistake was corrected.

No test waits for a time limit of 60 seconds. The game receives its clock from outside, and the tests
use `TestClock`, which moves only when a test tells it to.

## Results on 2026-12-27

- Java: 119 tests, all passed.
- Browser: 36 checks in Google Chrome, all passed.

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
8. Press Ctrl+C in the terminal to stop the program.

The games are saved in the folder `NumberGuessingGame` in your home folder. To try the game without
using that folder, start it with `--data` and the path of another one.

## Run the tests

Java tests. The last lines must contain `BUILD SUCCESS`:

```bash
cd java && mvn test
```

Browser test. It needs Node.js and Google Chrome, and takes about 20 seconds. It uses its own port and
a temporary folder, so it does not touch real saved games:

```bash
cd java && mvn package
cd src/test/browser && npm install --no-save puppeteer-core
node check-pages.mjs screenshots
```

The last line must be `ALL BROWSER CHECKS PASSED`. If Chrome is installed in another place, set its
path in the variable `CHROME`.
