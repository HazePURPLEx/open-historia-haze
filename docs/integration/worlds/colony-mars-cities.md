# New colonies: cities of a red world, joined by roads

**2 January 2027 · Claude, "Build up the new space colonies" · `claude/project-thread-gttijh`.** jj, 18:11: the cities "need a bit more clean up, look a bit more like cities on mars then cities on earth and they should be connected by road maps".

## For the owner

The blocks of flats and lawns are gone. People live in round houses cast from the red earth, in long vaults half sunk in the ground, in rings dug like small craters with a garden inside, and in towers that widen into the ground like needles of rock. Streets run through every town and roads from town to town, round the hills and on bridges over the valleys. There is a road map of all six towns. All of it is pictures so far; the small trial town one walks in has the same kind of houses since the same evening ([how](colony-round-town.md)).

## What changed (all in `scripts/space-age/made-worlds/colony/grow/`)

- **Houses** (`homes.js`, new): nine shapes, each standing on the land itself. Nothing stands on a walled platform any more.
- **Towers** (`towers.js`): the same four names, new shapes: grown-together stems, a waist with earth running crosswise, two legs that meet, a three-sided one that turns.
- **Roads** (`roads.js`, new, pure): each looks for the gentlest way over the land, goes round hills and domes and joins a road that is there. At the end every loose piece is joined to the net or taken away. Lanes, streets and roads from town to town are 6, 12 and 22 metres wide.
- **Ground** (`earthworks.js`, new): roads on banks that run out into the sand, on piers where the land falls more than 8 metres; round places where roads meet; lamps; the banks of domes and works.
- **Towns** (`towns.js`): streets first, then houses along them. A dome or works no road leads to is not built.
- **The map**: `node grow/grow.mjs <folder> map,open-map 20000000`. Houses beside each other: `homes`, `homes-open`.

## Tests

- `node --test grow/*.check.js plan/*.check.js`: 25 pass, 0 fail. New: every road can be reached from every other, no road through a dome, house or tower, a road to every dome, no house in another, no road steeper than 16 in 100, roads meet at one height. They run on made-up hills; on the trial's own land the pictures measured 12 to 16 in 100.
- ESLint on `grow`: no complaints. Pictures looked at at full size, 500,000 and 20 million people, with and without air.
- Not tested: speed in a game, a real graphics card, walking in these towns. `npm test` was not run: nothing the game loads has changed.

## Players see

Nothing yet.

## Open

- 20 million people are up to 111 million triangles whole: far shapes first (`new-colonies.md`, "Next", 7).
- The highest bridge is about 78 metres over its valley.
- Works, water, port and the like still have today's shapes.
- The trial town (5,000 people) has houses of this kind too: [how](colony-round-town.md).
