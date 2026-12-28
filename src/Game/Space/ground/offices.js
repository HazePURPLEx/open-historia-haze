/*! Open Historia — the blue glass towers in the middle of a grown city, and where they stand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One stands on the first plot of homes and on about every second one of the others in the middle, in place of two houses, with its garden beside it. The map
// (buildings.js) and whoever walks there (walk/plan.js) both ask here, so that it is the same tower. No two are alike: its height, and which way round. Pure.
import { hash } from "./land.js";

const SLOT = 1.36 / 4;
/** `tall`: 0.42 under a dome, 1 in the open (land.js tallOf). In parts of a plot: { row, x, z: the middle of the ground it stands on, side: 1 with the tower east of its garden, -1 west, high }, or null where there is none. */
export const officeOn = (at, tall) => {
  if (at !== 0 && hash(at, 5, 41) < 0.5) return null; const row = hash(at, 6, 41) < 0.5 ? 1 : 2, side = hash(at, 7, 41) < 0.5 ? 1 : -1, luck = hash(at, 8, 41), open = Math.max(0, Math.min(1, (tall - 0.42) / 0.58)), low = 0.42 + 0.12 * luck;
  return { row, x: 0, z: (row + 0.5) * SLOT - 0.68, side, high: low + (1.25 + 0.65 * luck - low) * open };
};
/** Whether the house at column i, row j of a plot makes way for it. */
export const makesWay = (office, i, j) => Boolean(office) && j === office.row && (i === 1 || i === 2);
