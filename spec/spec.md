# Specification: Number Guessing Game

**Model:** Claude Opus 5.6
**Created:** 2026-12-27

Status: **version 1 accepted by the author, 2026-12-27; versions 2 and 3 accepted by the author,
2026-12-28; version 4 accepted by the author, 2026-12-29; the addition to version 4 from
intent 6 accepted by the author, 2026-12-29; the addition to version 4
from intent 7 accepted by the author, 2026-12-30; version 5 accepted by the author, 2026-12-31**.
Input: `intent/intent.md`, accepted 2026-12-27 (commit e752d94), and for version 2
`intent/intent-2-delete-games.md`, accepted 2026-12-28 (commit 3129b9d), and for version 3
`intent/intent-3-enter-digits-in-any-order.md` and `intent/intent-4-show-the-secret-to-learners.md`,
accepted 2026-12-28 (commits d195c81 and fded18a), and for version 4
`intent/intent-5-choose-the-number-of-digits.md` and `intent/intent-6-information-about-the-digits.md`,
accepted 2026-12-29 (commits a06ced1 and 2b882b9), and `intent/intent-7-how-to-play.md`, accepted 2026-12-30
(commit 071c7f6), and for version 5 `intent/intent-8-no-upper-time-limit.md`,
`intent/intent-9-best-games-in-the-history.md`, `intent/intent-10-cross-out-digits.md` and
`intent/intent-11-ask-about-one-digit.md`, accepted 2026-12-31 (commits 860808e, 02cd441, c42cd1f and 92a3815).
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

**What is new in version 5.** Four requests of the author:

- The time limit has no upper bound, and 0 means no time limit: NG-Start.10 to NG-Start.12, NG-Time.6,
  NG-Time.7, NG-End.6, decisions D41 to D43.
- The history shows the best games: NG-His.6 to NG-His.9.
- The player can cross out digits: NG-Cross.1 to NG-Cross.7, decision D44.
- The player can ask about one digit in one place: NG-Hint.1 to NG-Hint.10, decisions D45 to D49, concern 8.

These requirements changed because of them: NG-Start.4, NG-Start.5, NG-Gue.5, NG-Time.2 to NG-Time.4, NG-End.4,
NG-End.5, NG-His.1, NG-His.4, NG-How.3 and NG-Lang.2, and the words *tries*, *time limit*, *time taken* and
*submit* in section 1. The page *How to play* explains the new possibilities (NG-How.7). The rules for guesses,
answers and records stay the same.

**What the review of version 5 changed.** `review/review-5.md` led to three changes in section 4: the text about
questions on the page *How to play* also tells which questions are refused, the Tab key goes from the chosen place to
the buttons, and messages during a game are below the buttons. They follow from the author's decisions on 2026-12-31
about finding 1 and nits 1 and 4. No requirement changed. After the author had tried and accepted version 5, the
sketch of the page *Game* was corrected too: the places have their own line above the three buttons.

**What the marks mean.** They show where Claude helped to find gaps. The author reviewed and accepted
every marked item.

| Mark | Meaning | Version 1 | Added in version 2 | Added in version 3 | Added in version 4 | Added in version 5 |
|---|---|---|---|---|---|---|
| no mark | The author asked for it. | 13 | 2 | 2 | 1 | 6 |
| `(*)` | The author asked for it, and Claude completed a missing detail. | 9 | 1 | 3 | 5 | 3 |
| `*` | Claude noticed that something was missing and proposed it. | 26 | 7 | 8 | 11 | 19 |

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
| Question | one digit in one place, sent to ask whether the secret has this digit in this place. A question is not a guess. |
| Hint | the reply to a question that is allowed: true or false |
| Tries | the count of valid guesses and hints in a game |
| Time limit | the longest the game waits for the player to submit something. With 0, there is no time limit. |
| Time taken | how long the player needed for one valid guess or one hint |
| Total time | from the start of the game to its end |
| Result | Won, Given up or Abandoned |
| Place | where one digit of the guess goes: the first, the second and so on, one for each digit of the secret |
| Chosen place | the place that gets the next digit the player enters |
| Cross | an X that the player puts over one of the digits 0 to 9, as a note |
| Host | the person who starts the game program on a computer |

