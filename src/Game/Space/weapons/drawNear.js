/*! Open Historia — the superweapons that aren't worlds, and a world that comes apart, over the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A second picture over the stars (zoom/sky.js), with the same card behind it. Its frame is his own: x to the right, y up, z towards him, he himself at 0, so that what is
// near by looks the same from wherever on the galaxy's slanting ground it stands. Both are made the first time they are wanted.
import * as THREE from "three";
import { createBreaking } from "../made/strikes/breaking.js";
import { createSatellite } from "./look/satellite.js";
import { createStrike } from "../made/strikes/strike.js";
import { createComets } from "./look/comets.js";
import { createDark } from "./look/dark.js";
import { createFlare } from "./look/flare.js";
import { createLegion } from "./look/legion.js";
import { createRookery } from "./look/rookery.js";
import { createSeed } from "./look/seed.js";
import { createShade } from "./look/shade.js";
import { createStone } from "./look/stone.js";
import { createThief } from "./look/thief.js";
import { createGrasp } from "./look/grasp.js";
import { createHush } from "./look/hush.js";
import { createKnell } from "./look/knell.js";
import { createMaw } from "./look/maw.js";
import { createScythe } from "./look/scythe.js";
import { createStorm } from "./look/storm.js";
import { falling, HANGS, SHIP, VEIL, veilTo } from "./onMap.js";

// (Over a world it is turned so that its blades are seen to open to both sides.)
const UP = new THREE.Vector3(0, 1, 0), OUT = new THREE.Vector3(0, 0, 1), FROM = new THREE.Vector3(...SHIP.from);
const ASIDE = new THREE.Vector3(0, 0, 1).cross(FROM).normalize().negate(), ALONG = new THREE.Vector3(1, 0, 0), AIMED = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(FROM.clone().cross(ASIDE), FROM, ASIDE)).multiply(new THREE.Quaternion().setFromAxisAngle(UP, 0.35)), RESTING = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.95, 0.35, 1.15)), MIDDLE = 4.03, MOST = 6;
// (Bow first along the way it flies, or to the world it stands by: `way`, from there to it.)
const BACK = new THREE.Vector3(), SIDE = new THREE.Vector3(), CROSS = new THREE.Vector3(), BASIS = new THREE.Matrix4(), ROLL = new THREE.Quaternion().setFromAxisAngle(UP, 0.35), NOSE = new THREE.Quaternion();
const noseOf = (way) => { BACK.set(...way).normalize(); SIDE.copy(OUT).cross(BACK); if (SIDE.lengthSq() < 1e-4) SIDE.set(1, 0, 0); SIDE.normalize().negate(); return NOSE.setFromRotationMatrix(BASIS.makeBasis(CROSS.copy(BACK).cross(SIDE), BACK, SIDE)).multiply(ROLL); };
const pictureOf = (one) => {
  const { w, h, data } = one || { w: 1, h: 1, data: new Uint8Array([62, 128, 0, 255]) }, four = data.length === w * h * 4 ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength) : new Uint8Array(w * h * 4); if (four.length !== data.length) for (let n = 0; n < w * h; n += 1) four.set([data[n * 3], data[n * 3 + 1], data[n * 3 + 2], 255], n * 4);
  const t = new THREE.DataTexture(four, w, h); t.wrapS = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
};
export const createNear = (renderer) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.001, 200), eye = new THREE.Vector3(), at = new THREE.Vector3(), off = new THREE.Vector3(); let globe = null, strike = null, pictures = []; const ships = [];
  // What lies at rest beside its star as it is, and how it is turned: all but the Sunderer. `half`: half its length, its size being one.
  const lies = (make, half, ...turn) => ({ make, half, facing: new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)), of: [] }), LIES = { rookery: lies(createRookery, 1.8, 0.24, -0.42, 0.06), winter: lies(createShade, 1, 0.2, 0.6, 0.1), legion: lies(createLegion, 1.55, 0.2, -0.45, 0.05), comets: lies(createComets, 1.1, 0, 0, 0), stone: lies(createStone, 1.35, 0.15, 0.3, 0.08), flare: lies(createFlare, 1.3, 0.1, -0.12, 0), dark: lies(createDark, 1.03, 0.27, 0.52, 0), thief: lies(createThief, 1.1, 0.36, 0, 0.1), seed: lies(createSeed, 1, 0.1, 0, 0), storm: lies(createStorm, 1, 0.3, 0.2, 0.08), knell: lies(createKnell, 1.05, 0.12, 0.35, 0.1), maw: lies(createMaw, 1, 0.16, -0.35, 0.05), scythe: lies(createScythe, 1.08, 0.12, 0.3, 0.05), grasp: lies(createGrasp, 1.15, 0.3, 0.2, 0.12), hush: lies(createHush, 0.95, 0.1, 0.35, 0.04) }, turned = new THREE.Quaternion(), way = new THREE.Vector3(), lying = [];
  const letGo = () => { if (globe) { scene.remove(globe.group, strike.group); globe.dispose(); strike.dispose(); } for (const one of pictures) one.dispose(); globe = strike = null; pictures = []; };
  return {
    /** The world that is to come apart: its `heights` and `clouds` (null for one with none) and its `skin`, the colour of its `air`, how `cloudy` it is. */
    ready: ({ heights, clouds, skin, air, cloudy }) => { letGo(); const maps = { heights: pictureOf(heights), clouds: clouds ? pictureOf(clouds) : pictureOf({ w: 1, h: 1, data: new Uint8Array([0, 0, 0, 255]) }), skin: pictureOf(skin) }; pictures = Object.values(maps); globe = createBreaking(maps, { from: SHIP.from, road: [1, 0.1, -0.5], air, cloudy }); strike = createStrike({ from: SHIP.from }); strike.group.children.forEach((one, n) => { one.renderOrder = 6.5 + n * 0.1; }); scene.add(globe.group, strike.group); },
    letGo,
    // `places`: from the stars' own camera, where a spot of the ground is to him. `breaking`: { x, y, size, sun, lon, tilt, seconds, part, hit, much } or null. `rows`: the ships, { x, y, size (of the world it hangs over, or of the ship itself with no world), over, off, least (the smallest half length), sun, seconds, open, charge, rings, heat, much }.
    draw: (stars, { breaking, rows: all, tint }) => {
      const rows = all.filter(({ kind }) => !LIES[kind]);
      if (globe) globe.group.visible = strike.group.visible = Boolean(breaking); if (!breaking && !all.length && !ships.some(({ back }) => back.visible) && !lying.some(({ back }) => back.visible)) return;
      camera.aspect = stars.aspect; camera.updateProjectionMatrix(); const his = (one) => at.set(one.x, one.y, 0).applyMatrix4(stars.matrixWorldInverse);
      if (breaking && globe) { his(breaking); globe.group.position.copy(at); globe.group.scale.setScalar(breaking.size); globe.set({ part: breaking.part, seconds: breaking.seconds, sun: breaking.sun, eye: eye.copy(at).multiplyScalar(-1 / breaking.size), turn: breaking.lon, tilt: breaking.tilt, much: breaking.much }); strike.group.position.copy(at); strike.group.scale.setScalar(breaking.size); strike.set({ seconds: breaking.seconds, sun: breaking.sun, eye, much: breaking.hit * breaking.much }); }
      while (ships.length < Math.min(MOST, rows.length)) { const one = createSatellite({ reach: SHIP.reach }); one.order(4 + ships.length * 0.1); scene.add(one.back); ships.push(one); }
      eye.set(0, 0, 0); ships.forEach((ship, n) => {
        const one = rows[n]; if (!one || one.much <= 0.003) { ship.back.visible = false; return; } his(one); const size = Math.max(one.least / 2.2, one.over ? one.size * SHIP.small : one.size / 2.2), facing = one.over ? AIMED : one.way ? noseOf(one.way) : RESTING;
        // (Its bow stays as far over the world as it is, however large it has to be drawn to be seen.)
        if (one.over) { const high = one.size * (SHIP.bow + one.off) - 2.8 * size; ship.set({ x: at.x + FROM.x * high, y: at.y + FROM.y * high, z: at.z + FROM.z * high, size, facing, sun: one.sun, eye, tint, seconds: one.seconds, open: one.open, charge: one.charge, rings: one.rings, hot: one.heat, over: at.toArray(), unit: one.size, much: one.much }); }
        else { off.set(0, -MIDDLE * size, 0).applyQuaternion(facing).add(at); ship.set({ x: off.x, y: off.y, z: off.z, size, facing, sun: one.sun, eye, tint, seconds: one.seconds, much: one.much }); }
      });
      for (const [kind, { make, half, facing, of }] of Object.entries(LIES)) {
        const here = all.filter((one) => one.kind === kind); while (of.length < Math.min(MOST, here.length)) { const one = make(); one.order(5 + lying.length * 0.1); scene.add(one.back); of.push(one); lying.push(one); }
        of.forEach((it, n) => {
          const one = here[n]; if (!one || one.much <= 0.003) { it.back.visible = false; return; } his(one); const hangs = one.over ? HANGS[kind] : null, size = one.over ? one.size * (hangs || VEIL).size : Math.max(one.least, one.size) / half; it.back.visible = true;
          // (Upright over the ground; the Long Stone with its nose to it, the comets on their way down.)
          if (hangs) { way.set(...(hangs.rests || hangs.way)); const down = kind === "comets" ? falling(one.seconds) : { high: hangs.high, much: 1 }; at.addScaledVector(way, one.size * down.high); if (kind === "stone") turned.setFromUnitVectors(ALONG, off.copy(way).negate()); else if (kind === "comets") turned.identity(); else turned.setFromUnitVectors(UP, way); it.set({ x: at.x, y: at.y, z: at.z, size, facing: turned, sun: one.sun, eye, tint, seconds: one.seconds, charge: 1, reach: (hangs.high - 1) / hangs.size, round: 1 / hangs.size, much: one.much * down.much }); return; }
          // (Over a world the shade has its back to the star; he sees it a little from the side.)
          if (one.over) { way.set(...veilTo(one.sun)); at.addScaledVector(way, one.size * VEIL.high); turned.setFromUnitVectors(OUT, off.set(-way.x, -way.y, 0.85).normalize()); }
          it.set({ x: at.x, y: at.y, z: at.z, size, facing: one.over ? turned : facing, sun: one.over ? way.toArray() : one.sun, eye, tint, seconds: one.seconds, charge: one.charge, much: one.much });
        });
      }
      const auto = renderer.autoClear; renderer.autoClear = false; renderer.clearDepth(); renderer.render(scene, camera); renderer.autoClear = auto;
    },
    dispose: () => { letGo(); for (const one of [...ships, ...lying]) one.dispose(); },
  };
};
