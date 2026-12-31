# Design diagrams of the Java version

**Model:** Claude Opus 5.6
**Created:** 2026-12-27

Status: accepted together with the plan, 2026-12-27. The changes for version 2 (class diagram 3,
sequence diagrams 5 and 7) were accepted with the second plan, 2026-12-28, and those for version 3
(class diagrams 2 and 3, sequence diagrams 1 to 3) with plans 3 and 4, 2026-12-28. The changes for version 4
(the same five diagrams) were accepted with plan 5, 2026-12-29. Sequence diagram 8 was accepted with
plan 6, 2026-12-29. Sequence diagram 9 was accepted with plan 7,
2026-12-30. Class diagrams 1 to 3 and sequence diagrams 1 to 3
and 5 to 7 changed with `plan-structure.md`, 2026-12-30. The changes for version 5 (class diagrams 2 and 3,
sequence diagrams 1 to 4, and the new sequence diagrams 10 and 11) were accepted with plans 8 to 11,
2026-12-31.
The diagrams show the design that the files in `java/plan/` describe. If the code turns
out differently, the diagram is updated in the same commit.

## How to read them

- A **class diagram** shows the parts of the program and how they are connected. It does not show time.
- A **sequence diagram** shows one use case as a conversation. Time runs from top to bottom. A solid
  arrow is a request or a call, and a dashed arrow is the reply.
- In a sequence diagram, `alt` means that one of several cases happens, `opt` means that something
  happens only under a condition, and `loop` means that it repeats.
- Codes such as NG-End.2 are requirements in `spec/spec.md`.
- `architecture.md` explains the principles behind this structure, and what could be better.

A good order for a lesson: class diagram 1 for the overview, class diagram 2 for the rules, then
sequence diagram 2, which shows those rules at work.

## Class diagrams

### 1. The packages

A test, `PackageArrowsTest`, compares the packages and arrows of this diagram with the code.

![The packages](class-1-packages.svg)

### 2. The rules of the game

`Game` is one game being played. `FinishedGame` is what remains when it ends, and it never changes.

![The game package](class-2-game.svg)

### 3. The classes around the game

![The classes around the game](class-3-around-the-game.svg)

## Sequence diagrams

### Use case 1: Play the game

![Starting a game](sequence-1-start-a-game.svg)

![Making a guess](sequence-2-make-a-guess.svg)

![Ending without a win](sequence-3-end-without-a-win.svg)

Crossing out digits needs only the page. The game program is not asked.

![Crossing out digits](sequence-10-cross-out-digits.svg)

![Asking about one digit](sequence-11-ask-about-one-digit.svg)

### Use case 2: See my history

![See my history](sequence-4-see-my-history.svg)

### Use case 3: See all history

![The admin sees all history](sequence-5-admin-sees-all-history.svg)

![The admin changes the password](sequence-6-admin-changes-password.svg)

### Use case 4: Delete saved games

![The admin deletes saved games](sequence-7-admin-deletes.svg)

### Use case 6: Read about the number of digits

This use case needs only the page. The game program is not asked.

![Reading about the number of digits](sequence-8-about-the-digits.svg)

### Use case 7: Read how to play

This use case needs only the page too.

![Reading how to play](sequence-9-how-to-play.svg)

## Making the pictures again

The `.puml` files are the sources, written for PlantUML. After changing one, run this in this folder:

```bash
plantuml -tsvg *.puml && plantuml -tpng *.puml
```
