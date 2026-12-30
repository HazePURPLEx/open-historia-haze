# Small scenes that hold on to people

Branch `worlds/small-scenes-let-go`. Question: does the memory come back when a scene with people is closed?

## What was found and mended
The 31 small moving pictures (`src/SceneMaker/js/small/`) are made once and stay as long as the page does. Each remembered the last two people it was shown with, so that their hands and eyes find each other, and nothing told it when they were gone. With the two came the whole set of people: skins, hair, clothes, about 180 MB. Another small picture held another set.

- `alive.js`, `sitting.js`, `moods.js`: each scene has `forget(whose)`. It lets go of these two, and does nothing if it is shown with two others by now. That happens: on his screen the next picture opens before the last is gone.
- `index.js` calls it when another scene has taken its place and when the picture is closed. `start.js` (a small scene as the beginning of one of his own, in the maker) does so too.

## Measured
Open, two small scenes, close, five times in a row, always other scenes, after the browser has cleaned up: held in the program

| | before | after |
|---|---|---|
| after 1, 2, 3, 4, 5 | 195, 377, 558, 757, 956 MB | 14, 15, 15, 16, 17 MB |

It doesn't go away by waiting. On the graphics card everything came back before too.

## Looked at and left as it is
- The large picture of a scene (`player.js`), opened and closed four times: 16 to 18 MB in the program, the card back to 0. Sixteen changes of room and eight other pairs while it is open: it settles.
- All 31 small scenes one after another in one picture: it settles at about 275 MB.

## The pictures, before and after
With a stopped clock and the same chance numbers: `above-him`, `over`, `sofa`, `candle`, `hug`, the first again after the others, and a second picture opened before the first is closed. Nine pairs, the same in every dot.

## Traps
- What is written at the top of a file lives as long as the page. A scene, a tool or a list there must not keep a person, a mesh or a stage.
- `end` is called when the next scene is asked for, while the old one is still in the picture. So people are not let go of there but in `forget`.
- Never tried on a real graphics card or in the Windows program.
