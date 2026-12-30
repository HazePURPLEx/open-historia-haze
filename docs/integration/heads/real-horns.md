# Real horns among the Extras

In the Editor, under Extras, there is a new kind: **Ridged horn**. It is cut off a finished model instead of being made by code, so it has real grooves and wear. It goes on anybody, on every head and on the body, in any colour, with the same sliders and places as the other extras. The horns made by code are as they were.

## What is where

| | |
|---|---|
| `tools/scene-maker-parts/horn.py` | Cuts a horn off a model, makes it light (5,353 triangles from 66,000), paints its two pictures and writes its files. A quarter of a minute. Another horn is another row in `ROWS`, and another kind in `parts.js` |
| `public/scene-maker/assets/people/part.ridged*` | Its shape and its two pictures, 235 KB together. Fetched only once somebody wears it |
| `src/SceneMaker/js/parts/real.js` | Bending and stretching it, how deep it stands in the skin, how the skin rises round it, and what it is drawn with |
| `src/SceneMaker/js/parts/parts.js` | The kind (`real: true`), where it stands, and who waits for it: `set` gives a promise where something has to be fetched first |
| `src/SceneMaker/js/people/people.js` | `part(key)` and `partNow(key)`: the files, fetched once and kept |

## How it sits on a head

- It is set on the skin that is really there, whatever head it is, and goes as deep as its whole foot needs. No edge of it shows.
- At its foot horn and skin go over into each other: the grooves run out, it is darker and rougher, and its edge is uneven.
- The skin of the head rises a little round it (at most 13 mm). Eyes, mouth and ears stay where they are. Under hair it rises by 3 mm only, or it came through between the strands. When the horn is taken off, the head is as it was, to the last number.
- On the body and on the plain face without a head of its own the skin does not rise; there less of the foot is skin.
- Its picture holds only how light each point is beside the rest. The colour is the one chosen, so black, bone and red all keep their grooves.

## Which way it curls

It was cut from a temple, so by itself it curls to the side. On the forehead, the crown, the ears, the cheeks, the chin, the nape and the upper back it is turned by 110 degrees first (`BACK` in `parts.js`), so that a pair curls back or up. Before that, a pair on the forehead crossed before the eyes and one on the crown curled into the skull. On the forehead its foot also stands 16 mm higher and 8 mm further out, as it is wider than the other horns. Where somebody pressed a place themselves nothing is turned.

## Tried

- `real.test.js`: the files; bending at both ends of every slider; on a woman's and a man's head each foot wholly in the skin and the rest out of it; the skin back as it was; eyes and mouth unmoved; every place; fetched late, not at all, or after the person has gone.
- `describe.test.js`: what is sent to an AI when it describes somebody is the same, letter by letter, with and without the new kind.
- Drawn and looked at: two women and a man, bald and in ten hairstyles, two hats, every slider at its ends, seven places, a lizard's head, the plain face, a mouth open in talk.
- In the Editor from source: chosen, a slider drawn along (about a tenth of a second for each step on a machine without a graphics card), moved, undone, played in a dance, saved, the page closed, opened again.

## Not tried

The built game and the Windows app; a real graphics card; horns on a limb that was put on.

## Known

- At size 3 a pair is larger than the head and the two feet meet over the forehead.
- With a hat they come through it, as the other horns do.
- On very short, painted-on hair a little skin shows at the foot.
