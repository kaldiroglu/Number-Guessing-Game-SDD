# Plan: Number Guessing Game in plain Java 25

**Model:** Claude Opus 5.6
**Created:** 2026-12-27

Status: **accepted by the author, 2026-12-27** ("I accept the plan").
Input: `intent/intent.md` and `spec/spec.md`, both accepted.

> **About this file.** This is the artifact of Stage 3, Build. The spec says what the game must do.
> This file says how it will be built, in what order, what could go wrong, and how we will prove that
> it works. It was accepted before any code was written. If the code has to depart from it, this file
> is updated in the same commit.

## Where the saved games are
- A folder chosen by the host when starting the program: `--data <folder>`. Without it, the program uses `NumberGuessingGame` in the host's home folder and prints the full path.
- **Not inside the installation:** replacing or rebuilding the program could delete everyone's games.
- **Not set on the admin page:** a web page that can choose folders on the host's computer is a security risk, and moving the file during play could lose games.
- The folder holds `games.jsonl` (one game per line, readable in any text editor) and `admin.json` (the protected password).
- The spec does not cover this. It is a gap found while planning, so step 1 adds it as **NG-His.5\***.

## The web server and the pages
- The server is `HttpServer` from the JDK's own module `jdk.httpserver` (package `com.sun.net.httpserver`). It needs no servlets and no extra library. Each request runs in its own virtual thread.
- Java does not produce HTML. The server sends the HTML, CSS and JavaScript files as they are, and the pages exchange only data (JSON) with the program.
- We write the small parts this server does not have: the admin sign-in and the matching of addresses such as `/api/games/{id}`.

## The port
- The host chooses it when starting: `--port 9000`. Without the option, the port is 8080. It cannot change while the program runs.
- If the port is in use, the program does not start. It says so and suggests another port.
- At every start the program prints the address for this computer, the address for other devices, and the folder of the saved games.
- The spec does not cover this either, so step 1 adds it as **NG-Host.1\***.

## Files
- `java/pom.xml`: Java 25, with JUnit for tests and Jackson for reading and writing JSON. No framework.
- `java/src/main/java/dev/kaldiroglu/numbergame/`
  - `game/`: `Game`, `GameNumber`, `NumberProblem`, `Answer`, `Turn`, `GuessOutcome`, `Result`, `FinishedGame`, `PlayerName`, `BestGame`. Pure rules: it uses none of the other packages, and a test checks this.
  - `history/`: `GameHistory` saves and reads `games.jsonl`. `SavedGame` is one line of that file.
  - `admin/`: `AdminPassword` and `PasswordChange` set, check, change and reset the password.
  - `web/`: `GameServer` (addresses), `GamesInProgress` (running games, expired time limits, and ended games that could not be saved yet), `AdminSessions` (admin sign-in), and the helpers `Request`, `Replies`, `RequestProblem` and `PageFiles`.
  - `Main.java`, `Options.java`, `PasswordPrompt.java` and `StartMessage.java`: read `--port`, `--data` and `--reset-admin-password`, ask for the admin password when needed, start the program and show its addresses. `FolderLock.java`, added after review 1, reserves the folder for one program.
- `java/src/main/resources/web/`: HTML, CSS and JavaScript, plus `en.json` and `tr.json` for the two languages.
  - The chosen language is stored in the player's own browser (`localStorage`), not on the host's computer (NG-Lang.4).
- `java/src/test/java/dev/kaldiroglu/numbergame/`: tests in the same packages.
- `java/design/`: three class diagrams and six sequence diagrams, as PlantUML, SVG and PNG. They show the design of this plan. If the code differs, the diagram is updated in the same commit.
- At the root: `CLAUDE.md` (project rules and commands), `Test.md` (what each kind of test covers), and an updated `README.md`.

## Order of work
Each step writes its tests first, ends with all tests passing, and is one commit.
1. Add NG-His.5\* and NG-Host.1\* to `spec.md`. Add `CLAUDE.md` and the empty Maven project.
2. Secret, guess and answer.
3. A whole game: tries, both kinds of time, the three results. Tests use a replaceable clock, so nobody waits 60 seconds.
4. Best game and player names, including the Turkish I.
5. Saving and reading games.
6. Admin password: first start, change, reset.
7. Web server: play, history and admin addresses, and several games at once.
8. Pages in both languages, then a check of every screen in a real browser.
9. `Test.md`, `README.md`, and the final check of all requirement IDs.

## Risks
- **Riskiest step: 7.** A guess and an expiring time limit can arrive together. Each game handles one action at a time, and a test repeats this case many times.
- The secret could leak to the browser. A test reads every reply sent during a game and fails if the secret is in it.
- The program could stop while saving. An incomplete last line is reported and skipped; the other games still load.
- Other devices may not reach the game because of the host's firewall. `README.md` explains this.

## Proof
- Every example in section 3 of the spec becomes a test, and every test names its requirement ID or, if there is none, the decision or risk.
- One test reads `spec.md` and fails if any requirement ID has no test. Requirements visible only on a page (such as the ticking clock) are checked in the browser and listed by ID in `Test.md` with the evidence.
- `cd java && mvn test` must end with `BUILD SUCCESS`.

## Not chosen
- Spring Boot and a database: more to learn than the game needs.
- A folder per language at the root for the intent and spec: they stay shared, so later Python or .NET versions can use them.
