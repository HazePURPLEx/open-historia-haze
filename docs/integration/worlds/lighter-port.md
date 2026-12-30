# The space port and the launch site, lighter

Branch `worlds/lighter-port`, from `try/editor` `38d11ffbb`. The look near by is unchanged.

## What was wrong

About 290 parked cars were drawn with some 7,000 triangles each, however far off he was: 2.1 of the port's 2.5 million triangles, from 20 km as from close by.

## What changed

- `port/scene.js`: the cars have four shapes instead of two, by how far off they are (12, 45 and 140 m), and none is drawn beyond 6 km. From 2.5 km on the large parts of the port are drawn with fewer triangles. From 40 km on nothing of it is drawn.
- `streets/coarse.js`: `coarseSlowly` makes a shape coarser a part at a time. `coarseShape` is the same at once.
- A shape that several cars share is made coarser once, not once for each colour.
- `port/stands.js` takes smaller steps while the port is built.

## Numbers

Thousands of triangles in a picture for the port alone, with three Freighters, at 1280 by 720 or smaller. "With shadows": all of the picture, in one in which the shadows are drawn anew.

| From | Port before | Port now | All with shadows before | now |
|---|---|---|---|---|
| 20 km | 2,479 | 158 | 3,638 | 378 |
| 3 km | 2,478 | 237 | 3,773 | 636 |
| 130 m up | 2,479 | 473 | 4,400 | 1,498 |
| on foot at the cars | 2,673 | 1,054 | 4,804 | 2,467 |

The launch site: 20 km 619 to 155, 3 km 618 to 142, 130 m up 619 to 254, on foot 588 to 222.

Pictures before and after were laid side by side at the cars, at the edge of the field, 130 m up and from 2.7 km: the same to the eye.

## Not done, not tested

- Stops while loading are hardly shorter: building the port itself still has one step of about 170 ms and a few of 50 to 110 ms without a graphics card, 0.65 instead of 0.75 seconds together. Its people (the scene maker's `setShape`, some 200 ms for each of 13) and the graphics card's own preparing cause most of what is left. That isn't changed here.
- No real graphics card was at hand.

## Tests

- `node --test src/Game/Space/streets/*.test.js src/Game/Space/port/*.test.js src/noGradients.test.js`: 31 of 31 pass. The full suite was not run for this.
- AI requests: unchanged, nothing here is near them.

## Players see

No visual change. No notice of its own: the notice of the space port is still to come out.
