# The space age: the job board

For Alpha to give out **once the owner has told him himself that he is happy with [the plan](plan.md)**. Not before.

**Holds for all:** what works today goes on working · pure sums by date, so one long skip and many short ones come to the same · nothing by chance, nothing lost · nobody made up to run a thing, only people he knows · no word lists: every order is a record or an exact line · nothing more to the AI than [told.txt](told.txt) · no gradients, no purple · Reduce motion · a PC game · new games only · every player-facing stage with its notice and pictures.

**Six stages. Each can be played by itself, so he can try one and say stop.**

| # | Job | Where | After | Done when |
|---|---|---|---|---|
| | **Stage one: the tree and the ships** | | | |
| **1** | **The records:** colonies with plots, fleets with orders, worlds with four bars, systems, regions, his own whereabouts; what is there today carried in; Undo, Rewind, multiplayer's list; money in whole pounds past £90 trillion | new `src/runtime/space/age/`; `atWork.js`, `program.js`, `recordChanges.js`, `rewind.js`, `character.js` | | A year in one skip and in 365 the same to the pound; a very big game adds about 110 KB to a save |
| **2** | **The tree:** 65 technologies from [tree.json](tree.json), kept apart from his Science tree and never sent to the AI; six at once; a goal takes up what it needs; its own days for each level (`DAYS` in [check_tree.py](check_tree.py)); his AIs, powers and laboratories speed it as they do Science | `age/tree.js`, a page on the Space screen, `science.js` (its pace only) | 1 | `check_tree.py` passes; the times in the plan, give or take a tenth; every technology moves the sum it says, the Thinking Star too |
| **3** | **Ships and fleets:** the yard, six ships, eight orders that go on by themselves, refitting, picking up those on a slow road | `age/fleets.js`, `orbits.js` (the new engines) | 1, 2 | The speeds of `sums.mjs`; a fleet left alone for ten years does its round |
| **4** | **Seeing them fly:** on the planets, close up in formation, leaving and landing; above the countries on the Political map | `skyScene.js`, `SpaceLayer.jsx`, a fleet card | 3 | Beside [fleets.webp](fleets.webp), at 1920 and 1366; 40 fleets without slowing down |
| | **Stage two: colonies** | | | |
| **5** | **The ground** (first a trial of it in 3D on his PC, [why](fits.md))**:** picking a spot, plots, twelve districts, neighbours, stages, what it's for, who runs it, "Let her build it" | `age/colony.js`, new `src/Game/Space/Ground.jsx` | 1, 3 | Beside [colony-and-green.webp](colony-and-green.webp). **He sees one city before the rest are drawn.** From six people to a million in a played game |
| | **Stage three: green worlds** | | | |
| **6** | **Making a world green:** four bars, stages and gifts, and the globe and the ground drawn from them; height maps of Mars and the Moon; the seas named | `age/green.js`, `skins.js`, `globes.js`, `Ground.jsx` | 5 | Beside [colony-and-green.webp](colony-and-green.webp) and [the film](mars-turning-green.mp4), from the numbers alone; a year's skip can always be seen; smooth at 1920 by 1080 on his PC. How it was drawn: [look/](look/) |
| | **Stage four: what it does on Earth** | | | |
| **7** | **War, grip and help:** fleets in a war, guarding, over a demand; needing his power, metal, places and gates; help carried; making, soldiers, lives and bars | `hisPart.js`, `standoff.js`, `grip.js`, `techAtWork.js`, `countryDays.js`, `yourStats.js` | 3 | Each against the same game without it |
| **8** | **The countries' own programmes,** and what they ask of him | new `age/programmes.js`, [programmes.json](programmes.json) checked; `waiting.js`; a page | 1 | Ten years by themselves: small, true to `laterYears.js`, never past him |
| **9** | **He goes, and his people live there:** where he is and who is with him, the flagship as a home, the place told to texts, calls, dates and scenes in the line they have already | `age/him.js`, `phone*`, `circle.js`; no scene file touched | 5 | A date on Mars, a call home, back the same week |
| | **Stage five: the stars and the galaxy** | | | |
| **10** | **The near stars:** forty checked against a catalogue, worlds made the same each time, probes, first people, gates | `age/stars.js`, [stars.json](stars.json), the map | 3, 5, 6 | Beside the lower half of [galaxy-and-near-stars.webp](galaxy-and-near-stars.webp); the first colony by Antimatter and by Warp |
| **11** | **Galaxy mode, a map mode beside Political, not the Space window** ([why](fits.md)); **first a trial: the empty galaxy, with the Advisor open beside it.** 480 regions, spreading, pointing the way, Seed Ships and a Thousand Doors, zooming in to any star, great places, the switch, the Far Door | `age/galaxy.js`, new `src/Game/Space/Galaxy.jsx` | 10 | The upper half of the same; the whole galaxy filled in a played game; the map moves smoothly |
| **12** | **The galaxy Advisor:** its own tab and thread, its rules and sheet, the `[SPACE]` lines, what the game answers | `advisor.jsx`, `advisorThreads`, `gameplay.js`, `age/orders.js` | 10 | Not there before galaxy mode. The checks that ask the AI again after an Advisor's answer don't run for it. Not one character more to the Advisor he has. All ten orders by chat come to the same as by button |
| | **Stage six: alive** | | | |
| **13** | **What happens, and the story:** the line of facts, What happened with its pictures, things to decide, Rostra | `whatChanged.js`, `waiting.js`, `gameplay.js` (the one line), `rostra.js` | 5, 6, 8 | Two years with a Moon base and nothing pressed: something worth reading each month. No longer than [told.txt](told.txt) |
| **15** | **The Earth after 2025 just carries on** (his word, 26 Dec 17:31: "the game should just wing it and carry on"). The story makes up its elections, leaders and news as it goes, in the answer it gives anyway. No calendar is written and no rule is added. Look first at whether a skip already lets it; if not, one short line, only after the last dated event, and he is told its size | `laterYears.js`, `gameplay.js` | before 11 | A run past 2030 with a pretend AI that names new leaders: they take office and stay in the record |
| **16** | **The Vault on the Moon** (his idea, 26 Dec 17:36; two questions open, in the plan, 4b): marked for him alone, reached by going himself, and that day Bending Space and Warp One are his; the scenario's own lines on the Vault (3.3, 3.6) to match, no longer than they are | `age/him.js`, `age/tree.js`, `MoonLayer.jsx`, `scripts/scenarios/rise-to-power/advisor.md` | 2, 9 | A probe or a crew there finds nothing; he does. Nobody in a skip's story ever knows of it |
| **14** | **Play it:** 2016 to the Far Door with a pretend AI, once by hand and once by leaving it to others | a report, and the numbers put right with the planner | all | Is every layer fun? Is it ever a chore? Does the money hold? |

**Order:** the two trials (5 and 11) may come first of all, as they cost little and settle the most. Then 1; 2 and 3 together; 4 and 5; 6 and 7 and 8; 9; 10; 15; 11 and 12 together; 13 beside them; 14 after every stage as well as at the end.

**Which teams:** 1, 2, 3, 7, 8, 11, 12, 13 are for Game. 4, 5, 6, 10 have the drawing in them: Looks, or whoever drew the planets of today.

**Overlaps to mind:** Claude B's fourth map (`plan/the-net`) wants a place among the map's buttons, as galaxy mode does. The Architect's page of who runs what, and a woman of his who runs a world, must be one record, not two.
