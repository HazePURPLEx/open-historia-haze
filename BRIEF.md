# Who has which job

Brought up to date by the Main team, 29 December 2026, 12:25 London.

## Worlds team, now
| Job | Branch | State |
| --- | --- | --- |
| The ground of the peoples' home worlds (`homes.js`), the Hurn's first | `worlds/home-worlds` | begun |
| Cities for the Hurn, the Ouranth and the Ordin, the Hurn's first | `worlds/alien-cities` | begun |
| Six new superweapons, pictures only | `worlds/superweapon-looks` | begun |

## Proposed: may move from the Main team to the Worlds team
Not decided yet: the owner hasn't said yes to this. The Main team keeps all five until then. Don't begin one before it says HANDED OVER here. Its commit and what is left will then stand in `TO-WORLDS.md`.

| Job | Main team would finish first | State |
| --- | --- | --- |
| Themes for the other worlds (Tau Ceti III, Eta Cassiopeiae IV, one dull grey machine world; woods in groups on green worlds) | the ice world, Mars's colour | proposed |
| Exotic planets: the glass world and later ones | landing on Alpha Centauri IV, the night side | proposed |
| Homes for the other alien peoples | the green Liss station | proposed |
| How the twelve superweapons look | Long Winter and Mirror Shore | proposed |
| The Earth's cities and streets | landing on the Earth | proposed |

## Stays with the Main team
Versions, testing and joining; faults found while playing; space menus and the big Earth panel; taking control of ships; fleets; ships and flying; race tags; alien people and animals; stations already built; the Earth's globe; the rover; the towns of the thirty young peoples.

## Rules for both
- Do not include unrequested features, debug hotkeys, easter eggs, hardcoded bypasses, or undocumented logic.
- Looks: a picture first, then the owner's yes, then the whole thing. Realistic, sharp, one theme.
- Start from `claude/project-thread-smw9wf` until the next version is out, then from `try/editor`. `BRIEF.md` will say when.
- The Worlds team opens pull requests into `try/editor` and merges nothing. The Main team tests and joins them.
- With each finished piece: a short list of what was added that nobody asked for, and what wasn't tested.
- Never undo or reword anybody else's commits. Test in Chromium only.
- Files both teams touch (`worldThemes.js`, `homes.js`, `exotic.js`, the word list `catalog-en.json`): small changes, new code in new files, no reordering.
