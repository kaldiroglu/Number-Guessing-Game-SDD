# Number Guessing Game: an AI-native SDLC example

**Model:** Claude Opus 5.6
**Created:** 2026-12-27

For further enquiry please contact Akin Kaldiroglu at akin@kaldiroglu.dev

## What this project is

A game in which a player finds a hidden number by reasoning from the answer to each guess. The number has
2, 3, 4 or 5 digits, as the player chooses.
It is also a course example: it is built with Claude Code, stage by stage, following Anthropic's
[*The AI-native SDLC playbook*](https://claude.com/resources/articles/the-ai-native-sdlc-playbook).

## Expected benefits

- Shows how an idea becomes working software through a chain of small, readable files.
- Shows which decisions people make and which work Claude does.
- Lets a reader trace any behavior of the game back to the request that caused it.

## How the method works

SDLC means *software development life cycle*: the stages software goes through, from idea to
maintenance. In the playbook, each stage ends by saving a file, and the next stage starts by reading
it. A person approves each file before the next stage starts. Each approval is one git commit, so
the git history shows what was decided and when.

Version 1 is the game. Version 2 lets the admin delete saved games. In version 3, the player enters the
digits of a guess in any order, and the host can show the secret to new learners. In version 4, the player
chooses how many digits the secret has, one page tells how difficult each choice is, and another one explains how
to play. In version 5, the time limit can be as long as the player wants, or there is none. The history shows the best
game for each number of digits. During a game, the player can cross out digits and ask about one digit in one place.

| Stage | Question it answers | File | Version 1 | Version 2 | Version 3 | Version 4 | Version 5 |
|---|---|---|---|---|---|---|---|
| 1. Plan | What do we want, and why? | in `intent/` | accepted 2026-12-27 | accepted 2026-12-28 | two intents, accepted 2026-12-28 | three intents, accepted 2026-12-29 and 2026-12-30 | four intents, accepted 2026-12-31 |
| 2. Design | What exactly must the game do? | `spec/spec.md` | accepted 2026-12-27 | accepted 2026-12-28 | accepted 2026-12-28 | accepted 2026-12-29, with an addition on the same day and another one on 2026-12-30 | accepted 2026-12-31 |
| 3. Build | How will we build it, and in what order? | in `java/plan/` and `java/design/`, `CLAUDE.md`, then the code | plan accepted and code built 2026-12-27 | plan accepted and code built 2026-12-28 | two plans accepted and code built 2026-12-28 | three plans accepted and code built 2026-12-29 and 2026-12-30 | four plans accepted and code built 2026-12-31 |
| 4. Test | How do we know it works? | the tests and `Test.md` | all tests pass; the author played it on 2026-12-28 | all tests pass; accepted by the author 2026-12-28 | all tests pass; the author asked for one change after trying it; accepted by the author 2026-12-28 | all tests pass; the author asked for one more page; accepted by the author 2026-12-29 | all tests pass; tried and accepted by the author 2026-12-31, after the review |
| 5. Deploy | Is it good enough to release? | `REVIEW.md`, then the findings in `review/` | reviewed together with version 2 | reviewed 2026-12-28, all findings corrected; accepted for release by the author 2026-12-28 | reviewed 2026-12-28, all findings corrected or accepted; accepted for release by the author 2026-12-28 | reviewed 2026-12-30, all findings corrected; a small second review of the last changes on the same day, all findings corrected; accepted for release by the author 2026-12-30 | reviewed 2026-12-31, all findings corrected; accepted for release by the author 2026-12-31 |
| 6. Maintain | What did we learn from using it? | the next intent | playing it led to version 2 | playing it led to version 3 | a question from the author led to version 4 | playing it led to version 5 | not started |

### New files and updated files

A new request goes through the stages again. The first request is `intent/intent.md`, and every
later one has a number, for example `intent/intent-2-delete-games.md`.

| File | What it describes | When a new request comes |
|---|---|---|
| Intent | one request: who wanted what, and why | a new file |
| Spec | what the game must do now | the same file is updated |
| Plan | how one request is built | a new file |
| Diagrams | the design as it is now | the same files are updated |

There is only one spec, because two could contradict each other. Git keeps every earlier version of it.

## Functional properties

1. **Play the game:** enter a name, choose 2, 3, 4 or 5 digits, start the clock, and guess until the number
   is found. The digits of a guess can be entered in any order. After the answer, the places are empty
   again. Each number of digits has its own records. The time limit for each guess is 60 seconds at first, and the
   player can choose any whole number from 10, or 0 for no time limit. During the game:
   - The player can **cross out digits** from 0 to 9, as a note. This does not change what can be entered.
   - The player can **ask about one digit in one place**. The game answers true or false, and each question counts as
     one try.
2. **See my history:** a player's own games, with the details of each, and the best game for each number of digits.
3. **See all history:** the admin sees the games of every player.
4. **Delete saved games:** the admin deletes one game, or a player with all games. Players cannot
   delete anything.
5. **Show how to play:** for a lesson, the host starts the program so that it shows the secret of each
   game in the host's window. These games are not saved.
6. **Read about the digits:** a page tells how many numbers are possible with 2, 3, 4 and 5 digits, and how
   many tries a computer program needs on average.
7. **Read how to play:** a page explains the goal, the guesses, the answers with an example, the rules about
   the time, and the two kinds of help during a game.

The pages are in English and Turkish. Several people on the same network can play at the same time.

The full description is in `intent/`, and the exact rules are in `spec/spec.md`.

## Architecture

One Java 25 program holds the rules, the saved games and a small web server. Players use it with a
browser. There is no framework and no database.

| Package in `dev.kaldiroglu.numbergame` | Responsibility |
|---|---|
| `game` | the rules; uses none of the other packages |
| `play` | the use case "Play the game": the games in progress, guesses, questions, and the records at the end |
| `history` | saves and reads finished games |
| `admin` | the admin password |
| `web` | the server that connects the browser with the other packages |

- The server is `HttpServer`, which is included in the JDK. It sends the page files as they are and
  exchanges only data (JSON) with them.
- The only library is Jackson, which reads and writes JSON. The tests use JUnit.
- `java/plan/plan.md` records the decisions, and `java/design/` shows them as diagrams.
- `java/design/architecture.md` explains the principles, the qualities and the weak points of this structure.

## Good to know for the host

- **Admin password:** the program asks for it at the first start. Choose one that you do not use
  anywhere else, because the connection between the browsers and the program is not encrypted. The
  admin can change it on the admin page. If it is forgotten, start the program with
  `--reset-admin-password`.
- **Saved games** are in the folder `NumberGuessingGame` in your home folder, or in the folder you
  choose with `--data`. The file `games.jsonl` has one game per line and can be opened with any text
  editor.
- **A copy of the saved games:** games that the admin deletes cannot be brought back, so make a copy
  from time to time. Stop the program and copy the folder. On macOS and Linux, this command makes a
  new folder each time, with the date and time in its name:
  `cp -R ~/NumberGuessingGame ~/NumberGuessingGame-$(date +%Y-%m-%d-%H%M%S)`. To go back, stop the
  program and copy `games.jsonl` from the newest copy into the original folder.
- **Going back to version 3:** it knows only games with 4 digits, so it skips every saved game with 2, 3 or
  5 digits and says so in the terminal. The games stay in the file, and version 4 shows them again.
- **Going back to version 4:** it skips every saved game in which the player asked about a digit, and says so in the
  terminal. The games stay in the file, and version 5 shows them again.
- **One program for each folder:** a second program with the same folder does not start. The file
  `in-use.lock` in the folder serves this purpose. It is empty and needs no attention.
- **If a game cannot be saved**, for example because the disk is full, the program says so in the
  terminal and tries again every second. Do not stop it before the problem is solved.
- **Showing new learners how to play:** start the program with `--show-secret`. The terminal then shows
  a line such as `Ada started a game. The secret is 5174.` for each game. The players' pages never show
  the secret before the end. No game is saved, so a lesson does not change the records. The next start
  without the flag is a normal one.
- **Signing out:** the admin should press *Sign out* before leaving a computer that others use.
- **Other devices** need to be on the same network. If they cannot open the address, the firewall of
  the host's computer may be blocking the program.
- **Stopping the program** with Ctrl+C loses the games that are being played at that moment.
- **Building the program again:** stop it first. `mvn package` replaces the file from which the program is
  running, and the pages then stop answering. Finished games are already saved.

## Run it with

You need Java 25 and Maven.

```bash
cd java
mvn test                              # run the Java tests
mvn package                           # build the program
java -jar target/number-game.jar      # start the game
```

The first start asks for a new admin password of at least 8 characters, twice. Nothing appears while
you type. When you see `Number Guessing Game is running.`, open http://localhost:8080 in a browser.
Press Ctrl+C in the terminal to stop the game.

Options for starting:

```bash
java -jar target/number-game.jar --port 9000 --data /path/to/a/folder
java -jar target/number-game.jar --reset-admin-password
java -jar target/number-game.jar --show-secret        # for lessons: shows secrets, saves no games
```

`Test.md` explains all tests, including the one that plays in a real browser. It also has a list of
things to try yourself. `slides/` holds the slide deck about this project.
