# Plan 10: The player crosses out digits

**Model:** Claude Opus 5.6
**Created:** 2026-12-31

Status: **accepted by the author, 2026-12-31**.
Input: `intent/intent-10-cross-out-digits.md` and version 5 of `spec/spec.md`, both accepted 2026-12-31.

> **About this file.** It describes only what changes. The earlier plans still hold.

## How it will work
- **Only the page changes.** It remembers the crossed digits together with the current game and forgets them when a new game starts. The game program does not know them, so they cannot change the tries or the time limit and are never saved.
- **Each digit is a real button** that can be on or off. So the keyboard works, and a screen reader says which digits are crossed out.
- **The X** is drawn over the digit with thin lines, so that the digit can still be read.
- **The chosen place stays chosen.** A click on a digit does not take the cursor out of the place. On a phone, the keyboard therefore stays open.
- No Java class changes.

## Order of work
1. **Diagram:** the new sequence diagram 10. It is drawn together with this plan.
2. **The digits (NG-Cross.1 to NG-Cross.7):** first the checks in the browser test, then the ten buttons, then a look at the pictures of a computer screen and a phone.
3. **The page *How to play* (NG-How.7, first part):** the text about the crosses, in both languages.

No step is risky in the sense of `CLAUDE.md`. So Claude writes the tests first, but does not wait for a review of them.

## Test cases
- **The example in section 3 of the spec,** step by step, from crossing out 6, 8, 9 and 0 to the next game without crosses.
- **The crosses stay** after a valid guess, after an invalid guess and after the language is changed. The check after a question comes with plan 11.
- **A crossed digit in a guess:** the guess is valid.
- **The chosen place:** the third place is chosen and 6 is crossed out. The next digit that is typed goes into the third place.
- **No request:** crossing out a digit sends nothing to the program.
- **The keyboard:** the Tab key reaches the digits. Space and Enter cross them out, and Enter does not send a guess there.
- **After the end of a game,** the digits are no longer shown.
- **A phone:** with a screen that is 360 pixels wide, each digit is at least 44 pixels wide and high, and nothing is wider than the screen.

No older test changes.

## Risks
- **The game screen gets fuller.** On a phone, the digits need two rows, and the list of guesses starts lower. The picture shows whether this is still comfortable.
- **A real phone is still not tested.** The browser test simulates the screen, but not the keyboard of a phone.

## Proof
- The browser test, as in plan 8.
- Deliberate mistakes in a copy, such as crosses that stay in the next game, must be noticed by a check.

## Not chosen
- **Keeping the crosses in the program:** it would have to save and send notes that only this page needs.
- **Crossing out digits by itself after an answer:** the author wants the player to think (NG-Cross.4).
