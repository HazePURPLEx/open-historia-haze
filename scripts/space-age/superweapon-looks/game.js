/*! Open Historia — the new superweapons as the game itself draws them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For shootGame.mjs: a card's picture (works/real/card.js), or an act (weapons/actStage.js) at some seconds of it.
import * as THREE from "three";
import { createArms } from "../../../src/Game/Space/fly/arms.js";
import { createActStage } from "../../../src/Game/Space/weapons/actStage.js";
import { createWorkGl, worldOf } from "../../../src/Game/Space/works/real/card.js";

const once = (canvas, paint) => { const get = canvas.getContext.bind(canvas); canvas.getContext = (kind, own) => get(kind, { ...own, preserveDrawingBuffer: true }); return paint(); };
window.card = (key, w, h, seconds) => { const canvas = document.createElement("canvas"); return once(canvas, () => { const it = createWorkGl(canvas, key, w, h, 2, { slow: true }); it.draw({ seconds, built: 1 }); return canvas.toDataURL("image/png"); }); };
let film = null;
window.act = (key, w, h, seconds) => { if (film?.key !== key) { film?.it.dispose(); const canvas = document.createElement("canvas"); film = { key, canvas, it: once(canvas, () => createActStage(canvas, key)) }; film.it.resize(w, h, 1); } film.it.draw(seconds); return film.canvas.toDataURL("image/jpeg", 0.92); };
// From a ship that comes to a world (fly/arms.js): `seconds` is how far round it he looks from, in tenths of a radian.
window.ship = (key, w, h, seconds) => {
  const canvas = document.createElement("canvas"), renderer = once(canvas, () => new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true })); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setSize(w, h, false); renderer.setClearColor(0x030407, 1);
  const r = 532, scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, w / h, 0.5, 20000), sun = new THREE.Vector3(0.6, 0.35, 0.72).normalize(), begin = { at: [0, 0, r + 82], ahead: [0, 1, 0] }, arms = createArms([{ id: key, kind: key, name: key, aimed: false, works: seconds > 0 }], { r, begin, sun: sun.toArray() }), it = arms.all[0]; scene.add(arms.group);
  const ball = worldOf({ at: [0, 0, 0], size: r, hue: [0.2, 0.27, 0.36] }, sun.toArray(), [1, 0.95, 0.85]); ball.material.depthWrite = true; ball.renderOrder = -1; scene.add(ball); camera.position.set(...begin.at); camera.up.set(0, 0, 1); camera.lookAt(it.middle.clone().multiplyScalar(0.96)); camera.updateMatrixWorld(); scene.updateMatrixWorld(true);
  const t = performance.now(); arms.set({ eye: camera.position, sun, seconds: 3 }); renderer.render(scene, camera); console.log(key, "from a ship:", Math.round(renderer.info.render.triangles / 1000), "thousand triangles,", renderer.info.render.calls, "draws,", Math.round(performance.now() - t), "ms"); return canvas.toDataURL("image/jpeg", 0.92);
};
