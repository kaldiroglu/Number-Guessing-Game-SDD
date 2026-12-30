# Specification: Number Guessing Game

**Model:** Claude Opus 5.6
**Created:** 2026-12-27

Status: **version 1 accepted by the author, 2026-12-27; versions 2 and 3 accepted by the author,
2026-12-28; version 4 accepted by the author, 2026-12-29; the addition to version 4 from
intent 6 accepted by the author, 2026-12-29; the addition to version 4
from intent 7 accepted by the author, 2026-12-30**.
Input: `intent/intent.md`, accepted 2026-12-27 (commit e752d94), and for version 2
`intent/intent-2-delete-games.md`, accepted 2026-12-28 (commit 3129b9d), and for version 3
`intent/intent-3-enter-digits-in-any-order.md` and `intent/intent-4-show-the-secret-to-learners.md`,
accepted 2026-12-28 (commits d195c81 and fded18a), and for version 4
`intent/intent-5-choose-the-number-of-digits.md` and `intent/intent-6-information-about-the-digits.md`,
accepted 2026-12-29 (commits a06ced1 and 2b882b9), and `intent/intent-7-how-to-play.md`, accepted 2026-12-30
(commit 071c7f6).
Prompt that started this stage: "I accept intent.md, commit it and start Stage 2".
Policy skills applied: none, because this project has none.

> **About this file.** This is the artifact of Stage 2, Design. The intent says what is wanted and
> why. This file says exactly what the game must do, so that two people reading it would expect the
> same behavior. It does not say how to build the game: the programming language and the structure of
> the code belong to Stage 3.

**How to read it.** Every requirement has an ID, such as `NG-Ans.2`. NG stands for Number Guessing,
and the middle part names the topic. The plan, the tests and the review use these IDs, so any
behavior can be traced back to its requirement. *Shall* marks something the game must do.

**What is new in version 2.** The admin can delete saved games: NG-Del.1 to NG-Del.9, NG-Adm.7,
decisions D18 to D21, concerns 5 and 6, and the examples and screens under the title *Deleting*. No
requirement of version 1 changed in version 2.

**What the review changed.** Before the release, `review/review-1.md` led to one exception in NG-Lang.1,
to one sentence about the times on the page in section 3, and to the decisions D22 and D23. They follow
from the author's decisions on 2026-12-28 about findings 1, 9 and 11b and nit 4.

**What is new in version 3.** The player enters the digits of a guess in any order: NG-Gue.6 to
NG-Gue.12, decisions D24 to D27, and the examples under the title *Entering a guess*. The meaning of
*valid guess* in section 1 got one more condition (NG-Gue.11). The host can also start the program so
that it shows the secrets to new learners: NG-Show.1 to NG-Show.5, decisions D28 and D29, and the
examples under the title *Showing the secret*. NG-His.1 got one exception for this. No other
requirement changed.

**What the author's check of version 3 changed.** At first, the digits of a guess stayed in their places
after the answer. The author tried this on 2026-12-28 and decided that the places are cleared. This
changed NG-Gue.10, D24 and the reason for D25.

**What the review of version 3 changed.** `review/review-2.md` led to one more condition in NG-Start.2, to
one more sentence in NG-Gue.8 and in NG-Gue.12, to the new requirement NG-Gue.13, and to the decisions D30
to D32. They follow from the author's decisions on 2026-12-28 about findings 1 and 4 and nits 2, 4 and 5.

**What is new in version 4.** The player chooses how many digits the secret has, from 2 to 5: NG-Start.7 to
NG-Start.9, NG-Gue.14, NG-Rec.4, decisions D33 to D36, concern 7, and the examples under the title *The
number of digits*. Requirements that named four digits or four places now follow the player's choice:
NG-Sec.1, NG-Sec.2, NG-Gue.6, NG-Gue.9, NG-Gue.10, NG-End.1, NG-End.2 and NG-Rec.1, and the words *secret*,
*valid guess* and *place* in section 1. One message is shorter (D34). With 4 digits, the rules are the same as
before.

**What was added to version 4.** After version 4 was built, the author asked for a page about the number of
digits: NG-Info.1 to NG-Info.6, decisions D37 and D38, and the examples and the screen under the title *About
the digits*. No other requirement changed.

**What was added after the review of version 4.** The author asked for a page that explains how to play:
NG-How.1 to NG-How.6, decisions D39 and D40, and the examples and the screen under the title *How to play*. No
other requirement changed. The review itself changed no requirement.

**What the review of this page changed.** `review/review-4.md` led to more exact words in three texts of the page
*How to play*, in both languages. They follow from the author's decisions on 2026-12-30 about finding 1 and nits
1 and 2. No requirement changed.

**What the marks mean.** They show where Claude helped to find gaps. The author reviewed and accepted
every marked item.

| Mark | Meaning | Version 1 | Added in version 2 | Added in version 3 | Added in version 4 |
|---|---|---|---|---|---|
| no mark | The author asked for it. | 13 | 2 | 2 | 1 |
| `(*)` | The author asked for it, and Claude completed a missing detail. | 9 | 1 | 3 | 5 |
| `*` | Claude noticed that something was missing and proposed it. | 26 | 7 | 8 | 11 |

The marks were added after version 1 was accepted. They did not change any requirement. Section 9
explains the gaps behind them.

## 1. Words with one meaning

| Word | Meaning in this file |
|---|---|
| Number of digits | how many digits the secret of a game has: 2, 3, 4 or 5 |
| Secret | the number the game holds |
| Valid guess | as many digits as the secret has, all different, not starting with 0, and not the same as the last guess that got an answer |
| Invalid guess | any other input submitted as a guess |
| Answer | what the game says about a valid guess, for example `+1 -1` |
| Tries | the count of valid guesses in a game |
| Time limit | the longest the game waits for the player to submit something |
| Time taken | how long the player needed for one valid guess |
| Total time | from the start of the game to its end |
| Result | Won, Given up or Abandoned |
| Place | where one digit of the guess goes: the first, the second and so on, one for each digit of the secret |
| Chosen place | the place that gets the next digit the player enters |
| Host | the person who starts the game program on a computer |

*Submit* means sending the guess to the game. Typing digits without sending them is not submitting.

## 2. Requirements

The *Origin* column says where each requirement comes from: *intent* means `intent/intent.md`,
*intent 2* to *intent 7* mean the files in `intent/` that begin with `intent-2` to `intent-7`, and D1 to D40
are the decisions in section 5.

### Before the game

| ID | Requirement | Origin |
|---|---|---|
| NG-Start.1 | The game shall ask for the player's name before anything else, and shall not ask for a password. | intent |
| NG-Start.2 `*` | The game shall accept a name of 1 to 30 characters, after removing spaces at both ends. It shall refuse a name that contains a control character, such as a line break. | D1; D30 |
| NG-Start.3 `*` | The game shall treat names that differ only in upper and lower case as the same player. | D2 |
| NG-Start.4 `(*)` | The game shall offer a time limit of 60 seconds, which the player can change to any whole number from 10 to 600 before starting. | intent |
| NG-Start.5 `*` | The game shall refuse any other time limit and explain the allowed range. | intent |
| NG-Start.6 `*` | The game shall show the note "You can use a nickname" next to the name box. | concern 2 |
| NG-Start.7 `(*)` | Before the game starts, the player shall be able to choose the number of digits: 2, 3, 4 or 5. When the page is opened, 4 shall be chosen. The number of digits shall not change during a game. | intent 5; D36 |
| NG-Start.8 `*` | When the player starts another game and the page was not opened again in between, the last number of digits shall still be chosen. | intent 5, open question |
| NG-Start.9 `*` | The game program shall refuse every request that asks for another number of digits, or that names no number of digits, and shall then start no game. | intent 5; the author's answer to plan 5 |

