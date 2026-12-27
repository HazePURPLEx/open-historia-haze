# The one map, part A: the regions, the ground and the cards of a world

Branch `space/one-map-a`, on `space/one-map` `be6adf22e` with part C's `f945addd5` joined in. Test version only. 27 December 2026.

## What is there

- `runtime/space/age/lands.js`: the lands of every world. Mars has 32 real ones with borders, cut from its measured heights (`scripts/space-age/make-mars-lands.mjs`,
  which asks for heights alone and so can cut any other world). Every other solid world has 4 to 14 places to come down, with no borders yet.
- `runtime/space/age/settled.js`: who is in each land: `spotsSeen` for the globe, `holderOf`, `homeAt`, `freeLands`. The Vault has a row of its own there (`vault: true`), for him alone.
- Several colonies on one world, one in a land. An Ark or a base goes to the land he picks. What was there before lands is found by where it stands, and keeps its ground.
- `ColonyCard.jsx`, `WorldCard.jsx` (any world), `LandCard.jsx` (one region, and the list of them), `NovaCard.jsx`, and `Bases.jsx`, `GreenCard.jsx` as parts of them.
  `ColonyPage`, `WorldPage`, `PlaceCard` and `NovaPage` are gone, so `SpaceScreen.jsx` doesn't build any more: it goes when `SpaceMap.jsx` comes.
- `ground/near.js`: what lies beside a region's middle is on its ground, in 3D and from above: an ice cap (it melts as the world warms), a great crater, a canyon
  (a river, later), a mountain, a shore or open land. By the region's own seed, so no two are the same. The plots stay level and dry.
- `useWorldBars.js`: a world's four numbers for drawing it, playing from how he last saw it to today. For the map.

## To plug in

- Level 0 and 1: `at.colony` set, `ColonyCard`; else `EarthCard` for `orbit`; else `WorldCard`. With `at.spot` the last is that region's card, so the heading is then the region's name.
- `at.pick` on a colony is a district to begin with (`go({ colony, pick: "air" })`); on a world, one of his craft.
- `map.ground` is given `{ seed, near, plots, free, pick, towers, onPick }`, or `{ shore, … }` for one of the three places on Nova Prime, or `null` once the card is gone.
  **Use its `seed`**: a colony from an older save keeps the ground it had. For a region with no colony in it, `landGround(place, spot)`
  (lands.js) gives the same two. Both go to `createGround`, or to `GroundFlat` where there is no 3D.
- Coming down, end at the tilt `LOOKS[near]?.tilt` (near.js) where there is one, or a mountain's top is out of the picture.
- `map.again()` plays a world from the day it was found and `map.playing` says that it does ("See it from the beginning"). Without `again` that button isn't there.
- `map` and its functions stay the same from one drawing to the next.
- Going back to a world lets go of what was picked: `go({ spot: "" })`, `go({ colony: "", level: 1 })`.

## Checked

Every card on a page of its own in Chromium at 1366x768, with a stand-in for the map: a new player with nothing, and one with everything found. A base built in a region, a region settled
by an Ark, people brought to a colony, a district put on a base, the road shown and put away, the way from "Making it green" to a colony's Air works.

## Left

- Not tried in the game itself, in Firefox, or on an older save's screen: there is no `SpaceMap.jsx` yet.
- "Ships land: Jezero Crater" on Mars is where the rockets he hires come down. A base goes where he picks.
- From straight above, a canyon or a crater is only at the upper edge of the picture.
- Laying out a ground with something beside it takes about a third longer (0.6 s against 0.45 s here), a little at a time as before.
- Of the places on the Sun's other worlds, most positions were looked up; Venus, Ceres, Callisto and a few others were not. Near enough for a map.
- `world.test.js` "every world fetches maps that are there" fails with and without this.
