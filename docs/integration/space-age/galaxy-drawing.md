# How the galaxy map is drawn at each distance

**27 December 2026 · Helper Four.** For whoever joins the space maps into one. All of it is in `src/Game/Space/galaxy/view.js`; the names over it are given by `galaxy/galaxyMarks.js` and put there by the zoom (`src/Game/Space/zoom/`); where things are is in `src/runtime/space/age/galaxyShape.js` and `farStars.js`.

## The rule
**Everything lies on one flat ground, in light years, with the galaxy's centre at 0, 0.** Nothing has a height, and nothing is fixed to the screen. So one point of the map keeps to one place under everything else, at every zoom. Height is only painted: a star's is turned into how far back it would be seen (`laid`).

**Since the one map (27 December, later):** the galaxy's own map mode is gone. `view.js` draws one picture when the zoom asks (`hold`), and hears no mouse. What follows on moving is the zoom's to keep.

The view is `{ x, y, far }`: the spot in the middle, and how many light years off it is looked at from, always at a slant of 44 degrees with a 32 degree lens. The zoom shows it from 260 light years off, clear at 2,600, to whatever shows the whole galaxy (about 60,000 to 420,000).

## What is drawn, from the ground up

| | What | Seen at `far` |
|---|---|---|
| Faintest stars | 3,600, round the galaxy and past its edge | always |
| Clouds | one picture of the arms, dust and bar, painted once (3,072 across, 2,048 on weak cards), with finer noise laid on it as he comes closer | always, dimmer close to |
| Stars | 130,000, thick where the arms are | always, a little larger close to |
| Fine stars, wide | squares 5,486 across laid round where he looks, 900 stars each | from 28,800, whole at 16,800 |
| Fine stars, close | squares 1,371 across, 900 each | from 7,200, whole at 4,200 |
| His regions | gold by how full, with 70 lights each | always |
| Region edges | thin lines | always |
| Great places | a ring and a name | always |
| A region's 12 named stars | the region in the middle of the view | from 14,500, clear at 10,500 |
| His fleets | a gold square and a name | always |

## How it moves
- The wheel moves `aim`; the picture follows it, 85 thousandths of a second behind. The middle goes in step with the distance, so the spot under the mouse stays under it all the way.
- A picture that comes late moves the map no further than any other, so a slow moment is never a jump.
- Names are put on their places by hand, once a picture. **They must have no CSS transition:** every button in the game has one of 0.16 seconds (`src/styles.css`), and that is what made the names trail behind their stars.

## Mended on 27 December
- Names trailed by up to 705 pixels in fast scrolling, in Firefox 162. Now none do, in any picture.
- Of the small stars that should still be in the picture after one step of zoom, 19 in 100 were where the map said; now 96 in 100 are. The rest are fine stars fading in or out.
- The spot under the mouse keeps to within one light year from 82,000 light years off down to 4,600, and back out.

## Mended in the one map, 27 December, evening
- Closer than 700 light years only the light of the galaxy is left behind him: its stars and lines go out between 1,400 and 700, as from there on they would stay where they are on the screen while all else grows.
- Scrolling in high above keeps to the spot under the mouse in every picture, and not only once it has come to rest (`line` in `zoomView.js`).
- About twenty made stars are named at every distance between the near stars and a region's own twelve, and stay in the picture on the way in.
- A star of a kind the map had no size for (Van Maanen's) wasn't drawn, and its name was left lying over others.
