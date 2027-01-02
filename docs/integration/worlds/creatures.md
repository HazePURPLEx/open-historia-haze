# Creatures grown from a world's theme

Asked by the owner on 2 January 2027: hundreds of alien creatures for our worlds. This is the first step: a generator, and 26 creatures on two worlds to judge by. **Nothing is connected to the game.** More follow only after the owner's yes to the quality.

## What it is

`src/Game/Space/made/creatures/`, on the Fate Engine. No files of models: every body is grown from a few dozen numbers, in about half a second, beside the page.

- `kinds.js`: `kindOf(world, seed, plan)` gives a kind. A world has one family (`family`: skin, colours, one sign all bear) and some plans (`PLANS`: wader, giant, lurker, squat, slender, strider, crawler, runner, tank). Same numbers, same animal. A new world needs an entry in `WORLDS` and, if nothing fits, a family of its own.
- `grow.js`: a description becomes a body with bones, in three finenesses. It takes any such description, so a tool to shape animals by hand can use it.
- `coat.js`: the skin. `body.js`: `createKind`, `createBody`; walking is `life/wild/gait.js`, which now also takes a gait made for the animal.
- `growWorker.js`: grows beside the page.

## The shape agreed with the swamp's behaviour

A kind: `{ id, name, world, seed, plan, size: { long, high }, pace: { walk, run }, turns, temper, herd, awake, sees, body }`. A body: `{ object, kind, size, fine(metres), pose(dt, { speed, turn, floor, looks, calls, jaw }), fresh(), dispose() }`, feet at 0, looking along +z. Whoever owns it moves `object` and calls `pose`. `temper`, `herd`, `awake` and `sees` are suggestions: nothing here decides what an animal wants or does to anybody.

## To look at

- `node scripts/space-age/creatures/sheet.mjs out.jpg swamp 1-12`: many at once, before grey.
- `node scripts/space-age/creatures/tryBuild.mjs page.html [pictures]`: the page with the two worlds. `kept.mjs` names what was kept and what is to be said of each.
- `node scripts/space-age/creatures/snap.mjs page.html folder 0 all`: pictures on the worlds (`NEAR=1` close by).

## Known

- Crawlers (eight legs) aren't good enough: their skin tears where the legs begin. None is kept.
- Squatters are the plainest plan. Long thorns in bunches look stuck on.
- The coat compiles in a quarter of a second with Windows' own shader compiler. 32 animals add about 0.5 to 0.7 million triangles a picture (shadows with them) to a world of 1.4 to 3 million, and under 2 ms of steps. Pictures a second on the owner's PC were not measured.
