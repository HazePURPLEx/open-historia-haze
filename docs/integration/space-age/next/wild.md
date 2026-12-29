# Plants, animals and firs on living worlds

From the owner's own files (28 December 2026): sixteen plants, a stag beetle, eight swamp animals, a beetle of stone and fire, a red wyvern and 24 conifers. How they were made light: `scripts/space-age/life/wild/README.md`.

## What a player meets
One world, one theme (the owner, 29 December 2026: "we need seriously matching theemes for each world"). Only worlds with a row in `THEMES` (`src/runtime/space/age/lifeWild.js`) have any of these plants and animals; the chance mixes are gone. So far there are two.
- **Delta Pavonis III, the swamp**: deep teal, violet and one light, cyan. Greencap, Lantern cap, Plum lantern, Lamp thistle and the Snapper; crocodile, mushroom giant, tusker, snail, branch spider and air jellyfish. All of them are dyed in the world's colours (`life/wild/dye.js`); teeth and tusks stay bone, bellies are paler. Sky, ground and mist: "Give every world its own theme".
- **Alpha Centauri I, the molten world**: herds of five of the Cinderhorn, a six-legged beetle of black stone with fire in its cracks, five metres long. A herd wanders as one, each scrapes the rock with its horn, and its fire swells and sinks with its breath, quicker as it walks. None goes nearer to the lava than 0.6 metres above it. Nothing grows there.
- **Proxima Centauri III, the frozen sea**: herds of five of the Rimehorn, an ice rhinoceros; a pack of four hoarwolves to each herd, which goes round it thirty metres off, trots on, stands and looks. Every 58 seconds the pack comes as near as twelve metres, and the herd stands in a ring with its horns outward until it draws back (`STALKS`, `prowls` in `scene.js`). Here and there a rift spider, alone. They keep the colours of their files (`owns` in `THEMES`), which are that world's own.
- **Alpha Centauri IV, the red desert by the blue sea**: herds of four of the Redscythe (`reaper`), six legs and two scythes, four metres long, and one Mesa dragon (`dragon`), nine metres long, to each herd. The dragon sits on the highest level place near the herd for three quarters of a minute, takes off, circles, dives over the herd, which stands back to back with its scythes out, and lands on another rise (`SITS` in `life/wild/scene.js`: 112 seconds in all). When somebody comes within 16 metres of it as it sits, it takes off. Flying, it throws a shadow in its own shape where the Sun puts it (`shadowStuff`). Made with the owner's other Claude account (figures, bones and moves: `life/wild/desert.js`).
- Something heavy only goes where it stands level (`level`, `goesOn`): not up a wall of ice, nor over an edge. Counted at 169 places for 70 seconds each: wolves and spiders never, a rhino 0.05 % of the time stands with a bend of more than 0.6 m under it, when others push it.
  The **Emberlance**, a red flyer nine metres across, circles over each herd some 22 metres up, 34 metres out. About once a minute it comes down right over the middle, five metres above the ground, and up on the other side. Nine seconds before, the herd closes up into a ring, horns outward. It never catches anything and takes no notice of people. Ground, rivers and sky: "Give every world its own theme".
- **The Snapper** turns to whoever comes within 8 metres and snaps within 3. It hurts nobody.
- **Firs** on worlds made green, from a quarter of life on, thicker the colder it is. Seven of the 24 kinds to a world.
- Out of a landed ship, from the ship, and round a colony in "Walk here".
- **The book of life** has what lives there, first in the list, with a picture, a line and a name the player can change. A ship sees them from orbit.

## What comes next
1. Placing by the water, once the ground says where it is wet: big trees round the pools, the crocodile at their edge, open water between.
2. A row in `THEMES` for each world after the swamp. The other eleven plants, the stag beetle, the marsh fly and the ring worm wait for a world they fit.
3. A second herd animal is ready but has no world yet: the shell beetle on four legs. Its files, its row for `WILD` and how to put it in: `/mnt/project-files/space-age/aliens/life/wild/next/`. It needs a card picture.

## The cards of the young peoples
Thirteen show them from the chest up, each in a cloak made from what lives or grows on its own world (`scripts/space-age/alien-looks/young-mantle.js`, `MANTLES` in `young-kinds.js`), with that world soft behind them. The four with other bodies stay whole. Their faces are as the owner liked them.

## Not asked for, for the owner's list
- How the hunter circles and dives, and that it never catches anything, is ours. Its file is flesh coloured and was made darker and redder for its world.
- The names and the line of each in the book are ours.
- That the wolves go round the rhinos and never catch one, and the spider sits alone, is ours, after the food chain the owner was shown. The spider's red eyes were made ice blue, the wolves and the spider paler, and the wolf's chain and the signs on its legs were taken off.
- That the two of the desert live on Alpha Centauri IV, that the Redscythes go in herds and the dragon sits, circles, dives and never catches one, and their sizes, is ours.
- Something lives on Alpha Centauri I now, so the first ship to reach that star brings news of the first life, and one more kind to study.
- Sizes are ours: trees 6 to 20 metres, low plants 1 to 3.
- They add to the kinds on a world, so a first ship there brings that many more days of research (one each, the number on the Rules & AI page).
- Delta Pavonis III was a red and dry world; it is green and mossy now.
- Where these plants grow, three of four ordinary leafy trees are gone.
- No home world of a people has any of them: that waits until all finds are shared out.

## Limits
- Nothing happens when one is shot. They can't be caught, tamed, eaten or sold.
- Animals walk alone, don't eat or fight each other, and have no young.
- When somebody has gone some kilometres the animals and plants are counted anew, as the stones are.
- Animals have a soft round shadow and one under each foot, not one of their own shape; only the Mesa dragon has that, in the air. (Until 29 December every foot stood off its place by up to a third of the animal's height, unless it looked north: `gait.js` took the size for a turn. `gait.test.js` keeps that from coming back.)
- Whoever walks out of a colony has standing grass and bushes round him (`walk/turf.js`), the same as where a ship lands. The ordinary trees out there differ in size and shape, and are fewer where strange ones grow.
- From close by, trunks have real bark (ambientCG, CC0) with moss in its hollows.
- By night the six glowing plants nearest to him light the ground and whoever stands beside them; those farther off only glow themselves.
- Nothing of it is told to the AI, and nothing is kept in the save but names the player gives.
- The speed on a real graphics card is not known.