*Submit* means sending a guess or a question to the game. Typing digits without sending them, or crossing out a
digit, is not submitting.

## 2. Requirements

The *Origin* column says where each requirement comes from: *intent* means `intent/intent.md`,
*intent 2* to *intent 11* mean the files in `intent/` that begin with `intent-2` to `intent-11`, and D1 to D49
are the decisions in section 5.

### Before the game

| ID | Requirement | Origin |
|---|---|---|
| NG-Start.1 | The game shall ask for the player's name before anything else, and shall not ask for a password. | intent |
| NG-Start.2 `*` | The game shall accept a name of 1 to 30 characters, after removing spaces at both ends. It shall refuse a name that contains a control character, such as a line break. | D1; D30 |
| NG-Start.3 `*` | The game shall treat names that differ only in upper and lower case as the same player. | D2 |
| NG-Start.4 `(*)` | The game shall offer a time limit of 60 seconds, which the player can change before starting: to any whole number of seconds from 10, without an upper bound, or to 0. | intent; intent 8 |
| NG-Start.5 `*` | The game shall refuse any other time limit and explain what is allowed. | intent; intent 8; D43 |
| NG-Start.6 `*` | The game shall show the note "You can use a nickname" next to the name box. | concern 2 |
| NG-Start.7 `(*)` | Before the game starts, the player shall be able to choose the number of digits: 2, 3, 4 or 5. When the page is opened, 4 shall be chosen. The number of digits shall not change during a game. | intent 5; D36 |
| NG-Start.8 `*` | When the player starts another game and the page was not opened again in between, the last number of digits shall still be chosen. | intent 5, open question |
| NG-Start.9 `*` | The game program shall refuse every request that asks for another number of digits, or that names no number of digits, and shall then start no game. | intent 5; the author's answer to plan 5 |
| NG-Start.10 | With the time limit 0, a game shall have no time limit. It shall wait for every guess as long as the player wants, and shall not end by itself. | intent 8; D41 |
| NG-Start.11 `*` | A very large time limit shall work like any other. The game shall not refuse it because of its size, and it shall not lead to an error. | intent 8 |
| NG-Start.12 `*` | The page shall say next to the time limit that 0 means no time limit. | intent 8 |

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
| NG-How.3 `(*)` | The page shall explain the time: that the time limit is for each guess, that it is 60 seconds and can be changed before a game to 10 seconds or more, or to 0 for no time limit, what starts it again, what happens when it passes, and when the total time decides which game is better. | intent 7; intent 8 |
| NG-How.4 `*` | The page shall show an example with one secret and four guesses: an answer with 0, one with both parts, one with only misplaced digits, and the winning one. | intent 7; D40 |
| NG-How.5 `*` | When the player goes back to the start page, the name, the number of digits and the time limit shall be as they were before. | intent 7 |
| NG-How.6 `*` | On a screen that is 360 pixels wide, nothing on the page shall be wider than the screen. | intent 7 |
| NG-How.7 `*` | The page shall explain how to cross out digits, how to ask about one digit, what "false" means, and that each question counts as one try. | intent 10; intent 11 |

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
| NG-Gue.5 | The game shall keep all valid guesses and all hints of the current game, with their answers, visible to the player. | intent; intent 11 |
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

### Crossing out digits

| ID | Requirement | Origin |
|---|---|---|
| NG-Cross.1 `(*)` | During a game, the page shall show the digits 0 to 9, below the places and above the list of guesses. | intent 10 |
| NG-Cross.2 | When the player chooses one of these digits, it shall be crossed out with an X. When the player chooses it again, the X shall disappear. | intent 10 |
| NG-Cross.3 `*` | The crosses shall stay after a guess, after a question and when the language is switched. A new game shall start without crosses. | intent 10 |
| NG-Cross.4 `*` | The crosses shall only be notes of the player. The game shall never cross out a digit by itself and shall never say whether a cross is right. A crossed digit can still be used in a guess and in a question. | intent 10; D44 |
| NG-Cross.5 `*` | A cross shall change neither the tries nor the time limit, and shall not be saved. | intent 10 |
| NG-Cross.6 `*` | Crossing out a digit shall not enter it into a place. The same place shall stay chosen, and the next digit that the player types shall go into it. | intent 10 |
| NG-Cross.7 `*` | A crossed digit shall still be readable. The digits shall also work with the keyboard, and a screen reader shall say which digits are crossed out. On a screen that is 360 pixels wide, nothing shall be wider than the screen, and each digit shall be at least 44 pixels wide and high. | intent 10 |

