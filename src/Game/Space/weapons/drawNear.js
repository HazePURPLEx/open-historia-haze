/*! Open Historia — the ship that breaks worlds, and a world that comes apart, over the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A second picture over the stars (zoom/sky.js), with the same card behind it. Its frame is his own: x to the right, y up, z towards him, he himself at 0, so that what is
// near by looks the same from wherever on the galaxy's slanting ground it stands. Both are made the first time they are wanted.
import * as THREE from "three";
import { createBreaking } from "./look/breaking.js";
import { createLaserShip } from "./look/laserShip.js";
import { SHIP } from "./onMap.js";

const UP = new THREE.Vector3(0, 1, 0), FROM = new THREE.Vector3(...SHIP.from);
const AIMED = new THREE.Quaternion().setFromUnitVectors(UP, FROM).multiply(new THREE.Quaternion().setFromAxisAngle(UP, 0.6)), RESTING = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.95, 0.35, 1.15)), MIDDLE = 4.1, MOST = 6;
const pictureOf = (one) => {
  const { w, h, data } = one || { w: 1, h: 1, data: new Uint8Array([62, 128, 0, 255]) }, four = data.length === w * h * 4 ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength) : new Uint8Array(w * h * 4); if (four.length !== data.length) for (let n = 0; n < w * h; n += 1) four.set([data[n * 3], data[n * 3 + 1], data[n * 3 + 2], 255], n * 4);
  const t = new THREE.DataTexture(four, w, h); t.wrapS = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
};
export const createNear = (renderer) => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.001, 200), eye = new THREE.Vector3(), at = new THREE.Vector3(), off = new THREE.Vector3(); let world = null, pictures = []; const ships = [];
  const letGo = () => { if (world) { scene.remove(world.group); world.dispose(); } for (const one of pictures) one.dispose(); world = null; pictures = []; };
  return {
    /** The world that is to come apart: its `heights` and `clouds` (null for one with none) and its `skin`, the colour of its `air`, how `cloudy` it is. */
    ready: ({ heights, clouds, skin, air, cloudy }) => { letGo(); const maps = { heights: pictureOf(heights), clouds: clouds ? pictureOf(clouds) : pictureOf({ w: 1, h: 1, data: new Uint8Array([0, 0, 0, 255]) }), skin: pictureOf(skin) }; pictures = Object.values(maps); world = createBreaking(maps, { from: SHIP.from, road: [1, 0.1, -0.5], air, cloudy }); scene.add(world.group); },
    letGo,
    // `places`: from the stars' own camera, where a spot of the ground is to him. `breaking`: { x, y, size, sun, lon, tilt, seconds, part, much } or null. `rows`: the ships, { x, y, size (of the world it hangs over, or of the ship itself with no world), over, off, least (the smallest half length), sun, seconds, rings, heat, much }.
    draw: (stars, { breaking, rows, tint }) => {
      if (world) world.group.visible = Boolean(breaking); if (!breaking && !rows.length && !ships.some(({ back }) => back.visible)) return;
      camera.aspect = stars.aspect; camera.updateProjectionMatrix(); const his = (one) => at.set(one.x, one.y, 0).applyMatrix4(stars.matrixWorldInverse);
      if (breaking && world) { his(breaking); world.group.position.copy(at); world.group.scale.setScalar(breaking.size); world.set({ part: breaking.part, seconds: breaking.seconds, sun: breaking.sun, eye: eye.copy(at).multiplyScalar(-1 / breaking.size), turn: breaking.lon, tilt: breaking.tilt, much: breaking.much }); }
      while (ships.length < Math.min(MOST, rows.length)) { const one = createLaserShip({ reach: SHIP.reach }); one.order(4 + ships.length * 0.1); scene.add(one.back); ships.push(one); }
      eye.set(0, 0, 0); ships.forEach((ship, n) => {
        const one = rows[n]; if (!one || one.much <= 0.003) { ship.back.visible = false; return; } his(one); const size = Math.max(one.least / 2.2, one.over ? one.size * SHIP.small : one.size / 2.2), facing = one.over ? AIMED : RESTING;
        // (Its bow stays as far over the world as it is, however large it has to be drawn to be seen.)
        if (one.over) { const high = one.size * (SHIP.bow + one.off) - 2.8 * size; ship.set({ x: at.x + FROM.x * high, y: at.y + FROM.y * high, z: at.z + FROM.z * high, size, facing, sun: one.sun, eye, tint, seconds: one.seconds, rings: one.rings, hot: one.heat, over: at.toArray(), unit: one.size, much: one.much }); }
        else { off.set(0, -MIDDLE * size, 0).applyQuaternion(facing).add(at); ship.set({ x: off.x, y: off.y, z: off.z, size, facing, sun: one.sun, eye, tint, seconds: one.seconds, much: one.much }); }
      });
      const auto = renderer.autoClear; renderer.autoClear = false; renderer.clearDepth(); renderer.render(scene, camera); renderer.autoClear = auto;
    },
    dispose: () => { letGo(); for (const one of ships) one.dispose(); },
  };
};
