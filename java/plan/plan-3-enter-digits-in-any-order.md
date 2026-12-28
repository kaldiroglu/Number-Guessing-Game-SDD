# Plan 3: The player enters the digits of a guess in any order

**Model:** Claude Opus 5.6
**Created:** 2026-12-28

Status: **accepted by the author, 2026-12-28**, together with `plan-4-show-the-secret-to-learners.md`.
Input: `intent/intent-3-enter-digits-in-any-order.md` and version 3 of `spec/spec.md`, both accepted
2026-12-28.

> **About this file.** It describes only what changes. The earlier plans still hold. This is the first
> plan with a step in which the author reviews the tests before the code is written (`CLAUDE.md`).

## How it will work
- **The same guess twice in a row:** `Game` compares a valid guess with the last one that got an answer. If they are the same, it refuses the guess with a new reason in `NumberProblem`, like any other invalid guess.
- **The four places:** four input fields replace the one box, so a phone still opens its number keyboard. The page joins the digits and sends one guess, as now.
- No new class, no new package and no new library.

## Order of work
1. **Diagrams:** class diagram 2 and sequence diagrams 1 and 2.
2. **Risky step, a rule of the game (NG-Gue.11):** commit only the failing tests, and wait for the author. Then write the code and the message in both languages.
3. **The step of plan 4.**
4. **The pages (NG-Gue.6 to NG-Gue.10 and NG-Gue.12):** the four rectangles, the keys, mouse and touch, then a check in real Chrome.
5. **The documents,** together with plan 4: `README.md`, `Test.md`, and new pages in the slide deck with its PDF.

## Changed after the author's check
The author tried the finished version on 2026-12-28 and decided that the places are cleared after an
answer (NG-Gue.10 and D24 in the spec). Until then, the digits stayed. Only the page and its browser
checks changed. The rule about the same guess twice in a row stays as it was built in step 2.

## Changed after review 2
Only the page and its browser checks changed: pasting several digits (NG-Gue.13), the Delete key and Cut
(NG-Gue.8), the mark after a click beside the places (NG-Gue.12), an answer that was lost on its way, and
replies that arrive late.

## Test cases the author reviews in step 2
- The same guess twice in a row: the second is refused as "same as the last guess", and there is still 1 try.
- A guess, another guess, and the first one again: all three count, so 3 tries.
- A guess, an invalid guess, and the first one again: refused, because the last *answered* guess is the same.
- A refused repeat restarts the time limit, but not the time taken.
- **Two older tests must change,** because they send 1234 again and again: the ones for NG-Gue.3 and NG-Gue.4. They will use different guesses in turn.

## Risks
- **Riskiest step: 4.** Phones report keys such as Backspace differently from computers. The browser test can only simulate a phone, so the author tries it on a real one.
- Until step 4, one test stays red, because some requirements have no test yet.

## Proof
- `cd java && mvn test` must end with `BUILD SUCCESS`, and the browser test with `ALL BROWSER CHECKS PASSED`.
- Every example of entering a guess in section 3 of the spec becomes a test.
- The author plays with the new places.

## Not chosen
- **Checking the repeated guess only on the page:** simpler, but a double press on a slow connection could still cost a try.