### Asking about one digit

| ID | Requirement | Origin |
|---|---|---|
| NG-Hint.1 | During a game, the player shall be able to ask whether one digit is in one place: the player enters the digit in this place, leaves the other places empty, and chooses the button to ask. | intent 11 |
| NG-Hint.2 | The game shall answer true if the secret has this digit in this place, and false otherwise. | intent 11 |
| NG-Hint.3 `*` | With the answer false, the game shall not say whether the digit is in another place. | intent 11 |
| NG-Hint.4 | Each hint shall count as one try. The game shall not limit the number of hints. | intent 11; D45, D46 |
| NG-Hint.5 `*` | The game shall refuse a question with no digit or with more than one digit, with 0 in the first place, or that already got an answer in the same game. It shall explain what is wrong. A refused question shall not count as a try and shall not be saved. | intent 11; D47 |
| NG-Hint.6 `*` | After a hint, the list of guesses shall show the question and its answer, and all places shall be empty, with the first one chosen. After a refused question, the digits shall stay, as after an invalid guess. | intent 11 |
| NG-Hint.7 `*` | A hint shall never end the game. | intent 11 |
| NG-Hint.8 `*` | The game program, not the page, shall answer the question. | intent 11; NG-Sec.3 |
| NG-Hint.9 `(*)` | The hints shall be saved with the game. The details of a game shall show the guesses and the hints in the order in which the player sent them. | intent 11 |
| NG-Hint.10 `*` | The Enter key in a place shall send a guess, never a question. | D48 |

### Time

| ID | Requirement | Origin |
|---|---|---|
| NG-Time.1 `(*)` | The game shall show a clock that starts with the game, advances every second, and stops when the game ends. | intent |
| NG-Time.2 `(*)` | The game shall record the time taken for each valid guess and each hint. It is measured from the previous answer or hint or, for the first one, from the start of the game. | intent; intent 11 |
| NG-Time.3 `*` | An invalid guess or a refused question shall not restart the time taken. | intent; intent 11 |
| NG-Time.4 `*` | The game shall restart the time limit whenever the player submits a guess or a question, also if it is refused. | intent; intent 11 |
| NG-Time.5 `*` | The game program, not the player's browser, shall measure the times that are saved. | D4 |
| NG-Time.6 `*` | From one hour on, the page shall show a time with hours, for example `2:05:40`. Shorter times shall be shown as before, for example `1:14`. | intent 8, open question; D42 |
| NG-Time.7 `*` | Without a time limit, the clock and the recorded times shall work as in every other game. | intent 8 |

### The end of a game

