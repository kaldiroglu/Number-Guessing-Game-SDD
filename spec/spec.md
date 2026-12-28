# Specification: Number Guessing Game

**Model:** Claude Opus 5.6
**Created:** 2026-12-27

Status: **version 1 accepted by the author, 2026-12-27; version 2 accepted by the author, 2026-12-28**.
Input: `intent/intent.md`, accepted 2026-12-27 (commit e752d94), and for version 2
`intent/intent-2-delete-games.md`, accepted 2026-12-28 (commit 3129b9d).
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

**What the marks mean.** They show where Claude helped to find gaps. The author reviewed and accepted
every marked item.

| Mark | Meaning | Version 1 | Added in version 2 |
|---|---|---|---|
| no mark | The author asked for it. | 13 | 2 |
| `(*)` | The author asked for it, and Claude completed a missing detail. | 9 | 1 |
| `*` | Claude noticed that something was missing and proposed it. | 26 | 7 |

The marks were added after version 1 was accepted. They did not change any requirement. Section 9
explains the gaps behind them.

## 1. Words with one meaning

| Word | Meaning in this file |
|---|---|
| Secret | the 4-digit number the game holds |
| Valid guess | 4 digits, all different, not starting with 0 |
| Invalid guess | any other input submitted as a guess |
| Answer | what the game says about a valid guess, for example `+1 -1` |
| Tries | the count of valid guesses in a game |
| Time limit | the longest the game waits for the player to submit something |
| Time taken | how long the player needed for one valid guess |
| Total time | from the start of the game to its end |
| Result | Won, Given up or Abandoned |
| Host | the person who starts the game program on a computer |

*Submit* means sending the guess to the game. Typing digits without sending them is not submitting.

## 2. Requirements

The *Origin* column says where each requirement comes from: *intent* means `intent/intent.md`,
*intent 2* means `intent/intent-2-delete-games.md`, and D1 to D21 are the decisions in section 5.

### Before the game

| ID | Requirement | Origin |
|---|---|---|
| NG-Start.1 | The game shall ask for the player's name before anything else, and shall not ask for a password. | intent |
| NG-Start.2 `*` | The game shall accept a name of 1 to 30 characters, after removing spaces at both ends. | D1 |
| NG-Start.3 `*` | The game shall treat names that differ only in upper and lower case as the same player. | D2 |
| NG-Start.4 `(*)` | The game shall offer a time limit of 60 seconds, which the player can change to any whole number from 10 to 600 before starting. | intent |
| NG-Start.5 `*` | The game shall refuse any other time limit and explain the allowed range. | intent |
| NG-Start.6 `*` | The game shall show the note "You can use a nickname" next to the name box. | concern 2 |

### The secret

| ID | Requirement | Origin |
|---|---|---|
| NG-Sec.1 | The game shall choose a secret of 4 different digits that does not start with 0. | intent |
| NG-Sec.2 `*` | The game shall choose at random, with each of the 4,536 possible secrets equally likely. | D3 |
| NG-Sec.3 `*` | The game shall not send the secret to the player's browser before the game has ended. | D4 |

### Guesses and answers

| ID | Requirement | Origin |
|---|---|---|
| NG-Gue.1 | The game shall accept only valid guesses. | intent |
| NG-Gue.2 `*` | For an invalid guess, the game shall explain what is wrong and let the player try again. The guess shall not count as a try and shall not be saved. | intent |
| NG-Gue.3 `*` | The game shall count a repeated valid guess as a new try. | D5 |
| NG-Gue.4 | The game shall not limit the number of tries. | intent |
| NG-Gue.5 | The game shall keep all valid guesses of the current game, with their answers, visible to the player. | intent |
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
| NG-End.1 | When the answer is `+4`, the game shall end with the result Won and show a congratulation, the player's name, the secret, the tries and the total time. | intent |
| NG-End.2 `*` | The game shall add "This is your best game so far!" to the congratulation only when that is true, which includes the player's first win. | intent; D7 |
| NG-End.3 `(*)` | The game shall let the player give up at any time. It shall then end with the result Given up and show the secret and the tries. | intent |
| NG-End.4 `(*)` | When the time limit passes without a submitted guess, the game shall end with the result Abandoned, show the reason, and show the secret. | intent |
| NG-End.5 `*` | The game shall refuse guesses after it has ended. | D8 |

