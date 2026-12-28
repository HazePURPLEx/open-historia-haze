/*! Open Historia — the picture beside a ship he designs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His design over the Earth, turning, by itself or with a fleet that wears it (Designer.jsx). `ships`: readShips of ships/pictures.js. `size`'s `right`: how much
// of the picture lies under the card, in pixels, so that the ship stands in the middle of what is left.
import * as THREE from "three";
import { createWorkShips, designShip, hotOf, openOf } from "./design.js";
import { createEarth, createSky } from "./earth.js";
import { EARTH, SHIPS } from "./flight.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const placeOf = (lng, lat, high) => { const a = (lng * Math.PI) / 180, b = (lat * Math.PI) / 180; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)].map((v) => v * (EARTH + high)); };
// Where it stands: over the Atlantic in the afternoon, with the Sun behind it, Europe and Africa ahead and the night beyond them.
const SUN = V(...placeOf(-72, 24, 0)).normalize(), BEGIN = (() => { const at = placeOf(-34, 22, 105), a = (-34 * Math.PI) / 180, down = V(...at).normalize().multiplyScalar(-0.2); return { at, ahead: [Math.cos(a) + down.x, 0.3 + down.y, -Math.sin(a) + down.z] }; })();
// Who flies where beside the first of a fleet, in lengths of a warship: right, up, back.
const WINGS = [[0, 0, 0], [0.7, 0.05, 0.7], [-0.7, 0.02, 0.75], [1.4, 0.12, 1.4], [-1.4, 0.08, 1.5], [0.05, 0.28, 1.6]], WORK = [["freighter", 0.75, -0.2, 2.75, 1.05], ["freighter", -0.75, -0.14, 2.9, 1.05], ["scout", 1.2, -0.02, -0.35, 0.52], ["scout", -1.15, 0.22, -0.1, 0.52]];

export const createDesignScene = (canvas, { maps, towns = [], ships, calm = false } = {}) => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0, 1); renderer.autoClear = false;
  const far = new THREE.Scene(), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, 0.12, 12000), earth = createEarth(maps, towns, EARTH), sky = createSky(renderer, SUN, { balls: [{ at: V(), r: EARTH }] }), work = createWorkShips({ ships }), at = V(...BEGIN.at), up = at.clone().normalize(), down = up.clone().negate(), turn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(V(), V(...BEGIN.ahead), up)), about = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI);
  far.add(sky.group, earth.shell); scene.add(earth.solid);
  let there = [], design = null, fleet = false, width = 1, height = 1, ratio = 1, inset = 0, seconds = 0, round = 0.62, open = 0;
  const put = (ship, x, y, z) => { ship.group.quaternion.copy(turn).multiply(about); ship.group.position.copy(V(x, y, z).applyQuaternion(ship.group.quaternion)).add(at); scene.add(ship.group); there.push(ship); };
  const clear = () => { for (const one of there) one.dispose(); there = []; };
  return {
    size: (w, h, dots, right = 0) => { width = w; height = h; ratio = dots; inset = right; renderer.setPixelRatio(dots); renderer.setSize(w, h, false); },
    show: (next, all = false) => {
      clear(); design = next; fleet = all; const { long } = SHIPS[design.hull];
      if (!all) put(designShip(design), 0, 0, 0); else { for (const [x, y, z] of WINGS) put(designShip(design), x * long, y * long, z * long); for (const [kind, x, y, z, size] of WORK) put(work(kind, design, long * size), x * long, y * long, z * long); }
    },
    look: (to) => { round = to; },
    draw: (dt) => {
      seconds += dt; round += calm || fleet ? 0 : dt * 0.16; if (!design) return; const { long } = SHIPS[design.hull], free = Math.max(1, width - inset), wide = free / height, middle = V(), away = long * (fleet ? 4.4 : 2.05) * Math.max(1, 1.45 / wide);
      if (fleet) middle.set(0.12 * long, 0, 1.05 * long).applyQuaternion(there[0].group.quaternion); middle.add(at);
      open = openOf(design); if (open && !calm) open += 0.2 * Math.sin(seconds * 0.7);
      camera.up.copy(up); camera.aspect = free / height; camera.fov = 34; camera.setViewOffset(free, height, 0, 0, width, height); camera.updateProjectionMatrix();
      camera.position.copy(V(-Math.sin(round) * away, away * 0.27, Math.cos(round) * away).applyQuaternion(turn)).add(middle); camera.lookAt(middle); camera.updateMatrixWorld(true);
      for (const one of there) one.set({ burn: 0.5, open, charge: hotOf(design), sun: SUN, eye: camera.position, earth: down, seconds });
      earth.set({ eye: camera.position, sun: SUN, tall: height * ratio, lens: (camera.fov * Math.PI) / 180, seconds }); sky.set({ eye: camera.position, ratio });
      for (const one of there) one.shade(renderer);
      renderer.clear(); renderer.render(far, camera); renderer.clearDepth(); renderer.render(scene, camera);
    },
    // A small picture of a hull with a gun, an engine and its colours, for a button: the ship alone on nothing.
    small: (which, w, h) => {
      const own = new THREE.Scene(), ship = designShip(which), eye = new THREE.PerspectiveCamera(24, w / h, 0.1, 100), sun = V(-0.45, 0.75, 0.6).normalize(), target = new THREE.WebGLRenderTarget(w, h, { samples: 4 }), points = new Uint8Array(w * h * 4), away = ship.long * 1.5;
      own.add(ship.group); eye.position.set(-0.62, 0.4, -0.72).normalize().multiplyScalar(away); eye.lookAt(0, 0, 0); eye.updateMatrixWorld(true); ship.set({ burn: 0.35, open: openOf(which), charge: hotOf(which), sun, eye: eye.position, earth: V(0, -1, 0), seconds: 0 }); ship.shade(renderer);
      const colour = renderer.getClearColor(new THREE.Color()), alpha = renderer.getClearAlpha(); renderer.setClearColor(0, 0); renderer.setRenderTarget(target); renderer.clear(); renderer.render(own, eye); renderer.readRenderTargetPixels(target, 0, 0, w, h, points); renderer.setRenderTarget(null); renderer.setClearColor(colour, alpha); ship.dispose(); target.dispose();
      const out = new ImageData(w, h); for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const a = ((h - 1 - y) * w + x) * 4, b = (y * w + x) * 4, over = Math.max(points[a], points[a + 1], points[a + 2], points[a + 3]), k = over ? 255 / over : 0; for (let c = 0; c < 3; c += 1) out.data[b + c] = points[a + c] * k; out.data[b + 3] = over; } return out;
    },
    dispose: () => { clear(); earth.dispose(); sky.dispose(); renderer.dispose(); renderer.forceContextLoss(); },
  };
};
