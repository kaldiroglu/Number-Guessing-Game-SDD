# Intent 5: The player chooses the number of digits

**Model:** Claude Opus 5.6
**Created:** 2026-12-29

Author: Akin Kaldiroglu (originator, domain expert and product owner), written up by Claude.
Status: **accepted by the author, 2026-12-29**, with the answer to the open question.

> **About this file.** This is the fifth request for the game. The first one is `intent.md`, which left
> "numbers with more or fewer than 4 digits" out on purpose. This file describes only what changes. It
> will become version 4.

**What the marks mean.** `*` means that Claude noticed a gap and proposed the item. `(*)` means that
the author asked for it, and Claude completed a missing detail. No mark means that it came from the
author. The author accepted every marked item.

## The request, in the originator's words

Only the spelling is corrected.

> What if I want to make the number of digits in the secret configurable, starting with 2 up to 5
> digits. For 2 digits, it might be fun for kids for example, like 5 to 6 years old kids. For 5 digits,
> for adults as brain teasers for example.

## Problem

Every secret has 4 digits. That is too difficult for young children, and adults who like brain teasers
may want something more difficult.

## Proposed outcome

### Use case 1: Play the game, one step changes

1. `(*)` Before the game starts, the player chooses how many digits the secret has: 2, 3, 4 or 5. The
   choice is next to the time limit. It is 4 if the player changes nothing.
2. `*` The page shows one place for each digit of the guess, so from two to five places.
3. `*` The winning answer has as many pluses as the secret has digits: `+2`, `+3`, `+4` or `+5`.
4. `*` Each number of digits has its own records. At the top of a game with 2 digits, the player sees the
   best games with 2 digits. A win with 2 digits never replaces a record with 5.

The players choose for themselves, so a child can play with 2 digits while an adult plays with 5 on the
same program.

### Examples

| Digits | Secret | Guess | Answer | Why |
|---|---|---|---|---|
| 2 | 52 | 25 | `-2` | both digits are right, both in the wrong place |
| 2 | 52 | 52 | `+2` | the winning answer |
| 3 | 517 | 547 | `+2` | the 5 and the 7 are in the right place; not a win, because 3 digits need `+3` |
| 5 | 51740 | 51234 | `+2 -1` | the 5 and the 1 are in the right place, and the 4 is in the wrong place |
| 5 | 51740 | 51740 | `+5` | the winning answer |

## How difficult is each number of digits?

Claude measured this with a small program that remembers every answer and guesses only numbers that are
still possible. A person usually needs more tries.

| Digits | Possible secrets | Average tries of the program |
|---|---|---|
| 2 | 81 | about 5 |
| 3 | 648 | about 5 |
| 4 | 4,536 | about 5 |
| 5 | 27,216 | about 6 |

Fewer digits do not mean fewer tries, because each answer also tells the player less. What changes is how
much the player has to remember and combine.

## Affected users and systems

- **Player:** makes one more choice before the game, or leaves it at 4.
- **Admin:** sees games with different numbers of digits. The pages stay the same.
- **Host:** nothing changes. With `--show-secret`, the program prints secrets of every length.
- **Saved games:** the games saved until now stay valid. They all have 4 digits, which their numbers
  already show, so they count for the records with 4 digits.

## Constraints

- `*` The other rules stay the same for every number of digits: all digits are different, and the first
  one is not 0.
- `*` The number of digits cannot change during a game.
- `*` Five places must fit on the screen of a phone.
- `*` New texts are needed in English and in Turkish. Messages such as "Enter exactly 4 digits." must name
  the right number.

## Out of scope

- `*` A page for children who cannot read yet, for example with colors or pictures instead of text and of
  answers such as `+1 -1`. Children who play with 2 digits may need an adult to read with them. After a
  child has tried the game, this can become the next intent.
- `*` Fewer than 2 or more than 5 digits.
- `*` A different time limit for each number of digits. The player can already choose from 10 to 600
  seconds.
- `*` One list of records that compares games with different numbers of digits.

## Open question

The author chose the first answer on 2026-12-29: the last choice. Stage 2 writes it into `spec.md`.

1. `*` What is chosen when the same player starts another game?
   - **The last choice,** as long as the page stays open. A child who plays with 2 digits does not have
     to choose it again before every game.
   - **Always 4.** Every new game starts from the same choice.

   *Suggestion: the last choice, because the page already keeps the time limit in the same way. After the
   page is opened again, it is 4.*
