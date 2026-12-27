# Intent: Number Guessing Game

**Model:** Claude Opus 5.6
**Created:** 2026-12-27

Author: Akin Kaldiroglu (originator, domain expert and product owner), written up by Claude.
Status: **accepted by the author, 2026-12-27**.

> **About this file.** This is the artifact of Stage 1, Plan. It says what is wanted and why, before
> anyone decides how to build it. The next stage reads this file, not the conversation that
> produced it, so everything that matters must be written here.

**What the marks mean.** `*` means that Claude noticed a gap and proposed the item. `(*)` means that
the author asked for it, and Claude completed a missing detail. No mark means that it came from the
author. The author accepted every marked item. The marks were added after this file was accepted and
did not change its meaning. `spec/spec.md`, section 9, explains the gaps.

## The request, in the originator's words

> This is a number guessing game played between the game and a person, who is the player.
>
> The game holds a 4-digit number in its memory and the player tries to find it by giving several
> guesses.

## Problem

There are two needs:

- `*` **The player** wants a short game of logic: find a hidden number by reasoning from the answer to
  each guess, and see their results improve over time.
- `(*)` **The course** needs an example small enough to understand quickly, yet complete enough to go
  through every stage of the AI-native SDLC.

## Proposed outcome

### Use case 1: Play the game

1. The player enters a name. There is no password.
2. The player keeps the time limit of 60 seconds per guess, or changes it.
3. The player starts the game. The game chooses a secret number, and a visible clock starts.
4. The player enters a guess. The game shows the guess and its answer, and all earlier guesses and
   answers stay visible.
5. Step 4 repeats until the game ends. There is no limit on the number of guesses.

The top of the game shows two records: the player's own best game and the best game of all players.

**The secret number** has 4 digits, all different, and does not start with 0. That gives
9 × 9 × 8 × 7 = 4,536 possible numbers. A guess must follow the same rules.

**The answer** to a guess has two parts:

- `+` counts the digits that are in the secret number and in the correct place.
- `-` counts the digits that are in the secret number but in the wrong place.
- If no digit is in the secret number, the answer is `0`.

| Secret | Guess | Answer | Why |
|---|---|---|---|
| 5174 | 1234 | `+1 -1` | 4 is in its place; 1 is in the wrong place |
| 5174 | 6890 | `0` | no digit is in the secret number |
| 5174 | 5174 | `+4` | every digit is in its place: the player wins |

`*` **An invalid guess**, such as `1123`, `0123`, `12a4` or `123`, is explained to the player, who then
tries again. It does not count as a guess and is not saved.

**A game ends in one of three ways.** The clock stops in all of them:

| Result | When | What the player sees |
|---|---|---|
| Won `(*)` | the answer is `+4` | a congratulation, the number, the count of guesses and the total time; also a note if this is the player's best game so far |
| Given up `(*)` | the player chooses to stop | the number and the count of guesses |
| Abandoned `(*)` | the player enters nothing within the time limit | the reason the game ended, and the number |

`*` **The best game** is the won game with the fewest guesses. If two are equal, the shorter total time
is better.

### Use case 2: See my history

`(*)` The player sees a list of their own games: date, secret number, result, count of guesses and total
time. Opening a game shows every guess with its answer and the time it took.

### Use case 3: See all history

The admin enters a password and sees all players. Choosing a player shows the same list and the
same details as use case 2.

### What is saved for each game

- `(*)` The player's name, the date, the secret number, the result and the count of guesses.
- The total time, from the start of the game to its end.
- For each guess: the digits entered, the answer, and the time taken.

### Two different times

| Name | What it is for | When it restarts |
|---|---|---|
| Time limit `(*)` | noticing that the player has left | whenever the player enters something, even an invalid guess |
| Time taken `(*)` | recording how long the player needed for a guess | only when the game answers a valid guess |

`*` The time taken for the first guess is measured from the start of the game.

## Affected users and systems

- **Player:** plays, and sees their own history.
- **Admin:** sees the history of every player.
- **Other systems:** none.

## Constraints

- `(*)` Players have no password. Anyone who enters a player's name can see that player's games. This is
  a known limitation, accepted by the author.
- `*` The admin has a password, set by the admin. It must never be written in the code.

## Out of scope

- `*` Playing over the public internet, which would need real accounts and stronger security.
- `*` Two people playing against each other.
- `*` Numbers with more or fewer than 4 digits.

## Proposals the author accepted

Claude proposed these, and the author accepted them together with this file on 2026-12-27.

1. `*` The game runs in a web browser. One person starts it, and others on the same network can play on
   their own devices at the same time. The records and the admin's view cover all of them.
2. `*` The time limit can be set from 10 to 600 seconds.
3. `*` The history list includes games that were not won, so it has a result column.
4. `*` The admin's password is set by the person who starts the game, before anyone can play. Otherwise
   the first visitor to the admin page could claim it.
5. `*` The three items under "Out of scope".

## Open questions

These do not block this stage. Stage 2 must answer them in `spec.md`.

1. `*` Are "Ada" and "ada" the same player? *Suggestion: yes.*
2. `*` What happens if a player enters the same valid guess twice? *Suggestion: it counts as a new guess.*
3. `*` What does the player see at the top before any game has been won? *Suggestion: "No record yet".*
4. `*` What happens if the player closes the browser during a game? *Suggestion: the time limit passes
   and the game is saved as Abandoned.*