| ID | Requirement | Origin |
|---|---|---|
| NG-End.1 | When every digit of the guess is in the correct place, the game shall end with the result Won and show a congratulation, the player's name, the secret, the tries and the total time. | intent |
| NG-End.2 `*` | The game shall add "This is your best game with 4 digits so far!", with the number of digits of this game, to the congratulation only when that is true. This includes the player's first win with this number of digits. | intent; D7; D33 |
| NG-End.3 `(*)` | The game shall let the player give up at any time. It shall then end with the result Given up and show the secret and the tries. | intent |
| NG-End.4 `(*)` | When the time limit passes without a submitted guess or question, the game shall end with the result Abandoned, show the reason, and show the secret. | intent |
| NG-End.5 `*` | The game shall refuse guesses and questions after it has ended. | D8; intent 11 |
| NG-End.6 | A game without a time limit that the player has left shall not end and shall not be saved. The program shall forget it when the host stops the program. | intent 8; D41 |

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
| NG-His.1 `(*)` | The game shall save every ended game: player's name, date, secret, result, tries, total time, and each valid guess and each hint with its answer and time taken. The only exception is NG-Show.4. | intent; D28 |
| NG-His.2 | Saved games shall still be there after the game program is stopped and started again. | intent |
| NG-His.3 `(*)` | The game shall show a player the list of that player's own games, newest first, with date, secret, result, tries and total time. | intent; D9 |
| NG-His.4 | When the player opens a game in the list, the game shall show each guess and each hint with its answer and time taken. | intent; intent 11 |
| NG-His.5 `*` | The host shall be able to choose the folder for saved games when starting the game program. Without a choice, the program shall use a folder in the host's home folder. It shall show the full path at every start. | D16 |
| NG-His.6 `(*)` | Above the list of games, the history shall show the player's best game for each number of digits, 2, 3, 4 and 5, with its tries and total time. | intent 9 |
| NG-His.7 `*` | For a number of digits without a won game, the history shall show "No record yet". For a player without saved games, it shall show only that there are no games yet. | intent 9 |
| NG-His.8 `*` | The best games in the history shall follow NG-Rec.2, so that they are always the same as at the top of the game screen. | intent 9 |
| NG-His.9 `*` | The admin shall see the same best games in the history of a player. | intent 9 |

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
| NG-Lang.2 `*` | The switch shall change all text on the pages, including messages, results and the congratulation. It shall not change what people typed or the answers to guesses, such as `+1 -1`. The answers *true* and *false* shall change with the language. | D13; intent 11 |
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

### The time limit before a game (NG-Start.4, NG-Start.5, NG-Start.10, NG-Start.11)

| The player enters | What happens |
|---|---|
| 60, 10 or 601 | The game starts with this time limit, in seconds. |
| 1000000 | The game starts. It waits about 11 and a half days for each guess. |
| 99999999999999999999 | The game starts. Nobody will see this time limit pass, but there is no error. |
| 0 | The game starts and has no time limit. |
| 9, 1, -1, 2.5, `abc` or nothing | No game starts. The message says: "Enter 0 for no time limit, or a whole number from 10." |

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

### Crossing out digits (NG-Cross.1 to NG-Cross.6)

In this example, X stands for a crossed digit. On the page, the digit can still be read.

| What Ada does | The digits afterwards |
|---|---|
| starts a game | `0 1 2 3 4 5 6 7 8 9` |
| chooses 6, 8, 9 and 0 | `X 1 2 3 4 5 X 7 X X` |
| chooses 6 again | `X 1 2 3 4 5 6 7 X X` |
| sends a guess with the crossed digit 8 | The guess is valid, and the digits do not change. |
| switches to Turkish | The digits do not change. |
| starts another game | `0 1 2 3 4 5 6 7 8 9` |

If the third place is chosen when Ada crosses out 6, it stays empty and chosen. The next digit that she types goes
into the third place.

### Asking about one digit (NG-Hint.1 to NG-Hint.7)

The secret is 5174. The questions are asked one after the other in the same game.

| The places | The reply | Does it count as a try? |
|---|---|---|
| `_ _ 7 _` | true | yes |
| `7 _ _ _` | false: 7 is in the secret, but the game does not say so | yes |
| `_ 6 _ _` | false: 6 is not in the secret, and the game does not say so either | yes |
| `_ _ 7 _` again | refused: You have already asked this. | no |
| `0 _ _ _` | refused: The number cannot start with 0. | no |
| `_ _ _ _` | refused: To ask, enter one digit and leave the other places empty. | no |
| `5 _ 7 _` | refused: To ask, enter one digit and leave the other places empty. | no |

1. **Given** Ada wins a game in which she sent 4 valid guesses and got 2 hints, **then** the game has 6 tries.
2. **Given** a game with 2 digits and the secret 52, **when** Ada asks about `5 _` and about `_ 2`, **then** both
   answers are true, and the game goes on until she sends `52`.
