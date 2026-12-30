# Review 4: the last changes in version 4

**Model:** Claude Opus 5.6
**Created:** 2026-12-30

Status: **decided by the author, 2026-12-30** ("yup, I agree with all your proposals"). All are corrected. The
author was asked to try the final program ("nop, it is fine for now") and then accepted version 4 for release on the
same day ("yes").

> **About this file.** Review 3 covered the whole of version 4. This small review covers only what changed
> after it: the corrections, and the page *How to play*. The rules are in `REVIEW.md`.

- **Reviewed:** commit `0700020`, the changes since `7f4dd21`.
- **Reviewer:** a separate Claude session that knew only the files of the project, without the slides and the
  git history.
- **Main question:** is every sentence on the page *How to play* true? A test cannot check this.
- **Second check:** the Claude session that built the page repeated the experiments with its own scripts. All of
  them gave the same result.

## Result

**1 Important finding and 3 nits.** No sentence on the page is wrong in a normal game, but one rule is missing
and two sentences are not exact. The corrections after review 3 hold.

## The findings and the decisions

| # | Pass | What happens | Requirement | Proposed | Author's decision |
|---|---|---|---|---|---|
| 1 | Compliance | The page does not tell all rules for a guess. | NG-How.2, NG-Gue.11 | correct the texts | correct it |
| nit 1 | Compliance | "It is 60 seconds" is not true after the player has changed it. | NG-How.3 | correct the texts | correct it |
| nit 2 | Compliance | The sentence about the faster game leaves out two conditions. | NG-How.3, NG-Rec.2, NG-Rec.4 | correct the texts | correct it |
| nit 3 | Bugs | In Turkish, the admin's history of a player is a little wider than a phone. | none | correct | correct it |

## Each finding, with its example

**1. The page does not tell all rules for a guess.** `en.json` and `tr.json`, `guessRules`
- Example: Ada reads the page and starts a game. She sends 1234 and gets an answer. She sends 1234 again. By the
  page, this is allowed. The game refuses it: "This is the same as your last guess. Change at least one digit."
- The page also does not say that a guess needs as many digits as the secret.
- Why no test noticed it: Claude left the rule out when it wrote the text, and the text went into the spec. The
  test compares the page with the text in the spec, and both had the same gap.

| | Now | Proposed |
|---|---|---|
| English | All digits are different, and the first digit is not 0. The secret follows the same rules. If a guess is not allowed, the game says why. It does not count as a try. | **Your guess has as many digits as the secret.** All digits are different, and the first digit is not 0. The secret follows the same rules. **You cannot send the same guess twice in a row.** If a guess is not allowed, the game says why. It does not count as a try. |
| Turkish | Bütün rakamlar birbirinden farklıdır ve ilk rakam 0 olamaz. Gizli sayı da aynı kurallara uyar. Tahmin geçersizse oyun nedenini söyler ve bu tahmin deneme sayılmaz. | **Tahmininiz gizli sayı kadar rakamdan oluşur.** Bütün rakamlar birbirinden farklıdır ve ilk rakam 0 olamaz. Gizli sayı da aynı kurallara uyar. **Aynı tahmini art arda iki kez gönderemezsiniz.** Tahmin geçersizse oyun nedenini söyler ve bu tahmin deneme sayılmaz. |

## Nits

1. **"It is 60 seconds."** Ada changes the limit to 120 and opens the page. It still says "It is 60 seconds."
   - Proposed: "**At first** it is 60 seconds. Before the game, you can choose from 10 to 600 seconds." In
     Turkish: "Bu sınır **başlangıçta** 60 saniyedir. Oyundan önce 10 ile 600 saniye arasında bir süre
     seçebilirsiniz."
2. **The faster game.** Only won games count for a record, and only games with the same number of digits are
   compared. The page does not say this.
   - Proposed: "The clock shows the time of the whole game. If two **won** games **with the same number of digits**
     have the same number of tries, the faster one is better." In Turkish: "Saat, oyunun toplam süresini
     gösterir. **Rakam sayısı ve deneme sayısı aynı olan iki kazanılmış oyundan** daha kısa süren daha iyidir."
3. **The admin's history in Turkish.** On a screen that is 360 pixels wide, the page is 367 pixels wide, because
   the buttons "Ayrıntılar" and "Sil" need more room than "Details" and "Delete". The program that review 3 saw has
   the same problem.
   - Proposed: less space in this table on a phone, and a check of this page in both languages.

## A rule

Nit 3 is the second page that is wider than a phone, after finding 2 of review 3. `REVIEW.md` then asks for a rule
in `CLAUDE.md`. Proposed: "Every page fits a screen that is 360 pixels wide. The browser test checks each page in
both languages, and with a name of 30 wide letters where a name is shown." The author agreed to this rule on
2026-12-30.

## How the findings were corrected

| # | Correction | Commit | Tests |
|---|---|---|---|
| 1, nits 1 and 2 | The three texts are more exact, first in the spec and then on the page. | `bbac3f1`, `9ec1da1` | `PagesTest`, browser |
| nit 3 | On a phone, the buttons of a game are on their own line below it. | `9ec1da1` | browser |

**Nit 3 was larger than the review said.** The new check measures 11 pages and questions in both languages, with
numbers of 5 digits and with all three results. With these, the list of games was 377 pixels wide in English and
385 in Turkish, and also in *My history*, which every player can open. Less space, as proposed, was not enough
for that. So on a phone each game now takes two lines: its data, and its buttons below.

**Tests first.** `PagesTest` failed until the new texts were on the page, and the new check failed until the style
was changed. Afterwards, all 277 Java tests and 160 browser checks passed.

## What was in order

- The reviewer compared each sentence of the page with the running program, for example: a game with 1,001 tries,
  six kinds of guesses that all start the time limit again, and a game without a guess that ended after exactly
  10 seconds.
- The Turkish texts say the same as the English ones, and the reviewer found no mistake in them.
- 1,277 small changes in one saved line: none disturbed the game of another player.
- All 277 Java tests and all browser checks passed for the reviewer too.

## What could not be checked

- a real phone, other browsers, Windows and Linux
- whether a child understands the page
- the opinion of a second person who speaks Turkish
