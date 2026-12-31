# The architecture of the Java version

**Model:** Claude Opus 5.6
**Created:** 2026-12-30

> **About this file.** It explains the structure of the code: the principles behind it, the qualities that it
> supports, and what could be better. It was written after version 4 was released, because the author asked about
> it. The plans describe the packages and the reasons for some choices, but they do not name the principles.
> The file describes the present, so it is updated when the structure changes.

## In short

One program holds the rules, the saved games and a small web server. The main idea: **the rules of the game know
nothing about the rest.** They do not know that there is a web page, a file or a password.

![The packages](class-1-packages.svg)

An arrow means "uses". No arrow leaves `game`.

This is close to an architecture called *ports and adapters* (or *hexagonal*), in which the rules are in the
middle and everything technical is around them. It is not a complete example of it. The last section says why.

## Principles

| Principle | What it means | Where to see it |
|---|---|---|
| Separation of concerns | Each part has one subject. | The packages are named after their subjects: `game`, `play`, `history`, `admin`, `web`. |
| Dependencies point to the rules | Technical code may use the rules, never the other way round. | `game` imports only the Java library. `PackageRuleTest` fails if this changes. `PackageArrowsTest` compares all arrows of the picture above with the code. |
| Dependency inversion | The rules do not call technical code directly. They receive what they need from outside. | `Game` receives a clock, and a function to call when the game ends. It does not know that this function saves the game. |
| One place where the parts are put together | A part does not search for the other parts. It receives them. | `Main` creates the history and the password, and gives them to the server. |
| No invalid objects | A value that breaks the rules cannot be created, so nobody has to check it again. | `GameNumber`, `PlayerName`, `FinishedGame`. A `Game` cannot be created with a time limit that is not allowed. |
| Values that never change | A value that cannot change can be shared without risk. | `Answer`, `Guess`, `Hint` and `FinishedGame` are records. Only `Game` changes while it is played. |
| Information hiding | A detail is known in one place only. | `SavedGame` defines which values of a game are in the file. `Replies` defines which values the browser receives. |
| Simplicity | Build only what is needed now. | No framework and no database. There is no interface that has only one implementation. |

## Qualities

A quality says how well the program does its work, not what it does.

| Quality | How the code supports it |
|---|---|
| Easy to test | The time and the secrets come from outside. A test decides them, so no test waits for 60 seconds. `GamePlayTest` plays whole games without a web server. |
| Reliable | A damaged line in the file of saved games costs only itself. When games are deleted, a complete new file replaces the old one. If a game cannot be saved, the program tries again every second. |
| Correct when things happen together | A guess and the time limit can arrive at the same moment. `Game` handles them one after another, so a game ends only once. |
| Secure | The secret is not sent to the browser before the game has ended. The file `admin.json` holds a hash, not the password. Every address under `/api/admin` is refused without a sign-in, also one that is added later. The page can only request the files listed in `PageFiles`. |
| Easy to change | In version 4, the number of digits became a choice. `SavedGame`, which describes the file, did not have to change. |

**What was not a goal:** many players at once, or several servers. The program keeps all games in memory and in one
file. The connection between the browser and the program is not encrypted, and `README.md` tells the host so.

## What was corrected

The first version of this file named five weak points. The author asked for the correction of four of them on
2026-12-30, and `java/plan/plan-structure.md` describes how it was done:

| Weak point | Correction |
|---|---|
| `GameServer` read the requests and also carried out the use cases. It was the largest class, with 314 lines. | `GamePlay` in the new package `play` plays the game, and `AdminRequests` answers the admin. `GameServer` has 205 lines. |
| The limits of 10 and 600 seconds were in `GameServer`. | They are in `Game`, with the other rules. |
| Each address of the admin checked the sign-in itself. | `AdminRequests` checks it once, for every address under `/api/admin`. |
| Only the rule about `game` had a test. | `PackageArrowsTest` compares all packages and arrows with class diagram 1. |

For the players and the admin, nothing changed.

## What could be better

**`web` and `play` use `GameHistory` directly, and `GameHistory` writes files.** For a second kind of storage, an
interface would be needed between them. Today it would be an interface with only one implementation. So this
stays as it is until somebody needs a second kind of storage.
