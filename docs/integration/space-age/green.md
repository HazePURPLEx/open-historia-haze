# Green worlds (job 145): the report

![Mars from space after the first rain, its sea named](page-world.webp)

**Try it:** open Space, press Mars, then see it from space. A world has that button once he lives there, has Builders there, or has found one of the four technologies below. In a colony it is the third tab, "Green", and the ground itself changes with the world.

## What is there

| File | What it is |
|---|---|
| `src/runtime/space/age/green.js` | The rules: four bars, what moves each, the stages and what they give. The part `GREEN` for `parts.js`. |
| `src/Game/Space/WorldPage.jsx`, `GreenCard.jsx`, `greenSaid.js`, `usePlayed.js` | The page, its card, its words, and going through what changed since he last looked. |
| `src/Game/Space/world/WorldView.jsx`, `globeGl.js` | The world from space, on the graphics card. |
| `src/Game/Space/world/worldSkin.js` | The same without a graphics card, and for the balls among the planets. |
| `src/Game/Space/world/worldMaps.js`, `public/mars/{heights,rivers,clouds}.webp` | The maps of Mars, about 1.8 MB, fetched when a world is first looked at. |

## Choices made (the owner was asleep; all easy to change)

- **Who does it:** Air works on the ground, and Builders ordered to make a world green, counted together. Four times as many go twice as fast. All four bars rise at the same pace.
- **What each bar needs:** Air Makers, Sky Mirrors, Ice Steering (with at least one Builder there) and First Green. Life never gets ahead of air and water.
- **How long Mars takes** to a second Earth, with 4 to 16 at work: about 29 to 15 years at first. Weather Making makes it twice as fast, Second Earths four times, Worldmaker 24 times.
- **Which worlds** (changed 27 December, step 2 of "Space design"): only those with soil or a thick sky, `GREEN_DIALS.suited`: Mars, Venus (it needs Cool Skies), and the green worlds and seas of other stars. What was begun on another one in an older game goes on. Roofed Worlds gives the others twice the room; with Moved Worlds a world warms ten times quicker and takes no metal for it.
- **What it takes:** 60 loads for each point of a bar: air power, warmth metal, water fuel, life food. What people live on goes first; round the Sun the Earth sells what is short. Power is what the colonies on that world have over, and Builders bring their own. Round another star nothing moves until people of his live there.
- **At Home Anywhere:** people live in the open, with ten times the room, from Green on.
- **Nothing goes back.** If the works stop, it stands still.
- **Mars and the Moon have measured heights** (the Moon since `globe.md`). On the others dark ground is taken as low and bright ground as high.
- **Names for the sea** on Mars are offered from real places there: Vastitas Borealis, Acidalia, Utopia, Chryse. He can write his own.
- **No flashes.** A comet comes down and leaves a small cloud. With Reduce motion there are none, and nothing turns by itself.
- **Water districts save fuel:** a tenth less for each at either end of a fleet's order, up to a third (`fuelShare` in `fleets.js`).

## Checked

- `green.test.js`: 900 days in one skip, in cuts of 17 and day by day come to the same.
- `world.test.js`: a year of the slowest work changes the drawing, from six different starts.
- All ten worlds looked at from space with the graphics drawing: Mars at several stages, the others at one or two. Without a graphics card: Mars.
- In the built game at 1366×768, with a prepared save: the page, sending Builders, the colony's Green tab, naming the sea (it is in the save), mirrors going round, a comet falling. The page alone at 1920×1080 too. The update notice at 1366×768 and 390×844.
- **What the AI is sent:** two skips of 30 days with the mock AI, three times: with no space age, with a colony, and with Mars passing its first rain and its sea named. The first requests were identical. In the second, only the figure of his money differed.
- Going back to an earlier moment (`backTo` in `rewind.js`) gives the world's old bars back exactly.

**A fault found late:** until `space/ground` after `ce2646407`, the globe never turned and no comet fell, because the check for Reduce motion always said yes. Mended. `world/turning.test.js` guards it: it opens the real component with a pretend screen and clock.

## Not checked

- Frames a second on a real graphics card. It draws less finely by itself where it is slow, which looked coarse on the machine here, which has none.
- The Undo button after a skip, pressed in the game with a world turning green. It was tried for colonies, which are in the same record.
- A real skip with a real AI.
