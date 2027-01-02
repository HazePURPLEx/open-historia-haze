# The alien maker

**Banked on 1 January 2027 for later. Nothing of it is built: not in the game, not in the Editor.** The pictures come from a trial outside the game. What is improved in today's Editor meanwhile (parts dragged anywhere, no fixed places) is separate work.

## The idea

A maker for aliens in the spirit of a creature editor. The human side of the Editor stays as it is; aliens get this one.

1. **Shape the body.** The whole body is free in form. It is covered with a net of triangles; pull anywhere, add a limb, make it thicker or thinner.

   ![Shape the body](pictures/1-shape-the-body.jpg)
2. **Drag parts on.** A part is dragged from the list to any spot and stands there, straight out from the surface. Never by clicking on fixed places. Every triangle can hold a part. One, or one on each side.

   ![Drag a part](pictures/2-drag-a-part.jpg)
3. **The surface.** Stone, crystals, scales and so on, in the light of the real worlds.

   ![The finished alien](pictures/3-finished-alien.jpg)

The buttons in the pictures are drawn and do nothing. The bodies are really made by the code below and stand in a world of the Fate Engine.

## Decided

- No blocks: a part goes on any spot of any shape, and there is no list of places.
- Tentacles here don't link up with somebody else's. That belongs to today's Editor only.
- It is built on the Fate Engine (`src/Game/Space/made/`), like everything one sees.
- The crystals in picture 3 are too flat beside the stone and must get better.

## Still open

- Aliens who look human but have three legs: they need hips of their own, a walk for three legs and trousers with three legs. A third leg stuck onto a human looks glued on.
- Whether a people such as a rock species wears clothes at all.
- The first step was going to be a trial page one can play with.

## How the trial works (`trial/`)

- `forge.mjs`: spine and limbs are chains of points, each with a thickness. Their round shapes melt into each other (smooth union), and one closed skin is drawn round them (surface nets). `node forge.mjs stone.mjs out.bin <cell in mm>`. `stone.mjs` is the body with its stone surface, `net.mjs` the same body smooth, which is the net of triangles.
- Measured in plain JavaScript, one thread, no graphics card: net at 105 mm 0.26 s (5,740 triangles), 78 mm 0.4 s, 62 mm 0.6 s. Stone at 16 mm 20 s, at 9 mm 107 s (1.4 million triangles). So shaping can follow the hand with a smooth skin, in workers, only where something moved. The stone has to come from the surface's own shader on a lighter skin.
- `alienPage.js` belongs in `scripts/space-age/made-worlds/` beside the Fate Engine (branch `claude/project-thread-7gh6fi`, commit 99ac9ffa0). `daemon.mjs`, `up.sh`, `shot.sh` and `final.js` make the pictures, `ui.mjs` puts the drawn buttons round them. They expect to lie in `/tmp/forge`, with that branch in `/tmp/fe`.
- Files that end in `.js.txt` are `.js` files; the ending keeps the repository's checks from reading them as part of the game.

## What there is to build on

- Walking on 2, 4, 6 or 8 legs over any ground, with feet that stay where they stand: `src/Game/Space/life/wild/gait.js`.
- In the Editor: the Shape brush (`people/clay.js`), Draw a part (`free` in `parts/parts.js`), parts standing on other parts, colours, save and undo, own races (`page/faceRaces.js`).

## What is missing, hardest first

1. Moves for any shape: which bone moves which skin, worked out from the chains; steps for odd numbers of legs; arms that reach.
2. Surfaces as good as the stone, but light enough for a crowd.
3. Such a body as a person in the game: saved, with a portrait, talking without a human mouth. Hugs, dances, sofas and clothes expect a human skeleton (`people/skeleton.js`, `move/rig.js`).