3. **Given** the last answer was for the guess `5174`, **when** Ada asks a question and then sends `5174` again,
   **then** the guess is refused, because a question is not a guess (NG-Gue.11, D49).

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

5. **Given** a time limit of 60 seconds, **when** the player asks a question after 50 seconds and sends a guess
   after another 50 seconds, **then** the game continues, and the time taken for the guess is 50 seconds.
6. **Given** a game without a time limit, **when** the player sends a guess after 30 days, **then** the guess is
   accepted.

| Seconds | On the page |
|---|---|
| 74 | `1:14` |
| 3,599 | `59:59` |
| 3,600 | `1:00:00` |
| 7,540 | `2:05:40` |
| 1,000,000 | `277:46:40` |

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

### Best games in the history (NG-His.6 to NG-His.9)

Ada has saved these games:

| Digits | Result | Tries | Total time |
|---|---|---|---|
| 4 | Won | 7 | 2:10 |
| 4 | Won | 5 | 3:05 |
| 4 | Given up | 2 | 0:40 |
| 2 | Won | 6 | 1:14 |
| 5 | Abandoned | 4 | 2:30 |

Then her history shows these best games, and so does the page that the admin opens for Ada:

| Digits | Best game |
|---|---|
| 2 | 6 tries, 1:14 |
| 3 | No record yet |
| 4 | 5 tries, 3:05 |
| 5 | No record yet |

If the admin deletes the game with 5 tries, the best game with 4 digits is the one with 7 tries.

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
Time limit per guess (seconds)  [ 60           ]  10 or more. 0 means no time limit.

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
- At first it is 60 seconds. Before the game, you can choose 10 seconds or more,
  or 0 for no time limit.
- Every guess and every question that you send starts it again, even if it is not
  allowed.
- If you send nothing in this time, the game ends and shows the secret.
- The clock shows the time of the whole game. If two won games with the same
  number of digits have the same number of tries, the faster one is better.

Help during the game
- Below your guess, you see the digits 0 to 9. Choose a digit to cross it out, for
  example because it is not in the secret. Choose it again to remove the cross. The
  crosses are only your notes.
- You can ask about one digit in one place. Enter the digit in this place, leave the
  other places empty and choose "Ask about one digit". The game answers true or
  false. Each question counts as one try. You cannot ask the same question twice, or
  ask about 0 in the first place. A question that is not allowed does not count as
  a try.
- False means only that the digit is not in this place. It can still be in another
  place.

You can give up at any time. Then the game shows the secret.

[Back]
```

**Game**

```
Records with 4 digits
Your best: 5 tries, 2:10        Best of all: Grace, 4 tries, 1:52
------------------------------------------------------------------
Player: Ada                                           Time 0:43

  Your guess
  _ _ _ _
  [Guess]   [Ask about one digit]                       [Give up]

  Cross out digits as a note:
  X  1  2  3  4  5  X  7  X  X

  #   Guess     Answer
  1   1234      +1 -1
  2   6890      0
  3   _ _ 7 _   true
```

The game has as many places as its secret has digits. The last question got its answer, so the places are empty
again. Every place is a dark gray rectangle, as at the end of a game, and an empty place shows an
underscore, for example `5 _ 7 _`. The arrow keys left and right move from place to place. The Tab key
goes from the chosen place to the buttons, and not to another place. The key Backspace
removes the digit in the chosen place; if that place is already empty, it chooses the place on the left.

During a game, a message such as "Enter exactly 4 digits." is shown below the three buttons, so that it never moves
them. On the other pages, messages are at the top.

In this sketch, X stands for the crossed digits 0, 6, 8 and 9. On the page, the digit can still be read under the X.
On a narrow screen, the ten digits are in two rows.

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

Best games
2 digits   No record yet
3 digits   No record yet
4 digits   3 tries, 1:14
5 digits   No record yet

Date         Number   Result     Tries   Time
2026-12-27   5174     Won        3       1:14    [Details]
2026-12-26   9032     Given up   5       2:40    [Details]

Details of 5174, 2026-12-27
  #   Guess   Answer   Time taken
  1   1234    +1 -1    0:18
  2   6890    0        0:25
  3   5174    +4       0:31
```

