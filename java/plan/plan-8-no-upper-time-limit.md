# Plan 8: A time limit without an upper bound, or none

**Model:** Claude Opus 5.6
**Created:** 2026-12-31

Status: **accepted by the author, 2026-12-31**, with the changes to the older tests.
Input: `intent/intent-8-no-upper-time-limit.md` and version 5 of `spec/spec.md`, both accepted 2026-12-31.

> **About this file.** It describes only what changes. The earlier plans still hold. Version 5 has four plans, 8 to
> 11, which are built in this order. The review and the final documents of all four are at the end of plan 11.

## How it will work
- **The rule stays in `Game`:** a time limit is allowed if it is 0 or at least 10 seconds. The upper limit is removed.
- **With 0,** `endIfTimeLimitPassed()` does nothing. So a game without a time limit ends only by a win or by giving up.
- **A very large time limit:** today, `Game` calculates the moment at which the time ends. With an enormous limit, Java cannot calculate this moment and stops with an error. In future, `Game` compares how long it has waited with the limit, which works for every size.
- **The server** accepts any whole number, and no longer only those that fit into Java's `int` (about 2.1 billion).
- **The page:** without a time limit, it no longer asks the program whether the time has passed. From one hour on, it shows times with hours.
- No new class, no new package and no new library. The format of the saved games does not change.

## Order of work
1. **Diagrams:** sequence diagrams 1 and 3. They are drawn together with this plan.
2. **Risky step, the time limit (NG-Start.4, NG-Start.5, NG-Start.10, NG-Start.11, NG-Time.7, NG-End.6):** commit only the failing tests of `Game`, and wait for the author. Then write the code.
3. **The server (NG-Start.5, NG-Start.11):** the same limits in a request.
4. **The page (NG-Start.12, NG-Time.6, NG-How.3):** the new note and message, the times with hours, and the new texts on *How to play*, in both languages. Then a check in real Chrome.

## Test cases the author reviews in step 2
- **Allowed:** 0, 10, 60, 601 and 1,000,000 seconds, and the largest number that Java can hold.
- **Refused:** 1 and 9 seconds, and a negative number.
- **No time limit:** after 30 days without a guess, the game is still being played, and nothing is saved. A guess is then accepted, and its time taken is 30 days.
- **No time limit, and a win:** the game ends as Won, with the right total time.
- **No time limit, and giving up:** the game ends as Given up.
- **1,000,000 seconds:** after 999,999 seconds the game goes on. After 1,000,000 it is Abandoned.
- **The largest number:** a guess, giving up and the check every second work without an error.

## Older tests that must change
The author accepted some of these tests earlier, so they change only if the author agrees to this plan.

- `TimeLimitTest` and `GameServerTest`: 601 seconds becomes an allowed time limit, and so does 0.
- `HowToPlayTest`: the page names 60, 10 and 0, and no longer 600.
- The browser test expects the new message "Enter 0 for no time limit, or a whole number from 10."

## Risks
- **A game that is never finished stays in memory** until the host stops the program. The author accepted this with intent 8 (answer A, D41). A class of students creates only a few of them.
- **A number with hundreds of digits:** JavaScript would write it in a form that the server refuses. So the page sends at most 9,007,199,254,740,991, which is about 285 million years. The player notices no difference.
- **A request that somebody writes without the page:** the JSON library refuses a number with more than 1,000 digits. Then no game starts, and the reply says that the request was not understood.

## Proof
- `cd java && mvn test` must end with `BUILD SUCCESS`, and the browser test with `ALL BROWSER CHECKS PASSED`. Until plan 11 is finished, two tests stay red, because requirements of the later plans have no test yet and their texts are not on the page.
- The five times in the table in section 3 of the spec become tests, for example 7,540 seconds as `2:05:40`.
- Deliberate mistakes in a copy, such as a game with 0 that ends at once, must be noticed by a test.

## Not chosen
- **A separate choice "no time limit" on the page:** the author asked for 0.
- **A very large upper limit instead of none:** the game would then still have to explain it.
