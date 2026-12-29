/*! Open Historia — how long every ship really is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One length for each kind of ship, in metres, from nose to tail. Whatever is drawn beside a ship (a pad, somebody on foot, a dock, another ship, a wreck) is drawn by these, so
// that a ship is as large in one view as in the next. A person is 1.8 m.
//
// The ships one flies are modelled in lengths of their own (Game/Space/fly/ships.js), and one of those is METRES long wherever something stands beside the ship. The world under a
// ship in flight is drawn far smaller than that (fly/flight.js), as nothing there is near enough to be measured by it; on the way down the two become one (land/way.js scaleAt).
// The map of space draws a fleet as large as it has to be to be seen, each kind beside the others as here. Pure.
export const METRES = 6.4;
export const SHIP_METRES = Object.freeze({
  // Those one flies.
  orionis: 32, raptor: 14, kestrel: 16, anvil: 23, splinter: 24, bastion: 31,
  // Those of a fleet: beside a Cruiser as public/space-age/ships.bin has them.
  scout: 100, builder: 155, cruiser: 180, freighter: 190, ark: 230, flagship: 315,
  // Those of others, whom he meets in a fight.
  raider: 18, gunboat: 70, warship: 170,
  // The superweapons: far longer than anything else that flies.
  // (A Long Winter is as wide as the world it darkens, a Mirror Shore goes round its star, and an Errant Moon is a moon.)
  sunderer: 7000, rookery: 5000, legion: 3400, comets: 3000, stone: 2800, flare: 3800, dark: 3200, thief: 3600, seed: 2400,
  storm: 6000, knell: 7600, maw: 7000, scythe: 7400, grasp: 6800, hush: 5600,
});
