/*! Open Historia — the test page for the special made worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. special.mjs opens it and hands it a description.
import { createMade } from "../../../src/Game/Space/made/scene.js";
import { kitOf } from "../../../src/Game/Space/made/special/index.js";
import { withOver } from "../../../src/Game/Space/made/special/overhead.js";

const canvas = document.getElementById("c");
window.pictures = async (say, names, { w, h, hour }) => {
  const from = performance.now(), it = withOver(createMade({ canvas, say, hour, shapes: kitOf(), worker: () => new Worker("/landWorker.js", { type: "module" }) }), say); it.size(w, h, 1); it.graphics("high"); const { land, camera } = it, base = land.sea > -1e3 ? land.sea : -1e9, { x, z, turn } = say.start, y = land.height(x, z), eye = (a, b, up) => [a, Math.max(land.height(a, b), base) + up, b];
  const look = (way, up = 0, high = 1.7, back = 0) => { const a = turn + way, at = eye(x - Math.sin(turn) * back, z + Math.cos(turn) * back, high); return [at, [at[0] + Math.sin(a) * 100, at[1] + up * 100, at[2] - Math.cos(a) * 100]]; }, main = say.finds[0], M = [main.at[0], land.height(...main.at) + main.size * 0.45, main.at[1]], d = Math.hypot(M[0] - x, M[2] - z), k = Math.max(0, 1 - (main.size * 1.3 + 6) / d);
  const views = { start: look(0, 0.06), up: look(0, 0.30), left: look(-1.1, 0.06), right: look(1.1, 0.06), back: look(3.1, 0.06), down: look(0.3, -0.5), near: [eye(x + (M[0] - x) * k, z + (M[2] - z) * k, 1.7), M], hill: look(0, -0.14, 60, 160), air: look(0, -0.42, 900) };
  const pictures = [], said = []; let first = 0; for (const [n, name] of names.entries()) { const [at, to] = views[name]; camera.position.set(...at); camera.lookAt(...to); camera.updateMatrixWorld(); it.follow(at[0], at[2], true); it.all.seconds.value = 60; await (n ? it.settled() : it.ready()); it.render(); const told = it.render(); it.renderer.getContext().finish(); first ||= Math.round(performance.now() - from); said.push(`${name} ${(told.triangles / 1e6).toFixed(1)}M/${told.calls}`); pictures.push([name, canvas.toDataURL("image/jpeg", 0.93)]); }
  return { first, y: Math.round(y), programs: it.renderer.info.programs.length, said: said.join(", "), pictures };
};
window.ready = true;
