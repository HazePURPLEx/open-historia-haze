# Who has which job

Brought up to date by the Main team, 29 December 2026, 12:45 London.

## Worlds team, now
| Job | Branch | State |
| --- | --- | --- |
| The ground of the peoples' home worlds (`homes.js`), the Hurn's first | `worlds/home-worlds` | begun |
| Cities for the Hurn, the Ouranth and the Ordin, the Hurn's first | `worlds/alien-cities` | begun |
| Six new superweapons, pictures only | `worlds/superweapon-looks` | begun |
| Homes for the other alien peoples: the green Liss's city, stations for peoples without one | `worlds/alien-homes` | HANDED OVER 12:35 |
| Mixing in the Editor: mixed heads keep their ears; ears, horns, crests and skin as parts | `worlds/mixing` | HANDED OVER 12:35 |
| Exotic planets: the glass world and later ones | `worlds/exotic-planets` | HANDED OVER 12:40; picture now, building once 0.0.30 is in `try/editor` |
| How the twelve superweapons look: three things left | `worlds/superweapon-strikes` | HANDED OVER 12:45 |
| Heads, if the owner gives you models of them | see `TO-WORLDS.md` | open |

## Moving from the Main team to the Worlds team
The owner has said yes to all of these. Each moves once the Main team has finished its present piece. Don't begin one before it says HANDED OVER here. Its commit, what is left and the traps then stand in `TO-WORLDS.md`.

| Job | Main team finishes first | State |
| --- | --- | --- |
| Themes for the other worlds (Tau Ceti III, Eta Cassiopeiae IV, one dull grey machine world; woods in groups on green worlds) | the ice world, Mars's colour | not handed over yet |
| The Earth's cities and streets | landing on the Earth | not handed over yet |

## Stays with the Main team
Versions, testing and joining; faults found while playing; space menus and the big Earth panel; taking control of ships; fleets; ships and flying; race tags; alien people and animals; stations already built; the Earth's globe; the rover; the towns of the thirty young peoples.

A third account also adds heads to the Editor. The Worlds team may add those the owner gives it: keys numbered from 51 up, fetch `try/editor` before each push, keep the other account's heads, run `many.py` again. Nobody changes the other account's heads.

## Rules for both
- Do not include unrequested features, debug hotkeys, easter eggs, hardcoded bypasses, or undocumented logic.
- Looks: a picture first, then the owner's yes, then the whole thing. Realistic, sharp, one theme.
- Start from `claude/project-thread-smw9wf` until the next version is out, then from `try/editor`. `BRIEF.md` will say when.
- The Worlds team opens pull requests into `try/editor` and merges nothing. The Main team tests and joins them. The one exception is finished heads, as `TO-WORLDS.md` says.
- With each finished piece: a short list of what was added that nobody asked for, and what wasn't tested.
- Never undo or reword anybody else's commits. Test in Chromium only.
- Files both teams touch (`worldThemes.js`, `homes.js`, `exotic.js`, the word list `catalog-en.json`): small changes, new code in new files, no reordering.
