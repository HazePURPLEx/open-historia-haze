# Better hair: all 42 hairstyles made anew

**29 December 2026 · Claude Humanoids · branch `looks/better-hair`.** Built on `try/editor` `30a912eda`.

## For the owner
Every hairstyle in the Editor, women's and men's, is made anew: fine single strands, a soft hairline, light and shade, loose ends. The names are the same, so everybody already made keeps their hair. Seen close up, the long styles take more from the computer than before (figures below).

## What changed
- `tools/scene-maker-hair/fine.py`: how the new hair is grown. Hundreds of thin layers with single hairs painted on them, in place of thick locks. `fine_strands.py` paints the hairs.
- `tools/scene-maker-hair/hair.py`, `cuts.py`, `build.py`: small additions for it.
- `public/scene-maker/assets/people/`: the 42 `hair-*.bin` files, and one new picture, `hair-fine.webp` (1.7 MB), fetched with the first such style that is put on.
- `src/SceneMaker/js/people/people.js`: fetches that picture and uses it for these styles.
- `src/SceneMaker/js/page/stills/hair-her.webp`, `hair-him.webp`: the small pictures in the Editor.
- `src/Game/GameUI/updates/notes.js`, `public/lang/catalog-en.json`: the notice.

Nothing was added that was not asked for.

## Pictures
Before and now: [women](women.jpg), [men](men.jpg). With hats, clothes and other heads: [worn](worn.jpg). Lying down, heavy and thin bodies, a hug: [bodies](bodies.jpg).

## Speed
Measured without a graphics card, so only the difference between the two counts. Time to draw one picture:

| Style | Close up, before | Close up, now | Further away, before | Further away, now |
|---|---|---|---|---|
| Soft waves | 3.3 s | 5.3 s | 1.7 s | 1.9 s |
| Seraphina | 3.4 s | 4.9 s | 1.9 s | 2.1 s |

Runs differ by up to about a fifth from one to the next. Tried to make it faster and dropped, as neither helped: a sixth fewer layers, and denser strands. The hair files are 13.6 MB in all, before 9.8 MB.

## Tests
- `npm test`: 17,816 tests, 27 fail. 23 are the known ones (language packs, institution translations). The other four fail in `try/editor` `011d232a1` without this work too: `foundPeople.test.js` (1), `rules.test.js` (2), `skipNights.test.js` (1).
- The build of the game: passes. `hair-fine.webp` is in it.

AI requests: unchanged. Nothing here has to do with the AI.

## Players see
The notice `2026-12-new-hair`.

## Open
- Not measured on a computer with a graphics card.
- The notice was not seen on screen, and the Windows client and Android were not tried.
- The box braids changed least: their ends and the back of the neck.
- New styles, and styles for the alien races, come after this as ideas first.
