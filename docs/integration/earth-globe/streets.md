# Cities and streets on the Earth: handover

**29 December 2026.** Nothing of this is in the game yet. The globe and the landing are, on `claude/project-thread-1wnhld`; whoever builds the cities starts from there. Read [landing.md](landing.md) first.

## What is wanted
One unbroken way from space down to a real city: its real houses at their real places, its streets, squares and parks, and walking between the houses. No loading screen. The look of the street in the pictures here (`streets/`) is settled, cars and ground included.

## What there is
- `streets/trial/`: the code that drew the pictures. It ran by itself, beside the game, with data prepared by Python before. It is a source to take from, not a part to switch on: London only, flat ground, one view.
  - `osm.py`: fetches the pieces of the street map. `city.py`: houses and lines in metres, and a picture of what each spot of ground is (road, pavement, grass, wood, water). `prep.py`: trees, river banks, plots.
  - `page/city.js`: walls, windows, flat, pitched and mansard roofs, chimneys, bridges. `page/groundlook.js`: asphalt, kerbs, lines, paving, lawn. `page/street.js`: one street close up. `page/cast.js`: people in it. `page/signs.js`: what is written over the picture.
  - `shoot.mjs` serves it and takes the pictures; the paths in it are those of the machine it ran on and have to be changed. Its imports point at a folder `land/`, a copy of this repository, and at `/tex/`, the prepared data. The data is not here; the three scripts make it again.
- `src/Game/Space/walk/vehicles.js`: the cars, buses and taxis, in the repository already and used by nothing yet.
- `src/Game/Space/walk/stuff.js` and `shapes.js`: walls with windows and rooms behind them, as the cities on other worlds have.

## How it could go on (a proposal, nothing built)
1. A reader for the map's pieces, in the ground's worker (`open/worker.js`), for the pieces round him at zoom 14. They are vector tiles; `@mapbox/vector-tile` and `pbf` come with `maplibre-gl`. In the middle of London a piece is about 600 kB. Ask `https://tiles.openfreemap.org/planet` for the address first, it changes every week; the Atlas map does so (`src/Game/Map/atlas/host/source.js`).
2. Houses: `render_height`, `render_min_height`, `colour`, and leave out those with `hide_3d`. Near him in full, further off as plain boxes, beyond a few kilometres not at all. All of London in full is about ten million triangles, too many.
3. Streets as a picture of distances laid over the ground (`open/scene.js` `openStuff`), so that they follow its hills. Strips of road laid on top would sink into it or float.
4. The ground is 38 m from point to point, so a house stands on a slope: take the lowest ground under it for its foot.
5. `land/lie.js` `stands` and `ground` for roofs, `land/scene.js` `apart` for walls when walking, `keepOff` so that no tree or stone stands in a house or on a road. The map's own woods and parks can take the place of the made-up clearings (`open/real.js` `woodedAt`).
6. Lamps and lit windows by night.
7. Without the internet: no houses, and it must say nothing false.

## Licences and credits
- **Streets and houses:** OpenStreetMap, under the ODbL. It may be used in a game that is sold. It has to be credited where players can see it: "© OpenStreetMap contributors". If the data itself is shipped with the game, changed, that data must be shared under the same licence. Fetching it while playing avoids that.
- **Who serves it:** OpenFreeMap, free, commercial use too, no key, no promise that it stays up. Credit: "OpenFreeMap © OpenMapTiles, data from OpenStreetMap". The Atlas shows its credits in `src/Game/Map/atlas/host/AtlasCredits.jsx`.
- **Heights:** Terrain Tiles; the list to credit is at https://github.com/tilezen/joerd/blob/master/docs/attribution.md
- **Satellite colours:** "Contains modified Copernicus Sentinel data" with the year.
- The three pictures in `streets/` show London from OpenStreetMap data: © OpenStreetMap contributors.

## Traps
- Many towns have no heights in the map: their houses all come out 5 m high.
- The outline of a tower says nothing of its shape. In the trial the Shard and the Gherkin were made by hand.
- `open/scene.js` changes the text of `walk/groundLook.js` by exact match; `open/scene.test.js` tells you if it breaks.
- A key called `real` or `seen` on a variable called `world` trips `src/multiplayer/host/projection.test.js`.
- `crew.js`: a finished piece must stay "going" until it is taken, or it is made over and over.
- Everything is counted from a point that moves along with him (`land/way.js` `siteOn`): keep houses in the globe's own measure, as the pieces of ground are, and set them down anew when it moves.
- Nothing under `src/runtime` may import drawing code. No gradients, no purple.
- To see a place as after landing, in about a minute: `node scripts/space-age/land-test/build.mjs <folder>`.

## Pictures
![London from above](streets/london.jpg)
![A street](streets/street.jpg)
![The same street with the settled cars and ground](streets/street-settled.jpg)
