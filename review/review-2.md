# Review 2: version 3, before the release

**Model:** Claude Opus 5.6
**Created:** 2026-12-28

Status: **decided by the author, 2026-12-28** ("yup", to all proposals). **All findings have been corrected,
except nit 3, which the author accepted as it is.** The author was asked to try the corrected game, and
accepted version 3 for release on 2026-12-28 ("yup").

> **About this file.** It holds what the reviewer of version 3 found and what the author decides about
> each finding. The rules are in `REVIEW.md`. The review of versions 1 and 2 is in `review-1.md`.

- **Reviewed:** commit `77953c0`, the whole game, and most closely the changes since `v2.0`.
- **Reviewer:** a separate Claude session that knew only the files of the project. The slides and the git
  history were left out of its copy, because they contain parts of the conversation with the author.
- **Second check:** the Claude session that built the game repeated the experiments behind all four
  Important findings on a copy. Every one of them happened again. For findings 2 and 3 it also tried the
  released version 2.

## Result

**4 Important findings and 5 nits.** Version 3 brought findings 1, 2 and 4. Finding 3 is older: it was
already in version 2, and the correction after review 1 missed it. Saved games, the records and the secret
during a normal game held up.

## The findings and the decisions

"Proposed" is what Claude suggests. The last column belongs to the author.

| # | Pass | What happens | Requirement | Proposed | Author's decision |
|---|---|---|---|---|---|
| 1 | Bugs | In a lesson, a game that reaches the time limit can disappear instead of ending. | NG-End.4 | correct | correct it |
| 2 | Bugs | If the reply to a guess is lost, the page refuses the guess and does not show its answer. | NG-Gue.5 | correct | correct it |
| 3 | Bugs | A late reply can still open the wrong page or put an error above an ended game. | none | correct | correct it |
| 4 | Security | In a lesson, a player's name can erase lines in the host's window. | NG-Show.1, NG-Show.2 | correct, with a change in the spec | correct it |
| nit 1 | Compliance | Six deliberate mistakes in version 3 are not noticed by any test. | NG-Show.3, NG-Show.5, NG-Gue.6, NG-Gue.9, NG-Gue.10 | correct | correct it |
| nit 2 | Compliance | Pasting a whole number fills only one place. | none, a gap | correct, with a new sentence in the spec | correct it |
| nit 3 | Bugs | Digits typed before the answer arrives are erased. | NG-Gue.10 | accept | accept it |
| nit 4 | Compliance | After a click beside the places, no place is marked. | NG-Gue.6 | correct | correct it |
| nit 5 | Bugs | The Delete key and Cut do nothing in a place. | NG-Gue.8 | correct | correct it |

Finding 3 is the second mistake of the same kind, after finding 5 of review 1. `REVIEW.md` then asks for a
rule in `CLAUDE.md`. Proposed: "A reply from the program may arrive late. Before it changes the page, the
code checks that the person is still on the same page and that the game has not ended." The author agreed
to this rule on 2026-12-28.

## Each finding, with its example

**1. In a lesson, a game that reaches the time limit can disappear instead of ending.**
`web/GamesInProgress.java:60`
- Example: the host starts the program with `--show-secret`. Ada starts a game with a limit of 10 seconds
  and does nothing. The page says "This game is no longer available. Please start a new one." She sees no
  reason and no secret. The clock goes on, and there is no **Play again** button. Only loading the page
  again helps.
- How often: in 2 of 12 games for the reviewer and in 3 of 12 games in the second check. Without the flag
  it happened in none of 12.
- Why: once a second, the program removes ended games from its memory. The page then finds a normal game
  among the saved games. A lesson game is not saved, so it is found nowhere.
- Proposed: the program keeps an ended lesson game in memory for 10 more minutes. It is still not saved.

**2. If the reply to a guess is lost, the page refuses the guess and does not show its answer.**
`app.js:198`, `game/Game.java:78`
- Example: Ada sends 1234. The program answers, but the connection breaks for a moment and the reply is
  lost. The page says "The game program does not answer." She presses **Guess** again. Now the page says
  "This is the same as your last guess", but her list is empty. Only a different guess brings the answer
  of 1234 onto the page.
- Why: the rule NG-Gue.11 is new. Version 2 counted the second 1234 as another try and showed both.
- Proposed: when the program refuses a guess as the same as the last one, the page also asks for the
  current state of the game and shows the list.

**3. A late reply can still open the wrong page or put an error above an ended game.**
`app.js:101` and `:198`
- Example A: on a slow connection, somebody presses **Start game** and then **Admin**. While the password
  is being typed, the page jumps to the game. Version 2 does the same.
- Example B: Ada sends 1123 and presses **Give up** at once. "You gave up" appears. Then the late reply
  arrives, and "All 4 digits must be different." stands above the ended game.
- Proposed: the page ignores both replies. A game that was started but never opened then ends by its time
  limit and is saved as Abandoned, as it already is when a player closes the browser (D11).

