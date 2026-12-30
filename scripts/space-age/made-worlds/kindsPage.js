/*! Open Historia — the test page for the kinds of empty made worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. kinds.mjs opens it and hands it a description.
import { createMade } from "../../../src/Game/Space/made/scene.js";

const canvas = document.getElementById("c"), W = 960, H = 540; let it = null;
/** `say`: a description with `start`; `names`: which views. Gives one sheet. */
window.sheet = async (say, names = null, { w = 1280, h = 720, across = 2, dots = 1 } = {}) => {
  let longest = 0, last = performance.now(); const from = last, beat = setInterval(() => { const now = performance.now(); longest = Math.max(longest, now - last); last = now; }, 4); it = createMade({ canvas, say, worker: () => new Worker("/landWorker.js", { type: "module" }) }); it.size(w, h, dots); const { land, camera } = it, base = land.sea > -1e3 ? land.sea : -1e9, { x, z, turn } = say.start, y = land.height(x, z);
  const eye = (a, b, up) => [a, Math.max(land.height(a, b), base) + up, b], ahead = (a, b, way, d, up) => [a + Math.sin(way) * d, land.height(a, b) + up, b - Math.cos(way) * d], main = say.finds?.[0], M = main ? [main.at[0], land.height(...main.at) + (main.size || 1) * 0.45, main.at[1]] : ahead(x, z, turn, 100, 8), near = main ? [mix(x, main.at[0], 0.62), mix(z, main.at[1], 0.62)] : [x + 50, z];
  const views = { start: [eye(x, z, 1.7), [M[0], Math.max(M[1], y + 2), M[2]]], left: [eye(x, z, 1.7), ahead(x, z, turn - 1.35, 100, 8)], right: [eye(x, z, 1.7), ahead(x, z, turn + 1.35, 100, 8)], back: [eye(x, z, 1.7), ahead(x, z, turn + 3.1, 100, 6)], near: [eye(...near, 1.7), [M[0], M[1], M[2]]], down: [eye(x, z, 1.7), ahead(x, z, turn + 0.5, 6, 0.2)], hill: [eye(x - Math.sin(turn) * 260, z + Math.cos(turn) * 260, 95), [M[0], y, M[2]]], air: [[x, y + 1400, z], [x + Math.sin(turn) * 2600, y, z - Math.cos(turn) * 2600]], sun: [eye(x, z, 1.7), [x + it.all.toSun.value.x * 100, y + 14, z + it.all.toSun.value.z * 100]] };
  const list = names || ["air", "hill", "start", "near", "left", "down"], sheet = document.createElement("canvas"), c = sheet.getContext("2d"), said = []; sheet.width = W * Math.min(across, list.length); sheet.height = H * Math.ceil(list.length / across); let first = 0;
  for (const [n, name] of list.entries()) { const [at, to] = views[name]; camera.position.set(...at); camera.lookAt(...to); camera.updateMatrixWorld(); it.follow(at[0], at[2], true); it.all.seconds.value = 60; await (n ? it.settled() : it.ready()); const told = it.render(); it.renderer.getContext().finish(); if (!n) { first = Math.round(performance.now() - from); clearInterval(beat); } said.push(`${name} ${(told.triangles / 1e6).toFixed(1)}M/${told.calls}`); c.drawImage(canvas, (n % across) * W, Math.floor(n / across) * H, W, H); }
  return { first, stop: Math.round(longest), programs: it.renderer.info.programs.length, said: said.join(", "), url: sheet.toDataURL("image/jpeg", 0.92) };
};
const mix = (a, b, t) => a + (b - a) * t;
window.it = () => it; window.ready = true;
