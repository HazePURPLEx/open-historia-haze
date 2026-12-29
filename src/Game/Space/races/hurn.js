/*! Open Historia — how the Hurn look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Two found bodies (found.js), and what makes one of them another: how tall, how worn the iron, how much fire shows, which plates a woman wears, and whether he carries his axe.
// `hurnLook(drawn, name, nth)` is who somebody of that name is, always the same; the lords have looks of their own. All of them are grown up.
import { chance } from "../../../SceneMaker/js/people/anybody.js";

const LORDS = Object.freeze({
  Drovhan: Object.freeze({ key: "hurn-man", how: Object.freeze({ tall: 1.02, fire: 3.4, colour: "#ff6a1f", dull: 0, faces: -0.55 }) }),
  Yskarra: Object.freeze({ key: "hurn-woman", how: Object.freeze({ tall: 1, fire: 2.2, colour: "#ff6a1f", dull: 0 }) }),
});
const PLATES = Object.freeze([[], ["shoulderL"], ["hip"], ["shoulder", "fore"], ["shoulder"]]);
export const hurnLook = (drawn, name, nth = -1) => {
  if (LORDS[name]) return LORDS[name]; const go = chance(`hurn ${drawn} ${name}`), n = nth >= 0 ? nth : Math.floor(go() * 60), her = drawn === "her";
  return { key: her ? "hurn-woman" : "hurn-man", how: { tall: 0.9 + 0.1 * go(), fire: 0.7 + 1.1 * go(), colour: "#ff6a1f", faces: her ? 0 : -0.55, dull: 0.35 + 0.6 * ((n * 0.37) % 1), seconds: go() * 6, without: her ? PLATES[n % PLATES.length] : ["man-held"] } };
};
