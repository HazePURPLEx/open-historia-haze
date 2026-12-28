/*! Open Historia — where the limits of addedLimits.js are asked © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one file that reads addedLimits.js, so that it can be taken out. With it gone, put `const added = {};` in place of the import: every
// question below is then answered yes, and there is no box.
import * as added from "./addedLimits.js";

export const mayShareWith = (world, name, date) => (added.mayShareWith ? added.mayShareWith(world, name, date) : true);
export const mayBeAgent = (person, date) => (added.mayBeAgent ? added.mayBeAgent(person, date) : true);
export const mayRunInSpace = (world, person, date) => (added.mayRunInSpace ? added.mayRunInSpace(world, person, date) : true);
export const alwaysOnBox = () => added.ALWAYS_ON_BOX || null;
