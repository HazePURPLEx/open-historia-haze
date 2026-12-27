# The one map: step 1 of "Space design"

Started 27 December 2026, on the owner's word: the zoom goes into the game as it is in the trial, **in place of today's Space, not
as another system**, and it must be easy for the economy (step 2) to plug into. Test version only. Steps 2 to 7 wait for his yes.
The plan: the "Space design" document. The trial he liked: branch `space/zoom-trial`. Branch for this: `space/one-map` (the test
version `5279f2676`, the slower pace `efbe1b5bd`, and the zoom's own files in `src/Game/Space/zoom/`).

**Done means:** a new game reaches all five levels on the first day; everything that could be done on an old view can be done on this
one; no old view, and no way to one, is left; older saves open; it was played in Firefox.

## How it hangs together

`SpaceMap.jsx` (G) is the one screen. It holds the zoom (`zoom/zoomView.js`), the bar of levels, and **one card at the right**, which
changes with where he is. It takes the place of `SpaceScreen.jsx`'s planets, near stars, colony page and world page, and of the
galaxy's map mode. Research, the countries and the fleets open over or beside it as they do now.

Where he is, `at`: `{ level, region, star, place, spot, colony, page, pick }`

- `level`: 0 the ground, 1 a world, 2 a star and its worlds, 3 the near stars, 4 the galaxy
- `region`: 1 to 480 · `star`: `sun`, or a key `starNamed` knows · `place`: a key `placeAt` knows · `spot`: an id from `spotsOn(place)` · `colony`: an id

Every card is given `{ world, player, when, said, at, go, map, onTree, onOthers, close }`:

- `go(to)`: moves the map to `to`, any part of `at` (`go({ colony })`, `go({ place: "mars" })`, `go({ star })`, `go({ region, level: 4 })`, `go({ page: "fleets", pick })`).
- `map.ground({ plots, free, pick, towers, onPick })`: what stands on the ground he is over, and what a press on it does.
- `map.road(plan)`: the road of a flight he is thinking of, or `null`.

A card draws no map, has no close button of its own and no heading for the place: `SpaceMap` has those.

## Who does what

Everybody starts from `space/one-map`, works on their own thread's branch, and touches only their own files; anything else is asked of
G. Write no screen that would stand beside an old one. Small, plain, in the repository's own style.

### A. Places to land, and the ground (thread "Build space colonies in 3D")

- `spotsOn(place)` gives **several spots on every solid world**, made from the world's own key and heights (`zoom/madeMaps.js`), always the
  same ones: `{ id, site, good, named, lng, lat }`. More on a larger world (about 4 to 14). Mars and the Moon keep their 14 real ones.
  Each with its own ground: the seed, and what is near it (an ice cap, a canyon, a crater, a shore) should show in `ground/scene.js`.
  Nothing of them is saved until he settles one. A giant has none; its moons do, where the game has them.
- **Several colonies on one world**, each at a spot of its own. The rows have `site`, `spot` and `good` already; look for every place that
  takes the first colony of a world for the only one (`colonyIn`, `asColony`, fleets' `carry`, `there.js`, green, choices). An Ark can be
  sent to a spot. A colony from an older save stays where it is.
- `ColonyCard.jsx` from `ColonyPage.jsx`, and `WorldCard.jsx` from `WorldPage.jsx`, `PlaceCard.jsx`, `Bases.jsx`: cards as above. The world's card lists its
  spots, with what each is good for, and his colonies. `NovaPage.jsx` likewise. The pages themselves go.
- `spotsSeen(world, place, date)`: what is drawn on the globe: his colonies with how large they are (their lights), bases of his and of countries, free spots.

### B. The galaxy's part (thread "Build the galaxy map")

- `GalaxyCard.jsx` and `RegionCard.jsx` out of `Galaxy.jsx`: cards as above. The old map mode goes: `Galaxy.jsx`, `galaxyOpen` as a mode in `PoliticalMap/store.js`,
  the Galaxy button. The map bar has **one Space button**. "The game opens on the galaxy" opens Space at level 4. A save or setting left on the
  old mode opens as Political. The galaxy may be looked at from the first day; settling it still has to be earned.
- `galaxyMarks(world, date)`: what has a name there: `[{ key, name, says, x, y, his, from, to }]` (`from`, `to`: how far off he sees it, in light years), his regions with how
  full they are, the great places.
- The made stars between the named ones (`zoom/levels.js` `starsOfSquare`) become real places: G does this in `farStars.js`; leave that file.

### C. Ships and roads (thread "Build space settling and ships")

- `zoom/shipsOn.js`: his fleets, his craft, the countries' ships where today's view shows them, their roads, a flight he is thinking of, and star gates,
  drawn over the zoom at levels 1 to 4. `createShipsOn(canvas, { onPick })` → `{ show({ world, player, date, plan, pick }), draw({ view, W, H, seenAt, spotOf, seconds }), at(x, y), destroy }`.
  `spotOf(key)` gives where a place, a star or a region is on the zoom's ground (light years), or `null` where it isn't in this picture.
  Take it from `skyScene.js` and `stars/chartView.js`; those two go once nothing asks for them.
- `Fleets.jsx`, `OverviewCard.jsx`, `stars/NearStars.jsx`'s cards become cards as above (`NearStarsCard` → `StarsCard.jsx`, `StarCard.jsx`). `FleetsOver.jsx` and `OrbitsOver.jsx` on the Earth's own map stay.

### D. The four lines as lists, the flat Moon and Mars, and the lighter setting (thread "Build the space technology tree")

- `runtime/space/age/lines.js`: the four lines and four stages as lists (names as in "Space design"), `richOf(place)`: how good a place is at each line, by one rule for
  every kind of world, and `barsAt(world, key, date)`, which gives `null` until step 2 is in. The map draws a bar for each line in the list where `barsAt` gives something,
  and nothing where it gives `null`: **no made-up number is ever shown**. A test adds a line and a stage and opens an older save.
- The flat Moon and Mars go: `mapBody.js`, `MoonLayer.jsx`, `moonView`, their buttons and searches, "See the ground there". What was only to be done there (bases of countries,
  a click on a base) moves to the world's card and the globe (A gives `spotsSeen`). Whoever called `setMapBody` calls `openSpace` instead.
- A lighter setting for slower computers, in the game's settings beside Reduce motion and by itself when it runs slowly: a coarser picture, fewer stars, no turning by itself.
- The update notice's space pages, and every line in the game that sends him to a page that is gone.

### G

`SpaceMap.jsx`, `zoomView.js`, `levels.js`, `sky.js`, `openSpace.js`, `SpaceHost.jsx`, `space.css`, joining, and playing it.

## When one is ready

Run your own tests, `src/runtime/i18nCatalog.test.js` and `src/noGradients.test.js`, write what is left in this folder as `one-map-<letter>.md`, push, and
tell G the commit. Hand over parts as they stand by themselves; don't wait for all of it.
