/*! Open Historia — the great works made as they would look, by their names © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (The superweapons are made the same way, weapons/look/, and are shown on their cards by the same picture.) What stands beside its star, and what goes round one (`AROUND`: its star is one in size and at its middle, and is drawn first).
import * as THREE from "three";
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
import { createMoonship } from "../../weapons/look/moonship.js";
import { createRookery } from "../../weapons/look/rookery.js";
import { createShade } from "../../weapons/look/shade.js";
import { createComets } from "../../weapons/look/comets.js";
import { createDark } from "../../weapons/look/dark.js";
import { createFlare } from "../../weapons/look/flare.js";
import { createLegion } from "../../weapons/look/legion.js";
import { createSatellite } from "../../weapons/look/satellite.js";
import { createSeed } from "../../weapons/look/seed.js";
import { createShore } from "../../weapons/look/shore.js";
import { createStone } from "../../weapons/look/stone.js";
import { createThief } from "../../weapons/look/thief.js";
import { createGrasp } from "../../weapons/look/grasp.js";
import { createHush } from "../../weapons/look/hush.js";
import { createKnell } from "../../weapons/look/knell.js";
import { createMaw } from "../../weapons/look/maw.js";
import { createScythe } from "../../weapons/look/scythe.js";
import { createStorm } from "../../weapons/look/storm.js";

// (On its card the Sunderer is seen open and firing, and shut while it is being built.)
const createSatelliteCard = () => { const one = createSatellite(), { set } = one; one.set = (more) => { const done = (more.built ?? 1) >= 1 ? 1 : 0; set({ ...more, open: done, charge: done, rings: done }); }; return one; };
// (The Long Winter opens as it is built, and has the world it freezes beside it.)
const ASLANT = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.16, 0.42, 0.12));
const createShadeCard = () => { const one = createShade(), { set } = one; one.set = (more) => set({ ...more, facing: ASLANT, spread: more.built ?? 1 }); return one; };
export const MADE = Object.freeze({ lighthouse: createTower, yard: createYard, voice: createMast, cage: createCage, well: createWell, crown: createCrown, library: createLibrary, house: createHouse, lanterns: createLanterns, bridge: createBridge, cradle: createCradle, moon: createMoonship, sunderer: createSatelliteCard, rookery: createRookery, winter: createShadeCard, legion: createLegion, comets: createComets, stone: createStone, flare: createFlare, dark: createDark, thief: createThief, shore: createShore, seed: createSeed, storm: createStorm, knell: createKnell, maw: createMaw, scythe: createScythe, grasp: createGrasp, hush: createHush });
export const AROUND = Object.freeze(["cage", "well", "crown", "shore"]);
