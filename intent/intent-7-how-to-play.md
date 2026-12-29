# Intent 7: A page that explains how to play

**Model:** Claude Opus 5.6
**Created:** 2026-12-30

Author: Akin Kaldiroglu (originator, domain expert and product owner), written up by Claude.
Status: **accepted by the author, 2026-12-30**, with the answer to the open question.

> **About this file.** This is the seventh request for the game. The first one is `intent.md`. This file
> describes only what changes. The idea came after the review of version 4. It becomes part of version 4,
> because version 4 is not released yet.

**What the marks mean.** `*` means that Claude noticed a gap and proposed the item. `(*)` means that
the author asked for it, and Claude completed a missing detail. No mark means that it came from the
author. The author accepted every marked item.

## The request, in the originator's words

> build the program but just a little addition: info page regarding how to play the game including timing
> restrictions

## Problem

The game does not explain itself. A new player does not know which numbers are allowed, or what an answer such
as +1 -1 means. The start page asks for a time limit, but it does not say what happens when the time is over.

## Proposed outcome

### Use case 7: Read how to play

1. `(*)` On the start page, the player chooses "How to play".
2. The page explains the goal, the guesses, the answers and the time.
3. `*` The player goes back to the start page. The name, the number of digits and the time limit are still
   there.

### Example

```
How to play

The goal
The game chooses a secret number with 2, 3, 4 or 5 digits. Find it with as few
guesses as you can. There is no limit on the number of guesses.

Your guess
All digits are different, and the first digit is not 0. The secret follows the
same rules.

The answer
+ counts the digits that are in the correct place.
- counts the digits that are in the secret, but in another place.

If the secret is 5174:
Guess   Answer   Meaning
6890    0        No digit is in the secret.
1234    +1 -1    4 is in the correct place. 1 is in another place.
1745    -4       All digits are in the secret, but none is in the correct place.
5174    +4       You win.

The time
- The time limit is for each guess, not for the whole game.
- It is 60 seconds. Before the game, you can choose from 10 to 600 seconds.
- Every guess that you send starts it again, even if the guess is not allowed.
- If you send no guess in this time, the game ends and shows the secret.
- The clock shows the time of the whole game. If two games have the same number
  of guesses, the faster one is better.

You can give up at any time. Then the game shows the secret.

[ Back ]
```

`(*)` The author asked for the page and for the time rules. Claude wrote the texts. Every rule on the page is
already in `spec.md`, so no rule of the game changes.

## Affected users and systems

- **Player:** can open one more page. Nobody has to read it before a game.
- **Admin, host and saved games:** nothing changes.

## Constraints

- `*` The page is in English and in Turkish.
- `*` The page fits the width of a phone. It may be longer than the screen.
- `*` A test compares the page with the real game: the four answers, 60 seconds, and 10 to 600 seconds. If a
  rule changes one day, the test fails until the page is changed too.
- `*` This page was not part of review 3. After it is built, its changes are reviewed before the release.

## Out of scope

- `*` Advice on how to guess well.
- `*` Pictures, sounds, or a game for practice.
- `*` Instructions for the admin and the host. They are in `README.md`.

## Open question

The author chose the first answer on 2026-12-30: only before a game. Stage 2 writes it into `spec.md`, as part
of version 4.

1. `*` Can the page also be opened during a game?
   - **Only before a game,** like the page about the digits. A player who has forgotten the meaning of + and -
     must finish the game or give up first.
   - **Also during a game.** This helps a beginner, but the time limit keeps running. A game could end while
     the player is reading.

   *Suggestion: only before a game.*
