# Better hair: sixteen new hairstyles

**29 December 2026 · Claude Humanoids · branch `looks/new-hair`.** Built on `looks/better-hair`, with `try/editor` `80b65511f` in it.

## For the owner
Sixteen new hairstyles in the Editor. Nine for this world: wild high ponytail, flipped-out layers, very long and rolled back, shaggy mullet, short locs, long locs, cornrows and a bun, one side shaved, and a knot with shaved sides. Seven for other worlds, each for women and for men: Crystal crown, Living vines, Tide, Ember mane, Tendrils, Feather crest and Star veil. Nobody who has a look already is given one of them: they are chosen by hand only.

## What changed
- `tools/scene-maker-hair/fine.py`: the recipes. Five of them follow the shape of the owner's own models (CC0); the hair itself is grown anew, nothing of the models is in the game.
- `src/SceneMaker/js/people/jewels.js` (new): gems, chains, ribbons, leaves, blossoms and rings that a style carries. They sit on the head, keep their own colours, and what is inside a hat isn't drawn.
- `src/SceneMaker/js/people/materials.js`: light in the hair itself (`glow`): towards the ends, in some hairs, or as small stars.
- `src/SceneMaker/js/people/people.js`: hangs the ornaments on and passes the light on.
- `src/SceneMaker/js/people/round.js`: styles made of round ropes (`ropes`) are left as they are.
- `src/SceneMaker/js/people/names.js`: the styles, marked as chosen by hand only (`late`), so what the AI is told and whom a name makes stay as they were.
- `src/SceneMaker/js/people/anybody.test.js`: expected every style to be somebody's by name; now every style but those chosen by hand, and it checks that nobody gets one of these. `jewels.test.js` is new.
- 27 files of hair, the small pictures in the Editor, and the second part of the notice `2026-12-new-hair`.

Nothing was added that was not asked for.

## Pictures
[Women](new-hair-women.jpg), [men](new-hair-men.jpg), [lying down, a heavy body, a hug](new-hair-bodies.jpg).

## Tests
- `node --test "src/SceneMaker/js/**/*.test.js"`: 829 of 829 pass. The notice, text and first look tests: 32 of 32.
- The whole suite was not run again for this part; it was for the first (see README.md).
- The build of the game passes.

AI requests: unchanged. The new styles are not in any list the AI is sent.

## Open
- Not tried on a computer with a graphics card, in the Windows client or on Android. The notice was not seen on screen.
- Ornaments stay on the head and do not swing.
- The ribbons of the Crystal crown can cross the big curls when she lies down.
