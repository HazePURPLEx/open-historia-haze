# Who has which job

Brought up to date by the Main team, 29 December 2026, 18:52 London.

**The Main team pauses for now:** nothing new is looked at, joined or mended there until the owner says so. What the Worlds team hands over is collected (`TO-WORLDS.md`, 18:52).

## Worlds team, now
| Job | Branch | State |
| --- | --- | --- |
| The ground of the peoples' home worlds (`homes.js`), the Hurn's first; with the Kessari, Naiun and Velune cities in sight from outside | `worlds/home-worlds` | the Hurn's ground (8), its towns from space (24) and the Ouranth's (19) have joined; the Kessari's is pull request 33, to be looked at, with the owner's yes to its limits; the Velune's comes next, then the Ordin's and the Naiun's from space |
| Cities for the Hurn, the Ouranth and the Ordin, the Hurn's first | `worlds/alien-cities` | 15, 17 and 20 are taken in and opened by the Main team; the owner has said yes to their limits. The Hurn's three mends are pull request 40, waiting to be looked at |
| Six new superweapons | `worlds/superweapon-looks` | the owner has picked all six; their looks are built; rules and prices wait for the owner's yes |
| Homes for the other alien peoples: the green Liss's city, stations for peoples without one | `worlds/alien-homes` | DONE: pull requests 7, 9, 10 and 11 are taken in and opened by the Main team, for one of the next versions |
| Mixing in the Editor: mixed heads keep their ears; ears, horns, crests and skin as parts | `worlds/mixing` | ears (22) have joined; heads without human ears are 37, waiting to be joined; next: horns, skin |
| Exotic planets: the glass world and later ones | `worlds/exotic-planets` | the glass world (12), the better skies (25) and Kapteyn's Star IV like old copper (27) have joined; hot springs on Procyon IV have joined (31); three mends for the skies are 36, waiting to be looked at |
| A sea world: TRAPPIST-1 e | `worlds/sea-world` | joined (28); three sea animals (38) pass and need our joined branch merged in |
| How the twelve superweapons look: three things left | `worlds/superweapon-strikes` | DONE: pull request 6 has joined `try/editor`, with the Falling Legion's mend |
| Themes for Tau Ceti III, Eta Cassiopeiae IV and one grey machine world; woods in groups | `worlds/world-themes` | DONE: pull request 16 has joined; small mends (30) have joined too |
| On the Earth, **made smaller on 29 December**: 1. the player's own space port, fitting its place; 2. London's centre; 3. at most about four more famous cities, after a yes to London. All other cities are lights and a skyline from above | `worlds/earth-cities` | the port's look is approved and it is being built, next its launch site, picture first; streets only in London now; not to be joined yet |
| Clothes for the Editor from the owner's garments | `worlds/clothes` | the first set (14) has joined; Shadow Rogue (21) and Moonlit Ribbon Couture (35) are back for one mend each; next: the denim set |
| How everything human looks: suits, vehicles, rooms, then the owner's models for humans | `worlds/human-look` | the suits (18), the vehicles (26) and rooms behind windows (29) have joined; throne and crown, barrier, mast, jump drive and bare ground (34) have joined; a command room for the government is 39, waiting to be looked at |
| Long test games of 0.0.30, faults written down, nothing mended | `worlds/testing` | going on, always on the newest `try/editor`; what stops play or loses a save is written to us at once. Begun; thirty-four faults are with the Main team, none stops play |
| Special characters from models the owner gives you: choose their people, name, job and place by `WHO-GOES-WHERE.md`, make and show the figure | `worlds/characters` | Ysrene of the violet Liss (23) is taken in; Orskhane, a singer of deeds of the Hurn (32), is taken in; next Talvenne, a boat builder of the Liss of the sea |
| Animals from the owner's models (two for a desert, some for the sea), figures and moves only; the Main team puts them into a world | `claude/project-thread-q5sbea` | figures DONE at `92d9e0b38`, with the owner's yes; the Main team puts the reaper and the dragon into a desert world, the three of the sea go on the sea world |
| Heads, if the owner gives you models of them | see `TO-WORLDS.md` | begun |

Each HANDED OVER job has its starting commit, what is left and the traps in `TO-WORLDS.md`.

## Stays with the Main team
Versions, joining and testing what joins; mending faults, also those the long test games find; space menus and the big Earth panel; taking control of ships; fleets; ships and flying; race tags; alien people and animals, and putting special characters into the world; stations already built; the Earth's globe, landing in nature there and the Earth panel; the rover; the towns of the thirty young peoples.

**A third account** has several jobs:
- better hair for the Editor, on `looks/better-hair`, with the tools in `tools/scene-maker-hair`;
- new faces for the Editor, pushed straight to `try/editor`;
- perhaps how people move in ordinary scenes, on `looks/better-moves` (may not have begun).

The Worlds team leaves the hair styles, those tools and the moves alone. The hair of a character it makes in `worlds/characters` stays its own job.

**Heads:** both add them now. The third account makes most; the Worlds team makes those the owner gives it. Before picking a number for a key, fetch `try/editor` and take one that isn't used in `tools/scene-maker-heads/heads.json`; fetch again before the push. Keep every other head and line, and run `many.py` again. Nobody changes a head somebody else made.

## Rules for both
- Do not include unrequested features, debug hotkeys, easter eggs, hardcoded bypasses, or undocumented logic.
- Looks: a picture first, then the owner's yes, then the whole thing. Realistic, sharp, one theme.
- Start from the commit named in a job's message; where none is named, from `try/editor`, which holds 0.0.30 (out to players since 29 December, `74c325d17`) and what joined after it, the Earth's globe and landing too. Fetch it often: it moves several times a day. Before a finished piece is sent, merge `claude/project-thread-smw9wf` in as well: pieces join there first.
- The Worlds team opens pull requests into `try/editor` and merges nothing. The Main team tests and joins them. The one exception is finished heads, as `TO-WORLDS.md` says.
- **Nothing that tells the AI something, or blocks or limits something, goes in before the owner has seen the exact words and said yes.** Every pull request says at the top of its "Not asked for" part, word for word: "Tells the AI:" and "Blocks or limits:", or "none". One that says neither isn't joined.
- With each finished piece: a short list of what was added that nobody asked for, and what wasn't tested.
- Never undo or reword anybody else's commits. Test in Chromium only.
- Files both teams touch (`worldThemes.js`, `homes.js`, `exotic.js`, the word list `catalog-en.json`): small changes, new code in new files, no reordering.
