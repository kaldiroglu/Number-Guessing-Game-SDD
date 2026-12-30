# Intent 10: Cross out digits

**Model:** Claude Opus 5.6
**Created:** 2026-12-31

Author: Akin Kaldiroglu (originator, domain expert and product owner), written up by Claude.
Status: **accepted by the author, 2026-12-31**, with the answer to the open question.

> **About this file.** This is the tenth request for the game. The first one is `intent.md`. This file
> describes only what changes. Like intents 8 and 9, it is for version 5.

**What the marks mean.** `*` means that Claude noticed a gap and proposed the item. `(*)` means that
the author asked for it, and Claude completed a missing detail. No mark means that it came from the
author. The author accepted every marked item.

## The request, in the originator's words

Only the spelling is corrected.

> We need to put somewhere under the page all digits from 0 to 9, so that when the player clicks on a digit, it
> is crossed with like an X over it, meaning that that number is not in the secret number. Otherwise the players
> need to use pen and paper. Clicking on a crossed number should make it clear, meaning that it can be part of
> the secret number.

## Problem

The answers tell the player which digits cannot be in the secret, but the page has no place to write this down.
The player has to remember it, or needs pen and paper.

## Proposed outcome

### Use case 1: Play the game, one addition

1. `(*)` During a game, the page shows the digits 0 to 9, below the places for the guess and above the list of
   guesses. The list grows with every guess, so digits below it would move down during the game.
2. The player clicks or touches a digit. It is crossed out with an X. For the player, this means: this digit is
   not in the secret.
3. The player clicks or touches a crossed digit. The X disappears: this digit can be in the secret.
4. `*` The crosses stay after every guess. A new game starts without crosses.

### Example

The secret is 5174. Ada sends the guess 6890, and the answer is `0`. None of these digits is in the secret, so
she crosses them out:

```
X  1  2  3  4  5  X  7  X  X
```

Here, each X stands for a crossed digit: 0, 6, 8 and 9. On the page, the digit can still be read under the X.

## Affected users and systems

- **Player:** can play without pen and paper. Nobody has to use the crosses.
- **Admin, host and saved games:** nothing changes. The crosses are not saved.

## Constraints

- `*` The crosses are only the notes of the player. The game never crosses out a digit by itself, does not
  check the crosses, and gives no hint when a cross is wrong. Finding out what an answer means is the game.
- `*` The crosses stay in the browser. They are not a guess, so they change neither the tries nor the time
  limit.
- `*` A click on one of these digits does not enter it into the guess. The chosen place stays chosen, so the
  player can go on typing.
- `*` The digits can also be used with the keyboard. A person who cannot see the X, for example with a screen
  reader, is told that the digit is crossed out.
- `*` Switching the language does not remove the crosses.
- `*` The digits fit the width of a phone and are large enough to touch. On a phone they may need two rows.
- `*` The page *How to play* gets one sentence about the crosses, in English and in Turkish.

## Out of scope

- `*` A mark for a digit that is surely in the secret, or for the place of a digit.
- `*` Entering a guess by clicking on these digits.

## Open question

The author chose the first answer on 2026-12-31: yes. Stage 2 writes it into `spec.md`.

1. `*` Can the player still use a crossed digit in a guess?
   - **Yes.** Good players do this on purpose. If Ada knows that 6 is not in the secret, she can send 1236. The
     answer then tells her only about 1, 2 and 3.
   - **No.** The page refuses a crossed digit. This prevents a mistake, but the player must remove the X before
     using the digit on purpose.

   *Suggestion: yes, because the crosses are only notes, and no rule of the game changes.*