### About the digits

| ID | Requirement | Origin |
|---|---|---|
| NG-Info.1 `(*)` | The player shall be able to open a page about the number of digits from the start page, next to the choice of 2, 3, 4 or 5. It shall not be possible to open it during a game. | intent 6 |
| NG-Info.2 | The page shall show, for each number of digits, how many secrets are possible and how many tries are needed on average to find one. | intent 6; D38 |
| NG-Info.3 `*` | The page shall say that a computer program found the averages, and how this program guesses. | intent 6; D37 |
| NG-Info.4 `*` | When the player goes back to the start page, the name, the number of digits and the time limit shall be as they were before. | intent 6 |
| NG-Info.5 `*` | The page shall write numbers as usual in the chosen language: 4,536 and 5.4 in English, 4.536 and 5,4 in Turkish. | intent 6 |
| NG-Info.6 `*` | On a screen that is 360 pixels wide, nothing on the page shall be wider than the screen. | intent 6 |

### How to play

| ID | Requirement | Origin |
|---|---|---|
| NG-How.1 `(*)` | The player shall be able to open a page that explains how to play from the start page. It shall not be possible to open it during a game. | intent 7; D39 |
| NG-How.2 `(*)` | The page shall explain the goal, which guesses are valid, what the answers mean, and that the player can give up. | intent 7 |
| NG-How.3 `(*)` | The page shall explain the time: that the time limit is for each guess, that it is 60 seconds and can be changed to 10 to 600 seconds before a game, what starts it again, what happens when it passes, and when the total time decides which game is better. | intent 7 |
| NG-How.4 `*` | The page shall show an example with one secret and four guesses: an answer with 0, one with both parts, one with only misplaced digits, and the winning one. | intent 7; D40 |
| NG-How.5 `*` | When the player goes back to the start page, the name, the number of digits and the time limit shall be as they were before. | intent 7 |
| NG-How.6 `*` | On a screen that is 360 pixels wide, nothing on the page shall be wider than the screen. | intent 7 |

### The secret

| ID | Requirement | Origin |
|---|---|---|
| NG-Sec.1 | The game shall choose a secret with the chosen number of digits. All digits shall be different, and the first one shall not be 0. | intent; intent 5 |
| NG-Sec.2 `*` | The game shall choose at random, with every possible secret of the chosen number of digits equally likely. There are 81 with 2 digits, 648 with 3, 4,536 with 4 and 27,216 with 5. | D3 |
| NG-Sec.3 `*` | The game shall not send the secret to the player's browser before the game has ended. | D4 |

### Guesses and answers

| ID | Requirement | Origin |
|---|---|---|
| NG-Gue.1 | The game shall accept only valid guesses. | intent |
| NG-Gue.2 `*` | For an invalid guess, the game shall explain what is wrong and let the player try again. The guess shall not count as a try and shall not be saved. | intent |
| NG-Gue.3 `*` | The game shall count a repeated valid guess as a new try. | D5 |
| NG-Gue.4 | The game shall not limit the number of tries. | intent |
| NG-Gue.5 | The game shall keep all valid guesses of the current game, with their answers, visible to the player. | intent |
| NG-Gue.6 `(*)` | The page shall show one place for each digit of the secret. Each place shall look like a digit of the number at the end of a game: a dark gray rectangle with a white digit. An empty place shall show an underscore, and the chosen place shall be marked. | intent 3; D27; intent 5 |
| NG-Gue.7 | The player shall be able to enter a digit in any place, in any order. | intent 3 |
| NG-Gue.8 `*` | The player shall be able to change or remove the digit in one place. The Backspace key, the Delete key and Cut shall remove it. The digits in the other places shall not move. | intent 3 |
| NG-Gue.9 `*` | After a digit is entered, the next empty place on the right shall be chosen or, if there is none, the first empty place. If no place is empty, the next place on the right shall be chosen; after the last place, it stays the last. | intent 3; D26 |
| NG-Gue.10 `(*)` | After a guess gets an answer, all places shall be empty and the first one chosen. After an invalid guess, the digits shall stay, and the first empty place shall be chosen or, if there is none, the first place. A new game shall start with empty places. | intent 3; D24 |
| NG-Gue.11 `*` | The game shall treat a guess as invalid if it is the same as the last guess that got an answer. | D25 |
| NG-Gue.12 `*` | The player shall be able to choose a place with the arrow keys, with the mouse, or by touching it. After a click beside the places, the same place shall stay chosen and marked, and the next digit shall go into it. | intent 3 |
| NG-Gue.13 `*` | When the player pastes several digits at once, they shall fill the places from the chosen one to the right, and replace digits that are already there. Digits for which no place is left, and all other characters, shall be left out. | D31 |
| NG-Gue.14 `*` | On a screen that is 360 pixels wide, as on many phones, all places shall be next to each other, and nothing shall be wider than the screen. | intent 5 |
| NG-Ans.1 | The answer shall show `+` followed by the count of digits that are in the correct place. | intent |
| NG-Ans.2 | The answer shall show `-` followed by the count of digits that are in the secret but in the wrong place. | intent |
| NG-Ans.3 `(*)` | The answer shall leave out a part whose count is zero, and shall be `0` when both counts are zero. | intent (the `0` example); D6 |

### Time

| ID | Requirement | Origin |
|---|---|---|
| NG-Time.1 `(*)` | The game shall show a clock that starts with the game, advances every second, and stops when the game ends. | intent |
| NG-Time.2 `(*)` | The game shall record the time taken for each valid guess. It is measured from the previous answer or, for the first guess, from the start of the game. | intent |
| NG-Time.3 `*` | An invalid guess shall not restart the time taken. | intent |
| NG-Time.4 `*` | The game shall restart the time limit whenever the player submits a guess, valid or invalid. | intent |
| NG-Time.5 `*` | The game program, not the player's browser, shall measure the times that are saved. | D4 |

### The end of a game

| ID | Requirement | Origin |
|---|---|---|
| NG-End.1 | When every digit of the guess is in the correct place, the game shall end with the result Won and show a congratulation, the player's name, the secret, the tries and the total time. | intent |
| NG-End.2 `*` | The game shall add "This is your best game with 4 digits so far!", with the number of digits of this game, to the congratulation only when that is true. This includes the player's first win with this number of digits. | intent; D7; D33 |
| NG-End.3 `(*)` | The game shall let the player give up at any time. It shall then end with the result Given up and show the secret and the tries. | intent |
| NG-End.4 `(*)` | When the time limit passes without a submitted guess, the game shall end with the result Abandoned, show the reason, and show the secret. | intent |
| NG-End.5 `*` | The game shall refuse guesses after it has ended. | D8 |

### Records

| ID | Requirement | Origin |
|---|---|---|
| NG-Rec.1 | The game shall show the player's own best game (tries and total time) and the best game of all players (name, tries and total time) at the top of the game screen. Both shall be games with the same number of digits as the current one, and the page shall say so. | intent; D33 |
| NG-Rec.2 `*` | Only won games shall count for a record. Fewer tries is better; if the tries are equal, a shorter total time is better; if both are equal, the earlier game keeps the record. | intent; D7 |
| NG-Rec.3 `*` | When there is no won game to show, the game shall show "No record yet". | intent, open question 3 |
| NG-Rec.4 `*` | Each number of digits shall have its own records. The games saved before version 4 shall count for 4 digits. | intent 5; D33, D35 |

