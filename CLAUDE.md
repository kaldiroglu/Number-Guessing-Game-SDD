# CLAUDE.md: Number Guessing Game

**Model:** Claude Opus 5.6
**Created:** 2026-12-27

Claude reads this file at the start of every session. It holds what a new team member needs on the
first day, and nothing more.

## Where things are

- `intent/intent.md`: what is wanted and why. `spec/spec.md`: exactly what the game must do.
- `java/plan/plan.md`: how the Java version is built. `java/design/`: its class and sequence diagrams.
  `java/`: its code and tests.
- The intent and the spec name no programming language, so that other versions can share them.

## Working rules

- Work on one stage at a time. A stage starts only after the author accepts the previous file.
- Behavior that is not in the spec is a gap: ask the author, do not guess.
- When the code departs from the plan or a diagram, update that file in the same commit.
- Write the test first and see it fail. Every test names its requirement ID in `@DisplayName`.

## Conventions

- Java 25, Maven layout, root package `dev.kaldiroglu`. No framework.
- `game/` holds pure rules: it must not use `history/`, `admin/` or `web/`.
- Time always comes from a `java.time.Clock` that is passed in, never from the system directly.
- The secret never goes to the browser before the game has ended (NG-Sec.3).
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

Local repository, no remote. Stage paths explicitly; never use `git add -A`.