In the details, a hint is shown like in a game, for example `_ _ 7 _` with the answer *true*.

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
| 10 or more. 0 means no time limit. | 10 veya daha fazla. 0, süre sınırı yok demektir. |
| Enter 0 for no time limit, or a whole number from 10. | Süre sınırı istemiyorsanız 0, istiyorsanız 10 veya daha büyük bir tam sayı girin. |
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
| At first it is 60 seconds. Before the game, you can choose 10 seconds or more, or 0 for no time limit. | Bu sınır başlangıçta 60 saniyedir. Oyundan önce 10 saniye veya daha uzun bir süre seçebilirsiniz. 0 seçerseniz süre sınırı olmaz. |
| Every guess and every question that you send starts it again, even if it is not allowed. | Gönderdiğiniz her tahmin ve her soru, geçersiz olsa bile, bu süreyi yeniden başlatır. |
| If you send nothing in this time, the game ends and shows the secret. | Bu sürede hiçbir şey göndermezseniz oyun sona erer ve gizli sayıyı gösterir. |
| The clock shows the time of the whole game. If two won games with the same number of digits have the same number of tries, the faster one is better. | Saat, oyunun toplam süresini gösterir. Rakam sayısı ve deneme sayısı aynı olan iki kazanılmış oyundan daha kısa süren daha iyidir. |
| Help during the game | Oyun sırasında yardım |
| Below your guess, you see the digits 0 to 9. Choose a digit to cross it out, for example because it is not in the secret. Choose it again to remove the cross. The crosses are only your notes. | Tahmininizin altında 0'dan 9'a kadar rakamlar vardır. Bir rakamın üzerini çizmek için, örneğin gizli sayıda olmadığı için, o rakamı seçin. Çarpıyı kaldırmak için rakamı yeniden seçin. Çarpılar yalnızca sizin notlarınızdır. |
| You can ask about one digit in one place. Enter the digit in this place, leave the other places empty and choose "Ask about one digit". The game answers true or false. Each question counts as one try. You cannot ask the same question twice, or ask about 0 in the first place. A question that is not allowed does not count as a try. | Bir yerdeki tek bir rakamı sorabilirsiniz. Rakamı o yere girin, diğer yerleri boş bırakın ve "Bir rakamı sor" düğmesini seçin. Oyun doğru veya yanlış yanıtını verir. Her soru bir deneme sayılır. Aynı soruyu iki kez soramazsınız ve ilk yerde 0'ı soramazsınız. Geçersiz bir soru deneme sayılmaz. |
| False means only that the digit is not in this place. It can still be in another place. | Yanlış yanıtı yalnızca rakamın o yerde olmadığını gösterir. Rakam yine de başka bir yerde olabilir. |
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
| Ask about one digit | Bir rakamı sor |
| true | doğru |
| false | yanlış |
| To ask, enter one digit and leave the other places empty. | Sormak için bir rakam girin ve diğer yerleri boş bırakın. |
| You have already asked this. | Bunu daha önce sordunuz. |
| Cross out digits as a note: | Not olarak rakamların üzerini çizin: |
| Won | Kazanıldı |
| Given up | Pes edildi |
| Abandoned | Yarıda kaldı |
| Brilliant, Ada! | Harika, Ada! |
| You found 5174 in 3 tries and 1:14. | 5174 sayısını 3 denemede ve 1:14 sürede buldunuz. |
| This is your best game with 4 digits so far! | Bu, şimdiye kadarki en iyi 4 rakamlı oyununuz! |
| Play again | Yeniden oyna |
| Details | Ayrıntılar |
| Best games | En iyi oyunlar |
| 4 digits | 4 rakam |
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
D41 to D49 belong to version 5. The author chose D41, D45 and D46, and accepted D42, D43, D44 and D47 with the
intents 8, 10 and 11, on 2026-12-31. The author accepted D48 and D49 together with version 5, on the same day.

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
| D11 | If the player closes the browser, the time limit passes and the game is saved as Abandoned. If the host stops the program, games still in progress are not saved. D41 adds an exception for games without a time limit. | The first follows from NG-End.4. The second keeps the program simple. (Intent, open question 4) |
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
| D41 | The time limit 0 means no time limit. Such a game never ends by itself. If the player leaves it, it is not saved. | The author's decision. Ending it after a long time, for example 24 hours, would mean that 0 is a time limit after all. (Intent 8) |
| D42 | Hours are shown only when a game takes an hour or more. | `2:05:40` is easier to read than `125:40`, and all shorter times look as before. (Intent 8, open question) |
| D43 | A time limit from 1 to 9 seconds is still refused. | Nobody can read an answer and think in such a short time. (Intent 8) |
| D44 | A crossed digit can still be used in a guess. | Good players do this on purpose: a digit that is surely not in the secret fills a place. (Intent 10, open question) |
| D45 | A hint counts as one try. | The author's decision. If hints were free, a player could ask until the whole secret is known, and then win with the first guess. (Intent 11) |
| D46 | There is no limit on the number of hints. | The author's decision. Every hint costs a try, so many hints already make the result worse. (Intent 11) |
| D47 | The same question is refused for the whole game, not only when it is asked twice in a row. | The answer cannot change, so it would only cost a try. The list still shows the first answer. (Intent 11) |
| D48 | Only the button asks a question. The Enter key always sends a guess. | A question costs a try. If Enter could ask, a player who sends an unfinished guess by mistake would lose a try. |
| D49 | A question between two equal guesses does not change NG-Gue.11: the second guess is still refused. | It could bring nothing new, whatever was asked in between. |