### History

| ID | Requirement | Origin |
|---|---|---|
| NG-His.1 `(*)` | The game shall save every ended game: player's name, date, secret, result, tries, total time, and each valid guess with its answer and time taken. The only exception is NG-Show.4. | intent; D28 |
| NG-His.2 | Saved games shall still be there after the game program is stopped and started again. | intent |
| NG-His.3 `(*)` | The game shall show a player the list of that player's own games, newest first, with date, secret, result, tries and total time. | intent; D9 |
| NG-His.4 | When the player opens a game in the list, the game shall show each guess with its answer and time taken. | intent |
| NG-His.5 `*` | The host shall be able to choose the folder for saved games when starting the game program. Without a choice, the program shall use a folder in the host's home folder. It shall show the full path at every start. | D16 |

### Admin

| ID | Requirement | Origin |
|---|---|---|
| NG-Adm.1 `*` | The first time the game program starts, it shall ask the host to set the admin password before anyone can play. On later starts it shall keep using the saved password without asking. | intent; D10 |
| NG-Adm.2 `*` | The password shall have at least 8 characters. It shall never be written in the code, in the saved games or in any log, and shall be saved only in a protected form from which it cannot be read back. | intent; D10 |
| NG-Adm.3 | After the correct password, the game shall show the admin a list of all players. Choosing a player shows the same list and details as NG-His.3 and NG-His.4. | intent |
| NG-Adm.4 `*` | Without the correct password, the game shall show nothing from the admin's pages. | intent |
| NG-Adm.5 `(*)` | The admin shall be able to change the password at any time from the admin's pages, by entering the current password and the new one. The new password shall work at once, and the old one shall stop working. | D10 |
| NG-Adm.6 `*` | If the admin forgets the password, the host shall be able to set a new one on the computer that runs the game program. Saved games shall not be affected. | D12 |
| NG-Adm.7 `*` | The admin shall be able to sign out from every admin page. After that, the admin's pages shall ask for the password again. | concern 6 |

### Deleting

| ID | Requirement | Origin |
|---|---|---|
| NG-Del.1 | The admin shall be able to delete one saved game of a player. The player's other games shall stay. | intent 2 |
| NG-Del.2 | The admin shall be able to delete a player. This deletes all saved games of that player, and the player shall no longer be in the list of players. | intent 2; D18 |
| NG-Del.3 `*` | Before deleting, the game shall show what will be deleted, say that it cannot be undone, and ask the admin to confirm. If the admin cancels, nothing shall be deleted. | intent 2 |
| NG-Del.4 `(*)` | A deleted game shall be gone from the player's history, from the admin's pages and from the saved games. It shall not come back when the program is started again. | intent 2 |
| NG-Del.5 `*` | After a deletion, the records shall be those of the games that are left. | intent 2; D19 |
| NG-Del.6 `*` | Only a signed-in admin shall see the buttons to delete, and only on the admin's pages. The game shall also refuse every request to delete that does not come from a signed-in admin, and shall then delete nothing. | intent 2; the author's question about this file |
| NG-Del.7 `*` | If the program stops in the middle of a deletion, then after the next start either all of the chosen games are gone or none of them. No other game shall be lost. | intent 2; D20 |
| NG-Del.8 `*` | If a chosen game or player was already deleted, the game shall delete nothing more and show the current list, without an error message. | intent 2, open question 2 |
| NG-Del.9 `*` | Deleting a player shall not affect a game which that player is playing at that moment. The game shall be saved when it ends. | intent 2, open question 1 |

### Starting the program

| ID | Requirement | Origin |
|---|---|---|
| NG-Host.1 `*` | The host shall be able to choose the port when starting the game program; without a choice it is 8080. If the port is in use, the program shall say so, suggest another one, and not start. At every start it shall show the address for this computer and the address for other devices. | D17 |

### Showing the secret to learners

| ID | Requirement | Origin |
|---|---|---|
| NG-Show.1 | The host shall be able to start the game program with the flag `--show-secret`. The program shall then print the secret each time a player starts a game. | intent 4 |
| NG-Show.2 `(*)` | The program shall print the secret together with the player's name, and only in the window in which the host started it. | intent 4; D29 |
| NG-Show.3 `*` | With the flag, the program shall say at the start that it shows the secrets and does not save games. | intent 4 |
| NG-Show.4 `*` | With the flag, the program shall not save games. The games already saved, the history and the records shall stay as they were. | intent 4; D28 |
| NG-Show.5 `*` | The flag shall apply only to the start at which it is given. Without it, the program shall never print a secret. | intent 4 |

### Several players

| ID | Requirement | Origin |
|---|---|---|
| NG-Mul.1 `*` | Several people shall be able to play at the same time, each from their own browser, without affecting each other's games. | intent |

### Language

| ID | Requirement | Origin |
|---|---|---|
| NG-Lang.1 | Every page shall let the user switch between English and Turkish at any time, except while the question before a deletion is open. | D13; review 1 |
| NG-Lang.2 `*` | The switch shall change all text on the pages, including messages, results and the congratulation. It shall not change what people typed or the answers to guesses. | D13 |
| NG-Lang.3 `*` | Switching the language during a game shall not affect the game, its clock or its time limit. | D13 |
| NG-Lang.4 `*` | The first visit shall be in English. After that, the browser shall remember the user's choice. | D14 |
| NG-Lang.5 `*` | A saved game shall not depend on a language: a game played in Turkish shall be readable in English, and the reverse. | D13 |

## 3. Examples that must hold

An example shows a rule working on real values. Each one becomes an automated test in Stage 4.

### Answers (NG-Ans.1 to NG-Ans.3)

| Secret | Guess | Answer | What it shows |
|---|---|---|---|
| 5174 | 1234 | `+1 -1` | both parts |
| 5174 | 6890 | `0` | no digit is in the secret |
| 5174 | 5174 | `+4` | the winning answer |
| 5174 | 1745 | `-4` | all digits are right, all in the wrong place |
| 4271 | 4129 | `+1 -2` | one digit in place, two in the wrong place |
| 52 | 25 | `-2` | 2 digits: both are right, both in the wrong place |
| 52 | 52 | `+2` | the winning answer with 2 digits |
| 517 | 547 | `+2` | 3 digits: this is not a win, because one digit is missing |
| 51740 | 51234 | `+2 -1` | 5 digits: two in place, one in the wrong place |
| 51740 | 51740 | `+5` | the winning answer with 5 digits |

### The number of digits (NG-Start.7 to NG-Start.9, NG-Rec.4)

1. **Given** a page that was just opened, **when** Ada starts a game without choosing a number of digits,
   **then** the game has 4 places, and its secret has 4 digits.
2. **Given** a game with 2 digits, **when** Ada sends `52`, **then** it is a valid guess. **When** she sends
   `5174`, **then** it is invalid.
3. **Given** a game with 2 digits that has ended, **when** Ada chooses *Play again*, **then** 2 digits are still
   chosen. **When** she opens the page again, **then** 4 digits are chosen.
4. **Given** Ada's best game with 4 digits has 5 tries, **when** she wins her first game with 2 digits with 7
   tries, **then** the page says that this is her best game with 2 digits so far. In her next game with 4
   digits, her best game is still the one with 5 tries.
