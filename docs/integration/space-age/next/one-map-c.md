# The one map, part C: what flies, and its cards

Branch `claude/project-thread-dikidj`, on `space/one-map` `be6adf22e`. Test version only. Written 27 December 2026.

## What is there

- `zoom/shipsOn.js`: his fleets, craft, supplies, satellites and stations (and the two stations that aren't his), their roads, a flight he is thinking of,
  the star gates, and a gold ring round each star where people of his live. One flat canvas over the zoom, at levels 1 to 4. Everything has one spot on the
  zoom's ground, so a road to a star runs from the world it left. Fleets too close together to be told apart are one ship with "4 fleets".
  A fleet he has picked flies in formation before its world, and is seen to set off when it is sent.
- `Fleets.jsx`, `OverviewCard.jsx`, `stars/StarsCard.jsx`, `stars/StarCard.jsx`: cards as the page has them.
- `stars/SendHere.jsx`: which fleet to send to a world, and what for. **Any world's card can use it**, the Sun's planets too: `<SendHere place world player when said go map />`.
  A star's card has a row for each of its worlds and a press goes there; what the world is like, `SendHere` and going there himself are on the world's own card (A).
- `stars/Gate.jsx`: the gate of a star. The Sun's is on the overview's card once Star Gates are found.
- `theirWay.js`: `whereFleet` (the part of `at` a fleet is looked at from), `flightOf` and `useRoad` (its road on the map while its order is being chosen).

## To plug in

- `spotOf(key)` gives `size` (light years) as well for the worlds of the star he is at, and always something for `sun`.
- `press(x, y)` is asked before the zoom's own press; `onPick` gives `{ fleet }`, `{ fleets }`, `{ craft }` or `{ base }`. `covers()` goes into the zoom's `covered`.
- `map` must stay the same object from one drawing to the next, or a road is put away and shown again each time.
- Level 2 at the Sun is `OverviewCard`, at any other star `StarCard`, level 3 `StarsCard`. The Earth's place is `orbit`, as `placeAt` has it.

## Checked

Drawn on the zoom in Chromium at 1366x768 and 1920x1080, with a made-up world of seven fleets, four craft and four gates, from one world to the galaxy;
orders given and fleets sent from the cards, their roads on the map. Seven tests of its own.

## Left

- Not tried in the game itself, in Firefox, or on an older save: there is no `SpaceMap.jsx` to open it in yet.
- `SpaceScreen.jsx` can't show the fleets' and overview's cards any more: they are made for `SpaceMap`. When it goes, these go with it: `skyScene.js`,
  `stars/NearStars.jsx`, `stars/chartView.js`, `stars/chart.js` and its test, and the first rules of `stars/stars.css` (`.oh-stars`, `-key`, `-zoom`).
- The Vault's mark on its globe is not drawn here: it stands on the ground, so it belongs with `spotsSeen` (A).
- **To decide.** The near stars can be looked at from the first day now, so "Star Map" in the space tree opens nothing ("The map of the near stars opens").
  And the old chart showed a world nobody has been to as a dark ball; the zoom shows what it looks like, while the card says it isn't known yet.
- Two tests fail on `space/one-map` without this: `noGradients` (`zoomView.js:177`) and `world.test.js` "every world fetches maps that are there".