**4. In a lesson, a player's name can erase lines in the host's window.**
`web/GamesInProgress.java:42`, `game/PlayerName.java:18`
- Example: Ada and Grace start games, and their secrets are in the host's window. A student sends a start
  request without the page. The name contains commands for the terminal, "one line up, erase the line",
  and then `Bob`. The lines of Ada and Grace disappear.
- What was seen: the reviewer saw the lines disappear in one terminal program (`screen`). The second check
  saw that the program prints the commands unchanged. The secret does not reach any browser.
- Proposed: the program refuses a name that contains control characters, such as a line break or the
  beginning of a terminal command. NG-Start.2 in the spec gets this condition. No player in the author's
  saved games has such a name.

## Nits

1. **Six deliberate mistakes in version 3 are not noticed by any test.** The game itself is correct in all
   six. This was reported by the reviewer. The mistakes were repeated after the tests had been completed.
   - Without the flag, the secret is printed with other words. The test looks only for "The secret is".
     This is the most important one, because it is about the secret.
   - With the flag, the message at the start is missing.
   - After a digit in the fourth place, the first empty place is not chosen.
   - A new game starts with the digits of the old one.
   - The mark always stays on the first place.
   - The places have other colors.
   - Proposed: add the missing checks, and try the six mistakes again.
2. **Pasting a whole number fills only one place.** `app.js:172` Inserting 5174 puts only the 4 into the
   first place. The spec says nothing about pasting. Proposed: the digits fill the places from the chosen
   one to the right, and the spec says so.
3. **Digits typed before the answer arrives are erased.** `app.js:229` On a slow connection, Ada sends a
   guess and types 5 and 6 at once. When the answer arrives, the four places are cleared, as NG-Gue.10
   says. Proposed: accept. In a local network the answer usually arrives before the next key, and an
   exception would make the rule harder to understand.
4. **After a click beside the places, no place is marked,** and a typed digit goes nowhere. `style.css:73`
   Proposed: the mark stays, and a typed digit goes into the marked place.
5. **The Delete key and Cut do nothing in a place.** `app.js:153` Backspace works. Proposed: both empty the
   place.

The reviewer had two more nits and gave only their number, as `REVIEW.md` asks.

## How the findings were corrected

| # | Correction | Commit | Tests |
|---|---|---|---|
| 1 | An ended lesson game stays in memory for 10 minutes. It is still not saved. | `232b276` | `GamesInProgressTest`, `GameServerTest` |
| 2 | When a guess is refused as the same as the last one, the page also asks for the current state of the game. If the answer had been lost, the page shows it, and the places are empty. | `c6b0ccb` | browser |
| 3 | The page ignores both late replies. | `c6b0ccb` | browser |
| 4 | A name with a control character is refused. The message now says "1 to 30 visible characters". | `232b276` | `PlayerNameTest`, `GameServerTest` |
| nit 1 | The missing checks were added. | `c6b0ccb`, `e54b462` | `MainTest`, browser |
| nit 2 | Pasted digits fill the places from the chosen one to the right. | `c6b0ccb` | browser |
| nit 3 | Accepted, no change. | | |
| nit 4 | The mark stays, and a typed digit goes into the marked place. | `c6b0ccb` | browser |
| nit 5 | The Delete key and Cut empty the place. | `c6b0ccb` | browser |

**Tests first.** For the page, 13 of the new browser checks failed before the correction. For findings 1
and 4, the author reviewed the failing tests before the code was written (commit `1ddd06f`). The accepted
tests were not changed afterwards.

**Two more late replies.** Because of the new rule in `CLAUDE.md`, the whole page was searched for replies
that arrive late. Two more were found and corrected: after signing out, a late reply could close a game that
was started meanwhile, and after deleting a player's last game, a late reply could close another page.

**The reviewer's experiments were repeated** with the corrected program. The four problems no longer happen.
In a lesson, 12 of 12 games that reached the time limit showed their ending.

**The six deliberate mistakes were repeated too.** The tests now notice all of them.

**A test that failed by chance.** During this work, a test in `MainTest` failed once because its port was
already in use: another program on the same computer used it for this computer only, and the test did not
see that. The test now looks for this too.

## What was in order

- All 168 Java tests and 86 browser checks passed for the reviewer too.
- The secret was in none of 300 replies during games, with and without the flag. A normal start printed no
  secret, and the flag cannot be switched on from a browser.
- A win in a lesson was not saved and did not change the records.
- Pressing Enter twice or a double click sends only one guess. Of 20 equal guesses at the same moment, 1
  got an answer and 19 were refused.
- Deleting without a sign-in was refused. 20 games that ended during a deletion were all saved.
- The backup command, a damaged line, a second program with the same folder and a port in use all behaved
  as they should after review 1.
- Except for findings 1, 2 and 4 and nit 4, the reviewer found no requirement that is not met.

## What could not be checked

- a real phone: the Backspace key of its keyboard is the main open risk of the four places
- pasting from the real clipboard, other browsers, Windows and Linux
- other terminal programs for finding 4
- a disk that is really full, and a power failure
- typing the password in a real terminal
- names with invisible characters that change the direction of text, such as those used with Arabic or
  Hebrew. They are not control characters, so they are still allowed. Whether they can disturb a line in the
  host's window was not tried.
