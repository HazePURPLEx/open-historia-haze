/*! Open Historia — the fights of the test page for battles in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { SHIPS } from "../../../src/Game/Space/made/ships/index.js";
import { NAVY, PIRATES } from "../../../src/Game/Space/ships/fleetShips.js";

const duel = (name, pilot, says) => ({ name, says, ours: {}, theirs: { ace: 1 }, lead: "ace", pilots: [pilot] });
export const FIGHTS = {
  hunter: duel("Duel: the Hunter", "hunter", "Gets behind you and stays there. It can't keep it up for long."),
  marksman: duel("Duel: the Marksman", "marksman", "Heavy shells from far off. It must hold still to aim."),
  ambusher: duel("Duel: the Ambusher", "ambusher", "One fast pass out of nowhere, then it is gone again."),
  squad: { name: "Squad", ours: { fighter: 4 }, theirs: { ace: 1, raider: 6 }, lead: "ace" },
  mid: { name: "Battle", ours: { battleship: 1, cruiser: 4, fighter: 14 }, theirs: { battleship: 1, warship: 6, gunboat: 4, raider: 16 }, lead: "battleship", led: "battleship" },
  decks: { name: "Carrier battle", ours: { carrier: 1, cruiser: 3, fighter: 48 }, theirs: { carrier: 1, warship: 4, gunboat: 2, raider: 54 }, lead: "carrier", led: "carrier" },
  big: { name: "Great battle", ours: { flagship: 1, battleship: 2, carrier: 1, cruiser: 7, fighter: 50 }, theirs: { flagship: 1, battleship: 3, carrier: 1, warship: 9, gunboat: 4, raider: 56 }, lead: "flagship", led: "flagship" },
  huge: { name: "Huge battle", ours: { flagship: 2, battleship: 6, carrier: 3, cruiser: 16, fighter: 110 }, theirs: { flagship: 2, battleship: 7, carrier: 3, warship: 21, gunboat: 10, raider: 124 }, lead: "flagship", led: "flagship" },
  swat: { name: "Far stronger: one ship", says: "Your fleet against one battleship two ages ahead of you. Run while you can.", ours: { cruiser: 4, fighter: 12 }, theirs: { battleship: 1 }, lead: "battleship", led: "cruiser", ages: [1, 3] },
  future: { name: "Far stronger: you", says: "You and one battleship, two ages ahead of 50 pirates who won't run.", ours: { battleship: 1 }, theirs: { warship: 12, gunboat: 8, raider: 30 }, lead: "", led: "battleship", ages: [3, 1], stands: true },
  hurn: { name: "Hurn fleet", says: "Three great ships of the Hurn and twelve small ones against your four cruisers.", ours: { cruiser: 4, fighter: 14 }, theirs: { warship: 3, raider: 12 }, lead: "warship", led: "cruiser", them: { party: "other:hurn", name: "Hurn", looks: { warship: "hurn/great", raider: "hurn/police" }, fire: [1, 0.42, 0.14], mark: [0.24, 0.09, 0.03] } },
  liss: { name: "Liss fleet", says: "Three great ships of the Liss and twelve small ones against your four cruisers.", ours: { cruiser: 4, fighter: 14 }, theirs: { warship: 3, raider: 12 }, lead: "warship", led: "cruiser", them: { party: "other:liss", name: "Liss", looks: { warship: "liss/great", raider: "liss/police" }, fire: [0.3, 1, 0.92], mark: [0.04, 0.26, 0.24] } },
  green: { name: "Green Liss fleet", says: "Three great ships of the green Liss and twelve small ones against your four cruisers.", ours: { cruiser: 4, fighter: 14 }, theirs: { warship: 3, raider: 12 }, lead: "warship", led: "cruiser", them: { party: "other:green-liss", name: "Green Liss", looks: { warship: "green-liss/great", raider: "green-liss/police" }, fire: [0.55, 1, 0.35], mark: [0.1, 0.26, 0.05] } },
  violet: { name: "Violet Liss fleet", says: "Three great ships of the violet Liss and twelve small ones against your four cruisers.", ours: { cruiser: 4, fighter: 14 }, theirs: { warship: 3, raider: 12 }, lead: "warship", led: "cruiser", them: { party: "other:violet-liss", name: "Violet Liss", looks: { warship: "violet-liss/great", raider: "violet-liss/police" }, fire: [0.68, 0.35, 1], mark: [0.19, 0.07, 0.34] } },
};
/** The two sides of one of them, as battle/scene.js takes them. */
export const sidesOf = ({ ours, theirs, lead, led = "", pilots, ages = [1, 1], stands = false, them = {} }) => [{ party: "you", age: ages[0], name: "First Fleet", ships: ours, lead: led, looks: { flagship: NAVY.flagship, cruiser: NAVY.cruiser, fighter: NAVY.fighter }, mends: true, fire: [0.42, 0.7, 1], mark: [0.09, 0.2, 0.46] }, { party: "other:band", name: "Pirates", ships: theirs, lead, pilots, age: ages[1], stands, looks: { battleship: "battleship-worn", carrier: "carrier-worn" }, fire: [1, 0.36, 0.1], mark: [0.42, 0.07, 0.03], ...them }];
/** The files its ships come out of. */
export const filesOf = () => [...Object.values(NAVY), ...Object.values(PIRATES)];
/** Those of its ships that are shaped in the engine, and their guns. */
export const madeOf = (fight) => [...new Set(sidesOf(fight).flatMap(({ looks }) => Object.values(looks)).filter((key) => SHIPS[key]).flatMap((key) => [key, ...Object.values(SHIPS[key].arms || {})]))];
