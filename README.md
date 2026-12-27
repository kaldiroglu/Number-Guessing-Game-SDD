# Number Guessing Game: an AI-native SDLC example

**Model:** Claude Opus 5.6
**Created:** 2026-12-27

For further enquiry please contact Akin Kaldiroglu at akin@kaldiroglu.dev

## What this project is

A game in which a player finds a hidden 4-digit number by reasoning from the answer to each guess.
It is also a course example: it is built with Claude Code, stage by stage, following Anthropic's
[*The AI-native SDLC playbook*](https://claude.com/resources/articles/the-ai-native-sdlc-playbook).

## Expected benefits

- Shows how an idea becomes working software through a chain of small, readable files.
- Shows which decisions people make and which work Claude does.
- Lets a reader trace any behavior of the game back to the request that caused it.

## How the method works

SDLC means *software development life cycle*: the stages software goes through, from idea to
maintenance. In the playbook, each stage ends by saving a file, and the next stage starts by reading
it. A person approves each file before the next stage starts. Each approval is one git commit, so
the git history shows what was decided and when.

| Stage | Question it answers | File | Status |
|---|---|---|---|
| 1. Plan | What do we want, and why? | `intent/intent.md` | accepted 2026-12-27 |
| 2. Design | What exactly must the game do? | `spec/spec.md` | accepted 2026-12-27 |
| 3. Build | How will we build it, and in what order? | `java/plan/plan.md`, `java/design/`, `CLAUDE.md`, then the code | plan accepted 2026-12-27 |
| 4. Test | How do we know it works? | the tests and `Test.md` | not started |
| 5. Deploy | Is it good enough to release? | `REVIEW.md` | not started |
| 6. Maintain | What did we learn from using it? | the next `intent.md` | not started |

The locations of the files not yet started may change when their stage begins.

## Functional properties

1. **Play the game:** enter a name, start the clock, and guess until the number is found.
2. **See my history:** a player's own games, with the details of each.
3. **See all history:** the admin sees the games of every player.

The full description is in `intent/intent.md`.

## Architecture

Plain Java 25 with the web server included in the JDK, and no framework. `java/plan/plan.md` records
the decisions, and `java/design/` shows them as diagrams.

## Run it with

There is nothing to run yet. The commands for the tests and the game are added in Stages 3 and 4.
