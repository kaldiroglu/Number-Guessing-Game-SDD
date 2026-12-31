# Plan 9: The best games in the history

**Model:** Claude Opus 5.6
**Created:** 2026-12-31

Status: **accepted by the author, 2026-12-31**.
Input: `intent/intent-9-best-games-in-the-history.md` and version 5 of `spec/spec.md`, both accepted 2026-12-31.

> **About this file.** It describes only what changes. The earlier plans still hold.

## How it will work
- **The calculation already exists.** `GameHistory.bestOf(player, numberOfDigits)` finds the record at the top of the game screen. The history asks the same method for 2, 3, 4 and 5 digits. So both places always show the same best game (NG-His.8).
- **The server** sends the four best games together with the list of games.
- **The page** shows them in a small table above the list. The admin's view of a player uses the same request and the same page, so it shows them too (NG-His.9).
- After a deletion, the page already loads the history again, and so it shows the new best games.
- No new class in the game, no new package and no new library. The saved games do not change.

## Order of work
1. **Diagram:** sequence diagram 4. It is drawn together with this plan.
2. **The server (NG-His.6, NG-His.8, NG-His.9):** first the tests, then the four best games in the reply.
3. **The page (NG-His.6, NG-His.7):** first the checks in the browser test, then the table and its texts in both languages, then a look at the pictures of a computer screen and a phone.

No step is risky in the sense of `CLAUDE.md`: the rules, saving and deleting, and the admin's access do not change. So Claude writes the tests first, but does not wait for a review of them.

## Test cases
- **The example in section 3 of the spec:** 6 tries for 2 digits, 5 tries for 4 digits, and "No record yet" for 3 and 5.
- **Given up with fewer tries:** it is not a best game.
- **The same as at the top of the game screen:** for every number of digits, both show the same game.
- **A player without saved games:** the page shows only that there are no games yet.
- **The admin** sees the same best games. After the best game is deleted, the next best one is shown.
- **A phone:** with a screen that is 360 pixels wide, nothing is wider than the screen, in both languages and with a name of 30 wide letters.

No older test changes.

## Risks
- **The history gets longer.** The list of games starts lower on the page. The picture shows whether this is still comfortable.

## Proof
- `cd java && mvn test` and the browser test, as in plan 8.
- Deliberate mistakes in a copy, such as the best game of all players instead of this player's, must be noticed by a test.

## Not chosen
- **Finding the best games on the page:** the browser would need the rule for a better game a second time.
- **Columns that can be sorted:** the author chose the other idea in intent 9.
