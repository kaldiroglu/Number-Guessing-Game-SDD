# Plan 4: The host shows new learners how to play

**Model:** Claude Opus 5.6
**Created:** 2026-12-28

Status: **accepted by the author, 2026-12-28**, together with `plan-3-enter-digits-in-any-order.md`.
Input: `intent/intent-4-show-the-secret-to-learners.md` and version 3 of `spec/spec.md`, both accepted
2026-12-28.

> **About this file.** It describes only what changes. The earlier plans still hold. Its one step with
> code comes between steps 2 and 4 of plan 3.

## How it will work
- `Options` reads the flag `--show-secret`.
- `GamesInProgress` starts every game and saves every ended one. With the flag, it prints the secret in the host's window when a game starts, and it does not save the game when it ends.
- The history and the records need no change, because they are worked out from the saved games.
- No new class, no new package and no new library. The `game` package does not change.

## Order of work
1. **Diagrams:** class diagram 3 and sequence diagrams 1, 2 and 3.
2. **Risky step, saving (NG-Show.1 to NG-Show.5):** commit only the failing tests, and wait for the author. Then write the code.
3. **The documents,** together with plan 3.

## Changed after review 2
- An ended lesson game stays in the memory of `GamesInProgress` for 10 minutes (D32). Before, it was removed after at most one second, and the page could not show the ending any more.
- `PlayerName` refuses control characters (NG-Start.2, D30), because names are now printed in the host's window.
- So, unlike "How it will work" says, the `game` package did change, in this one rule.

## Test cases the author reviews in step 2
- With the flag, Ada starts a game: the window shows `Ada started a game. The secret is 5174.`
- With the flag, games that are won, given up or abandoned: `games.jsonl` stays exactly the same, byte for byte.
- With the flag, a win with the first guess: no "best game so far", and the records stay as they were.
- With the flag, the start message says that secrets are shown and games are not saved.
- With the flag, no reply to the browser contains the secret before the game has ended.
- Without the flag, or at the next start without it: no secret is printed, and games are saved.

## Risks
- A lesson could change the real saved games by mistake. The test compares the whole file, not only the number of games.
- All tests use temporary folders, never the real saved games.

## Proof
- `cd java && mvn test` must end with `BUILD SUCCESS`.
- Every example of showing the secret in section 3 of the spec becomes a test.
- The author starts the program with the flag and plays a game.

## Not chosen
- **Saving lesson games in a separate folder:** the author decided that they are not saved. `--data` stays available.