### Records

| ID | Requirement | Origin |
|---|---|---|
| NG-Rec.1 | The game shall show the player's own best game (tries and total time) and the best game of all players (name, tries and total time) at the top of the game screen. | intent |
| NG-Rec.2 `*` | Only won games shall count for a record. Fewer tries is better; if the tries are equal, a shorter total time is better; if both are equal, the earlier game keeps the record. | intent; D7 |
| NG-Rec.3 `*` | When there is no won game to show, the game shall show "No record yet". | intent, open question 3 |

### History

| ID | Requirement | Origin |
|---|---|---|
| NG-His.1 `(*)` | The game shall save every ended game: player's name, date, secret, result, tries, total time, and each valid guess with its answer and time taken. | intent |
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

### Invalid guesses (NG-Gue.1, NG-Gue.2)

| Input | Message in English | Message in Turkish |
|---|---|---|
| `123` | Enter exactly 4 digits. | Tam olarak 4 rakam girin. |
| `12a4` | Enter exactly 4 digits. | Tam olarak 4 rakam girin. |
| `0123` | The number cannot start with 0. | Sayı 0 ile başlayamaz. |
| `1123` | All 4 digits must be different. | 4 rakamın hepsi farklı olmalı. |

If more than one problem applies, the game shows the first one, in the order of this table.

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
Grace has one saved game, won with 4 tries.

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
Time limit per guess (seconds)  [ 60           ]

[Start game]   [My history]                      Admin
```

**Game**

```
Your best: 5 tries, 2:10        Best of all: Grace, 4 tries, 1:52
------------------------------------------------------------------
Player: Ada                                           Time 0:43

  #   Guess   Answer
  1   1234    +1 -1
  2   6890    0

  Your guess [        ]  [Guess]                      [Give up]
```

**Won**

```
  * * *  Brilliant, Ada!  * * *
  You found 5174 in 3 tries and 1:14.
  This is your best game so far!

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
| Start game | Oyunu başlat |
| My history | Geçmişim |
| Admin | Yönetici |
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
| This is your best game so far! | Bu, şimdiye kadarki en iyi oyununuz! |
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
D22 and D23 to review 1. The author accepted them on 2026-12-28.

| ID | Decision | Reason |
|---|---|---|
| D1 | A name has 1 to 30 characters. | An empty name identifies nobody, and a very long one breaks the lists. |
| D2 | "Ada" and "ada" are the same player. The spelling used first is the one shown. | A small typing difference should not split a player's history. (Intent, open question 1) |
| D3 | Every possible secret is equally likely. | Otherwise a player could learn which numbers come up more often. |
| D4 | The secret and the saved times stay under the control of the game program. | A player can read and change what is in their own browser. |
| D5 | A repeated valid guess counts as a new try. | The rule is simple, and the player can see earlier guesses. (Intent, open question 2) |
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

Times are shown in minutes and seconds, without fractions. Dates use the clock of the host's computer.

## 6. Concerns and the author's answers

The playbook asks Claude to flag concerns instead of hiding them. The author answered the first four
on 2026-12-27, and concerns 5 and 6, which belong to version 2, on 2026-12-28.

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

## 7. Out of scope

As in the intent: playing over the public internet, two people playing against each other, and
numbers with more or fewer than 4 digits. Version 1 also left out deleting saved games (concern 4).

As in intent 2: undoing a deletion, players deleting their own games, changing a saved game, and
choosing several games to delete them together.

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

**The author also corrected Claude.** Claude first proposed a fixed time limit of 5 minutes, and a new
admin password at every start. The author replaced both: the limit is 60 seconds and can be changed,
and the password stays until the admin changes it. Claude finds gaps, but the author decides.
