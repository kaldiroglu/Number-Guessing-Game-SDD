# Review 1: before the release

**Model:** Claude Opus 5.6
**Created:** 2026-12-28

Status: **decided by the author, 2026-12-28** ("yup, I agree with all your suggestions"). **All
findings have been corrected.** The author tried the corrected game and accepted it
for release on 2026-12-28 ("yup, I tried it, I accept it including D22 and D23").

> **About this file.** This is the second artifact of Stage 5, Deploy. It holds what the reviewer found
> and what the author decided about each finding. The rules are in `REVIEW.md`.

- **Reviewed:** commit `419c60d`, versions 1 and 2 together.
- **Reviewer:** a separate Claude session that knew only the files of the project.
- **Second check:** the Claude session that built the game repeated the experiments behind all Important
  findings on a copy. Every one of them happened again.

## Result

**11 Important findings and 5 nits.** The rules of the game, the protection of the secret during a game,
and the refusal of deletions without a sign-in all held up. The problems are in saving when something
goes wrong, in replies that arrive late, in signing out, and in starting the program.

## The findings and the decisions

"Proposed" is what Claude suggests. The last column belongs to the author.

| # | Pass | What happens | Requirement | Proposed | Author's decision |
|---|---|---|---|---|---|
| 1 | Bugs | A game that cannot be saved at once is lost for good. | NG-His.1 | correct | correct it |
| 2 | Bugs | One damaged byte in the saved games stops the whole program from starting. | NG-His.2 | correct | correct it |
| 3 | Compliance | The backup command in the README works only the first time. | none | correct | correct it |
| 4 | Security | The admin password can stay on the page after signing out. | NG-Adm.7 | correct | correct it |
| 5 | Bugs | A late reply changes the wrong game or opens the wrong page. | NG-Gue.5, NG-Mul.1, NG-Adm.7 | correct | correct it |
| 6 | Bugs | After half a line has been written, the next saved game is lost too. | NG-His.1, NG-His.2 | correct | correct it |
| 7 | Compliance | A port in use is not always noticed. | NG-Host.1 | correct | correct it |
| 8 | Compliance | A second window still shows the Delete buttons after signing out. | NG-Adm.7, NG-Del.6 | correct | correct it |
| 9 | Bugs | Two programs can use the same folder without a warning. | NG-His.3 | correct | correct it |
| 10 | Bugs | With a damaged password file the program crashes, and the reset does not help. | NG-Adm.6 | correct | correct it |
| 11a | Compliance | On some networks no address for other devices is shown. | NG-Host.1 | correct | correct it |
| 11b | Compliance | The language cannot be switched while the question before a deletion is open. | NG-Lang.1 | an exception in the spec | exception accepted |
| nits | | Five small remarks, see below. | | correct | correct it |

## Each finding, with its example

**1. A game that cannot be saved at once is lost for good.**
`game/Game.java:115`, `web/GamesInProgress.java:43`
- Example: the file cannot be written for a moment. Ada gives up and sees "Something went wrong". She
  tries again and sees the normal ending. A second later the program forgets the game, and it is never
  saved.
- Why: the game counts as ended before it is saved, and nobody checks later whether it was saved.
- Proposed: the player sees the ending. The program keeps the game and tries every second until it is
  saved. A name that can never be written to the file is refused at the start.

**2. One damaged byte in the saved games stops the whole program from starting.**
`history/GameHistory.java:49` and `:108`
- Example: the last line is cut in the middle of the letter ş, which takes two bytes. The program says
  only "Cannot open the saved games" and stops. If the cut is one byte earlier, it skips the line and
  starts.
- Proposed: a damaged byte costs only its own line, as the plan says.

**3. The backup command in the README works only the first time.** `README.md`, "A copy of the saved
games"
- Example: the host runs the same `cp -R` command a second time. The new copy goes *into* the first
  copy, and the `games.jsonl` at the top stays old. Restoring it loses all games since the first copy.
- Proposed: a command that makes a new folder with the date and time in its name.

**4. The admin password can stay on the page after signing out.** `app.js:209` and `:225`
- Example: the admin types the correct current password and a new one that is too short, gives up, and
  signs out. The next person at the same computer finds the password with the browser's developer tools.
- Proposed: signing out empties all password fields and removes the lists from the page. A password
  change that fails empties the fields too.

**5. A late reply changes the wrong game or opens the wrong page.** `app.js:125` and `:182`
- Example A: on a slow connection, Ada clicks "Give up" twice and starts a new game. The second reply
  arrives late and ends the *new* game on her page.
- Example B: a late reply to a guess in the old game puts that guess into the list of the new game.
- Example C: the admin signs out while the list of players is still on its way. The list then opens,
  although nobody is signed in.
- Proposed: the page remembers what a request was for and ignores a reply that comes too late.

**6. After half a line has been written, the next saved game is lost too.** `history/GameHistory.java:75`
- Example: the disk is full and only half of a game is written. Later there is space again, and Zoe's
  game is added to that half line. She sees it until the next start, and then it is gone.
- The loss was seen, with half a line written by hand. A really full disk was not tried.
- Proposed: after a save that failed, the next game starts on a new line.

**7. A port in use is not always noticed.** `web/GameServer.java:63`
- Example: another program uses the port only for this computer, as some programs of developers do. The
  game says that it is running, but `http://localhost:8080` opens the other program.
