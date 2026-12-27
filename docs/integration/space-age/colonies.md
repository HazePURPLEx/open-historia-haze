# Colonies (job 144): the report

![The page of a colony, in the game](page-colony.webp)

**Try it:** with a base on a world, open Space, press that world, then "Build a colony here". The page opens on what the colony needs most, with the plot marked and the district chosen, so one press builds it. "From above" at the bottom right is the flat drawing.

## What is there

| File | What it is |
|---|---|
| `src/runtime/space/age/colony.js` | All the rules: sizes, room, money, people, districts, who runs it. The part `COLONIES` for `parts.js`. |
| `src/runtime/space/age/spots.js` | What each place on a world is good for. |
| `src/runtime/space/age/carry.js` | A base growing into a colony. |
| `src/Game/Space/ColonyPage.jsx`, `colony.css`, `colonySaid.js` | The page and its words. |
| `Bases.jsx`, `PlaceCard.jsx`, `SpaceScreen.jsx` | The way in from the planets. |

## For the other parts

- `withKind(world, what, date)`: the colonies with a ready "garrison", "shipyard", "port", "water" or "lab", and how much each does.
- `soldiersOf(colony, date)`: soldiers there. **Nothing uses them until 146.** Water's cheaper fuel is on the page ("ships leave from here for less") and is for the ships to take up: until they do, that line promises more than it gives.
- `withColony` and `withPeople`: a colony from nothing and people landed, for Arks and gates.
- A plot that is being built over keeps doing what stood there (`was`) until the new one is ready.

## Choices made (the owner was asleep; all easy to change)

- **Sizes:** camp (6 people), outpost (100), town (1,000), city (50,000), world (10 million), homeworld (a billion). Plots: 7, then 19, 37 and 61, all past seven only with Domes.
- **A base becomes a colony** on his first district there, or by itself on the day he finds Domes. It earns no less the day after than the day before (300 made-up bases, every world).
- **Nothing goes wrong up there.** Over its room, nobody is turned away; only the growing waits. Short of money, a district waits its turn if he says so.
- **Beside each other:** a quarter more beside what a district likes, a quarter more beside Power, a quarter more on ground that is good for it, and double for what a town is for.
- **Somebody runs it:** anyone of his circle who can go, or his robots. They build one a month in a camp and more as it grows, and never spend over a tenth of what he has on one.
- **Money is a first guess** (`moneyOf`). With a ship of a hundred now and then and no Ark, six people became 2.8 million in ten years, making £1.5bn a month. That may be too generous beside the rest: job 153.
- **Colony Seeds and City Seeds** start a new colony, and a base that becomes one, with 1,000 and 100,000 people.

## Checked

- `colony.test.js`, `colonySaid.test.js`, `ground.test.js`, `age.test.js`: a year in one skip, in 365 and in cuts of 17 gives the same record and money.
- In the whole built game: a base on Mars, a farm built, £13.6m gone from his money, the colony in the saved game.
- The page at 1366×768 and 1920×1080, the update notice at 1366×768 and 390×844.
- Nothing of it is sent to the AI.

## Not checked, not done

- Frames a second with a graphics card (see `ground.md`).
- Undo pressed by hand. Each press is written the way the rest of the Space screen writes its own.
- A real skip with an AI: the days were run through `settleSpace`, which a skip calls.
