/*! Open Historia — the ships there are to fly, by name © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What each is, as he reads it before he buys one (pilot.js). How it moves and shoots is Game/Space/fly/flight.js's, and what it looks like Game/Space/fly/ships.js's.
export const OWN_SHIPS = Object.freeze(Object.fromEntries([
  ["orionis", "Orionis", "Long, white and quick", "Two fast guns"],
  ["raptor", "Raptor", "A fast fighter", "Two fast guns"],
  ["kestrel", "Kestrel", "Small and quick", "Two fast guns"],
  ["anvil", "Anvil", "Heavy armour, slow to turn", "One big gun that hits hard"],
  ["splinter", "Splinter", "Its blades open to fire", "One steady beam"],
  ["bastion", "Bastion", "A small grey warship", "Missiles that chase what you aim at"],
].map(([key, name, what, gun]) => [key, Object.freeze({ key, name, what, gun })])));