5. **Given** only games with 4 digits are saved, **when** Ada starts a game with 5 digits, **then** the page shows
   "No record yet" for her and for all players.
6. **Given** Ada plays with 2 digits, **when** Grace starts a game with 5 digits in her own browser, **then**
   both games go on, each with its own number of digits.
7. **When** somebody sends a request for a game with 1, 6 or "many" digits, or without a number of digits,
   without using the page, **then** it is refused, and no game starts.

### About the digits (NG-Info.1 to NG-Info.5)

| Number of digits | Possible secrets | Average tries | On the page in Turkish |
|---|---|---|---|
| 2 | 81 | 5.2 | 81 and 5,2 |
| 3 | 648 | 5.2 | 648 and 5,2 |
| 4 | 4,536 | 5.4 | 4.536 and 5,4 |
| 5 | 27,216 | 5.9 | 27.216 and 5,9 |

1. **Given** Ada entered her name, chose 2 digits and changed the time limit to 90, **when** she opens *About
   the digits* and goes back, **then** her name, the 2 digits and the 90 seconds are still there.
2. **Given** the page *About the digits* is open in English, **when** Ada switches to Turkish, **then** the page
   stays open, and `4,536` becomes `4.536`.
3. **Given** a game is in progress, **then** its page has no button that opens *About the digits*.

### How to play (NG-How.1 to NG-How.5)

1. **Given** the secret of the example on the page is 5174, **then** the page shows for 6890 the answer `0`, for
   1234 `+1 -1`, for 1745 `-4` and for 5174 `+4`. These are the answers that the game gives too.
2. **Given** Ada entered her name, chose 3 digits and changed the time limit to 120, **when** she opens *How to
   play* and goes back, **then** her name, the 3 digits and the 120 seconds are still there.
3. **Given** the page *How to play* is open in English, **when** Ada switches to Turkish, **then** the page stays
   open, and all its texts are in Turkish.
4. **Given** a game is in progress, **then** its page has no button that opens *How to play*.

### Entering a guess (NG-Gue.6 to NG-Gue.10, NG-Gue.13)

Ada plays with 4 digits and is sure that the third digit is 7.

| What Ada does | The places afterwards | Chosen place |
|---|---|---|
| starts a game | `_ _ _ _` | first |
| chooses the third place and enters 7 | `_ _ 7 _` | fourth |
| chooses the first place and enters 5 | `5 _ 7 _` | second |
| enters 1 | `5 1 7 _` | fourth, because the third is filled |
| enters 6 | `5 1 7 6` | fourth |
| removes the 6 | `5 1 7 _` | fourth |
| sends the guess, which is invalid | `5 1 7 _` | fourth, because it is empty |
| enters 6, sends the guess and gets the answer | `_ _ _ _` | first |

A player who enters `5`, `1`, `7`, `4` one after the other, without choosing a place, gets `5 1 7 4`. This
is true when the places are empty, and also when the digits of an invalid guess are still there.

Pasting (NG-Gue.13):

| The places before | Chosen place | Pasted | The places afterwards | Chosen place |
|---|---|---|---|---|
| `_ _ _ _` | first | `5174` | `5 1 7 4` | fourth |
| `9 _ _ _` | third | `5-1-7` | `9 _ 5 1` | second, because it is empty |

### Invalid guesses (NG-Gue.1, NG-Gue.2, NG-Gue.11)

These are examples from a game with 4 digits.

| Input | Message in English | Message in Turkish |
|---|---|---|
| `123` | Enter exactly 4 digits. | Tam olarak 4 rakam girin. |
| `5_74` | Enter exactly 4 digits. | Tam olarak 4 rakam girin. |
| `12a4` | Enter exactly 4 digits. | Tam olarak 4 rakam girin. |
| `0123` | The number cannot start with 0. | Sayı 0 ile başlayamaz. |
| `1123` | All digits must be different. | Bütün rakamlar farklı olmalı. |
| `5174`, when the last answer was for `5174` | This is the same as your last guess. Change at least one digit. | Bu, son tahmininizle aynı. En az bir rakamı değiştirin. |

If more than one problem applies, the game shows the first one, in the order of this table.

The first message always names the number of digits of the game. With 2 digits, it is "Enter exactly 2
digits.", in Turkish "Tam olarak 2 rakam girin." The other messages are the same for every number of digits.

On the page, a place takes only a digit, so `12a4` cannot be entered there. The game still checks every
guess that it receives.

An earlier guess can be sent again: after `5174` and `6890`, the guess `5174` is valid and counts as a new
try (NG-Gue.3).

### Time

These use the *Given, When, Then* form: the situation, the action, and the expected outcome.

1. **Given** a time limit of 60 seconds, **when** the player submits a guess after 59 seconds,
   **then** the guess is accepted and the time limit restarts.
2. **Given** a time limit of 60 seconds, **when** 60 seconds pass without a submitted guess,
   **then** the game ends as Abandoned.
3. **Given** a new game, **when** the player submits `1123` after 40 seconds and `1234` after another
   30 seconds, **then** the game continues, because each wait was under 60 seconds, and the time
   taken for `1234` is 70 seconds.
4. **Given** a won game with times taken of 18, 25 and 31 seconds, **then** its total time is
   74 seconds, shown as `1:14`.

In a won game, the times taken always add up to the total time. In the other two results the total
time also includes the last wait, which did not end with a guess. The page cuts every time to whole
seconds, so the times that it shows can add up to a few seconds less than the total.

### Records (NG-Rec.2)

All four games have the same number of digits.

| Game | Result | Tries | Total time | Best? |
|---|---|---|---|---|
| A | Won | 5 | 2:10 | no: more tries than C |
| B | Won | 4 | 3:05 | no: same tries as C, but slower |
| C | Won | 4 | 1:52 | **yes** |
| D | Given up | 2 | 0:40 | no: only won games count |

### Admin password (NG-Adm.1, NG-Adm.5)

1. **Given** a saved admin password, **when** the host stops the game program and starts it again,
   **then** the same password still works.
2. **Given** a signed-in admin, **when** the admin enters the correct current password and a new one
   of at least 8 characters, **then** the new password works and the old one is refused.
3. **Given** a signed-in admin, **when** the current password entered is wrong, **then** the password
   does not change.

### Deleting (NG-Del.1 to NG-Del.9)

At the start of each example, Ada has two saved games: one won with 3 tries and one won with 5 tries.
Grace has one saved game, won with 4 tries. All of them have 4 digits.

1. **When** the admin deletes Ada's game with 5 tries, **then** Ada's other game and Grace's game are
   still there.
2. **When** the admin deletes the player Ada, **then** only Grace is in the list of players, and Ada's
   history is empty.
3. **When** the admin chooses to delete Ada and then cancels, **then** all three games are still there.
4. **When** the admin deletes Ada's game with 3 tries, **then** Ada's best game is the one with 5
   tries, and the best game of all players is now Grace's.
5. **When** the admin deletes all three games, **then** the page shows "No record yet".
6. **When** the admin deletes the player Ada and the host starts the program again, **then** Ada's
   games are still gone and Grace's game is still there.
7. **When** Ada opens *My history*, **then** the page has no button to delete. **When** somebody who
   has not signed in as admin sends a request to delete Ada without using the page, **then** it is
   refused, and all three games are still there.