Times are shown in minutes and seconds, and from one hour on also in hours, without fractions. Dates use the
clock of the host's computer.

## 6. Concerns and the author's answers

The playbook asks Claude to flag concerns instead of hiding them. The author answered the first four
on 2026-12-27, and concerns 5 and 6, which belong to version 2, on 2026-12-28. Concern 7 belongs to version
4 and was answered on 2026-12-29. Concern 8 belongs to version 5 and was answered on 2026-12-31.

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
8. **An older version of the program must not show a game with hints as a better one.** Version 4 does not know
   hints. Claude tried two ways to save them. If a hint is saved in a separate field, version 4 leaves it out
   without a word, and a game with 3 tries appears with 2. If it is saved among the guesses, version 4 skips the
   whole game and says so at the start, as in concern 7. *Answer: save hints among
   the guesses. The games stay in the file, and version 5 shows them again. `README.md` must mention it.*

## 7. Out of scope

As in the intent: playing over the public internet, and two people playing against each other. Versions 1
to 3 also left out numbers with more or fewer than 4 digits, which intent 5 added, and version 1 left out
deleting saved games (concern 4).

As in intent 2: undoing a deletion, players deleting their own games, changing a saved game, and
choosing several games to delete them together.

As in intent 3: locking a digit in its place, and filling places automatically. Intent 3 also
left out notes about digits, which intent 10 added.

As in intent 4: showing the secret on the player's page, a tutorial on the pages, and telling the players
on the pages that the host can see the secrets.

As in intent 5: a page for children who cannot read yet, fewer than 2 or more than 5 digits, a different time
limit for each number of digits, and one list of records for all numbers of digits.

As in intent 6: advice on how to guess well, and showing during a game how many secrets are still possible.

As in intent 7: pictures, sounds, a game for practice, and instructions for the admin and the host on the page
*How to play*.

As in intent 8: returning to a game after the page is closed, and stopping the clock during a game.

As in intent 9: sorting the list of games by tries or by time, the best games of all players in the history, and
more than one best game for each number of digits.

As in intent 10: a mark for a digit that is surely in the secret or for the place of a digit, and entering a guess
with the digits that can be crossed out.

As in intent 11: hints that the game gives by itself, a question about two or more digits at once, a limit on the
number of hints, and a setting that turns them off.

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

