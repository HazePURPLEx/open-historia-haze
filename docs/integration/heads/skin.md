# Heads: the skin as a part of its own

**29 December 2026 · the Worlds team's Claude · `worlds/skin-of-its-own`.** It stands on `worlds/real-horns`; `claude/project-thread-smw9wf` and `try/editor` (`93354d2eb`) are merged in.

## For the owner
In the Editor, where a head is mixed, there is a sixth part: **Skin**. The scales and colours of a head that is no human's go on anybody's face, neck, arms and body, women and men. The face underneath stays that person's own. There is no such head in the Editor's list yet, so nothing changes on screen until the first one is added.

## What changed
| | |
|---|---|
| `src/SceneMaker/js/people/skin.js` (new) | Dresses a face in the skin: its colours, lit as the face's own are, and how far the scales stand out at each point. It runs in the worker that mixes the faces |
| `src/SceneMaker/js/people/scales.js` (new) | Draws the scales themselves, the same sums for the face and for the body, laid by the place on the body: they go over the neck without a break |
| `mixed.js`, `mixes.js` | `mix.skin` is another head, of either sex. Every feature is dressed before they are put together, so a human's nose or mouth on a scaly head has its scales now |
| `heads.js`, `materials.js`, `people.js`, `horns.js` | The scales on the head, on shut lids, on the body and round the foot of horns. Skin colours, patterns and make-up go on top as they do on a human |
| `page/heads.js`, `page/tools.js`, `style.css` | The choice. It is there only if some head has a skin to give |
| `tools/scene-maker-heads/mixing/skin.py` (new) | Makes a head's skin in half a minute, one picture for women and one for men (200 KB together). `many.py` then writes its colours into the list (`scaly`) |
| `tools/scene-maker-heads/mixing/scales.py` (new) | Draws the one picture of scales that all share: `scales.webp`, 214 KB, fetched only once somebody wears them |

- A scaly head itself is always put together from its mixing files, or its body would be a human's.
- A head made of `.mix` and shared files needs nothing made anew. `heads.json` and the shared files are as they were.
- Random people and "Surprise me" never get such a skin.

## Tests
- The scene maker, the update notices, the gradients and the words: 835, none fails. The slow head shape tests (`head-shape*.test.js`) were not run: no head's shape changed.
- New ones (`skin.test.js`): whose skin is offered to whom; its files; colours, shadows, eyeballs, lips; a single feature; where two features meet; lids and horns; the dye on face and body; face and body draw the same scales, off unless somebody has them.
- Looked at in Chromium, with a lizard's head put into the list for the trial only: two women and two men from the front, the side and behind; arms; talking, laughing, eyes shut; another skin colour, a pattern, make-up; the lizard with a human's nose, mouth and ears.
- In the Editor run from source: chosen for her and for him, undone, done again, saved, opened again, played. Only looking at it does not count as a change.
- Dressing one picture takes 0.8 seconds on a machine without a graphics card, beside the page and not in it.
- AI requests: unchanged. Nothing here touches what is sent.

## Players see
Nothing yet, so there is no update notice. It comes with the first head that has such a skin.

## Open
- Not checked: the built game and the Windows application, a real graphics card, people far away in the small scenes, extras in the colour of the skin, a head with markings and no scales (there was none to try).
- The trial lizard has faults of its own, with and without this: its mouth opens jagged on one side, its lower teeth show under the chin, and its eyes don't shut all the way. They should be mended before it goes into the list.
