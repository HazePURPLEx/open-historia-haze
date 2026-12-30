/*! Open Historia — the test page for worlds made from a description: draws single pictures and measures © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. shoot.mjs opens it. The same places are drawn with the tide city as it was before ("before") and with a made world ("made"), and measured the same way.
const canvas = document.getElementById("c"), rest = (ms) => new Promise((go) => { setTimeout(go, ms); });
const KINDS = {
  before: async () => { const { createIsles } = await import("../../../src/Game/Space/walk/isles/scene.js"); return createIsles({ canvas }); },
  made: async ({ world }) => { const [{ createMade }, { WORLDS }] = await Promise.all([import("../../../src/Game/Space/made/scene.js"), import("../../../src/Game/Space/made/worlds.js")]); return createMade({ canvas, say: WORLDS[world], worker: () => new Worker("/landWorker.js", { type: "module" }) }); },
};
let it = null, kind = "";
/** Makes a world: how long it took, and the longest time the page stood still meanwhile. */
window.open_ = async (one) => {
  it?.dispose?.(); let longest = 0, last = performance.now(); const from = last, beat = setInterval(() => { const now = performance.now(); longest = Math.max(longest, now - last); last = now; }, 4), { w = 1280, h = 720, dots = 1 } = one;
  it = await KINDS[one.kind](one); kind = one.kind; it.size(w, h, dots); const at = one.at || [0, 0]; it.follow(at[0], at[1], true); await rest(5); const shown = performance.now(); if (it.ready) await it.ready(); it.render(); it.renderer.getContext().finish(); await rest(20); clearInterval(beat);
  return { made: Math.round(shown - from), first: Math.round(performance.now() - from), stop: Math.round(longest), programs: it.renderer.info.programs.length };
};
// (`up`: so high above the ground there, instead of the height in `eye`.)
const place = ({ eye: eye_, to, fov = 65, near = null, up = null }) => { const c = it.camera, eye = up === null ? eye_ : [eye_[0], it.ground(eye_[0], eye_[2]) + up, eye_[2]]; c.fov = fov; if (near) c.near = near; c.updateProjectionMatrix(); const [x, y, z] = eye; c.position.set(x, y, z); c.lookAt(...to); c.updateMatrixWorld(); it.follow(x, z, true); };
window.shoot = async (one) => {
  if (!it || kind !== one.kind || window.of_ !== one.world) { console.info(JSON.stringify({ opened: await window.open_(one) })); window.of_ = one.world; }
  place(one); it.all.seconds.value = one.seconds ?? 12; if (it.settled) await it.settled(); const said = it.render(); it.renderer.getContext().finish(); return { url: canvas.toDataURL("image/jpeg", 0.93), said };
};
window.it = () => it; window.place_ = place; window.ready = true;
