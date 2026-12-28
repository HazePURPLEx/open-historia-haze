# How space looks: black holes, asteroids, planets, stars, gas and comets

**27 December 2026 · thread "Make space look less bland" · branch `claude/project-thread-a5ssgm`, on top of `space/step-5` `dbda0e3cb` and the great works' looks.** The owner asked for all of it that evening. The owner said yes to all of it that night.

## For the owner
Space has a lot more in it to look at. Nothing you own, earn or can do changes, no planet has moved or got another name, and the AI is told nothing new.

- **Black holes.** A huge one in the middle of the galaxy that you can fly down to. It keeps to its size: on the galaxy map there is only the glow of the core, and the hole grows out of nothing on the way in (the owner, 28 December: "it should be to real scale"). Ten more are real ones, where they really are. About fifty are made up, in every ninth region ("Black hole 13").
- **Asteroid fields.** Three round our Sun (the asteroid belt, and two camps on Jupiter's path) and one or more at most other stars. Press one, or scroll into it, and you are among the stones. Loose asteroids drift through every system and past the planet you are looking at.
- **Planets.** Forty looks in place of nineteen, which were mostly the same ground in other colours: dunes, canyons, craters, salt, cracked ice, rivers of fire, eleven more kinds of giants. Some giants have rings. What a planet is worth stays with its kind (rock, ice, lava and so on), as before.
- **Stars.** Red giants, small white dwarfs, and pairs that circle each other.
- **Gas clouds** between the stars and behind each one. Each region has two colours of its own.
- **Comets.** Encke, 67P and Halley's go round our Sun on their real dates (Halley's is back in the summer of 2061). Most other stars have one or two.

## What is in it, for the owner's yes
**Not asked for, word for word:** a small card with two or three lines when you are at a black hole or in an asteroid field, and the help line above it; rings round some giants of other stars; made-up names for made-up holes ("Black hole 13"). Some white stars are now red giants and some red ones white dwarfs, and their cards call them that.

**Asked for:** black holes, with a huge one in the centre; small asteroids flying about; asteroid fields; different kinds of planets; coloured gas clouds; comets; different stars.

## Where it is
| What | File |
| --- | --- |
| The holes: where, how heavy, how large in the picture | `src/Game/Space/zoom/holes.js` |
| How one is drawn, and the sky bent round it; the sums of the light | `zoom/holeOn.js`; `zoom/bend.js` |
| The asteroid fields: which star has which (pure) | `src/runtime/space/age/fields.js` |
| Belts, stones in the fields, loose ones | `zoom/rocks.js` |
| Comets, on the day of the game | `zoom/comets.js` |
| Gas clouds and the sky behind a star | `zoom/clouds.js` |
| The forty looks of planets | `world/worldTypes.js`; laid on the ball by `zoom/madeMaps.js` |
| Red giants, white dwarfs, pairs | `runtime/space/age/farStars.js` (`seenAs`), `zoom/levels.js` (`PAIRS`, real ones near us) |
| The two small cards | `src/Game/Space/Sights.jsx` |

## Rules it keeps
- **Looks only.** A hole is `hole:<n>` and a field `f:<star>:<n>`. `starNamed`, `starOf` and `placeAt` give nothing for either, so no ship, colony, price or sum can use one by accident. To make something of one is a new rule: ask the owner.
- **Nothing is kept in a save.** All of it comes from a star's or world's name, the same each time.
- **Worlds stay as they were.** Checked against the version before: every world of all 5,760 stars, the forty near ones and a sample of the rest has the same key, name, kind, numbers and place. New dice for looks are thrown apart from the old ones (`more` in `zoomView.js`): one more throw of the old ones would move every planet after it.
- **The test of the galaxy's stars** (`galaxy.test.js`) no longer counts what a star itself is called, as some white stars are red giants now. Everything a save goes by is still in it.
- No flashing. Under Reduce motion nothing drifts or turns.

## For whoever builds on the asteroid fields
`fieldsOf(star)` gives a star's, `fieldNamed(key)` one. The map flies into one with `to({ level: 1, place: "f:sun:1" })`. In `zoomView.js` a field stands among `worlds` with `field: true`. In `rocks.js`, `swarm` is what a field is made of: 44 large stones and 900 small.

