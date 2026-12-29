# Intent 6: A page that tells how difficult each number of digits is

**Model:** Claude Opus 5.6
**Created:** 2026-12-29

Author: Akin Kaldiroglu (originator, domain expert and product owner), written up by Claude.
Status: **accepted by the author, 2026-12-29**, with the answer to the open question.

> **About this file.** This is the sixth request for the game. The first one is `intent.md`. This file
> describes only what changes. The idea came after version 4 was built and before the author accepted it.
> It becomes part of version 4, because version 4 is not released yet.

**What the marks mean.** `*` means that Claude noticed a gap and proposed the item. `(*)` means that
the author asked for it, and Claude completed a missing detail. No mark means that it came from the
author. The author accepted every marked item.

## The request, in the originator's words

> Can you make an info page to show how many numbers available for each case of secret number and average
> number of tries to find the number?

## Problem

A player chooses 2, 3, 4 or 5 digits, but the game does not say what the choice means. The player does not
know how many numbers are possible, or how many tries are usual.

## Proposed outcome

### Use case 6: Read about the number of digits

1. `(*)` On the start page, the player chooses "About the digits", next to the choice of 2, 3, 4 or 5.
2. The page shows, for each number of digits, how many secrets are possible and how many tries are needed
   on average.
3. `*` The page says in one or two sentences where the average comes from.
4. `*` The player goes back to the start page. The name, the number of digits and the time limit are still
   there.

### Example

```
About the digits

Digits   Possible numbers   Average tries
2                      81             5.2
3                     648             5.2
4                   4,536             5.4
5                  27,216             5.9

A computer program played many games to find these averages. It remembers every
answer and guesses only numbers that are still possible.

[ Back ]
```

## Where the numbers come from

**Possible numbers** are counted. The first digit is one of 9, because it is not 0. Every next digit is one
of those that are left: 9, then 8, then 7, then 6. With 4 digits, this is 9 × 9 × 8 × 7 = 4,536.

**Average tries** are measured. Claude's program chooses each guess at random from the numbers that still
fit all answers.

| Digits | Games played | Average tries | Measured average is exact to about | 9 of 10 games needed at most |
|---|---|---|---|---|
| 2 | 1,000,000 | 5.23 | 0.004 | 8 tries |
| 3 | 500,000 | 5.16 | 0.003 | 7 tries |
| 4 | 200,000 | 5.41 | 0.004 | 7 tries |
| 5 | 50,000 | 5.89 | 0.009 | 7 tries |

For 2 digits, the average can also be calculated without playing. The result is 5.22.

The averages are close to each other, because an answer about fewer digits also tells the player less.
Claude measured them again for this intent, because "about 5" in intent 5 was too rough for this page.
The new results agree with it.

## Affected users and systems

- **Player:** can open one more page. Nobody has to read it before a game.
- **Admin and host:** nothing changes.
- **Saved games:** nothing changes.

## Constraints

- `*` The page is in English and in Turkish. Turkish writes these numbers in another way: 4.536 and 5,4.
- `*` The page fits on the screen of a phone.
- `*` A test counts the possible numbers again, and another one measures the averages again, so that the page
  cannot show a wrong number.
- `*` The page can be opened only before a game, because the clock keeps running during a game.

## Out of scope

- `*` Advice on how to guess well.
- `*` The number of secrets that are still possible during a game. That would help the player to win.

## Open question

The author chose the first answer on 2026-12-29: the average of the computer program. Stage 2 writes it into
`spec.md`, as part of version 4.

1. `*` Whose average does the page show?
   - **The average of the computer program,** as in the example. It is always there and always the same. It
     is not what a person can expect: the program forgets nothing and never makes a mistake.
   - **The average of the real players,** from the saved games that were won. It says more about people, but
     it needs many games. It would be empty or misleading at first.
   - **Both,** next to each other.

   *Suggestion: the average of the computer program. The real average can become a later intent, when many
   games are saved.*
