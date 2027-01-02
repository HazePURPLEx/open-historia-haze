/*! Open Historia — made worlds: the settled worlds of the Liss' star, as data © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A proposal: nothing in the game reads this yet. The shape of a row is the one of the plan for colonies (place, owner, name, says, calling, folk, good, since, look, spots, gate); `folk`: [who live there when the game begins, the most it grows to].
// `look`: which works of works.js stand there. `land`: whether one can go down there at first.
const row = (one) => Object.freeze({ owner: "other:liss", gate: true, ...one, folk: Object.freeze(one.folk), spots: Object.freeze(one.spots.map((spot) => Object.freeze(spot))) });
export const LISS_WORLDS = Object.freeze([
  row({ place: "p:r165-3:1", name: "The Sunflowers", says: "Fields of mirrors that gather the light of both suns and send it on as one beam.", calling: "science", folk: [40_000, 200_000], good: "", since: 1480, look: "mirrors", spots: [] }),
  row({ place: "p:r165-3:2", name: "The Nacre Yard", says: "Where the ships of the Liss are built and their fleets come home to.", calling: "factory", folk: [1_200_000, 6_000_000], good: "building", since: 1410, look: "yard", spots: [{ key: "dock", name: "The long dock", land: false }] }),
  row({ place: "p:r165-3:4", name: "Ismere", says: "Quiet towns under glass on the shore of a cold sea.", calling: "farm", folk: [9_000_000, 60_000_000], good: "people", since: 1550, look: "towns", spots: [{ key: "shore", name: "Ismere by the ice", lng: 24, lat: 58, land: true }] }),
  row({ place: "p:r165-3:5", name: "The Drifting Bells", says: "Gatherers that float over the clouds of the giant and drink its gas.", calling: "factory", folk: [300_000, 2_000_000], good: "ships", since: 1620, look: "bells", spots: [{ key: "moon", name: "The harbour on its largest moon", lng: 0, lat: 0, land: false }] }),
]);