## Speed
Firefox 162 at 1366 by 768, without a graphics card, thousandths of a second for a picture, before and after: the galaxy 71 and 72; near stars 32 and 35; our Sun 36 and 60; Tau Ceti 29 and 48; Mars 14 and 27; Jupiter 15 and 47. In a field 76, at a hole 38. A graphics card does this part many times faster, so it says only what became heavier. **Not measured on a real graphics card.** On a slow computer fewer stones are drawn (`lighter.js`).

**Made lighter in the night of 28 December, with the same look.** Before that night and after, same machine: our Sun 49 and 32; Tau Ceti 57 and 45; Mars 37 and 29; Jupiter 53 and 42 to 47; near stars 39 and 39. How: the sky behind a star is worked out once for each star and size of picture (`createBackdrop`); worlds of a few points, and small stones, use coarser balls; detail finer than a point of the picture, and a giant's fine belts on its night side, are left out. Pictures of the same view with the clock stopped (`?still`): on Mars no point differs by more than 1 of 255, on Jupiter and a ringed giant by more than 10, and round our Sun and in a field up to 0.06% of the points, at the edges of tiny stones, differ by more than 8. A giant from close by is still the heaviest: its belts are drawn anew for every point.

## Pressing a black hole
Mended in the same night: a hole counted as a point, so a press or a scroll on the edge of the large one went to whatever star or region lay behind it. Now a scroll, and a press among the stars, counts anywhere on it and its light (`holeUnder`). High over the galaxy a press counts on its dark only (`darkUnder`). Since the great one keeps to its size there is nothing of it to press up there, and the glow and the name "The centre" open the region of the centre. Tried in the built game, playing a person and running a country: the one in the centre and Gaia BH1, by pressing and by scrolling.

## Black holes and comets as things in space (28 December, the owner: "it look stuck on you should be similar to planets", "look and feel like they bend space")
- **What was wrong.** A hole was always drawn from the same side, and dragging slid it over the sky. The gas took a minute and a half to go once round, so nobody saw it turn, and the "stars behind" were a pattern of its own. A comet stood still until the day of the game changed.
- **Going round.** At a hole, dragging goes round it (`about` in `zoomView.js`): to every side, over the disc and under it. The sky goes round with it, twice its width for once round. Which way the disc lies is `discSeen` in `bend.js`.
- **The light.** `bendTable` (`bend.js`) follows light past a hole once, on the processor, 25 ms at the start; every point of the picture looks up where its light met the disc. It holds from every side, so nothing is a picture of one side. It is the same drawing from far and near and on every computer.
- **The sky behind.** Out to sixteen times the width of the dark (`WIDE`, `holeOn.js`), what is really drawn behind a hole is copied and bent. It starts as soon as a hole is a point large. Real light bends the sky so far out only where the sky is much farther off than he is, which it is.
- **Comets.** Each begins where it is on the day of the game, and moves on along its path while he looks (`wayOf` in `comets.js`, `PACE`), one to three minutes for once round. Halley's is therefore at its real place when he comes to the Sun and not a minute later. Nothing in the game goes by where one is.
- **The tail** (the owner, later that day: "the beam looks stuck and fly around"). It was one stiff picture pinned to the comet, turned round the star with it. Now nothing is turned: each part of the tail is where a grain has come to that left the comet some seconds ago, went on with its speed and was blown away from the star (`grainAt`, `STREAMS`). So it hangs back and bends by itself: a thin blue one of gas, so quick that it is nearly straight, and a broader, brighter pale one of dust that bends, as in photographs. Round the comet is a soft cloud (`CLOUD`), as wide as the tail is where it begins. With two stars the light comes from between them (`lightOf` in `sky.js`).
- **Under Reduce motion** neither the gas nor a comet moves by itself; going round by hand works.

## Notice lines, for the update notice
- Black holes: a huge one in the middle of the galaxy, and more to find among the stars.
- Asteroid fields you can fly into, and loose asteroids drifting past.
- Planets that look nothing alike: deserts, salt flats, cracked ice, rivers of fire, and giants with rings.
- Red giants, white dwarfs and pairs of stars, with coloured clouds of gas between them.
- Comets that swing past, Halley's among them on its real date.

## New strings for `catalog-en.json`
`The black hole in the middle of the galaxy. Everything else goes round it.` · `A black hole: what is left of a great star that fell in on itself.` · `Nothing that goes in comes out again, light included. The ring is what is falling in, so hot that it shines.` · `As heavy as` · `4.3 million Suns` · `{{round}} Suns` · `Scroll in to come closer` · `Scroll in to go in among them`

They are not in the catalog yet, so its test fails on this branch until they are added at joining.
