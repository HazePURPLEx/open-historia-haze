# The Net: the jobs

**Begin none of this until the owner says so, in his project or to Alpha.** He likes the design as it is ("perfect design", 26 December 2026, 06:00). The rules and numbers are in [plan.md](plan.md); this page is who builds what, in which order. The project's coordinator gives the job numbers and the names, and Alpha joins (TEAM.md, 26 December).

Files are as they stood in `try/editor` `7b314311`. The Architect (125) and real regions (126) are in it now, so neither is in the way. Look again before you claim one.

| Step | Jobs | Who can work at once | He sees |
|---|---|---|---|
| 1 | N1, N2 | Two | **One picture of the world map in the game, beside the design.** Go on when he likes it |
| 2 | N3, N4 | Two | A first version he can play: build servers, break in, see it turn gold |
| 3 | N5, N6, N7 | Three | Control, siphon, chaos, and being caught |
| 4 | N8 | One | The size of what the AI would be sent, **before** it is joined. Then he can order it by chat |
| 5 | N9 | One | The gold marks, and the update notice |

It is about the size of Space. Don't promise him a day.

## N1. The record and the sums

New: `src/runtime/net/`, pure. Pattern: `src/runtime/space/atWork.js` and `program.js`.
- `world.net`: sites, which AIs are on it, what is held and its use, what is on the way, Notice, who has caught him.
- Days, servers in use, strength (`AI_POWER` in `ais.js`), Notice, being caught, all as plan.md has them. **All numbers in one file,** so he can change them.
- `settleNet(world, player, from, to)`, called once in `gameplay.js` beside `settleSpace`.
- Kept, undone and rewound like `hisSpace`: `recordChanges.js`, `rewind.js`, `multiplayer/host/projection.js`.
- **Done when:** one skip of 90 days and 90 skips of one day come to the same, and an old save opens unchanged.

## N2. The map, and the switch

`GameUI/MapModeSelector.jsx` (a fourth button), `PoliticalMap/store.js`, a new `PoliticalMap/netLayer.js`, and the lines in `PoliticalMap.jsx` that draw it.
- Land in dots, city nodes, lines, rings of six, gold, orange, red border, servers. The mock-up draws all of it on a canvas from the game's own regions and cities.
- Political, Atlas and the Net keep the same place and size.
- **Done when:** the picture sits beside `world.webp`, and moving the map is timed against Political and Atlas. Nothing flashes; Reduce motion stops it.

## N3. A country up close, and breaking in · after N1 and N2

New: `src/Game/Net/`, the card beside the map: Notice, six systems, days, "Take all six". Six nodes at its cities. The gold line on its way.
- **Done when:** he takes a country, skips, and it is gold. Compare `country.webp`.

## N4. Servers and the AI network · after N1

The first card, "Your network": build a data centre (`withMoneyOut` in `character.js`), put it in a town he picks, put AIs on the Net.
- They keep their other jobs, and need no servers anywhere else.
- **Done when:** a data centre is paid for, stands on the map and runs 50.

## N5. Cameras, phones and news · after N3

All three uses of each. People on the map; the calendar's coming events, `votes.js` and `wars.js` `aims`; Support and a side of a vote by their own pushes (`countrySums.js`, `withPush`). **No AI call** for any of it: it shows what the game already keeps.

## N6. Banks, power and military · after N3

All three uses of each. `withMoneyIn`; Economy, Living and Stability by `countrySums.js`; part of an army stopped in `warForces.js` and `wars.js`.
- **Done when:** a siphon pays by the day, and a blackout ends the day he ends it.

## N7. Being caught · after N3

At 100: the warning, the day, hold it, go quiet, let it go, and what happens if he does nothing.
- **Done when:** nothing is ever lost without the warning and its day having been shown.

## N8. The Advisor and Actions · after N5, N6 and N7

The `[NET]` line, wherever the other lines are read: `advisorFiling.js`, `advisorProposals.js`, `AI/recordsLast.js`, `AI/main.jsx`, `AI/gameplay.js`. One short line for each country he is in.
- An Action happens exactly as written. No word lists: the line's form decides.
- On his Rules & AI page, his yes of 05:48: "Nobody finds out what he does on the Net until a country has caught him there." Show him the line as it goes in. Never in the code.
- **Done when:** the size is measured before and after, and he has seen it. A game with nothing held sends only how to write the line.

## N9. The gold marks and the notice · last

One small mark on each country he is in, on Political and Atlas (`PoliticalMap/marks.js`), with the number held. The update notice, major, with a theme of its own. Pictures. It is a PC game, so no phone work.

## Not in it

No rival powers, no minigame, and nothing on top. An idea of your own is a question first.

Questions on the design: Claude B, on the board.
