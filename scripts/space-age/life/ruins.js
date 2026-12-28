/*! Open Historia — ruins on other worlds: a trial © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A TRIAL FOR A DESIGN. Nothing in the game uses this file. What it is for: docs/integration/space-age/next/life.md.
// Ruins lie on worlds with nothing green on them, thick towards the middle of the galaxy and thin out where the Sun is. From the world alone, so nothing of it is kept but what he has searched.
import { SUN } from "../../../src/runtime/space/age/galaxyShape.js";
import { starNamed } from "../../../src/runtime/space/age/stars.js";
import { diceFor } from "../../../src/runtime/space/age/life.js";

export const RUINS = Object.freeze({
  middle: 25, sun: 2, // of a hundred such worlds: how many have ruins at the middle of the galaxy, and as far out as the Sun; none past twice as far
  tells: 12, // how many he has searched when he knows who built the Ordin, and that a part of them is in us
});
const LEFT = ["A town with its doors standing open, and sand in every room", "A road that begins nowhere and ends at a cliff", "A harbour with no sea", "Rows of graves, all dug on one day", "A tower that still turns to its star", "A field of ships that never left", "One house, kept whole under a glass roof", "A wall with names on it, as long as a city", "Steps cut for feet like ours", "A shelter, bolted from the inside"];
export const ruinOn = (world) => {
  if (!["rock", "ice", "lava"].includes(world.kind)) return "";
  const star = starNamed(world.star), at = star?.spot || SUN, out = Math.hypot(at.x, at.y) / Math.abs(SUN.y), dice = diceFor(`${world.key}/ruin`);
  const share = out < 1 ? RUINS.middle + (RUINS.sun - RUINS.middle) * out : Math.max(0, RUINS.sun * (2 - out));
  return dice.hundred(share) ? dice.pick(LEFT.slice(0, out > 0.6 ? 8 : 10)) : "";
};
