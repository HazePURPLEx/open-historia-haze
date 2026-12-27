/*! Open Historia — the great works made as they would look, by their names © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What stands beside its star, and what goes round one (`AROUND`: its star is one in size and at its middle, and is drawn first).
import { createBridge } from "./bridge.js";
import { createCage } from "./cage.js";
import { createCradle } from "./cradle.js";
import { createCrown } from "./crown.js";
import { createLanterns } from "./lanterns.js";
import { createMast } from "./mast.js";
import { createHouse, createLibrary } from "./moon.js";
import { createTower } from "./tower.js";
import { createWell } from "./well.js";
import { createYard } from "./yard.js";

export const MADE = Object.freeze({ lighthouse: createTower, yard: createYard, voice: createMast, cage: createCage, well: createWell, crown: createCrown, library: createLibrary, house: createHouse, lanterns: createLanterns, bridge: createBridge, cradle: createCradle });
export const AROUND = Object.freeze(["cage", "well", "crown"]);