| In intent 8 | Requirements |
|---|---|
| Use case 1: enter any time limit from 10, or 0 | NG-Start.4, NG-Start.5, NG-Start.10, NG-Start.12 |
| A player leaves a game without a time limit | NG-End.6, D41 |
| Constraint: a very large number works | NG-Start.11 |
| Constraint: the clock and the saved times still work | NG-Time.7 |
| Constraint: the same records for every time limit | NG-Rec.2, which did not change |
| Constraint: English and Turkish | NG-Lang.2, NG-How.3, and the texts in section 4 |
| Open question | NG-Time.6, D42 |

| In intent 9 | Requirements |
|---|---|
| Use case 2: see the best games | NG-His.6, NG-His.7 |
| Admin: the same best games, also after a deletion | NG-His.9, NG-Del.5 |
| Constraint: the same rules as the records | NG-His.8 |
| Constraint: a player without saved games | NG-His.7 |
| Constraint: the width of a phone, English and Turkish | the rule for every page in `CLAUDE.md`, NG-Lang.2 |

| In intent 10 | Requirements |
|---|---|
| Use case 1: cross out digits | NG-Cross.1 to NG-Cross.3 |
| Constraint: only notes | NG-Cross.4 |
| Constraint: no effect on the tries and the time limit, not saved | NG-Cross.5 |
| Constraint: the chosen place stays chosen | NG-Cross.6 |
| Constraint: keyboard, screen reader and phone | NG-Cross.7 |
| Constraint: switching the language | NG-Cross.3 |
| Constraint: one sentence on the page *How to play* | NG-How.7 |
| Open question | NG-Cross.4, D44 |

| In intent 11 | Requirements |
|---|---|
| Use case 1: ask about one digit in one place | NG-Hint.1, NG-Hint.2, NG-Hint.6 |
| A hint counts as one try, without a limit | NG-Hint.4, D45, D46 |
| The hints are saved | NG-Hint.9, NG-His.1, NG-His.4 |
| Constraint: false tells nothing more | NG-Hint.3 |
| Constraint: the program answers | NG-Hint.8 |
| Constraint: refused questions | NG-Hint.5, D47 |
| Constraint: a hint never ends the game | NG-Hint.7 |
| Constraint: the time | NG-Time.2 to NG-Time.4 |
| Constraint: the records | the meaning of *tries* in section 1, NG-Rec.2 |
| Constraint: a hint does not cross out a digit | NG-Cross.4 |
| Constraint: the page *How to play* | NG-How.7 |
| Not in intent 11: proposed by Claude during this stage | NG-Hint.10, D48, D49, concern 8 |

## 9. The gaps Claude noticed

A request describes what its author has in mind. The gaps are usually in what the author did not
think of saying. These are the main kinds found in this project.

**Details completed in the author's requirements, `(*)`**

| Requirement | Detail completed by Claude |
|---|---|
| NG-Start.4 | the allowed range: first from 10 to 600 seconds, since version 5 from 10 on, or 0 |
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
| NG-Cross.1 | where the digits are, so that they do not move when the list of guesses grows |
| NG-Hint.9 | where the hints are shown, and that they keep their order among the guesses |
| NG-His.6 | what is shown for each best game, and that all four numbers of digits are listed |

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
| The time limit (version 5) | What happens to a game without a limit that the player leaves? How does a time of two hours look? What if the number is enormous? | NG-Start.11, NG-Start.12, NG-Time.6, NG-Time.7 |
| Best games (version 5) | What does a player see who has never won with 3 digits? Can the history and the game show different best games? Does the admin see them too? | NG-His.7 to NG-His.9 |
| Crossing out (version 5) | Does the game correct a wrong cross? Is the digit entered too when it is touched? What does a person hear who cannot see the X? | NG-Cross.3 to NG-Cross.7 |
| Asking (version 5) | What does "false" give away? What if the same question is asked twice, or two digits are entered? Can a mistake with the Enter key cost a try? How does a new player learn about it? | NG-Hint.3, NG-Hint.5 to NG-Hint.8, NG-Hint.10, NG-How.7 |

**The author also corrected Claude.** Claude first proposed a fixed time limit of 5 minutes, and a new
admin password at every start. The author replaced both: the limit is 60 seconds and can be changed,
and the password stays until the admin changes it. Claude finds gaps, but the author decides.
