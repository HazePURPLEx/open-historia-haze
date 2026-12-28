/*! Open Historia — Mars Base in three ages, for the test page for walking © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What walk.js asks of a world: STARTS (the buttons: where he begins, who is about), FIRST (the one it opens with), TITLE, SAID, ASKED, of(key) (what a walk is called) and build({ canvas, start, key }).
import { cityOf } from "../../../src/Game/Space/walk/plan.js";
import { createWalk } from "../../../src/Game/Space/walk/scene.js";
import { createLocks } from "../../../src/Game/Space/walk/locks.js";
import { AGES } from "./cast.js";

const pair = (him, his, her, hers, at, turn) => ({ him: { name: him, age: his }, her: { name: her, age: hers }, at, turn }), alone = (who, name, age, at, turn, family = "") => ({ [who]: { name, age, family }, at, turn });
const EARLY = [pair("Diego Lopez", 38, "Hana Kim", 30, [-6, 46], 10), pair("Marek Wolny", 47, "Amina Yusuf", 41, [12, 22], 70), pair("Jonas Berg", 27, "Rosa Medina", 26, [-30, -4], -40), alone("her", "Ruth Keller", 55, [14, -34], 160)];
// Where he begins, which way the sun stands, and who is about. In 2066 he steps out of his ship; before that he begins under a dome, and goes out in a suit.
export const STARTS = {
  2022: { said: "Glass domes", at: [-8, 53], turn: 12, sun: [44, 215], people: EARLY },
  2028: { said: "More domes", at: [170, -112], turn: 95, sun: [44, 215], people: [pair("Marek Wolny", 53, "Amina Yusuf", 47, [184, -114], 15), pair("Diego Lopez", 44, "Hana Kim", 36, [148, -84], 60), alone("her", "Ruth Keller", 61, [112, -34], 200), pair("Jonas Berg", 33, "Rosa Medina", 32, [30, -14], -40)] },
  2066: { said: "Open sky", at: [331, -197], turn: -136, sun: [40, 140], ship: { at: [315, 2.6, -182], turn: -150 }, people: [pair("Alex Reed", 34, "Mei Chen", 38, [322, -190], 100), pair("Omar Diallo", 41, "Ines Costa", 33, [262, -152], 100), pair("Kofi Mensah", 44, "Yara Haddad", 35, [234, -101], -20), alone("her", "Lena Bauer", 52, [176, -92], 60), pair("Tomas Novak", 44, "Sofia Larsen", 36, [110, -60], 10), alone("him", "Victor Lind", 61, [62, -30], 80), alone("her", "Priya Patel", 36, [43, 41], 40, "mideast"), pair("Jonas Berg", 29, "Aiko Tanaka", 31, [-6, 46], 100)] },
};
export const FIRST = "2066", ASKED = "The year", FOLK = {}, of = (key) => `in ${key}`;
export const build = ({ canvas, start, key }) => { const city = cityOf(AGES[key]), [x, z] = start.at; return { walk: createWalk({ canvas, city, eye: { x, z }, sun: start.sun }), locks: createLocks(city, { x, z }) }; };
