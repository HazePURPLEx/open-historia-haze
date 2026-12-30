# Freezes and slow parts: the list, worst first

**2026-12-30 · Claude, "Fix freezes and slow parts" · `claude/project-thread-qpg9fb`.** Built on `try/editor`.

## For the owner
Everything found that made the game stand still for more than a second has been mended, but for the start of a flight above the Earth, or its mend waits to be joined (pull request 366: landing, and getting out of the ship). What is left are many short stops of up to 0.6 seconds while a place is opened. The list below has the worst first, with how long the game stands still in all and at once.

How it was measured: the built game with drawing switched off, on a computer without a graphics card, with the pretend AI. Every stop of the page longer than 0.05 seconds is counted. One run each, so a few tenths up or down mean nothing. A real computer is faster at most of it.

## What is left, worst for the player first

| Where | stops together | the longest | before the mends | state |
|---|---|---|---|---|
| "Fly home" or "Fly" from the map: the start of a flight above the Earth, with a station there | 2.1 s | 0.26 s, first picture 0.11 s, no program waited for | 0.95 s, first picture 0.34 s, 36 programs waited for | mended, PR 376, in try/editor |
| Coming down to Venus, touching down, getting out of the ship | drawing programs waited for: 0 | 0.08 s for saving | 23 programs, nine of them large / 0.15 s for saving | 366 |
| Skipping a year | 3.5 s | 0.26 s | 7.2 s / 2.2 s | in |
| Skipping a month | 3.4 s | 0.27 s | 7.5 s / 1.4 s | in |
| Skipping a day | 2.8 s | 0.45 s, on the first skip after opening the game | 7.5 s / 2.0 s | in |
| "Make a scene" opens | 4.4 s | 0.36 s | 10.4 s / 1.6 s | 245 is in (8.5 s), 283 is in |
| Going aboard a station | 3.2 s | 0.30 s | 6.8 to 9.5 s / 1.5 s | 218 is in (5.8 s), 283 and 300 are in |
| "Walk here" in a colony | 4.7 s | 0.30 s | 17 s / 8.8 s | 164 is in (5.5 to 7.0 s), 283 and 300 are in |
| "Fly there" | 4.8 s | 0.44 s | 10.9 s / 2.1 s | in |
| Going aboard the pirates' hideout | 4.4 s | 0.62 s | 12.1 s / 2.9 s | in |
| The lift of a station | 4.3 s | 0.34 s | not measured | in |
| Opening the Editor | 4.2 s | 0.35 s | longest 1.75 s | in |
| Changing the hair in the Editor | 0.11 to 0.19 s | 0.19 s | 0.3 to 0.66 s at once | in |
| Resuming a save | 2.4 to 3.0 s | 0.43 s | the same | looked at: many small things, nothing worth a change |
| Opening Space | 2.4 s | 0.43 s | 4.2 s | in |
| "Spend the evening" with somebody | 4.0 s | 0.29 s | 7.5 s / 1.6 s | pull request 323 |
| Sit down, Dance or Hug in that evening | 0.1 to 0.5 s | 0.08 to 0.15 s | 1.5 to 1.9 s / 1.1 to 1.4 s | pull request 323 |
| The small picture at the end of a scene opens | 3.4 s | 0.3 to 0.4 s | 3.3 s / 1.05 s | in |
| The next small picture | 0.7 s | 0.14 s | 1.3 s / 0.63 s | in |
| A scene of two lying asleep begins | 2.6 s | 0.37 s | 8.0 s / 2.9 s | in |
| A kiss begins | 1.9 s | 0.29 s | 2.5 s / 1.5 s | in |
| A new game | 1.1 s | 0.17 s | the same | fine |
| Start-up, zooming, every window, Atlas, Globe, The Net | under 1 s | 0.11 to 0.43 s | the same | fine |

**A freeze these numbers don't show** (drawing is off in them): on stations and in colonies large drawing programs were made in the middle of a picture, each time a lamp was added or somebody new came in. 24 of them on a station, 9 in a colony; the largest takes Windows' own compiler 12.9 s. Pull request 300 makes them beside the game: none of the large ones is late any more.

Waits beside the game, no stops: with lamps, the material of a hall or a human town takes 12.9 s. Windows' own compiler takes about 4 s for an ordinary planet from space and 6.5 s for a human town's material. Nobody works on these yet.

Alien cities on foot stood still for 2.4 to 5.5 s; the mend for these came from another thread (pull request 165) and was not measured again here.

## Tests
See each pull request. The full suite was not run for them; what names the changed files was.

## Open
- Not measured: landing by hand, docking by itself, a phone, fights in space (another thread), the windows added since 30 December.
- From pull request 318 on, the game's log writes down every freeze of half a second or more on the player's own computer: Settings, Advanced, Diagnostics, "Save log file". The first real numbers from a graphics card come from there.
- Report 219 (leaving an alien town takes minutes): with drawing off it is one stop of 0.12 s. It comes from a computer that draws without its graphics card.
- What the graphics card itself takes can't be seen here.
