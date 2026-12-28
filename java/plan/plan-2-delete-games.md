# Plan 2: The admin deletes saved games

**Model:** Claude Opus 5.6
**Created:** 2026-12-28

Status: **accepted by the author, 2026-12-28** ("Plan v 2 is ok").
Input: `intent/intent-2-delete-games.md` and version 2 of `spec/spec.md`, both accepted 2026-12-28.

> **About this file.** It describes only what changes. `plan.md` describes the program as it was built
> in version 1, and everything there still holds. No code is written before the author accepts this
> file.

## How a game is deleted
- `games.jsonl` has one game per line. Until now, the program only added lines at the end.
- To delete, the program writes the lines that stay into a new file next to it, `games.jsonl.new`. Then it puts the new file in the place of the old one in a single action of the operating system.
- So there is always one complete file: the old one or the new one, never a half (NG-Del.7).
- If the new file cannot be written, for example because the disk is full, nothing is deleted and the page shows an error.
- A damaged line, which the program cannot read, is kept as it is. The program does not know whose game it was.
- Deleting and saving take turns, so a game that ends during a deletion is not lost.

## How the program knows that it is the admin
- All requests to delete go to addresses under `/api/admin/`. The browser sends the admin's sign-in only to these addresses.
- The program checks the sign-in before it looks at the request, as it already does for the list of players (NG-Del.6).

| Request | What it does |
|---|---|
| `DELETE /api/admin/games/{id}` | deletes one game |
| `DELETE /api/admin/players?name=Ada` | deletes a player with all games |
| `POST /api/admin/sign-out` | ends this sign-in; other browsers stay signed in |

- Deleting something that is already gone is answered like a success, and the page loads the current list (NG-Del.8).

## The pages
- The history page is used by players and by the admin. The delete buttons are drawn only when it was opened from the list of players.
- The question before deleting is part of our page. The browser's own question window would show its buttons in the language of the browser, not in the language chosen in the game.
- *Cancel* is selected first, so pressing Enter by mistake deletes nothing.

## Files that change
- `history/GameHistory`: two new methods, `deleteGame` and `deleteGamesOf`.
- `web/AdminSessions`: `close`, for signing out. `web/GameServer`: the three addresses above.
- `resources/web/`: `index.html`, `app.js`, `style.css`, `en.json`, `tr.json`.
- No new class, no new package and no new library. The `game` package does not change.
- `java/design/`: class diagram 3 and sequence diagram 5 change; sequence diagram 7 is new.

## Order of work
Each step writes its tests first and is one commit.
1. **Deleting in the saved games:** one game, all games of a player, the records afterwards, a new start, a failed write (NG-Del.1, 2, 4, 5, 7).
2. **The web server:** the three addresses, requests without a sign-in, a game already deleted, a player who is playing (NG-Del.6, 8, 9 and NG-Adm.7).
3. **The pages:** buttons, question and new texts in both languages, then a check in a real browser (NG-Del.3, and the buttons of NG-Del.6).
4. **The documents:** `Test.md`, `README.md` with how to keep a copy of the saved games, and the slide deck with its PDF.

Two tests fail now: every requirement needs a test, and every text of the spec must be on the pages. They stay red until step 3. After steps 1 and 2, they must be the only ones that fail.

## Risks
- **Riskiest step: 1.** It is the first time the program replaces the file with everybody's games. A test makes the write fail and checks that the file and the lists are unchanged. Another test starts the program with a half-written `games.jsonl.new` beside the real file.
- All tests use temporary folders, never the real saved games.
- A player who is in the middle of a game sees the records as they were when the game started, until it ends. This is already so in version 1, and it does not change.

## Proof
- Each of the nine examples of deleting in section 3 of the spec becomes a test.
- `cd java && mvn test` must end with `BUILD SUCCESS`, and the browser test with `ALL BROWSER CHECKS PASSED`.
- The author deletes the real test player xxx, and the four games of akin stay.

## Not chosen
- **Marking a game as deleted** instead of removing it: simpler, but the game would still be in the file (NG-Del.4).
- **A database:** it can delete safely by itself, but it is more than one small file needs.
- **A limit on wrong passwords:** the author accepted this risk for a classroom game (concern 5).
