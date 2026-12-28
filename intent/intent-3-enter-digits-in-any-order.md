# Intent 3: The player enters the digits of a guess in any order

**Model:** Claude Opus 5.6
**Created:** 2026-12-28

Author: Akin Kaldiroglu (originator, domain expert and product owner), written up by Claude.
Status: **accepted by the author, 2026-12-28**, with the underscores and with the answer to the
open question.

> **About this file.** This is the third trip through the stages. `intent.md` describes the game, and
> `intent-2-delete-games.md` describes how the admin deletes saved games. This file describes only what
> changes. Like intent 2, the idea came from playing the game.

**What the marks mean.** `*` means that Claude noticed a gap and proposed the item. `(*)` means that
the author asked for it, and Claude completed a missing detail. No mark means that it came from the
author. The author accepted every marked item.

## The request, in the originator's words

Only the spelling is corrected.

> As a player, I can think of being able to enter digits of a guess not starting from left going to
> right but anywhere in the 4-digit number. Because I may be certain that a digit is in the third
> place. I should be able to put that digit in the third place so that I can think more clearly.

## Problem

The page has one box for the whole guess, and it is filled from left to right. A player who is sure
about the third digit cannot enter it before choosing the first two. Until then, the player has to
remember it.

## Proposed outcome

### Use case 1: Play the game, one step changes

1. `(*)` The page shows four places next to each other, one for each digit of the guess. An empty place
   is shown as an underscore: `_ _ _ _`. With a 7 in the third place, it is `_ _ 7 _`.
2. The player can put a digit in any place, in any order. The other places can stay empty meanwhile.
3. `*` The player can change or remove the digit in one place. The digits in the other places do not
   move.
4. `*` Typing four digits one after the other still works as quickly as before: after each digit, the
   next place is ready.
5. `*` The player sends the guess when all four places are filled. If a place is empty, the game says
   so, and the guess does not count as a try.

### Example

Ada is sure that the third digit is 7. She enters it first and then thinks about the others.

| Moment | 1st place | 2nd place | 3rd place | 4th place |
|---|---|---|---|---|
| Ada enters the digit she is sure about | | | 7 | |
| She tries 5 in the first place | 5 | | 7 | |
| She fills the rest and sends the guess 5174 | 5 | 1 | 7 | 4 |

## Affected users and systems

- **Player:** enters a guess in a new way.
- **Admin:** nothing changes.
- **Saved games:** nothing changes. A guess is still one 4-digit number.

## Constraints

- `*` The rules of the game stay the same: four different digits, and the first one is not 0.
- `*` Filling the places is not a guess. The clock goes on, and the time limit restarts only when the
  player sends a guess, as now.
- `*` While the player fills the places, the game gives no hint about whether a digit is right.
- `*` It must work with a keyboard, with a mouse and on a phone.
- `*` New texts are needed in English and in Turkish, like all others.

## Out of scope

- `*` Notes about digits, for example a list of the digits that are not in the number.
- `*` Locking a digit in its place.
- `*` Filling places automatically from earlier answers.

## Open question

The author chose the first answer on 2026-12-28: the digits stay. Stage 2 writes it into `spec.md`.

> **Changed later.** On the same day, the author tried the finished version 3 and decided that the places
> are cleared after an answer. The text below shows the question as it was. `spec.md` (NG-Gue.10 and D24)
> has the decision that is valid now.

1. `*` What happens to the four digits after the answer to a guess?
   - **They stay.** A digit that the player is sure about does not have to be entered again. But
     pressing Enter twice by mistake would send the same guess again, and a repeated guess counts as a
     new try.
   - **They are removed,** as now. Every guess starts with four empty places.

   *Suggestion: they stay, because this fits the reason for the request. Stage 2 then also decides how
   to prevent the mistake with Enter.*
