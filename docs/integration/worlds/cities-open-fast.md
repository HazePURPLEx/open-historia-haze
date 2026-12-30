# The alien cities open sooner

Measured with Windows' own shader compiler (`scripts/space-age/windows-shaders/`, or the same tool in the pull request for the rose lakes), without a graphics card. Seconds for all the fragment shaders of one city, one after the other:

| City | Before | After |
|---|---|---|
| green Liss | 99 | 12 |
| Ouranth | 79 | 8 |
| Naiun | 53 | 6 |
| Hurn | 50 | 10 |
| Ordin | 49 | 3 |
| Velune | 34 | 3 |
| Kessari | 20 | 3 |

- **Why:** `walk/stuff.js` put all twenty materials of a colony of people (rooms behind windows, shops, adverts) into every city's material, though no city draws with them. `extra.uses` now says which of them a place needs: `[]` for none. Left out, it is all of them, so a colony is as it was. `plain: true` (pull request 90) is the same as naming all but the windows.
- `cities/uses.test.js` builds each city's nets and checks that everything they are made of is in its material. Whoever gives a city something new of `KIND` adds it to `uses` in its `look.js`.
- **Beside the game:** `inCity.js` `ready()` has the graphics card make everything before the first picture, and the game goes on meanwhile. For the Kessari's and the Hurn's cities, where night falls, what they are drawn with in the evening and by night is made while he already walks, or the picture would stand still at dusk.
- **The Hurn's walls:** a fetched model keeps its points among other numbers (interleaved). `solid()` took the raw row for points, so the red tree and the two stones became huge crossed triangles: 129 of 132 seconds of opening went into them, and what stopped him stood in the wrong place. `guests.js` `pointsOf` reads them out.
- **A stop every second:** on foot an hour takes a minute, so the light of the sky is worked out every second in the Kessari's and the Hurn's cities, and every twelve in a colony. Each time three.js's tool for it was thrown away with its shaders, and Windows made them anew (0.3 s). `walk/around.js` keeps it.

Before and after are the same picture, point for point, in all seven cities (`calm`, two places, two ways each).

**Not tested:** a real graphics card, the Windows application.
