/*! Open Historia — the test page for worlds made from a description: draws single pictures and measures © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. shoot.mjs opens it. The same places are drawn with the tide city as it was before ("before") and with a made world ("made"), and measured the same way.
import { residents } from "./residents.js";
const canvas = document.getElementById("c"), rest = (ms) => new Promise((go) => { setTimeout(go, ms); });
const KINDS = {
  before: async () => { const { createIsles } = await import("../../../src/Game/Space/walk/isles/scene.js"); return createIsles({ canvas }); },
  made: async ({ world, hour, graphics }) => { const [{ createMade }, { default: say }] = await Promise.all([import("../../../src/Game/Space/made/scene.js"), import(`../../../src/Game/Space/made/worlds/${world}.js`)]); const { WebGLRenderer } = await import("three"), renderer = new WebGLRenderer({ canvas, antialias: true, stencil: true, preserveDrawingBuffer: true }); const made = createMade({ canvas, renderer, say, hour, worker: () => new Worker("/landWorker.js", { type: "module" }) }); if (graphics) made.graphics(graphics); return made; },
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
// (The game's own people, stood there for a picture: `people` [{ drawn, name, kind, x, z, turn }]. They keep what they are drawn with; only how light becomes a colour is this world's.)
let folk = null;
const stand = async (rows) => {
  const [{ createPeople }, { lookOfRace }, { ACESFilmicToneMapping }] = await Promise.all([import("../../../src/Game/Space/arms/people.js"), import("../../../src/Game/Space/races/looks.js"), import("three")]); folk?.dispose(); it.renderer.toneMapping = ACESFilmicToneMapping; it.renderer.toneMappingExposure = 0.62;
  folk = createPeople({ scene: it.scene, base: "/scene-maker/assets/", city: { domes: [], ways: [], plots: [] }, air: { domes: [{ x: 0, z: 0, open: [] }], ways: [], under: () => 0, airAt: () => 1, chokes: () => 0, pull: () => [0, 0], stopped: (_, x, z) => ({ x, z }) }, solid: { clear: (x, z) => ({ x, z }) }, toSun: it.all.toSun, looks: (row) => (row.kind ? lookOfRace(row.kind, row, "/") : null) });
  await folk.fill(rows.map((row) => ({ age: 32, stays: true, lit: 1, ...row }))); for (let n = 0; n < 12; n += 1) folk.step(1 / 30, { threat: null, camera: it.camera }); it.renderer.shadowMap.needsUpdate = true;
};
// (Who lives in the first town's place, for a picture or for measuring: `life` seconds of it have gone by.)
let life = null;
const live = async ({ life: seconds, bodies = 14, simple = false }) => { const { createLife } = await import("../../../src/Game/Space/made/life.js"), town = it.land.towns.near(0, 0)[0], { x, z } = it.camera.position; if (!life) { const from = performance.now(); life = createLife({ made: it, town, here: town.places[0], bodies, people: simple ? null : residents(it) }); await life.fill(); console.info(JSON.stringify({ lifeMs: Math.round(performance.now() - from) })); } for (let n = 0; n < seconds * 15; n += 1) { life.step(1 / 15, { x, z }, it.camera); } it.shadows(); console.info(JSON.stringify({ near: life.all.filter((one) => one.near).length, said: life.spoken.map((one) => one.text) })); };
// (`crowd`: so many of the people of a huge city, made/crowd/, after so many seconds; `whole`: so many of the closest as the game's whole models; `hour`: of the day.)
let crowd = null; const gather = async ({ crowd: many, after = 20, whole = 0, hour = 10 }) => {
  if (!crowd) { const [{ createCrowd }, { placeOfCity }, { default: people }] = await Promise.all([import("../../../src/Game/Space/made/crowd/crowd.js"), import("../../../src/Game/Space/made/crowd/ofCity.js"), import("../../../src/Game/Space/made/crowd/peoples/liss.js")]), t = performance.now(), place_ = placeOfCity({ city: it.say.city, besides: it.land.besides, clear: it.solid().clear, near: { x: 0, z: -200, r: 260 } }); window.crowdPlace = place_; console.info(JSON.stringify({ placeMs: Math.round(performance.now() - t), wrong: place_.wrong.length, points: place_.points.length, edges: place_.edges.length, spots: place_.spots.length, some: place_.wrong.slice(0, 12) }).slice(0, 1500)); const file = await fetch(`/space-age/made/${people.pack}`).then((got) => got.arrayBuffer()); crowd = await createCrowd({ made: it, place: place_, people, file, most: 1500, hour: typeof hour === "number" ? hour : hour === "night" ? 21 : 10, whole, folk: whole ? await residents(it, "/", people.dressed)() : null }); crowd.many(many, it.camera.position); crowd.figures.all?.(true); }
  const { x, z } = it.camera.position, t = performance.now(); for (let n = 0; n < after * 10; n += 1) crowd.step(0.1, { x, y: 0, z }); console.info(JSON.stringify({ stepMs: ((performance.now() - t) / (after * 10)).toFixed(2), used: crowd.mind.used })); if (crowd.near) { const from = performance.now(); await crowd.near.ready(crowd.mind.list, { x, z }); for (let n = 0; n < 20; n += 1) { crowd.step(1 / 30, { x, y: 0, z }); crowd.show(1 / 30); } console.info(JSON.stringify({ wholeMs: Math.round(performance.now() - from), whole: crowd.near.bodies.filter((one) => one.who).length })); } crowd.show(0.03); it.all.seconds.value = crowd.mind.seconds; it.shadows();
};
window.shoot = async (one) => {
  if (!it || kind !== one.kind || window.of_ !== `${one.world},${one.hour}`) { console.info(JSON.stringify({ opened: await window.open_(one) })); window.of_ = `${one.world},${one.hour}`; } if (one.graphics && it.graphics) it.graphics(one.graphics);
  place(one); if (one.people) await stand(one.people); it.all.seconds.value = one.seconds ?? 12; if (it.settled) await it.settled(); if (one.life) { await live(one); it.shadows(); } if (one.crowd) await gather(one); if (one.people) it.renderer.shadowMap.needsUpdate = true; let said = it.render(); if (one.graphics === "high") said = it.render(); it.renderer.getContext().finish(); return { url: canvas.toDataURL("image/jpeg", 0.93), said };
};
// The same views of any world, so that worlds can be judged side by side: from high up, from a hill's height, and as he sees it from places where one can stand. All on one sheet.
window.views = async (world) => {
  const first = await window.open_({ kind: "made", world }), { land } = it, base = land.sea > -1e3 ? land.sea : -1e9, spots = []; window.of_ = world;
  for (let n = 0; n < 4000 && spots.length < 4; n += 1) { const a = n * 2.39996, d = 24 * Math.sqrt(n), x = Math.cos(a) * d, z = Math.sin(a) * d, y = land.height(x, z); if (y < base + 0.8 || Math.hypot(land.height(x + 2, z) - y, land.height(x, z + 2) - y) > 0.9 || spots.some((one) => Math.hypot(one[0] - x, one[2] - z) < 260)) continue; spots.push([x, y, z]); }
  // (He looks to where most rises in front of him.)
  const best = ([x, y, z]) => { let way = 0, most = -1e9; for (let n = 0; n < 12; n += 1) { const a = (n / 12) * Math.PI * 2; let up = 0; for (const d of [40, 90, 180, 360, 700]) up = Math.max(up, (land.height(x + Math.cos(a) * d, z + Math.sin(a) * d) - y) / d ** 0.8); for (const d of [6, 14]) if (land.height(x + Math.cos(a) * d, z + Math.sin(a) * d) - y > 1.2) up -= 9; if (up > most) { most = up; way = a; } } return [x + Math.cos(way) * 100, y + 12, z + Math.sin(way) * 100]; };
  const list = [{ name: "1400 m up", eye: [0, 1400, 0], to: [-2600, 0, -1500] }, { name: "160 m up", eye: [0, Math.max(land.height(0, 0), base) + 160, 0], to: [-900, 0, -700] }, ...spots.map((at, n) => ({ name: `on foot ${n + 1}`, eye: [at[0], at[1] + 1.7, at[2]], to: best(at) }))], sheet = document.createElement("canvas"), c = sheet.getContext("2d"), W = 960, H = 540, said = []; sheet.width = W * 2; sheet.height = H * Math.ceil(list.length / 2);
  for (const [n, one] of list.entries()) { place(one); it.all.seconds.value = 12; await it.settled(); said.push({ name: one.name, at: one.eye.map(Math.round), ...it.render() }); c.drawImage(canvas, (n % 2) * W, Math.floor(n / 2) * H, W, H); }
  return { first, said, url: sheet.toDataURL("image/jpeg", 0.9) };
};
window.it = () => it; window.life_ = () => life; window.place_ = place; window.ready = true;
