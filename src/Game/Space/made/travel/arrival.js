/*! Open Historia — his ship comes down out of the clouds in a made place, and he gets out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The place itself is drawn as always (made/scene.js), and his ship stands in its light (land/ship.js createStanding). glide.js says where it is; this puts it and the camera there. It stays on its pad as long as he is in the city.
import { Quaternion, Vector3 } from "three";
import { METRES } from "../../../../runtime/space/shipSizes.js";
import { createBehind } from "../../fly/behind.js";
import { foundReady } from "../../fly/found.js";
import { createStanding } from "../../land/ship.js";
import { EYE } from "../../walk/walker.js";
import { fitted } from "../look.js";
import { createOwnShade } from "./ownShade.js";
import { createWayIn, GLIDES, WHOLE } from "./glide.js";

const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), OUT = 1.9, smooth = (v) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
/** `pad`: { x, z, turn, out: which way he looks when he has got out }; `craft`: as fly/scene.js takes it, { key, make }. */
export const createArrival = ({ made, pad, craft, calm = false }) => {
  const y = made.ground(pad.x, pad.z), way = createWayIn({ ...pad, y }), behind = createBehind(), lens = made.camera.fov, eyes = new Vector3(), looks = new Vector3(), to = new Vector3(), put = new Vector3(), lies = new Quaternion(), turned = new Quaternion(); let ship = null, shade = null, seconds = 0, runs = false, over = false, gone = false, heading = pad.turn;
  const stand = () => (ship?.stand || 0.4) * METRES, set = (at) => { const now = way.now(at, stand()); if (!ship) return now; lies.setFromAxisAngle(Y, -now.heading).multiply(turned.setFromAxisAngle(X, now.pitch)).multiply(turned.setFromAxisAngle(Z, -now.bank)); ship.group.position.copy(now.at); ship.group.quaternion.copy(lies); ship.legs(now.legs); return now; };
  // Where he gets out: beside it, on the side his way leads to.
  const place = () => { const side = Math.sin(pad.out - pad.turn) < 0 ? -1 : 1, off = (ship?.half || 1) * METRES + 2.4; return { x: pad.x + Math.cos(pad.turn) * off * side, z: pad.z + Math.sin(pad.turn) * off * side, turn: pad.out, up: 0.03 }; };
  const view = (camera) => {
    const now = set(seconds), long = ship?.long || 3, slow = smooth((seconds - GLIDES * 0.55) / (GLIDES * 0.45)), sway = calm ? 0 : Math.sin(seconds * 0.8) * 0.02 * (1 - slow);
    lies.setFromAxisAngle(Y, -heading + sway).multiply(turned.setFromAxisAngle(X, now.pitch * 0.7 - 0.03)); eyes.copy(behind.from(long)).multiplyScalar(METRES * (1 - 0.18 * slow)).applyQuaternion(lies).add(now.at); looks.set(0, 0, -60).applyQuaternion(lies).add(eyes);
    // (Then the picture goes from behind his ship to where he stands.)
    const k = smooth((seconds - WHOLE) / OUT); if (k > 0) { const { x, z, turn, up } = place(), h = made.ground(x, z) + EYE; eyes.lerp(to.set(x, h, z), k); eyes.y += Math.sin(k * Math.PI) * 1.2; looks.lerp(put.set(x + Math.sin(turn) * 60, h + Math.sin(up) * 60, z - Math.cos(turn) * 60), k); }
    camera.position.copy(eyes); camera.lookAt(looks); const fov = lens + (52 - lens) * (1 - k); if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
  };
  return {
    whole: WHOLE + OUT, place, /** Whether he still comes. */ get on() { return runs; }, get over() { return over; }, get seconds() { return seconds; },
    async ready() { await foundReady([craft.key]); if (gone) return; ship = createStanding(craft.make); ship.group.scale.setScalar(METRES); shade = createOwnShade({ group: ship.group, long: ship.long * METRES, lights: [made.light, made.above] }); ship.group.traverse((one) => { for (const material of [one.material].flat()) if (material) { fitted(material, made.all); shade.fits(material); } one.frustumCulled = false; }); made.scene.add(ship.group); set(WHOLE); const rows = [], half = ship.long * 0.5, wide = Math.max(1.2, Math.min(3, ship.half * METRES * 0.5)); for (let a = -half * 0.8; a <= half * 0.8; a += 0.35) rows.push({ x: pad.x - Math.sin(pad.turn) * a * METRES, z: pad.z + Math.cos(pad.turn) * a * METRES, y, r: wide, high: stand() * 2 }); made.solid().fixed(rows); },
    /** The picture as it is at that second of the way, for making everything ready before. */ shows(at) { seconds = at; runs = true; heading = way.now(at).heading; },
    begins() { seconds = 0; runs = true; over = false; heading = way.now(0).heading; },
    /** Before each picture: its shadow on itself, and as long as it comes the one it throws on the ground. */ shades() { shade?.draw(made.renderer, made.all.toSun.value); if (runs) made.throws(); },
    step(dt) { if (!runs || over) return; seconds += dt; const { heading: to_ } = way.now(seconds, stand()); heading += Math.atan2(Math.sin(to_ - heading), Math.cos(to_ - heading)) * (1 - Math.exp(-2.4 * dt)); if (seconds >= WHOLE + OUT) { over = true; runs = false; seconds = WHOLE; set(seconds); made.camera.fov = lens; made.camera.updateProjectionMatrix(); } },
    /** Puts the camera where it belongs, as long as he comes. */ view(camera) { if (!runs) return false; view(camera); return true; },
    dispose() { gone = true; shade?.dispose(); ship?.dispose(); },
  };
};
