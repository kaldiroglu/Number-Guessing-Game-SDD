# Plan 11: The player asks about one digit

**Model:** Claude Opus 5.6
**Created:** 2026-12-31

Status: **accepted by the author, 2026-12-31**, with the changes to the older tests.
Input: `intent/intent-11-ask-about-one-digit.md` and version 5 of `spec/spec.md`, both accepted 2026-12-31.

> **About this file.** It describes only what changes. The earlier plans still hold.

## How it will work
- **A turn is now a guess or a hint.** `Turn` becomes a sealed interface with two records, `Guess` and `Hint`. *Sealed* means that there can be no third kind. So where the code must handle both, Java reports an error if one is forgotten.
- **The tries** are still the number of turns. So the records work with hints without any change.
- **`Question`** is a new record in the package `game`. It holds one digit in one place, written as `__7_`, and checks whether a question is allowed.
- **`Game.ask()`** answers a question. It treats the time like `submit()` does, but it never ends the game.
- **Three classes get another name,** because they now also belong to questions: `GuessOutcome` becomes `TurnOutcome`, `GuessReply` becomes `TurnReply`, and `NumberProblem` becomes `TurnProblem`.
- **The saved games:** a hint is saved among the guesses, as `{"guess":"__7_","hint":true,"millis":18000}`. Lines without hints look exactly as before.
- **The server** gets one new address, `/api/games/{id}/questions`.
- **The page** gets the button *Ask about one digit*. While it waits for a reply, neither a guess nor a question can be sent.

## Order of work
1. **Diagrams:** class diagrams 2 and 3, sequence diagram 2, and the new sequence diagram 11. They are drawn together with this plan.
2. **Other names, same behavior:** the three new names, and `Guess` as the first kind of `Turn`. All tests must give the same results as before. This is a commit of its own.
3. **Risky step, the hints and how they are saved (NG-Hint.2 to NG-Hint.5, NG-Hint.7, NG-Hint.9, NG-Time.2 to NG-Time.4, NG-End.4, NG-End.5, NG-Gue.5, NG-Gue.11, NG-His.1):** commit only the failing tests, and wait for the author. Then write the code.
4. **The server (NG-Hint.3, NG-Hint.8, NG-His.4):** first the tests, then the new address, and the hints in the replies.
5. **The page (NG-Hint.1, NG-Hint.6, NG-Hint.10, NG-Lang.2, NG-How.7):** first the checks in the browser test, then the button, the list, the details of a saved game, and the last texts on *How to play*, in both languages.
6. **A review of version 5,** plans 8 to 11 together. A separate Claude session reads only what changed since version 4.
7. **The documents and the final program:** `README.md` with the note about older versions (concern 8), `Test.md`, the slide deck with its PDF, and the program. The author stops the running game first.

## Test cases the author reviews in step 3
- **The table in section 3 of the spec,** with the secret 5174: `__7_` is true, `7___` and `_6__` are false, and the other four are refused with the right reason.
- **Other numbers of digits:** with the secret 52, `5_` and `_2` are true, and the game goes on until the guess `52`. With 5 digits, a question about the fifth place works.
- **Not a question:** `__7`, `__7__`, `__a_`, `5174` and an empty text are refused.
- **The tries:** 4 valid guesses and 2 hints are 6 tries. A refused question is not a try.
- **The same question again** is refused, also when guesses came in between. The same digit in another place is allowed.
- **The same guess again** is still refused when a question came in between (D49).
- **The times:** a question restarts the time limit, and so does a refused one. The time taken of a hint is right, and all times taken of a won game add up to the total time.
- **After the end** and after the time limit has passed, a question gets no answer.
- **A question and a guess at the same moment:** both are handled, one after the other.
- **The records:** a win with 5 guesses is better than a win with 4 guesses and 2 hints.
- **Saving:** a game with guesses and hints comes back after a new start, complete and in the same order.
- **Older files:** a file from version 4 is read as before. A game without hints is saved in the same form as in version 4, letter by letter.
- **A damaged line** is skipped with a warning: a hint without its answer, a hint with two digits, a hint with another number of digits than the secret, a guess with the answer of a hint.

## Older tests that must change
The author accepted some of these tests earlier, so they change only if the author agrees to this plan.

- Six test classes use the old names: `GameTest`, `GameNumberTest`, `BestGameTest`, `GamePlayTest`, `GameHistoryTest` and `PagesTest`. Only the names change, not what the tests expect.

## Risks
- **Riskiest step: 3.** The saved games must stay readable. All tests use temporary folders. Before the author tries version 5, Claude reads a copy of the real file with it and compares every game.
- **Going back to version 4:** that program must skip a game with hints and say so. Claude tries this with the released version 4 and an invented file.
- **A lost connection:** if the connection breaks after a question, the program knows the answer and the page does not. Asking again would be refused. So the page then asks for the state of the game, as it already does for a guess.
- **Three buttons do not fit in one line on a phone.** They continue on the next line.

## Proof
- `cd java && mvn test` must end with `BUILD SUCCESS`, and the browser test with `ALL BROWSER CHECKS PASSED`. After this plan, no test stays red.
- Deliberate mistakes in a copy, such as a hint that does not count as a try, must be noticed by a test.
- The author plays a game with hints, looks at it in the history, and reads *How to play* in both languages.

## Not chosen
- **A second list only for hints:** the order of guesses and hints would be lost, and the tries would have to be added up from two lists.
- **Saving hints in a separate field:** version 4 would then show too few tries (concern 8).
- **Sending a question to the address for guesses:** a guess with three forgotten digits would then become a question and cost a try (D48).