8. **When** Ada is playing a new game while the admin deletes the player Ada, **then** Ada can finish
   it. After that, Ada is in the list again, with only this one game.
9. **When** the admin deletes the same game in two browser windows, one after the other, **then** the
   second window shows the current list and no other game is deleted.

### Showing the secret (NG-Show.1 to NG-Show.5)

1. **Given** a program started with `--show-secret`, **when** Ada starts a game with the secret 5174,
   **then** the host's window shows `Ada started a game. The secret is 5174.`, and nothing that is sent
   to Ada's browser contains the secret before the game has ended.
2. **Given** the same game and a best game of all of 4 tries, **when** Ada wins with her first guess,
   **then** the page congratulates her without saying that this is her best game, her history does not
   show the game, and the best game of all is still the one with 4 tries.
3. **Given** a program that was started with the flag and then stopped, **when** the host starts it
   without the flag, **then** it prints no secret, and it saves games again.

### Player names (NG-Start.3)

| First name typed | Later name typed | Same player? |
|---|---|---|
| Ada | ada | yes |
| Işıl | IŞIL | yes |
| İpek | ipek | yes |
| Ada | Eda | no |

## 4. Screens

The screens are web pages. The host starts the game program, and players open its address in their
browser. These sketches show what each page contains, not its final appearance. They are in English;
the table at the end of this section gives the Turkish text. Every page has the language switch,
which is drawn only on the first one.

**Start**

```
Number Guessing Game                                  English | Türkçe

Your name                       [ Ada          ]  You can use a nickname
Number of digits                2   3  [4]  5     [About the digits]
Time limit per guess (seconds)  [ 60           ]

[Start game]   [My history]   [How to play]      Admin
```

**About the digits**

```
About the digits

Digits   Possible numbers   Average tries
2                      81             5.2
3                     648             5.2
4                   4,536             5.4
5                  27,216             5.9

A computer program played many games to find these averages. It remembers every
answer and guesses only numbers that are still possible.

[Back]
```

**How to play**

```
How to play

The goal
The game chooses a secret number with 2, 3, 4 or 5 digits. Find it with as few
tries as you can. There is no limit on the number of tries.

Your guess
Your guess has as many digits as the secret. All digits are different, and the
first digit is not 0. The secret follows the same rules. You cannot send the same
guess twice in a row. If a guess is not allowed, the game says why. It does not
count as a try.

The answer
+ counts the digits that are in the correct place.
- counts the digits that are in the secret, but in another place.

If the secret is 5174:

Guess   Answer   Meaning
6890    0        No digit is in the secret.
1234    +1 -1    4 is in the correct place. 1 is in another place.
1745    -4       All digits are in the secret, but none is in the correct place.
5174    +4       You win.

The time
- The time limit is for each guess, not for the whole game.
- At first it is 60 seconds. Before the game, you can choose from 10 to 600
  seconds.
- Every guess that you send starts it again, even if the guess is not allowed.
- If you send no guess in this time, the game ends and shows the secret.
- The clock shows the time of the whole game. If two won games with the same
  number of digits have the same number of tries, the faster one is better.

You can give up at any time. Then the game shows the secret.

[Back]
```

**Game**

```
Records with 4 digits
Your best: 5 tries, 2:10        Best of all: Grace, 4 tries, 1:52
------------------------------------------------------------------
Player: Ada                                           Time 0:43

  #   Guess   Answer
  1   1234    +1 -1
  2   6890    0

  Your guess   _ _ _ _   [Guess]                      [Give up]
```

The game has as many places as its secret has digits. The last guess got its answer, so the places are empty
again. Every place is a dark gray rectangle, as at the end of a game, and an empty place shows an
underscore, for example `5 _ 7 _`. The arrow keys left and right move from place to place. The key Backspace
removes the digit in the chosen place; if that place is already empty, it chooses the place on the left.

**Won**

```
  * * *  Brilliant, Ada!  * * *
  You found 5174 in 3 tries and 1:14.
  This is your best game with 4 digits so far!

  [Play again]   [My history]
```

**My history**, with one game opened

```
Ada's games
Date         Number   Result     Tries   Time
2026-12-27   5174     Won        3       1:14    [Details]
2026-12-26   9032     Given up   5       2:40    [Details]

Details of 5174, 2026-12-27
  #   Guess   Answer   Time taken
  1   1234    +1 -1    0:18
  2   6890    0        0:25
  3   5174    +4       0:31
```

**Admin**, after entering the password. Choosing a player opens the history screen above.

```
Players                                        [Change password]
Ada      [See games]
Grace    [See games]

Change password
Current password   [          ]
New password       [          ]  at least 8 characters
[Save]
```

**Deleting.** For the admin, the history screen has buttons to delete. A player who opens *My history*
does not see them. All admin pages have the button *Sign out*.

```
Ada's games                                [Delete player]   [Sign out]
Date         Number   Result     Tries   Time
2026-12-27   5174     Won        3       1:14    [Details]  [Delete]
2026-12-26   9032     Given up   5       2:40    [Details]  [Delete]
```

After *Delete*, the game asks a question, and the same after *Delete player*:

```
Delete this game?                       Delete Ada and all saved games (2)?
2026-12-26, 9032, Given up              This cannot be undone.
This cannot be undone.
                                        [Delete]   [Cancel]
[Delete]   [Cancel]
```

After a game is deleted, the admin sees the games that are left. After the player's last game or the
player is deleted, the admin sees the list of players.

**Text in both languages**

