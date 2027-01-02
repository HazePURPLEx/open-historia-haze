/*! Open Historia — the fight of the trial page for battles seen from above © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { NAVY, PIRATES } from "../../../src/Game/Space/ships/fleetShips.js";
import { SHIPS } from "../../../src/Game/Space/made/ships/index.js";

/** Which heavy weapons each kind of ship of each side has: the first on the right mouse button, the second on Space. */
export const ARMS = [{ battleship: ["giant", "sweep"], cruiser: [["swarm", "well"], ["mine", "tractor"]], carrier: ["drones", "chain"] }, { flagship: ["well"], warship: ["swarm"], gunboat: ["mine"] }];
/** His squad, with the small ship of his own (`stands`: it fights to its last ship), and the pirates. */
export const SIDES = [
  { party: "you", age: 1, name: "Your squad", ships: { battleship: 1, carrier: 1, cruiser: 2, fighter: 1 }, lead: "battleship", stands: true, mends: true, looks: { cruiser: NAVY.cruiser }, fire: [0.42, 0.7, 1], mark: [0.09, 0.2, 0.46] },
  { party: "other:band", age: 1, name: "Pirates", ships: { flagship: 1, warship: 6, gunboat: 6, raider: 16 }, lead: "flagship", looks: {}, fire: [1, 0.36, 0.1], mark: [0.42, 0.07, 0.03] },
];
/** The files those ships come out of (build.mjs copies no others). */
export const FILES = [NAVY.cruiser, ...Object.values(PIRATES)];
export const MADE = ["battleship", "carrier", ...Object.values(SHIPS.battleship?.arms || {}), ...Object.values(SHIPS.carrier?.arms || {})].filter((key) => SHIPS[key]);
