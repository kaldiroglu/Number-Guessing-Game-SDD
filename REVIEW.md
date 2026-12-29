# Review instructions

**Model:** Claude Opus 5.6
**Created:** 2026-12-28

Status: **accepted by the author, 2026-12-28** ("I accept REVIEW.md, start the review"). Three points were
added for version 3, and the author agreed to them on 2026-12-28. They are marked "version 3". Three changes
for version 4 followed on 2026-12-29, also with the author's agreement. They are marked "version 4".

> **About this file.** This is the first artifact of Stage 5, Deploy. It holds the rules for a review
> before the game is released. Tests check what somebody thought of. A review looks for what nobody
> thought of. The structure follows the example in the playbook.

## Who does what

- **The reviewer** is a separate Claude session that has not seen the conversation in which the game was
  built. It knows only the files of this project, like a new colleague.
- **The reviewer changes nothing** in the project. It reports what it finds.
- **The author decides** about every finding: correct it, accept it, or leave it for a later version.

## What is reviewed

- The code and the pages in `java/src/main/`, and the tests in `java/src/test/`.
- `README.md` and `Test.md`, because the host and the players depend on them.
- These are compared with `spec/spec.md`, the plans in `java/plan/`, the diagrams in `java/design/` and
  the rules in `CLAUDE.md`.

## Three passes

Each finding is marked with the pass that found it.

**1. Bugs:** wrong logic, forgotten cases, and things that go wrong only sometimes. Look closely at:
- a guess and the time limit that arrive at the same moment
- games that end while the admin is deleting
- the file of saved games: a full disk, a damaged line, a program that stops halfway
- the page: a slow connection, two clicks in a row, two open windows
- the two to five places for a guess (versions 3 and 4): the keys of a phone, pasting, and pressing **Guess**
  twice quickly
- the number of digits (version 4): a fixed 4 that somebody forgot, and records that mix games with different
  numbers of digits

**2. Security:** what a curious student on the same network could do. Look closely at:
- learning the secret before the game has ended (NG-Sec.3)
- seeing the admin's pages or deleting without the password (NG-Adm.4, NG-Del.6)
- a name or a request that is made to cause harm
- the password in the code, in the saved games or in the program's messages (NG-Adm.2)
- the flag `--show-secret` (version 3): without it, no secret is ever printed (NG-Show.5); with it, no game
  is saved (NG-Show.4)
- a request that asks for a wrong number of digits, sent without using the page (version 4; NG-Start.9)

**3. Compliance:** does the program do what the files say?
- every requirement in the spec, also the parts of its sentence that no test checks
- a test that names a requirement but does not really check it
- a plan, a diagram or a document that describes something else than the code

## How serious is it?

| Level | Meaning |
|---|---|
| **Important** | The game behaves wrongly, a game is lost, the secret or the password can be learned, or a requirement is not met. |
| **Nit** | A small remark about style, names or wording. Report at most five, and only the number of the others. |

## What a finding must contain

- the pass and the level
- the file and the line
- **what happens**, as an example with real steps: "Ada does this, then the game does that"
- the ID of the requirement, if there is one
- whether the reviewer **saw it happen** or only **suspects** it from reading

A finding without an example is not reported as Important.

## What is not reported

The author has already accepted these limits. The reviewer reports them only if they are worse than
described here.

- Anyone can play under any name and see that player's games (concern 1).
- The connection is not encrypted (concern 3).
- The game does not limit how often somebody can try the admin password (concern 5).
- A deletion cannot be undone (D20).
- Games in progress are lost when the host stops the program (D11).
- During a game, a player sees the records as they were when the game started.
- With `--show-secret`, the secrets are printed in the host's window (version 3; NG-Show.1, D29).
- Version 3 of the program skips saved games with 2, 3 or 5 digits (version 4; concern 7).
- The averages on the page *About the digits* are those of a computer program, not of people (version 4; D37).

Also not reported: files made by tools, such as `java/target/` and the pictures in `java/design/`, and
the slide deck in `slides/`, which has its own check.

## Rules for the reviewer

- Work on a copy of the project, in a temporary folder.
- Start the game only with `--data` and a temporary folder. Never open or change the real saved games in
  `NumberGuessingGame` in the host's home folder.
- Stop every program that you started.

## After the review

1. The findings are saved in `review/`, one file for each review, for example `review-2.md`, with the
   commit that was reviewed.
2. The author decides about each finding, and the decision is written next to it.
3. A mistake is corrected with a test that fails first. If the correction changes what the game does,
   `spec/spec.md` is updated first.
4. If the same kind of mistake is found a second time, a rule against it is added to `CLAUDE.md`.

**The game is ready for release when every Important finding has been corrected or accepted by the
author.** The review does not decide this. The author does.
