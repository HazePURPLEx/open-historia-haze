/*! Open Historia — the limits of the player's powers on foot, out of the scenario's Rules & AI page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For Game/Space/made/powers/ (onFoot.js FOOT has the same names). Which powers he has on foot: runtime/powerSpace.js footPowers. Pure.
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";

export const footRules = (world) => {
  const n = (id) => ruleNumber(world, id), flies = n("h-foot-flies"), fast = n("h-foot-fast");
  return Object.freeze({ leaps: Math.max(1, Math.round(n("h-foot-leaps"))), reach: n("h-foot-reach"), next: n("h-foot-next"), aside: 0.07, harm: n("h-foot-harm"), angry: ruleHolds(world, "h-foot-angry"), slows: Math.max(1, n("h-foot-slows")), /* (Deleted: always as fast as with Shift.) */ flies: flies === 9999 ? fast : flies, fast, roof: n("h-foot-high"), waits: 0.28 });
};