| English | Turkish |
|---|---|
| Number Guessing Game | Sayı Tahmin Oyunu |
| Your name | Adınız |
| You can use a nickname | Takma ad kullanabilirsiniz |
| Time limit per guess (seconds) | Tahmin başına süre sınırı (saniye) |
| Number of digits | Rakam sayısı |
| About the digits | Rakam sayısı hakkında |
| Digits | Rakam |
| Possible numbers | Olası sayılar |
| Average tries | Ortalama deneme |
| A computer program played many games to find these averages. It remembers every answer and guesses only numbers that are still possible. | Bu ortalamaları bulmak için bir bilgisayar programı çok sayıda oyun oynadı. Program her yanıtı hatırlar ve yalnızca hâlâ olası olan sayıları tahmin eder. |
| Back | Geri |
| How to play | Nasıl oynanır? |
| The goal | Amaç |
| The game chooses a secret number with 2, 3, 4 or 5 digits. Find it with as few tries as you can. There is no limit on the number of tries. | Oyun 2, 3, 4 veya 5 rakamlı gizli bir sayı seçer. Bu sayıyı olabildiğince az denemede bulun. Deneme sayısında sınır yoktur. |
| Your guess | Tahmininiz |
| Your guess has as many digits as the secret. All digits are different, and the first digit is not 0. The secret follows the same rules. You cannot send the same guess twice in a row. If a guess is not allowed, the game says why. It does not count as a try. | Tahmininiz gizli sayı kadar rakamdan oluşur. Bütün rakamlar birbirinden farklıdır ve ilk rakam 0 olamaz. Gizli sayı da aynı kurallara uyar. Aynı tahmini art arda iki kez gönderemezsiniz. Tahmin geçersizse oyun nedenini söyler ve bu tahmin deneme sayılmaz. |
| The answer | Yanıt |
| + counts the digits that are in the correct place. | + doğru yerde olan rakamların sayısını gösterir. |
| - counts the digits that are in the secret, but in another place. | - gizli sayıda olan, ama başka bir yerde bulunan rakamların sayısını gösterir. |
| If the secret is 5174: | Gizli sayı 5174 ise: |
| Meaning | Anlamı |
| No digit is in the secret. | Hiçbir rakam gizli sayıda yok. |
| 4 is in the correct place. 1 is in another place. | 4 doğru yerde. 1 başka bir yerde. |
| All digits are in the secret, but none is in the correct place. | Bütün rakamlar gizli sayıda var, ama hiçbiri doğru yerde değil. |
| You win. | Kazandınız. |
| The time | Süre |
| The time limit is for each guess, not for the whole game. | Süre sınırı oyunun tamamı için değil, her tahmin içindir. |
| At first it is 60 seconds. Before the game, you can choose from 10 to 600 seconds. | Bu sınır başlangıçta 60 saniyedir. Oyundan önce 10 ile 600 saniye arasında bir süre seçebilirsiniz. |
| Every guess that you send starts it again, even if the guess is not allowed. | Gönderdiğiniz her tahmin, geçersiz olsa bile, bu süreyi yeniden başlatır. |
| If you send no guess in this time, the game ends and shows the secret. | Bu sürede tahmin göndermezseniz oyun sona erer ve gizli sayıyı gösterir. |
| The clock shows the time of the whole game. If two won games with the same number of digits have the same number of tries, the faster one is better. | Saat, oyunun toplam süresini gösterir. Rakam sayısı ve deneme sayısı aynı olan iki kazanılmış oyundan daha kısa süren daha iyidir. |
| You can give up at any time. Then the game shows the secret. | İstediğiniz zaman pes edebilirsiniz. O zaman oyun gizli sayıyı gösterir. |
| Start game | Oyunu başlat |
| My history | Geçmişim |
| Admin | Yönetici |
| Records with 4 digits | 4 rakamlı oyunların rekorları |
| Your best | En iyi oyununuz |
| Best of all | Tüm oyuncuların en iyisi |
| No record yet | Henüz rekor yok |
| Guess | Tahmin |
| Answer | Yanıt |
| Tries | Deneme |
| Give up | Pes et |
| Won | Kazanıldı |
| Given up | Pes edildi |
| Abandoned | Yarıda kaldı |
| Brilliant, Ada! | Harika, Ada! |
| You found 5174 in 3 tries and 1:14. | 5174 sayısını 3 denemede ve 1:14 sürede buldunuz. |
| This is your best game with 4 digits so far! | Bu, şimdiye kadarki en iyi 4 rakamlı oyununuz! |
| Play again | Yeniden oyna |
| Details | Ayrıntılar |
| Time taken | Geçen süre |
| Change password | Parolayı değiştir |
| Sign out | Oturumu kapat |
| Delete | Sil |
| Delete player | Oyuncuyu sil |
| Delete this game? | Bu oyun silinsin mi? |
| Delete Ada and all saved games (2)? | Ada ve kayıtlı tüm oyunları (2) silinsin mi? |
| This cannot be undone. | Bu işlem geri alınamaz. |
| Cancel | Vazgeç |

The remaining short texts are translated in the same style when the pages are built.

## 5. Decisions made in this file

The intent left these points open. Claude proposed the answers. On 2026-12-27 the author accepted D1
to D9 and D11, and replaced D10 with the decision shown here. The author then accepted D12 and asked
for D13. D14 and D15 follow from D13, and the author
accepted them together with this file. D18 to D21 belong to version 2, and
D22 and D23 to review 1. The author accepted them on 2026-12-28. D24 to D27 belong to version 3. The
author chose D24 with intent 3 and D28 with intent 4, asked for D27 while reviewing this file, and accepted
D25, D26 and D29 together with version 3, on 2026-12-28. On the same day, after trying version 3, the author
replaced D24 with the decision shown here. D30 to D32 follow from the author's decisions about review 2.
D33 to D36 belong to version 4. The author accepted D33 and the choice in NG-Start.8 with intent 5. The author
accepted D34, D35 and D36 together with version 4, on 2026-12-29. D37 and D38 belong to the addition from
intent 6. The author chose D37 with intent 6, and accepted D38 together with the addition, on the same day. D39
and D40 belong to the addition from intent 7. The author accepted them together with the addition, on 2026-12-30.

| ID | Decision | Reason |
|---|---|---|
| D1 | A name has 1 to 30 characters. | An empty name identifies nobody, and a very long one breaks the lists. |
| D2 | "Ada" and "ada" are the same player. The spelling used first is the one shown. | A small typing difference should not split a player's history. (Intent, open question 1) |
| D3 | Every possible secret is equally likely. | Otherwise a player could learn which numbers come up more often. |
| D4 | The secret and the saved times stay under the control of the game program. | A player can read and change what is in their own browser. |
| D5 | A repeated valid guess counts as a new try. | The rule is simple, and the player can see earlier guesses. (Intent, open question 2) D25 adds one exception. |
| D6 | A zero part is left out: `+2`, not `+2 -0`. | It follows the author's example, in which no matches gives `0`. |
| D7 | A first win is a best game, and an exact tie keeps the earlier record. | A record changes only when someone beats it. |
| D8 | An ended game accepts no more guesses. | The saved record must not change. |
| D9 | The newest game is first in the list. | A player usually looks for the game just played. |
| D10 | The admin password is set once, stays the same between starts, and can be changed by the admin at any time. | The author's decision. Claude had proposed a new password at every start. |
| D11 | If the player closes the browser, the time limit passes and the game is saved as Abandoned. If the host stops the program, games still in progress are not saved. | The first follows from NG-End.4. The second keeps the program simple. (Intent, open question 4) |
| D12 | A forgotten password is replaced on the host's computer, not through the browser. | Nobody can read the saved password back, so there must be another way in. Only the host has access to that computer. |
| D13 | The pages can be switched between English and Turkish. | The author's request, made while reviewing this file. |
| D14 | The first visit is in English, and the browser remembers a later choice. Text shown to the host outside the browser is in English only. | One clear starting point; nobody has to choose again at every visit. |
| D15 | When names are compared, the letters I, İ, ı and i count as the same letter. | In English the small form of I is i, but in Turkish it is ı. Without this rule, "Işıl" and "IŞIL" could become two players. The cost: names that differ only in these letters belong to one player. |
| D16 | The host, not the admin, chooses where games are saved, and the folder is outside the program's own folder. | Replacing the program must not delete games, and a web page should not choose folders on the host's computer. Added in Stage 3, when the author asked where the file would be. |
| D17 | The host chooses the port. If it is in use, the program stops with a suggestion instead of choosing another one. | Players need an address that does not change without anyone noticing. Added in Stage 3, when the author asked whether the port could be set. |
| D18 | Deleting a player and deleting all games of a player are the same thing. The name can be used again and then starts with an empty history. | The program saves no players, only games with a player's name. |
| D19 | The records are always worked out from the saved games, and so is the spelling of a name (D2). | If records were saved separately, they could still show a game that no longer exists. |
| D20 | Deleting is final. There is no undo, and no copy is kept. | "Deleted" should mean deleted. The question before it protects against a mistake. |
| D21 | *Delete player* deletes all games saved at the moment the admin confirms, also one that ended while the question was on the screen. | Otherwise the player would stay in the list although the admin deleted the player. |
| D22 | A game that cannot be saved when it ends is kept, and the program tries again every second. The player sees the ending as usual. | The player cannot solve a problem with the host's disk. (Review 1, finding 1) |
| D23 | Only one program at a time can use a folder of saved games. A second one says so and does not start. | Each program would show only the games that it knows. (Review 1, finding 9) |
| D24 | After an answer, the places are cleared. After an invalid guess, the digits stay. | The author's decision after trying the game. It replaces the first one, that the digits always stay (intent 3, open question). An invalid guess has no answer yet, and often only one digit is wrong. |
| D25 | The same guess twice in a row is refused, and does not count as a try. The game program checks this, not only the page. | The second guess can bring nothing new. The rule was made when the digits stayed after an answer, and pressing Enter twice would have cost a try. The author kept it when D24 changed. |
| D26 | After a digit, the next empty place is chosen, and filled places are skipped. | Otherwise the player would overwrite the digit that was entered first, the one the player is sure about. |
| D27 | The places look like the number at the end of a game. | The author's request. A guess and the secret then look the same, digit by digit. |
| D28 | Games played while the secrets are shown are not saved. They can also not become a best game. | Somebody who sees the secret can win with the first guess. A lesson must not change the real records. (Intent 4, open question) |
| D29 | The secret is printed only in the host's window, and never on a page. | NG-Sec.3 stays true without an exception. The host decides who sees the window. |
| D30 | A name cannot contain control characters, such as a line break or the beginning of a terminal command. | With `--show-secret`, names are printed in the host's window. Such a name could erase the lines of other players. (Review 2, finding 4) |
| D31 | Pasted digits go into neighboring places and do not skip filled ones. | Somebody who pastes a number expects its digits to stay together. (Review 2, nit 2) |
| D32 | With `--show-secret`, an ended game can still be shown for 10 minutes. It is not saved. | The page asks for the ending a moment after the end. The game is not in the history, so it must be found in memory. (Review 2, finding 1) |
| D33 | Each number of digits has its own records. | A win with 2 digits is easier to think out than a win with 5, although it needs almost as many tries. One list would not be fair. (Intent 5) |
| D34 | The message about a repeated digit no longer names a number: "All digits must be different." | "All 2 digits must be different" is not good English. The new message is right for every number of digits. |
| D35 | The number of digits is not saved separately. The saved secret shows it. | The games that are already saved stay valid without any change. |
| D36 | The start page shows 2, 3, 4 and 5 next to each other, and the player chooses one of them. | The player sees all choices at once and cannot enter a wrong one. A child can choose without typing. |
| D37 | The page shows the average of a computer program, not of the real players. | It is there from the first day and does not change. An average of the saved games would be empty or misleading until many games were won. (Intent 6, open question) |
| D38 | For the average, the computer program chooses every guess at random from the numbers that still fit all answers. The averages are measured before a release, shown with one decimal, and are the same for everybody. | Somebody else can measure them again and gets the same decimal. Measuring takes many games, so the player should not wait for it. |
| D39 | The button "How to play" is next to "My history" on the start page, and it is always there. | A new player finds it before the first game, and nobody has to read it. |
| D40 | The example on the page always has 4 digits, whatever number of digits is chosen. | One example is enough to explain + and -, and the rules are the same for every number of digits. |

