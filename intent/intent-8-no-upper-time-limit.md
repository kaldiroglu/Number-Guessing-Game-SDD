# Intent 8: No upper bound for the time limit

**Model:** Claude Opus 5.6
**Created:** 2026-12-31

Author: Akin Kaldiroglu (originator, domain expert and product owner), written up by Claude.
Status: **accepted by the author, 2026-12-31**, with the answer to the open question.

> **About this file.** This is the eighth request for the game. The first one is `intent.md`, which set the
> time limit from 10 to 600 seconds. This file describes only what changes. It is the first request for
> version 5.

**What the marks mean.** `*` means that Claude noticed a gap and proposed the item. `(*)` means that
the author asked for it, and Claude completed a missing detail. No mark means that it came from the
author. The author accepted every marked item.

## The request, in the originator's words

Only the spelling is corrected.

> For the time limit, there shall be no upper bound, which is 600 now. The player can put there any number
> such as 1000000, or 0, which means no time limit at all.

## Problem

A player who wants to think longer than 10 minutes about one guess cannot do it. A player who does not want a
time limit cannot turn it off.

## Proposed outcome

### Use case 1: Play the game, one step changes

1. Before the game starts, the player enters any time limit from 10 seconds, without an upper bound.
2. The player can also enter 0. Then the game has no time limit and waits for every guess as long as the
   player wants.
3. `*` If the player changes nothing, the time limit is still 60 seconds. The page says that 0 means no time
   limit.

### Examples

| The player enters | What happens |
|---|---|
| 60 | as before |
| 1000000 | The game waits about 11 and a half days for each guess. |
| 0 | The game has no time limit. |
| 5 | `*` The game refuses it and explains what is allowed: 0, or 10 and more. |
| -1, 2.5, or nothing | `*` The game refuses it with the same message. |

### When the player leaves a game without a time limit

Today, the time limit also ends the games that players leave: the game is saved as Abandoned. Without a limit,
this does not happen.

- The game never ends by itself. It is not saved, so it is not in the history.
- `*` The program forgets it when the host stops the program. This is already so for every game in progress.
- `*` As today, the player cannot return to a game after the page is closed.

The author chose this on 2026-12-31. The other possibility was to end such a game after a long time, for
example 24 hours. But then 0 would not really mean "no time limit".

## Affected users and systems

- **Player:** can choose a longer time limit, or none.
- **Admin:** does not see a game without a time limit that a player has left, because it is not saved.
- **Host:** nothing changes. A game that a player has left stays in the memory of the program until the host
  stops it. One game needs very little memory.
- **Saved games:** nothing changes. The time limit is not saved with a game, today or in the future.

## Constraints

- `*` A very large number must work like any other. It must never lead to an error.
- `*` The clock still shows the time of the game, and the time is still saved, also without a time limit.
- `*` Games with every time limit, and games without one, count for the same records. Today, games with 10 and
  with 600 seconds already do.
- `*` These texts change in English and in Turkish: the note next to the time limit, the message for a time
  limit that is not allowed, and the time rules on the page *How to play*.

## Out of scope

- `*` Returning to a game after the page is closed.
- `*` Stopping the clock during a game.
- **The iPhone app.** It comes later, with its own intent. The author already decided one difference: as long as
  the app runs in the background, the player may come back and continue the game.

## Open question

The author chose the first answer on 2026-12-31: with hours. Stage 2 writes it into `spec.md`.

1. `*` How does the page show the time of a game that takes an hour or more? Today it shows only minutes and
   seconds, so a game of 2 hours, 5 minutes and 40 seconds has the time `125:40`. Such games will be more usual
   now.
   - **With hours:** `2:05:40`. Shorter times look as before, for example `1:14`.
   - **As today:** `125:40`. Nothing has to be built.

   *Suggestion: with hours, because a long time is easier to read this way.*
