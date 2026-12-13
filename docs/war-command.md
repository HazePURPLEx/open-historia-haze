# War Command

War Command replaces the old front engine (`src/runtime/fronts/`, about 35,000 lines) with a war fought region by region, commanded by the head of state. Asked for by HazePURPLEx on 2026-12-13: "redesign the whole thing, the current version is trash", with the answers:

- What is wrong now: it looks bad, it can't be controlled, results feel random, it is slow and buggy.
- What it should feel like: Hearts of Iron fronts.
- How hands-on: head of state (war aims, budget, generals; they fight and report).
- The old engine is replaced completely, not kept beside it.

## The design

| Part | What it is |
|---|---|
| Fronts | The border between regions each side holds in an active war, one front for each pair of countries facing each other. A region changes hands whole. |
| Armies | A handful a country (its land-war weight ÷ 5, at most 6), sized by weight × 10 × mobilisation, given out over its fronts by length. Strength, organisation, experience. |
| War Council | The head of state's orders: mobilisation (volunteers, partial, total war), each front's stance (all-out offensive, push, hold, dig in) and general, war aims (take these regions, defend, force surrender), and vetoes on regions his generals plan to attack. |
| Generals | Named, with traits (bold, cautious, logistician, butcher, brilliant, green), skill 1 to 5, experience and renown. One front each. Dismissed, killed or captured. |
| Staff | Where no stance is ordered (or for countries nobody plays) the front's general picks one from the odds; the side that began the war attacks at lower odds. |
| Battles | Deterministic. Odds = attack power ÷ the power defending the region (the defender's share along its line is 1/√length). Progress a day = 12 × (odds − 0.7), at most 35; a region falls at 100. Each battle keeps its reasons. |
| Supply | Regions cut off from their side's main body are a pocket: they defend at half strength, and armies fighting from them are short of supply. |
| Dispatches | A report a front for each country played: taken, lost, under way, held off, losses in men, the armies' state. |

Measured on the world map (4,848 regions): adjacency in about 0.3 s, 30 days of a war in about 0.1 s.

## The code

- `src/runtime/warCommand/adjacency.js`: which regions border which, from the shared points of their outlines.
- `src/runtime/warCommand/model.js`: `world.warCommand` (councils, generals, armies, progress, dispatches, battles) and the head of state's orders.
- `src/runtime/warCommand/engine.js`: fronts, deployment, staff stances, the daily fighting, dispatches.
- `src/runtime/warCommand/warCommand.test.js`: on a grid of square regions.

## Stages

1. **Engine and tests.** Done.
2a. **What the War Council shows** (`council.js councilView`): done. Its planned attacks are a day of the war fought on a copy, so the screen shows what the skip will do.
2b. **The War Council screen** (`GameUI/warCouncil.jsx`, data from `Game/AI/warCommandData.js`): done, behind the game feature **War Command (testing)**, which starts off. A dock button opens it: mobilisation, war aims, each front's stance and general, its armies, planned attacks to veto, the enemy's, generals to add and dismiss, dispatches. It only shows what War Command would do until stage 3.
2c. **The map** (`runtime/warCommand/mapShapes.js`, drawn by `Game/Map/WarCommandLayers.jsx`): done for the front (the exact shared border, thick red with a dark casing), army counters (the player's light, the enemy's dark red, named with their strength) and planned attacks (arrows with their odds: the player's amber, the enemy's red, faded where the odds are too poor). Drawn from the world map with a test war between Germany and Poland: ![War Command on the map](war-command-map.png)
2d. **The replay** of a time skip's fighting: regions flipping one after another. Still to do.
3a. **Time skips fight with War Command** (`Game/AI/warCommandTurn.js`), with its switch on: done. Before the story, the period is fought on a copy and the story is told what falls on which day and why (warCommandSkipBlock); as the skip is applied, the same period is fought again from the world as it stands and each region that changed hands rides on the event of its day (frontTurn.js attachFrontFlips), and the record is saved. With War Command on, the old battlefields are off everywhere (frontsGate.js frontsOn).
2. **The War Council and the map.** A War Council screen in place of the War Room: wars and their aims, each front with its stance, general and armies, the generals' planned attacks (to veto), the war effort, dispatches and battles with their reasons. On the map: fronts as thick borders between the two sides, army counters on the line, planned attacks as arrows, and the skip's regions flipping one after another as its replay.
3. **The game wired to it.** The time skip runs `fightWar` over its days and puts each flip on its day's event as a control change marked `front`, as `Game/AI/frontTurn.js attachFrontFlips` does now, so the reveal, the history and every reader of who holds what keep working. The story is told the battles and their reasons and may not contradict them; generals are named by the AI when a war begins; dispatches given the general's voice. `world.warCommand` goes through the records plumbing (gameState, scenario records, shared games).
4. **The old engine removed.** `src/runtime/fronts/`, the War Room and its map layers, and what depends on them (about 95 files: naval and air strikes, transports, shields, weather on fronts, the scenario designer's starting fronts, shared games' fair fronts) are each removed or moved onto War Command.
5. **Update notice** with its own theme, and screenshots.
