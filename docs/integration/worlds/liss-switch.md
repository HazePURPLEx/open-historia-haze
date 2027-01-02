# The one switch of the Liss: who asks it, and what it doesn't hide

Saturday 2 January 2027, branch `claude/project-thread-bhg7mh`. The Liss go into the test version hidden. Only the owner's word opens them.

## The switch
`src/runtime/space/madeSwitch.js` reads `VITE_MADE_WORLDS`, one word given when the game is built: nothing (players), `liss`, or `1` (the trial app: also the worlds made from a description, and the rover).

- `lissOpen()` is on with `liss` and `1`.
- `madeOpen()` is on with `1`. `made/join/which.js` passes it on as `madeWorlds()`.

Everything asks these two and nothing reads the word itself, but `vite.config.ts`. Tests run without a build, so closed: what is tested opened takes `on` as its last argument.

## What asks it

| Where | Closed |
|---|---|
| `made/join/cities.js`: the city under their station, Ismere, `lissThere()` (the portals one flies through, `fly/gate/useGate.jsx`) | none of them |
| `made/system/stands.js`: `hungAt`, `settledLook`, `withSettled` | no ring, portal, mirrors, yard, gatherers, in the flight or on the map; Calal IV is the sea world it was |
| `fly/battle/ownShips.js`: the owner's ships of the Hurn and the Liss in battles (the Hurn's only with `1`) | those peoples fly the ships they had |
| `fly/traffic/here.js`: ships about the homes of the nine peoples | none |
| `world/homesGl.js`: the home of the Liss from space | the old drawing (`homeLissGl.js`), with its ring of docks and its towns |
| `world/worldTypes.js`, `world/globeGl.js`: worlds of fire from space | the old colours and lakes |
| `GameUI/BuiltInRules.jsx` | no "Crimes in the cities of other peoples", no portal toll, neither sentence about prison |
| `runtime/space/owners/wants.js`: what the Liss want of him, in a game with rivals (and its rules in `BuiltInRules.jsx`, "What the Liss want of you") | they ask nothing, so there is no seat and no shut door |
| `GameUI/updates/notes.js` | neither notice (they wait in `notesLiss.js`) |
| `made/join/which.js` (`madeOpen`): the empty planets, moons and the Sun's planets of `kindsIn.js` | every one of them as it was |
| `GameUI/updates/notesLiss.js` (`madeOpen`): the page "Ground worth landing on" | not shown, with `liss` neither |
| `vite.config.ts` | `space-age/made` and the 44 travelling ships stay out of the build: 156 MB |

On the day they open: set the word in the release's build, move the notices to the top of `notes.js` with new dates, take out `homeLissGl.js` and the old colours, and add lines about the Moon and the rover if it is `1`.

## The files of `src/runtime` the Liss change, one by one
Behind the switch, for only its screens lead there: `cityGoods`, `cityHomes`, `crimes`, `prison`, `warpPortals`, `rover` (that one with `madeOpen`).

They do nothing until he has done something that can only be done in the city: `held` and `him` (nobody is held), `prisonTold`, `teleport` (out of a prison), `law` and `wanted` (a price everybody goes by, or one that stays), `stations` (the same), `highOnes`, `councilLiss`, `governments`, `races` (who follows Ilvane once she is killed in her city), `whatHappened` and `galaxyAdvisor` (crimes stay out of what the Advisor is told), `homes` (`settledFrom`, asked by what hangs there).

They change nothing by themselves: `record` (a list `homes` that is written once he has bought one), `madeGround` (sums moved there from `zoom/madeMaps.js`), `rules/numbers`, `rules/catalog` (left whole: a script makes it).

They hold for everybody, switch or not: `coins` and `credits` (see below).

`spaceSound.js`, on the first list of 26, is the same as on `try/editor` by now.

## Proved
- Against `try/editor` `d647f47c4`, both put together the same way: the drawing of every home from space, the looks of all kinds of worlds, every line of the Rules & AI page, and the whole list of updates are the same to the letter.
- Two skips of a week in a new game (`scripts/demo/nativeEvents.sh`): the AI is sent the same.
- Fourteen months in a game that has met the Liss, Hurn and Kessari, begun at three worlds of the Liss, on the Moon and at TRAPPIST-1: the same save and the same told to the Advisor after each month, to the letter.
- Played closed, in such a game: their star, all five worlds from above, flying round Calal III and Calal IV. Nothing of `space-age/made` and no ship of theirs was fetched.

## Not hidden: what everybody gets with the join
Nobody asked for these by name. All are mends or make something smoother.

1. Flying down to a world: its ground is begun while the ship is still on its way, and kept when he looks at the map. If making it fails it is tried once more, and then he can't land there, where he used to hang over it.
2. On the ground the light goes on with the clock in small steps, where it used to jump.
3. On foot: he can squeeze out of a gap that has closed round him, and is not let into one too narrow for him.
4. "That costs 2 cr, and you have 2 cr": where both would read the same they are now told to the thousandth.
5. His own people on the ground and aboard stay out of sight until their clothes are there.
6. Flying round the homes of other peoples: shots and ships keep off what is solid by one common rule. It changes nothing where nothing hangs.
7. Escape, pausing and being put back where he was: in the city of the Liss as everywhere since `try/editor` has it.
