# Review 3: version 4, before the release

**Model:** Claude Opus 5.6
**Created:** 2026-12-30

Status: **decided by the author, 2026-12-30** ("yup", to all proposals). All are corrected. The author
accepted version 4 for release on the same day, after `review-4.md`.

> **About this file.** It holds what the reviewer of version 4 found and what the author decides about
> each finding. The rules are in `REVIEW.md`. The earlier reviews are in `review-1.md` and `review-2.md`.

- **Reviewed:** commit `7f4dd21`, the whole game, and most closely the changes since `v3.0`.
- **Reviewer:** a separate Claude session that knew only the files of the project. The slides and the git
  history were left out of its copy, because they contain parts of the conversation with the author.
- **Second check:** the Claude session that built the game repeated the experiments behind both Important
  findings with its own scripts. Both happened again.

## Result

**2 Important findings and 5 nits.** Neither Important finding is new in the program: version 3 behaves in the
same way. The rules for 2 to 5 digits, the separate records, the page about the digits and the protection of
the secret held up. The reviewer found no forgotten 4.

## The findings and the decisions

"Proposed" is what Claude suggests. The last column belongs to the author.

| # | Pass | What happens | Requirement | Proposed | Author's decision |
|---|---|---|---|---|---|
| 1 | Bugs | One damaged letter in a saved game can break the games of other players. | NG-His.2, NG-His.4, NG-Del.1, NG-End.4 | correct | correct it |
| 2 | Compliance | A long name without spaces makes the page of a game wider than a phone. | NG-Gue.14 | correct | correct it |
| nit 1 | Compliance | No test notices if two headings on the page about the digits are exchanged. | NG-Info.2 | add a check | correct it |
| nit 2 | Compliance | No test notices if the chosen number of digits looks like the others, or if the button "About the digits" is in another place. | NG-Start.7, NG-Info.1 | add checks | correct it |
| nit 3 | Compliance | No test notices if a lesson shows only secrets with 4 digits. | NG-Show.1 | add a check | correct it |
| nit 4 | Compliance | No test notices if every start of the program chooses the same secrets. | NG-Sec.2 | add a check | correct it |
| nit 5 | Compliance | No test notices if the program prints a wrong password in the host's window. | NG-Adm.2 | add a check | correct it |

Finding 1 is the second mistake of the same kind, after finding 2 of review 1. `REVIEW.md` then asks for a rule
in `CLAUDE.md`. Proposed: "A line of the saved games is read completely or skipped. Every value that a game
needs is checked when the line is read, so that a damaged line costs only itself." The author agreed
to this rule on 2026-12-30.

## Each finding, with its example

**1. One damaged letter in a saved game can break the games of other players.**
`history/GameHistory.java:75`, `game/FinishedGame.java:17`
- Example: in the file of saved games, the word `id` in the line of Eve's game is damaged and reads `ix`. The
  program starts without a warning. Ada opens the details of her own game, which is not damaged, and sees
  "Something went wrong. Please try again." The admin cannot delete Ada's game either.
- It can also affect a game that is being played: after the time limit, the ending sometimes does not appear.
  This happened in 1 of 4 games for the reviewer and in 1 of 8 games in the second check.
- If the word `result` is damaged, the history of that player shows only the error.
- How likely it is: rare, because the file must be damaged, or changed by hand. The reviewer tried 788 small
  changes in one line. Only damaged letters of the words `id` and `result` cause this. Other damaged lines are skipped with a warning,
  as they should be.
- Proposed: the program skips a line without an id or a result too, with the same warning. The line stays in the
  file. Saving games is a risky step, so the author reviews the failing tests first.

**2. A long name without spaces makes the page of a game wider than a phone.** `style.css:96` and `:98`
- Example: a player named `ABDURRAHMANKARAOSMANOGLU` starts a game with 5 digits on a phone. The page is 376
  pixels wide instead of 360, so a part of the clock is outside the screen. With a space in the name, everything
  fits.
- It can also affect other players: if a player with a very long name holds the record, "Best of all" makes the
  page too wide for everybody.
- Proposed: a long name continues on the next line. The browser test repeats its check with a name of 30 wide
  letters.

## Nits

The game itself is correct in all five. The reviewer made each mistake on purpose, and all tests still passed.
Proposed: add the missing checks, and then make the same mistakes again.

1. **The headings of the page about the digits.** The test reads only the numbers. If "Possible numbers" and
   "Average tries" were exchanged, the page would show wrong facts.
2. **Two things on the start page that only a person sees:** the chosen number of digits has another color, and
   the button "About the digits" is next to the choice.
3. **A lesson with 2, 3 or 5 digits.** The test starts only a game with 4 digits.
4. **The same secrets after every start.** The test compares only the secrets of one start. If they came in the
   same order every time, a student could write them down.
5. **A wrong password in the host's window.** The requirement says that the password never appears in a log. A
   wrong password is often almost the right one.

The reviewer had four more nits and gave only their number, as `REVIEW.md` asks.

## How the findings were corrected

| # | Correction | Commit | Tests |
|---|---|---|---|
| 1 | A game without an id, a result or another value cannot be created anymore. The program skips such a line with a warning, and the line stays in the file. | `c5f91c5` | `GameHistoryTest`, `GameServerTest` |
| 2 | A long name continues on the next line, and the clock stays on one line. | `4f12584` | browser |
| nits 1 and 2 | The missing checks of the pages were added. | `4f12584` | browser |
| nits 3, 4 and 5 | The missing tests of the program were added. | `4f12584` | `MainTest` |

**Tests first.** For finding 1, the author reviewed the failing tests before the code was written (commit
`94d0ef3`). The accepted tests were not changed afterwards.

**The reviewer's experiments were repeated** with the corrected program. Of 788 small changes in one saved line,
none disturbs another game anymore. Before the correction, changes at 8 positions of the line did.

**The deliberate mistakes were repeated too,** together with three new ones for finding 2. The tests notice all
nine.

**A test that failed by chance.** During this work, one test in `MainTest` failed once: the started program did
not accept a connection within one second. The computer was very busy at that moment. The test then passed in
four repetitions with the corrected program and in three without the correction. It was not changed.

## What was in order

- All 257 Java tests and 140 browser checks passed for the reviewer too.
- The secret was in none of 660 replies during 60 games with 2 to 5 digits.
- 17 requests with a wrong, a missing or a doubled number of digits were all refused.
- The reviewer measured the averages with its own program. Rounded, they are the numbers on the page.
- The note about version 3 in `README.md` is true: a copy of version 3 skipped the games with 2 and 5 digits, and
  version 4 showed them again.
- 20 games that ended during a deletion were all saved.
- Pasting from a real clipboard and Cut work with five places. The earlier reviews could not check this.
- Except for the two findings, the reviewer found no requirement that is not met.

## What could not be checked

- a real phone with its own keyboard, and a child as a player
- other browsers, Windows and Linux
- a disk that is really full, and a power failure
- typing the password in a real terminal
