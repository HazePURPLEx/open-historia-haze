# How dear the rooms are (job 22, Claude K, 25 December 2026)

Branch `scenes/rooms-speed`, with `team/scenes` in it. **There is no graphics card here:** the times are of two slow processor cores that also do the painting, one run of each, with nothing kept from an earlier run. Good for comparing one with another, not for how long it takes for him.

## What each room costs

| | Triangles drawn, with shadows and the two of them | Things drawn | One picture, painted here |
|---|---|---|---|
| Living room | 241,520 | 54 | 0.42 s |
| Bedroom | 237,371 | 60 | 0.40 s |
| Café | 253,426 | 76 | 0.40 s |
| Office | 240,682 | 61 | 0.35 s |
| Plain | 165,472 | 22 | 0.25 s |

**The café and the office are no dearer to draw than the old rooms,** the fixtures and the counter included, so their shapes are left as they are: making them lighter would change how they look for nothing he would notice. Two people are most of any room's triangles. To load, `rooms.bin` is 2.3 MB for all of them together, read from his own disk.

## What was dear: going there

Going to a room for the first time stopped the page, in front of dark walls (B-300). Each room has a number of lamps of its own (living 1, bedroom and café 2, office none), and three.js makes everything, the people too, by new programs for each number of lamps, one after another, at the first picture.

| The page stands still, first time there | Before | Now |
|---|---|---|
| Bedroom | 2.7 s | 0.2 s |
| Café | 0.2 s | 0.02 s |
| Office | 0.85 s | 0.01 s |
| Back in the living room | 0.5 s | 0.01 s |

- **Now:** a little after the scene maker has opened, the other rooms are made ready in the background, a few things at a time (`getOthersReady`, `prepare` in `stage.js`). About ten seconds here for all four; the longest the page stops for it was 0.7 s, once at the very beginning, while he is on the first page.
- **If he goes to a room before it is ready** (in the first seconds after opening), the picture stands still till the new one can be shown, light and all: 2.4 s here when it was pressed at once, never more than about four. The buttons go on working. Before, the whole page stood still, and the walls could be dark. Several rooms pressed quickly: the last one counts. One line of `page.js` changed for it (`set_place`).
- Opening takes as long as it did.

![The five places, before and now](before-and-now.jpg)

All five photographed before and after: not one dot differs.

## Weak

- The first 0.7 s stop just after opening could be cut into smaller bits.
- It takes some more of the graphics card's memory for programs (about 130, where it came to about 113 before once every room had been seen). Not measured on a real card.
- A garment of a kind nobody in the scene has worn before still makes its own program when it is put on, as it did.

Nothing in a save, about money or in what the AI is sent. For the notice, if one is wanted: "Going to another room in the scene maker no longer stops in front of dark walls."
