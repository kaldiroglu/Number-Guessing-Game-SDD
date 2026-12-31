# Review 5: version 5

**Model:** Claude Opus 5.6
**Created:** 2026-12-31

Status: **decided by the author, 2026-12-31** ("yup", to all proposals, including the new sentences for `spec.md` and
the new rule in `CLAUDE.md`). All are corrected. After the correction, the tests notice all 12 deliberate mistakes
of nits 2 and 3. The author then tried the corrected program and accepted version 5 on the same day,
and then its release ("yup").

> **About this file.** This review covers what changed since version 4: the time limit without an upper bound, the
> best games in the history, the crossed-out digits, and the questions about one digit. The rules are in `REVIEW.md`.

- **Reviewed:** commit `3d6dfb3`, the changes since the tag `v4.0`.
- **Reviewer:** a separate Claude session that knew only the files of the project, without the slides and the
  git history.
- **Special points for version 5:** late and repeated questions, what a reply gives away about the secret, unusual
  time limits, damaged saved games with hints, the new buttons on a phone and with the keyboard, and whether every
  sentence on the page *How to play* is true.
- **Second check:** the Claude session that built version 5 repeated finding 1, nit 4 and 7 of
  the 12 deliberate mistakes in nits 2 and 3 with its own scripts, with the same results. It tried the one about the
  crosses in another form. It did not repeat the last four in nit 3.

## Result

**1 Important finding and 5 nits.** The reviewer mentioned 2 more nits without describing them.

## The findings and the decisions

| # | Pass | What happens | Requirement | Proposed | Author's decision |
|---|---|---|---|---|---|
| 1 | Bugs | On a phone, a double tap on *Ask about one digit* can press *Give up*. | NG-Hint.7, NG-End.3 | show messages below the buttons | correct it |
| nit 1 | Compliance | *How to play* does not say which questions are refused. | NG-How.7, NG-Hint.5 | add two sentences | correct it |
| nit 2 | Compliance | The tests of the best games also pass with a wrong rule. | NG-His.6, NG-Hint.4 | improve the tests | correct it |
| nit 3 | Compliance | Other deliberate mistakes are not noticed. | see below | add tests | correct it |
| nit 4 | Bugs | With the keyboard, the way to the digits changes the chosen place. | NG-Cross.6 | the Tab key stops only at the chosen place | correct it |
| nit 5 | Compliance | `architecture.md` calls `Turn` a record. | none | correct the sentence | correct it |

## Finding 1, with its example

**A double tap on *Ask about one digit* gives up the game.** `index.html`, `style.css`
- Example: Ada plays on a phone, in English. She enters one digit and presses **Guess** by mistake. The page says
  "Enter exactly 4 digits." Then she taps the right part of **Ask about one digit** twice, quickly. She sees: "The
  number was 1946. You made 1 try." The game is over and saved as *Given up*.
- Why: the message is at the top of the page. After the first tap, the answer comes and the message disappears.
  Everything below it moves up by 60 pixels, and *Give up* is then under the finger.
- When: in English at 85% and 95% of the width of the button, in Turkish only at its right end. In the middle of
  the button it does not happen. On a slow connection, an impatient second tap is enough.
- On a computer, a double click after a refused question crosses out a digit that nobody chose.
- Why no test noticed it: the browser test never clicked twice on the same point of the screen.

**Proposed:** during a game, show the message below the three buttons. It can then no longer move them. In 14 trials
with this change, no game was lost and no digit was crossed out by chance.

## Nits

1. **Refused questions on *How to play*.** The page says "Each question counts as one try." If Ada asks the same
   question again, the game refuses it and it is no try. This is right, but the page does not say it.
   - Proposed, in English, after "Each question counts as one try.": "You cannot ask the same question twice, or ask
     about 0 in the first place. A question that is not allowed does not count as a try."
   - Proposed, in Turkish: "Aynı soruyu iki kez soramazsınız ve ilk yerde 0'ı soramazsınız. Geçersiz bir soru deneme
     sayılmaz."
   - Finding 1 of review 4 was of the same kind: the page left out a rule. So `REVIEW.md` asks for a rule in
     `CLAUDE.md`. Proposed: "The page *How to play* tells every reason for which a guess or a question is refused. If
     the spec gets a new reason, the text on the page changes in the same commit."
2. **Two wrong rules for the best games that all tests accept:**
   - The history shows the latest won game instead of the best one. In the test, both are the same game.
   - A won game with hints can never be a record. The test checks only that such a game can lose.
3. **Other deliberate mistakes that no test noticed:**
   - The X is so thick that nobody can read the digit.
   - The crosses disappear after a refused question. After a refused guess, a check notices it.
   - The details of a saved game show "true" and "false" in Turkish too.
   - After the admin signs out, the best games stay in the hidden page.
   - "You have already asked this." does not start the time limit again.
   - The program forgets a game without a time limit after one day.
   - A request without any time limit starts a game without a limit.
   - A very large time limit is cut to one year without a word.
   - The program prints the hints in the host's window.
   - *Ask about one digit* and *Give up* have changed places.
4. **The keyboard and the chosen place.** The first place is chosen. Ada presses Tab until she reaches the digit 6,
   presses Space, and types 7. The 6 is crossed out, but the 7 goes into the last place, because Tab stops at every
   place and chooses it.
   - Proposed: Tab stops only at the chosen place. The arrow keys still go from place to place. The spec gets one
     sentence about this.
5. **`architecture.md`:** "`Answer`, `Turn` and `FinishedGame` are records." Now `Turn` is an interface, and `Guess`
   and `Hint` are the records.

## Checked and found right

- **The secret:** in 2,400 questions, no reply gave away more than its answer, and every answer was right.
- **The same moment:** in 300 games, two equal questions and two equal guesses at once made exactly 2 tries.
- **Time limits:** very large numbers work. Negative numbers, fractions and texts are refused.
- **Saved games:** 1,648 small changes in a line with a hint never disturbed another game.
- **Going back:** version 4 skipped all 222 games with hints and said so, as concern 8 describes.
- ***How to play*:** every other sentence is true, in both languages.

## Not checked

- A real phone, a screen reader, other browsers, Windows and Linux.
- Whether a real phone treats a quick double tap in the same way as Chrome's simulation.
- The clock on the page when the computer sleeps during a long game. The reviewer suspects that it stays behind
  until the next answer. The saved times come from the program, not from the page.
