# Plan: Correct four weak points of the structure

**Model:** Claude Opus 5.6
**Created:** 2026-12-30

Status: the author asked for these four corrections on 2026-12-30 ("yup, do them and then push them"), and accepted
the failing tests of step 4 on the same day, before its code was written. All steps are done.
Input: the section "What could be better" in `java/design/architecture.md`.

> **About this file.** It describes only what changes. It has no number, because it does not belong to an intent:
> the players and the admin get nothing new. For the same reason, `spec/spec.md` does not change.

## What changes
1. **The limits of 10 and 600 seconds move to `Game`.** A game with another limit can no longer be created.
2. **A test for the arrows between all packages.** It also fails if a new package is added without a decision about
   its arrows.
3. **A new package `play` between `web` and `game`.** Its class `GamePlay` carries out the use case "Play the game":
   start, guess, give up, and show a game with its records. `GamesInProgress` moves there too. `GameServer` keeps
   what belongs to the web: it reads a request, asks another class, and sends the reply.
4. **One check of the admin's sign-in.** A new class `AdminRequests` in `web` answers every address under
   `/api/admin`. It checks the sign-in first. Only signing in and signing out work without it.

The use cases of the history and of the admin get no package of their own. They are one or two calls of
`GameHistory` and `AdminPassword`, so a class between them would only pass the calls on.

## Order of work
Steps 1 to 4 in the order above. In each step: first the tests, then the code. The diagrams and
`architecture.md` change in the same commit as the code. At the end: the slide deck with its PDF, the final program,
and the push.

**Step 4 is risky** in the sense of `CLAUDE.md`. Its tests are committed while they fail, and the author reviews
them before the code is written. Steps 1 to 3 move code that belongs to the rules and to saving. The tests that
the author accepted for this code stay and must still pass, so there is no new behavior to review.

## Test cases
- **The limits:** 10 and 600 seconds are allowed, 9 and 601 are not, and a game cannot be created with them.
- **The packages:** each package uses only the packages that class diagram 1 allows.
- **`GamePlay`, without a web server:** a new game comes with the records; a win updates them; a guess after the
  time limit gets the ending; an ended game is found in the history; an unknown game is not found.
- **The admin's sign-in (step 4):**
  - Without a sign-in, or with an invented one, every address under `/api/admin` answers that a sign-in is
    needed. This includes addresses that do not exist.
  - With a sign-in, an address that does not exist is "not found".
  - Signing in and signing out work without a sign-in.

## What changes for older tests
- `GamesInProgressTest` moves with its class: only its line `package` changes.
- `HowToPlayTest` reads the two limits from `Game`: one line and one import change.
- Nothing that a test expects changes.

## The only reply that changes
Today, an address such as `/api/admin/something` answers "not found" to everybody. After step 4, it answers "sign-in
needed" to somebody who has not signed in. The page never uses such an address.

## Risks
- **A moved line may change something by mistake.** The tests of `GameServerTest` use only the addresses and know no
  classes, so they check the program from outside. The browser test does the same with the pages.
- **More classes to read.** In return, each of them has one subject.

## Proof
- `cd java && mvn test` must end with `BUILD SUCCESS`, and the browser test with `ALL BROWSER CHECKS PASSED`.
- Deliberate mistakes in a copy, such as an import from `web` in `history`, must be noticed by a test.

## Not chosen
- **An interface for the saved games** (point 3 of `architecture.md`): there is only one kind of storage.
- **One class for each use case:** most of them would have one method that calls one other method.
