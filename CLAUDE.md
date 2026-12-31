# CLAUDE.md: Number Guessing Game

**Model:** Claude Opus 5.6
**Created:** 2026-12-27

Claude reads this file at the start of every session. It holds what a new team member needs on the
first day, and nothing more.

## Where things are

- `REVIEW.md`: the rules of the review. `review/`: its findings and the author's decisions.
- `intent/`: what is wanted and why, one file for each request. `spec/spec.md`: exactly what the game
  must do now.
- `java/plan/`: how the Java version is built, one file for each request. `java/design/`: its class
  and sequence diagrams, and its architecture. `java/`: its code and tests.
- The intent and the spec name no programming language, so that other versions can share them.

## Working rules

- Work on one stage at a time. A stage starts only after the author accepts the previous file.
- Behavior that is not in the spec is a gap: ask the author, do not guess.
- A new request gets a new intent file and a new plan file, for example `intent-2-delete-games.md`.
  The spec and the diagrams describe the present, so they are updated and never copied.
- When the code departs from the plan or a diagram, update that file in the same commit.
- Write the test first and see it fail. Every test names its requirement ID in
  `@DisplayName` or, if there is none, the decision or the risk that it checks.
- In a risky step, the author reviews the tests before the code is written. Risky steps are the rules
  of the game, saving and deleting games, and the admin's access.
  - The plan marks these steps and lists their test cases.
  - Commit only the failing tests, show the failures and wait. Empty classes and methods are allowed,
    so that a test fails because of a wrong result and not because it does not compile.
  - Write the code only after the author accepts the tests, and commit it separately.
  - An accepted test changes only when the author agrees. If a case is missing in the spec too, correct
    the spec first.

## Conventions

- Java 25, Maven layout, root package `dev.kaldiroglu`. No framework.
- `game/` holds pure rules: it must not use `play/`, `history/`, `admin/` or `web/`.
- Class diagram 1 decides which package may use which. A test compares it with the code.
- Time always comes from a `java.time.Clock` that is passed in, never from the system directly.
- The secret never goes to the browser before the game has ended (NG-Sec.3).
- A reply from the program may arrive late. Before it changes the page, the code checks that the person is
  still on the same page and that the game has not ended. (Added after the same kind of mistake was found in
  review 1 and in review 2.)
- A line of the saved games is read completely or skipped. Every value that a game needs is checked when the
  line is read, so that a damaged line costs only itself. (Added after the same kind of mistake was found in
  review 1 and in review 3.)
- Every page fits a screen that is 360 pixels wide. The browser test checks each page in both languages, and
  with a name of 30 wide letters where a name is shown. (Added after the same kind of mistake was found in
  review 3 and in review 4.)
- The page *How to play* tells every reason for which a guess or a question is refused. If the spec gets a new
  reason, the text on the page changes in the same commit. (Added after the same kind of mistake was found in
  review 4 and in review 5.)
- English names and comments, American spelling. Turkish text belongs only in `tr.json` and in
  test data.
- Every new `.md` file starts with the model name and the creation date.

## Commands

- Test: `cd java && mvn test` (must end with `BUILD SUCCESS`)
- Build: `cd java && mvn package`
- Run: `java -jar java/target/number-game.jar`

## Verifying your work

Run the tests before reporting any task complete, and paste the result line. If a test fails, fix the
code, not the test.

## Git

The remote is `kaldiroglu/Number-Guessing-Game-SDD` on GitHub. Push only when the author asks. Stage
paths explicitly; never use `git add -A`.