Times are shown in minutes and seconds, without fractions. Dates use the clock of the host's computer.

## 6. Concerns and the author's answers

The playbook asks Claude to flag concerns instead of hiding them. The author answered the first four
on 2026-12-27, and concerns 5 and 6, which belong to version 2, on 2026-12-28. Concern 7 belongs to version
4 and was answered on 2026-12-29.

1. **Anyone can play as anyone.** Without player passwords, a person can type "Ada", read Ada's
   history, and add games that change Ada's records. *Answer: accepted for a classroom game.*
2. **Names are visible to others.** "Best of all" shows a player's name to everyone, and the admin
   sees all names. *Answer: show a note that a nickname is allowed (NG-Start.6).*
3. **The connection is not encrypted.** On a shared network, a skilled person could read the admin
   password as it is sent. Encryption needs a certificate, which makes the game harder to start.
   *Answer: accepted. `README.md` must tell the host and the admin to choose a password that they do
   not use anywhere else.*
4. **Saved games cannot be deleted from the screens.** *Answer: left out of this version. It may
   become a second intent.* It did, on 2026-12-28, after the author had played the game.
5. **The admin password now protects more.** Until now, somebody who found it out could only read. Now
   they could delete everything, and there is no undo. The connection is still not encrypted
   (concern 3), and the game does not limit how often somebody can try a password. *Answer:
   accepted for a classroom game. `README.md` must tell the host how to keep a copy of the saved
   games.*
6. **The admin cannot sign out.** The browser stays signed in until it is closed, the password is
   changed or the program stops. On a shared computer, the next person could delete games.
   *Answer: add a button to sign out (NG-Adm.7).*
7. **An older version of the program cannot show the new games.** If the host goes back to version 3, that
   program skips every saved game with 2, 3 or 5 digits and says so at the start. The games stay in the file,
   and version 4 shows them again. Claude tried this with version 3. *Answer: accepted. `README.md` must
   mention it.*

## 7. Out of scope

As in the intent: playing over the public internet, and two people playing against each other. Versions 1
to 3 also left out numbers with more or fewer than 4 digits, which intent 5 added, and version 1 left out
deleting saved games (concern 4).

As in intent 2: undoing a deletion, players deleting their own games, changing a saved game, and
choosing several games to delete them together.

As in intent 3: notes about digits, locking a digit in its place, and filling places automatically.

As in intent 4: showing the secret on the player's page, a tutorial on the pages, and telling the players
on the pages that the host can see the secrets.

As in intent 5: a page for children who cannot read yet, fewer than 2 or more than 5 digits, a different time
limit for each number of digits, and one list of records for all numbers of digits.

As in intent 6: advice on how to guess well, and showing during a game how many secrets are still possible.

As in intent 7: pictures, sounds, a game for practice, and instructions for the admin and the host on the page
*How to play*.

## 8. From the intent to the requirements

This table checks that nothing in the intent was lost, and shows what was added later.

| In the intent | Requirements |
|---|---|
| Use case 1: Play the game | NG-Start.1 to NG-Start.6, NG-Sec.1 to NG-Sec.3, NG-Gue.1 to NG-Gue.5, NG-Ans.1 to NG-Ans.3, NG-End.1 to NG-End.5, NG-Rec.1 to NG-Rec.3 |
| Use case 2: See my history | NG-His.3, NG-His.4 |
| Use case 3: See all history | NG-Adm.1 to NG-Adm.6 |
| What is saved for each game | NG-His.1, NG-His.2, NG-His.5 |
| Two different times | NG-Time.1 to NG-Time.5 |
| Shared game in the browser | NG-Mul.1, NG-Host.1 |
| Not in the intent: added by the author during this stage | NG-Lang.1 to NG-Lang.5 |
| Open questions 1 to 4 | D2, D5, NG-Rec.3, D11 |

| In intent 2 | Requirements |
|---|---|
| Use case 4: Delete saved games | NG-Del.1 to NG-Del.4 |
| What else changes: the records, the list of players, the name | NG-Del.5, NG-Del.2, D18 |
| Constraint: only a signed-in admin can delete | NG-Del.6 |
| Constraint: the other games must not be damaged | NG-Del.7 |
| Constraint: English and Turkish | NG-Lang.2, which already covers all text |
| Open questions 1 and 2 | NG-Del.9, NG-Del.8 |
| Not in intent 2: proposed by Claude during this stage | NG-Adm.7, D21 |

