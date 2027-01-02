# Creatures grown from a world's theme

## 2 January, evening: the 309 are not wanted as they look; bodies like nothing on Earth

jj, 18:59: the animals look familiar and like clowns. 19:00: not all like humans or animals; moving rocks, glowing orbs, think outside the box. So the 309 below don't go into the game as they are, and a first 38 of another sort were made for two worlds (swamp, Red land). They wait for jj's yes; only then are hundreds made.

- `forms.js`: bodies with a skin of one piece but no head, neck or tail: tripod, cage, stem, drifter, parasol, arch. They walk by gait.js like the others.
- `loose.js`: bodies in several pieces, each with one bone, moved by the whole's own rule: track (a heap of rocks that lays itself down in front), menhir (walks as one walks a cupboard), geode (a boulder that rolls shut and opens at rest), shoal (splinters that fly as one), orbs (lights: one, a flock, a string, rings), band, hoop. Stones of a track don't slide on the ground (tested).
- `strangers.js`: one palette a world, taken from its ground, temper and herd of each. `kindOf(world, seed, "track")` gives them like any other kind, with the fields `beasts/life.js` reads. Only `swamp` and `red` have a palette so far.
- `kept.js`: `FIRST`, `firstOn(world)`. The page: `STRANGE=1 node scripts/space-age/creatures/tryBuild.mjs <file.html> <pictures>`.
- Not asked for, mine: which bodies there are, their sizes, herds and tempers.
- Weak: some swamp ones are dark against the light; herds of the trial page can touch each other. Pictures a second on a real card not measured.

Asked by the owner on 2 January 2027: hundreds of alien creatures for our worlds. First 28 on two worlds to judge by; then, on the owner's yes the same evening, **309 on ten worlds** (24 of them jellies). **Nothing is connected to the game.**

The owner's words on them: jellies have no eyes and come in all kinds of shapes and sizes, and only a few worlds have them; no face may look stitched on.

## What it is

`src/Game/Space/made/creatures/`, on the Fate Engine. No files of models: every body is grown from a few dozen numbers, in about half a second, beside the page.

- `kinds.js`: `kindOf(world, seed, plan)` gives a kind. A world has one family (`family`: skin, colours, one sign all bear) and some plans (`PLANS`: wader, giant, lurker, squat, slender, strider, crawler, runner, tank, hound, bird, hopper, longneck, stilt, ox). Same numbers, same animal. A new world needs an entry in `WORLDS` and, if nothing fits, a family of its own.
- `families.js`: the families of the eight worlds that came second (coral, light, lilies, rose, basalt, springs, eye, aurora).
- `grow.js`: a description becomes a body with bones, in three finenesses. It takes any such description, so a tool to shape animals by hand can use it.
- `coat.js`: the skin. `body.js`: `createKind`, `createBody`; walking is `life/wild/gait.js`, which now also takes a gait made for the animal.
- `layers.js`: the five pictures of skin, about a second of work. `growWorker.js`: grows bodies beside the page, and with `{ id, layers: true }` draws those pictures too (hand them to `giveLayers` in `coat.js`; without it they're drawn at the first coat, on the page).
- `jellyNet.js`, `jelly.js`: the jellies, `kindOf(world, seed, "jelly")`, eleven shapes, 0.1 to 2.5 m, no eyes. Only worlds with `jellies: true` have them (swamp, red, rose: this thread's pick); elsewhere asking for one throws. Used as every other creature, and `moves()` says how much of its way it makes just now: nothing on the ground, more in the air. Whoever moves it multiplies its speed by that, or it slides.

## The shape agreed with the swamp's behaviour

A kind: `{ id, name, world, seed, plan, size: { long, high }, pace: { walk, run }, turns, temper, herd, awake, sees, body }`. A body: `{ object, kind, size, fine(metres), pose(dt, { speed, turn, floor, looks, calls, jaw }), fresh(), dispose() }`, feet at 0, looking along +z. Whoever owns it moves `object` and calls `pose`. `temper`, `herd`, `awake` and `sees` are suggestions: nothing here decides what an animal wants or does to anybody.

## To look at

- `node scripts/space-age/creatures/sheet.mjs out.jpg swamp 1-12`: many at once, before grey.
- `node scripts/space-age/creatures/tryBuild.mjs page.html [pictures]`: the page with the ten worlds. `src/Game/Space/made/creatures/kept.js` names what was kept (`keptOn(world)`), for the game as for the page. The page opens a world with 12 kinds; any other comes when its name is pressed, and past 16 kinds the herd farthest away goes.
- `node scripts/space-age/creatures/snap.mjs page.html folder 0 0,3,5`: pictures on the worlds (`NEAR=1` close by).

## Known

- Crawlers (eight legs) aren't good enough: their skin tears where the legs begin. None is kept.
- Colours, marks and grain on a head, and how far a place goes with the jaw, go by where the place lies and never by which piece of the body it belongs to: that is what made faces look stitched on.
- A mouth opened very wide draws the skin between the jaws out like a sheet; opened a little it doesn't show.
- Squatters are the plainest plan. Long thorns in bunches look stuck on.
- With Windows' own shader compiler the coat takes about 0.3 to 0.45 s, a jelly's two walls 0.13 and 0.15 s. 36 to 38 animals add about 0.6 to 0.7 million triangles a picture (shadows with them) and 1.4 to 2.1 ms of steps. Pictures a second on the owner's PC were not measured.
- A jelly goes through leaves: plants aren't solid here. What floats in it is drawn without bending the light.
- The jellies' numbers (they leap 0.4 to 0.7 m, hop on the spot too while they stay, 0.5 to 1.35 times their size, herds of 3 to 7) are this thread's picks.

- **A change outside this folder:** the basalt coast's pavement (`pave`) could be walked through, and whoever did stood in the dark inside a block. It is now solid like every other stone (`tops.js`).
- With 16 kinds (25 to 36 animals) standing round him and one close by, the animals add about 0.9 to 1.8 million triangles and 1.2 to 1.6 ms of steps: more than the first 28 did, because lips and faces have a finer net.
