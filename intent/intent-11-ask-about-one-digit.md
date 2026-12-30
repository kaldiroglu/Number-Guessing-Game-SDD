# Intent 11: Ask about one digit

**Model:** Claude Opus 5.6
**Created:** 2026-12-31

Author: Akin Kaldiroglu (originator, domain expert and product owner), written up by Claude.
Status: **accepted by the author, 2026-12-31**.

> **About this file.** This is the eleventh request for the game. The first one is `intent.md`. This file
> describes only what changes. Like intents 8 to 10, it is for version 5.

**What the marks mean.** `*` means that Claude noticed a gap and proposed the item. `(*)` means that
the author asked for it, and Claude completed a missing detail. No mark means that it came from the
author. The author accepted every marked item.

## The request, in the originator's words

Only the spelling is corrected.

> A player, especially a new learner, may be able to get a hint from the game. I thought it can be via asking
> about a hypothesis. Here is how it works: the player puts a digit into the guess, but only one digit, and then
> clicks a button for confirmation from the game. If that digit is there in the secret number, then the
> hypothesis holds true, otherwise it is false.

Claude first understood that the question is about a digit anywhere in the secret. The author corrected this:

> The player asks about that specific number in a specific digit, not just the number.

## Problem

A new learner can get stuck and does not know what to try next. Today, the only ways out are to guess without a
plan or to give up.

## Proposed outcome

### Use case 1: Play the game, one addition

1. During a game, the player enters one digit in one place and leaves the other places empty. This is the
   hypothesis: "this digit is in this place."
2. The player clicks a button to ask the game. `*` The button is next to the button that sends a guess.
3. The game answers true or false.
4. The hint counts as one try.
5. `*` The hint appears in the list of guesses, with its answer, so that the player does not have to remember
   it. The places are then empty again, as after a guess.
6. The hint is saved with the game. `(*)` The details of a game in the history show the guesses and the hints in
   the order in which the player sent them.

### Examples

The secret is 5174.

| The player asks | The game answers | What the player knows now |
|---|---|---|
| `_ _ 7 _` | true | The third digit is 7. |
| `7 _ _ _` | false | The first digit is not 7. It can still be in another place. |
| `_ 6 _ _` | false | The second digit is not 6. The player does not learn whether 6 is in the secret. |

A game with 4 guesses and 2 hints has 6 tries:

```
#   Guess     Answer
1   1234      +1 -1
2   _ _ 7 _   true
3   5378      +2
4   _ 6 _ _   false
5   5179      +3
6   5174      +4
```

### Why a hint counts as one try

If hints were free, a player could ask place by place until the whole secret is known, and then win with the
first guess. The records would mean nothing. The author chose this on 2026-12-31. The other possibility was that
hints are free, but a game with a hint does not count for the records.

## Affected users and systems

- **Player:** can ask for a hint in every game, as often as the player wants. Nobody has to.
- **Admin:** sees the hints in the details of a game.
- **Host:** nothing changes.
- **Saved games:** a saved game can now contain hints. The games saved until now stay valid. They have none.

## Constraints

- `*` "False" tells nothing more. The game must not say that the digit is in another place, or that it is not in
  the secret.
- `*` The program answers, not the page. The browser still does not know the secret before the game has ended.
- `*` These questions are refused with an explanation, and do not count as a try: no digit or more than one
  digit, 0 in the first place, and a question that the player has already asked in the same game.
- `*` A hint never ends the game. To win, the player must still send the whole number.
- `*` For the time, a hint is like a guess: it starts the time limit again, and its time is recorded.
- `*` The rules of the records do not change. The tries of a game now include its hints.
- `*` A hint does not cross out a digit (intent 10). "False" does not mean that the digit is not in the secret.
- `*` The page *How to play* explains the hints, in English and in Turkish.

## Out of scope

- `*` Hints that the game gives by itself, or a hint about the best next guess.
- `*` A question about two or more digits at once.
- A limit on the number of hints. The author decided this on 2026-12-31. Every hint costs a try, so many hints
  already make the result worse.
- `*` A setting that turns the hints off.
