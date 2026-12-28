# Intent 4: The host shows new learners how to play

**Model:** Claude Opus 5.6
**Created:** 2026-12-28

Author: Akin Kaldiroglu (originator, domain expert and product owner), written up by Claude.
Status: **accepted by the author, 2026-12-28**, with the answer to the open question.

> **About this file.** This is the fourth request for the game. The first one is `intent.md`. This file
> describes only what changes. The idea came while the author was reviewing version 3 of the spec.

**What the marks mean.** `*` means that Claude noticed a gap and proposed the item. `(*)` means that
the author asked for it, and Claude completed a missing detail. No mark means that it came from the
author. The author accepted every marked item.

## The request, in the originator's words

> One more thing can be added as another feature. To show new learners how to play the game the host
> should be able to launch the game such that the game prints out the secret number each time a player
> starts the game. We can use a flag for this purpose.

## Problem

New learners have to understand answers such as `+1 -2`. That is easier when they can compare a guess
with the secret. But nobody can see the secret before the game has ended, not even the host.

## Proposed outcome

### Use case 5: Show how to play

1. The host starts the game program with a flag, for example `--show-secret`.
2. `*` At the start, the program says clearly that it will show the secrets.
3. A player starts a game.
4. `(*)` The program prints the secret in the window in which the host started it, with the player's
   name, because several people can play at the same time.
5. The host shows this window to the learners and explains each answer.

Without the flag, the program never prints a secret.

### Example

The secret is 5174. The host's window shows:

```
Ada started a game. The secret is 5174.
```

Ada enters 1234, and the page answers `+1 -1`. The host can now explain it: the 1 is in the secret, but
in another place, and the 4 is in the right place.

## Affected users and systems

- **Host:** has one more flag, and sees the secrets while it is used.
- **Learners:** see the secret only if the host shows them the window.
- **Player and admin:** the pages stay the same.

## Constraints

- `*` The secret still never goes to the player's browser before the game has ended. This feature only
  prints it on the host's side.
- `*` The flag works only for one start. The next start without it is a normal game again, so nobody
  leaves it on by mistake.
- `*` A player cannot switch it on from the pages.

## Out of scope

- `*` Showing the secret on the player's page.
- `*` A tutorial or an explanation of each answer on the pages.
- `*` Telling the players on the pages that the host can see the secrets.

## Open question

The author chose the first answer on 2026-12-28: the games are not saved. Stage 2 writes it into
`spec.md`, as part of version 3.

1. `*` Are the games saved while the flag is used? Somebody who sees the secret can win with the first
   guess, and would then be "Best of all" for everybody.
   - **They are not saved.** The history and the records stay as they were.
   - **They are saved,** as always. The admin can delete them afterwards.

   *Suggestion: they are not saved, so that a lesson never changes the real records. The program says
   this at the start too.*
