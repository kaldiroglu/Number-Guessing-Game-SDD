# Intent 9: The best games in the history

**Model:** Claude Opus 5.6
**Created:** 2026-12-31

Author: Akin Kaldiroglu (originator, domain expert and product owner), written up by Claude.
Status: **accepted by the author, 2026-12-31**.

> **About this file.** This is the ninth request for the game. The first one is `intent.md`. This file
> describes only what changes. Like intent 8, it is for version 5.

**What the marks mean.** `*` means that Claude noticed a gap and proposed the item. `(*)` means that
the author asked for it, and Claude completed a missing detail. No mark means that it came from the
author. The author accepted every marked item.

## The request, in the originator's words

Only the spelling is corrected.

> When the player looks at her history, she should be able to see the best scores. They might be like: best one
> for 2 digits, best one for 3 digits, etc. Or you can make the "Tries" and "Time" columns sortable, so when a
> player clicks on the "Time" or "Tries" header, the table is sorted by that column.

The author chose the first idea on 2026-12-31. The section *Out of scope* says why the second one was left out.

## Problem

A player sees her best game only at the top of a running game, and only for the number of digits of that game.
In her history, she has to look for it in a list of all her games.

## Proposed outcome

### Use case 2: See my history, one step changes

1. The player opens her history. Above the list of games, the page shows her best game for each number of
   digits: 2, 3, 4 and 5.
2. `(*)` For each best game, the page shows the tries and the total time, as at the top of a running game.
3. `*` For a number of digits without a won game, the page shows "No record yet".
4. `*` The list of all games stays as it is, with the newest game first.

### Example

Ada has saved these games:

| Digits | Result | Tries | Time |
|---|---|---|---|
| 4 | Won | 7 | 2:10 |
| 4 | Won | 5 | 3:05 |
| 4 | Given up | 2 | 0:40 |
| 2 | Won | 6 | 1:14 |
| 5 | Abandoned | 4 | 2:30 |

Above the list, her history shows:

```
Best games
2 digits   6 tries   1:14
3 digits   No record yet
4 digits   5 tries   3:05
5 digits   No record yet
```

The game with 2 tries is not a best game, because the player gave up. The abandoned game with 5 digits does not
count either.

## Affected users and systems

- **Player:** sees the best games without searching.
- **Admin:** `*` sees the same best games when the admin opens the history of a player. After a game is deleted,
  the best games are those of the games that are left.
- **Host and saved games:** nothing changes. The best games are found from the saved games, so games from older
  versions count too.

## Constraints

- `*` The rules of the records stay the same: only won games count, fewer tries are better, and with equal tries
  the shorter time is better. The history and the top of a running game must never show different best games.
- `*` If a player has no saved games, the page shows only the message that there are no games yet.
- `*` The best games fit the width of a phone and are shown in English and in Turkish.

## Out of scope

- **Sorting the list by tries or by time.** It would mix games with different numbers of digits, and games that
  were not won: a player who gives up at once has 0 tries and would always be first. It can become its own
  request later.
- `*` The best games of all players in the history. They are still at the top of a running game.
- `*` More than one best game for each number of digits.
