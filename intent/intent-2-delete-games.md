# Intent 2: The admin deletes saved games

**Model:** Claude Opus 5.6
**Created:** 2026-12-28

Author: Akin Kaldiroglu (originator, domain expert and product owner), written up by Claude.
Status: **accepted by the author, 2026-12-28**.

> **About this file.** This is the second trip through the stages. The first one built the game, and
> `intent.md` describes it. This file describes only what changes. The idea came from using the game,
> which is how the playbook expects a new intent to start.

**What the marks mean.** `*` means that Claude noticed a gap and proposed the item. `(*)` means that
the author asked for it, and Claude completed a missing detail. No mark means that it came from the
author. The author accepted every marked item.

## The request, in the originator's words

Only the spelling is corrected.

> I played with the game. Maybe we can add a delete functionality for admin. It may want to delete
> some game records.
>
> For example, just to test, I played as a user XXX.
>
> Both are needed: deleting only one game, or deleting a user, which also deletes all its games.

## Problem

Every ended game is saved, and nobody can remove it from the pages. Games that were played only as a
test stay in the history next to real ones. `*` A test game that was won can even become the best game
of all players, which everybody sees at the top.

This was known: `spec/spec.md` lists it as concern 4, and the first version left it out on purpose.

## Proposed outcome

### Use case 4: Delete saved games

1. The admin signs in and chooses a player, as in use case 3.
2. The admin does one of these:
   - **deletes one game** of this player. The player's other games stay.
   - **deletes the player**, which also deletes all of the player's games.
3. `*` The game shows what will be deleted and asks the admin to confirm. The admin can still cancel.
4. `(*)` The deleted games are gone from the player's history, from the admin's pages and from the saved
   games. They do not come back after the program is started again.

### What else changes

- `*` **The records.** If a deleted game was a best game, the next best one takes its place. If no won
  game is left, the page says "No record yet".
- `*` **The list of players.** A player exists only through saved games. When the last game of a player
  is deleted, the player is gone from the list too.
- `*` **The name stays free.** Anyone can play under a deleted name again. It then starts with an empty
  history.

### Example

| | akin | xxx |
|---|---|---|
| Saved games before | 4 | 1 |
| After the admin deletes the player xxx | 4 | not in the list |

## Affected users and systems

- **Admin:** can delete one game, or a player with all games.
- **Player:** cannot delete anything, but may find that a game or a record is gone.
- **Other systems:** none.

## Constraints

- `*` Only a signed-in admin can delete. Hiding the buttons from others is not enough: the game must
  also refuse a request that does not come from the admin.
- `*` Deleting must never damage the other games, even if the program stops in the middle of it.
- `*` The new texts are needed in English and in Turkish, like all others.

## Out of scope

- `*` Undoing a deletion. The confirmation protects against a mistake.
- `*` Players deleting their own games. They have no password, so anyone could delete another person's
  games by typing that person's name.
- `*` Changing a saved game.
- `*` Choosing several games, or all games before a date, and deleting them together.

## Open questions

The author agreed with both suggestions on 2026-12-28. Stage 2 writes them into `spec.md`.

1. `*` What happens if the admin deletes a player who is playing at that moment? *Suggestion: the
   current game continues and is saved when it ends, so the player appears in the list again.*
2. `*` What happens if a game was already deleted, for example in a second browser window?
   *Suggestion: nothing more is deleted, and the page shows the current list.*
