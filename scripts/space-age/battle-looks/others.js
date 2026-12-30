/*! Open Historia — the other ships that are drawn as those of a battle are: a fleet in flight, a people's guard, traffic and an old wreck © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: page.js calls it. They share the paint of the hulls and the fire of the engines with a battle, so whoever changes those looks at these too.
import * as THREE from "three";
import { convoyReady, craftOfFleet } from "../../../src/Game/Space/fly/convoy.js";
import { createSparks } from "../../../src/Game/Space/fly/sparks.js";
import { createTraffic } from "../../../src/Game/Space/fly/wonder/traffic.js";
import { createGuard } from "../../../src/Game/Space/races/guard.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), SUN = V(-0.5, 0.45, 0.7).normalize(), DOWN = V(0, -1, 0), BELOW = V(0.1, 0.14, 0.2);
export const OTHERS = ["convoy", "guard", "traffic", "oldwreck"];
export const other = async (canvas, name, w, h, guards = ["hurn"]) => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setSize(w, h, false); const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 6000), see = (from, to) => { camera.position.copy(from); camera.lookAt(to); camera.updateMatrixWorld(true); };
  if (name === "convoy") { await convoyReady(); const ship = craftOfFleet({ ships: { cruiser: 3, scout: 2, freighter: 2, flagship: 1 }, kind: "cruiser" }).make(); scene.add(ship.group); see(V(-62, 30, 96), V(0, -2, -14)); ship.set({ burn: 0.8, sun: SUN, eye: camera.position, earth: DOWN, below: BELOW, seconds: 3 }); }
  else if (name === "guard") { const guard = createGuard(guards); scene.add(guard.group); const all = { station: { at: V(), turn: new THREE.Quaternion() }, seconds: 3, sun: SUN, eye: V(), earth: DOWN, below: BELOW }; for (let n = 0; n < 300 && guard.group.children.length < 2; n += 1) await new Promise((go) => { setTimeout(go, 30); }); if (guard.group.children.length < 2) throw new Error("no guard came"); guard.set(all); const { at, turn } = guard.first(); see(V(-20, 11, 27).applyQuaternion(turn).add(at), at); guard.set({ ...all, eye: camera.position }); }
  else { const sparks = createSparks(900), old = name === "oldwreck", row = old ? [1, -1].map((s) => ({ look: "gunboat", at: V(s * -5, s * 0.8, s * 3), turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2 * s, 0.9 + 0.5 * s, 0.3 * s)), hurt: 0.7, dark: true, cut: new THREE.Vector4(0, 0.2 * s, s, 0), hot: 0 })) : [["freighter", V(-16, 2, 0)], ["liner", V(14, -4, -20)], ["gunboat", V(0, 10, -8)], ["kestrel", V(-3, 1, 22)]].map(([look, at]) => ({ look, at, front: V(-0.35, 0.02, -1).normalize(), up: V(0, 1, 0), burn: 0.8 })), traffic = createTraffic(() => row, { looks: [...new Set(row.map((one) => one.look))] }); scene.add(traffic.group, sparks.mesh); if (old) see(V(-12, 7, 17), V(0, 0, 0)); else see(V(-34, 16, 54), V(0, 0, 0)); sparks.begin(0); traffic.set({ camera, sun: SUN, seconds: 2, sparks, down: DOWN, below: BELOW }); sparks.end(); }
  renderer.render(scene, camera); const data = canvas.toDataURL("image/png"); renderer.dispose(); return data;
};