| In intent 3 | Requirements |
|---|---|
| Use case 1: enter the digits in any order | NG-Gue.6 to NG-Gue.10; an empty place: NG-Gue.2; pasting: NG-Gue.13 |
| Constraint: the rules of the game stay the same | NG-Gue.1, with the exception in NG-Gue.11 |
| Constraint: filling the places is not a guess | NG-Time.4, and the meaning of *submit* in section 1 |
| Constraint: no hint while the places are filled | NG-Sec.3 |
| Constraint: keyboard, mouse and phone | NG-Gue.12 |
| Constraint: English and Turkish | NG-Lang.2, which already covers all text |
| Open question | NG-Gue.10, NG-Gue.11 |

| In intent 4 | Requirements |
|---|---|
| Use case 5: Show how to play | NG-Show.1 to NG-Show.3 |
| Constraint: the secret never goes to the player's browser before the end | NG-Sec.3, which did not change |
| Constraint: the flag works only for one start | NG-Show.5 |
| Constraint: a player cannot switch it on | NG-Show.1: only the host starts the program |
| Open question | NG-Show.4 |

| In intent 5 | Requirements |
|---|---|
| Use case 1: choose the number of digits | NG-Start.7, NG-Sec.1, NG-Sec.2 |
| One place for each digit | NG-Gue.6, NG-Gue.9, NG-Gue.10 |
| The winning answer | NG-End.1 |
| Own records for each number of digits | NG-Rec.1, NG-Rec.4, NG-End.2 |
| The saved games stay valid | NG-Rec.4, D35 |
| Constraint: the other rules stay the same | the meaning of *valid guess* in section 1 |
| Constraint: no change during a game | NG-Start.7 |
| Constraint: five places fit on a phone | NG-Gue.14 |
| Constraint: English and Turkish, with the right number | NG-Lang.2, and the messages in section 3 |
| Open question | NG-Start.8 |
| Not in intent 5: proposed by Claude during this stage | NG-Start.9, D34, D36 |

| In intent 6 | Requirements |
|---|---|
| Use case 6: read about the number of digits | NG-Info.1 to NG-Info.4 |
| Constraint: English and Turkish, with numbers as usual in each language | NG-Lang.2, NG-Info.5 |
| Constraint: the page fits on a phone | NG-Info.6 |
| Constraint: a test counts and measures the numbers again | the table in section 3, D38 |
| Constraint: only before a game | NG-Info.1 |
| Open question | NG-Info.3, D37 |

| In intent 7 | Requirements |
|---|---|
| Use case 7: read how to play | NG-How.1 to NG-How.5 |
| Constraint: English and Turkish | NG-Lang.2 |
| Constraint: the page fits the width of a phone | NG-How.6 |
| Constraint: a test compares the page with the real game | the examples in section 3, NG-How.3, NG-How.4 |
| Open question | NG-How.1 |
| Not in intent 7: proposed by Claude during this stage | D39, D40 |

## 9. The gaps Claude noticed

A request describes what its author has in mind. The gaps are usually in what the author did not
think of saying. These are the main kinds found in this project.

**Details completed in the author's requirements, `(*)`**

| Requirement | Detail completed by Claude |
|---|---|
| NG-Start.4 | the allowed range, from 10 to 600 seconds |
| NG-Ans.3 | a part whose count is zero is left out |
| NG-Time.1 | the clock also stops when a game ends without a win |
| NG-Time.2 | the time taken for the first guess, which has no earlier answer to start from |
| NG-End.3, NG-End.4 | the secret is shown when the player does not find it |
| NG-His.1 | abandoned games are saved too |
| NG-His.3 | the result column, and the newest game first |
| NG-Adm.5 | the current password is needed to set a new one |
| NG-Del.4 | a deleted game is also gone from the saved games, and does not come back after a new start |
| NG-Gue.6 | the chosen place is marked, so the player sees where the next digit goes |
| NG-Gue.10 | the digits of an invalid guess stay, so the player can correct one of them |
| NG-Show.2 | the player's name, because several people can play at the same time, and the place where the secret is printed |
| NG-Start.7 | 4 is chosen when the page is opened, and the number of digits stays the same during a game |
| NG-Info.1 | where the page is opened, and that it cannot be opened during a game, because the clock keeps running |
| NG-How.1 | where the page is opened, and that it cannot be opened during a game |
| NG-How.2 | which rules the page explains, and that the player can give up |
| NG-How.3 | the five facts about the time that a new player cannot see on the start page |

**Requirements proposed by Claude, `*`**

| Kind of gap | Question nobody had asked | Requirements |
|---|---|---|
| Wrong input | What if the player types `1123`, an empty name, or a limit of 5 seconds? | NG-Start.2, NG-Start.5, NG-Gue.2 |
| Unclear cases | Is a repeated guess a new try? What if two games are equally good? What if there is no record yet? | NG-Gue.3, NG-End.2, NG-End.5, NG-Rec.2, NG-Rec.3 |
| One word, two meanings | Is "time" the limit for an absent player, or the time a player needed? | NG-Time.3, NG-Time.4 |
| Cheating | Could a player read the secret, or change a time, in their own browser? | NG-Sec.2, NG-Sec.3, NG-Time.5 |
| Privacy and security | Who sets the first admin password? Where is it kept? What if it is forgotten? | NG-Start.6, NG-Adm.1, NG-Adm.2, NG-Adm.4, NG-Adm.6 |
| Requirements that depend on each other | How can an admin see all users if everyone has a separate copy of the game? | NG-Mul.1 |
| Place of the saved games | Where is the file, and could replacing the program delete it? | NG-His.5 |
| Starting the program | What if the port is already in use? Which address do the players need? | NG-Host.1 |
| Language | Are "Işıl" and "IŞIL" the same player? What happens to a game when the language changes? | NG-Start.3, NG-Lang.2 to NG-Lang.5 |
| Deleting (version 2) | What if the admin chooses the wrong game? What if it was the best game? What if the program stops halfway, the game is already gone, or the player is still playing? | NG-Del.3, NG-Del.5, NG-Del.7 to NG-Del.9 |
| Security of deleting (version 2) | Is it enough to hide the button? What if the admin leaves the computer? | NG-Del.6, NG-Adm.7 |
| Entering digits (version 3) | What if a filled place comes next? What if a player types quickly from left to right, as before? What if Enter is pressed twice? What if a whole number is pasted? | NG-Gue.8, NG-Gue.9, NG-Gue.11 to NG-Gue.13 |
| Showing the secret (version 3) | Could a lesson change the real records? What if the host forgets that the flag is on? | NG-Show.3 to NG-Show.5 |
| The number of digits (version 4) | Can an easy game take the record of a difficult one? What happens to the games saved until now? Must a child choose again before every game? Do five places fit on a phone? What if a request asks for 6 digits? | NG-Start.8, NG-Start.9, NG-Gue.14, NG-Rec.4 |
| About the digits (version 4) | Whose average is it? Does the player have to enter everything again after reading? Is `4.536` four and a half or four thousand? | NG-Info.3 to NG-Info.6 |
| How to play (version 4) | What does +1 -1 mean? Does a player have to enter everything again after reading? | NG-How.4 to NG-How.6 |

**The author also corrected Claude.** Claude first proposed a fixed time limit of 5 minutes, and a new
admin password at every start. The author replaced both: the limit is 60 seconds and can be changed,
and the password stays until the admin changes it. Claude finds gaps, but the author decides.