- Proposed: before starting, also check whether something already answers on this computer's addresses.

**8. A second window still shows the Delete buttons after signing out.** `app.js:239`
- Example: the admin has two windows and signs out in one. The other still opens a player's games with
  the Delete buttons. The program refuses the deletion, so nothing is lost.
- Proposed: the page asks the program whether the admin is still signed in before it shows such a page.

**9. Two programs can use the same folder without a warning.** `history/GameHistory.java:36`
- Example: the host forgets that the game is running and starts it again with another port, as the
  message suggests. Both programs use the same file, but each shows only the games that it knows.
- Proposed: the second program says that the folder is already in use, and does not start.

**10. With a damaged password file the program crashes, and the reset does not help.**
`admin/AdminPassword.java:42`
- Example: `admin.json` is empty. The host sees only a long technical error, also with
  `--reset-admin-password`.
- Proposed: a clear message, and a reset that replaces the damaged file.

**11a. On some networks no address for other devices is shown.** `Main.java:79`
- Example: some universities give every computer a public address. The program shows only addresses of
  private networks, so the line is missing, without an explanation.
- The filter was tested. The whole situation is suspected, because no such network was available.
- Proposed: show these addresses too. If there is none, say so.

**11b. The language cannot be switched while the question before a deletion is open.** `index.html:135`
- Example: the question is open in English, and a click on "Türkçe" does nothing.
- Proposed: no change to the game, because Cancel is one click away. The sentence in the spec becomes:
  "Every page shall let the user switch between English and Turkish at any time, except while the
  question before a deletion is open."

## Nits

1. **Some tests check only a part of their requirement.** The reviewer broke the game on purpose in 14
   ways. The tests noticed 3 of them and missed 11. For example, no test fails if the details of a game
   show no answers and no times, or if every game has the same secret. The game itself is correct here.
   Proposed: add the missing checks.
2. In class diagram 1, the arrow from `Main` to the package `game` is missing.
3. In sequence diagram 4, the call `knownAs(player)` is missing.
4. The page cuts times to whole seconds, so the times of the guesses may not add up exactly on the
   screen: 0:18 + 0:25 + 0:31 can have the total 1:16. The spec says that they always add up. Proposed:
   say in the spec that the times on the page are cut to whole seconds.
5. `CLAUDE.md` and `Test.md` say that every test names a requirement. Some tests name a decision or a risk
   from the plan. Proposed: correct the sentence.

The reviewer had two more nits and gave only their number, as `REVIEW.md` asks.

## How the findings were corrected

For every finding in the program, a test was written first and seen to fail. Then the program was changed.

| # | Correction | Commit | Tests |
|---|---|---|---|
| 1 | An ended game is kept until it is saved. The program tries again every second. | `a03a485` | `GamesInProgressTest`, `PlayerNameTest` |
| 2 | Each line of the file is read separately, so a damaged letter costs only its line. | `a03a485` | `GameHistoryTest` |
| 3 | The command in the README puts the date and time into the name of the copy. | see below | run twice by hand |
| 4 | Every change of the page empties the password fields. Signing out also removes the lists. | `189b499` | browser |
| 5 | The page ignores a reply if the person has left the page that asked for it. | `189b499` | browser |
| 6 | Before each save, the program checks that the last line of the file is complete. | `a03a485`, see below | `GameHistoryTest` |
| 7 | Before it starts, the program checks whether something answers at the port on this computer. | `bea91c4` | `MainTest` |
| 8 | Every page of the admin first asks the program whether the admin is still signed in. | `189b499` | browser |
| 9 | A running program reserves its folder. A second one says so and does not start. | `bea91c4` | `MainTest` |
| 10 | A damaged password file is explained, and `--reset-admin-password` replaces it. | `bea91c4` | `AdminPasswordTest`, `MainTest` |
| 11a | All network addresses are shown, or the message that there is none. | `bea91c4` | `MainTest`, `StartMessageTest` |
| 11b | NG-Lang.1 has the exception. | `64410fd` | none needed |
| nits | The tests, two diagrams, the spec and two sentences were completed. | see below | see below |

"See below" means the commit that contains this section.

**The reviewer's experiments were repeated** with the corrected program. The problems no longer happen.
In one experiment, half a line had been put into the file from outside, and the next game was still lost.
The first correction of finding 6 did not cover this case. The second one does.

**The 14 deliberate mistakes were repeated too.** The tests now notice all of them; before, they noticed 3.
One new test was itself too weak at first. This was found only because the mistake was tried again.

**One open observation.** While many test runs were going on at the same time, two tests of
`GameServerTest` failed once, without a connection to the mistake that was being tried. They did not fail
again in more than ten complete runs. A new test had asked the system for a port in a way that can return one
that is already in use. This was changed, but it is not proven that it was the reason.

## What was in order

- All 133 Java tests and 50 browser checks passed for the reviewer too.
- The secret was in none of 60 replies during a game.
- Deleting without a cookie, with an invented one or after signing out was refused.
- 20 games ended while another player was being deleted. All 20 were saved.
- Names with HTML and strange requests did no harm to others.
- The password was neither in the saved games nor in the program's messages.
- Except for the findings above, all 58 requirements are met.

## What could not be checked

- a disk that is really full, and a power failure
- real phones and other devices, a firewall, other browsers, Windows and Linux
- typing the password in a real terminal, where it must stay invisible
