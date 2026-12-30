/*! Open Historia — a crowd in a city: single pictures, a film, and what it costs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. film.mjs beside it opens it.
import { WebGLRenderer } from "three";
import { createCrowd } from "../../../src/Game/Space/made/crowd/crowd.js";
import { placeOfCityBy } from "../../../src/Game/Space/made/crowd/ofCity.js";
import liss from "../../../src/Game/Space/made/crowd/peoples/liss.js";
import { createMade } from "../../../src/Game/Space/made/scene.js";
import city from "../../../src/Game/Space/made/worlds/liss-city.js";
import { residents } from "../made-worlds/residents.js";

const canvas = document.getElementById("c"); let made = null, crowd = null;
/** The longest time the page stands still from now on. */
const watches = () => { let most = 0, last = performance.now(); const beat = setInterval(() => { const now = performance.now(); most = Math.max(most, now - last); last = now; }, 4); return () => { clearInterval(beat); return Math.round(most); }; };
/** `add`: more places, to look at something; `whole`: so many of the game's whole models; `light`: "night" for the city by night; `graphics`: "high". */
window.open_ = async ({ w = 1280, h = 720, hour = 13, light, graphics, at = [0, 0], r = 260, add = [], whole = 0 } = {}) => {
  const renderer = new WebGLRenderer({ canvas, antialias: true, stencil: true, preserveDrawingBuffer: true }), say = { ...city, city: { ...city.city, places: [...city.city.places, ...add] } }; made = createMade({ canvas, renderer, say, hour: light, worker: () => new Worker("/landWorker.js", { type: "module" }) }); if (graphics) made.graphics(graphics); made.size(w, h, 1); made.follow(at[0], at[1], true); await made.ready();
  const file = await (await fetch(`/space-age/made/${liss.pack}`)).arrayBuffer(), longest = watches(), t = performance.now(), place = await placeOfCityBy({ city: say.city, besides: made.land.besides, clear: made.solid().clear, near: { x: at[0], z: at[1], r } }), stood = longest(), placeMs = Math.round(performance.now() - t); crowd = await createCrowd({ made, place, people: liss, file, most: 1500, hour, whole, folk: whole ? await residents(made, "/", liss.dressed)() : null }); return { placeMs, stood, points: place.points.length, wrong: place.wrong };
};
const looks = ({ eye, to, fov = 60 }) => { const c = made.camera; c.fov = fov; c.near = 0.08; c.updateProjectionMatrix(); c.position.set(...eye); c.lookAt(...to); c.updateMatrixWorld(); return { x: eye[0], y: eye[1] - 1.68, z: eye[2], turn: Math.atan2(to[0] - eye[0], -(to[2] - eye[2])) }; };
/** `many` people, `run` more seconds of their lives, then a picture. */
window.shoot = async (one) => {
  const { many = 300, run = 20, fresh = false, eye } = one, him = looks(one); if (fresh) crowd.many(0); crowd.many(many, him); for (let n = 0; n < run * 20; n += 1) crowd.step(1 / 20, him); let wholeMs = 0; if (crowd.near) { const t = performance.now(), longest = watches(); await crowd.near.ready(crowd.mind.list, him); wholeMs = [Math.round(performance.now() - t), longest()]; } for (let n = 0; n < 14; n += 1) { crowd.step(1 / 30, him); crowd.show(1 / 30); }
  made.all.seconds.value = crowd.mind.seconds; made.follow(eye[0], eye[2], true); await made.ready(); made.shadows(); const said = made.render(); made.renderer.getContext().finish(); return { url: canvas.toDataURL("image/jpeg", 0.93), said, wholeMs, drawn: crowd.figures.drawn, triangles: crowd.figures.triangles, held: crowd.mind.list.filter((it) => it.state === "go" && it.v < 0.2 && it.off < 120).length, goes: crowd.mind.list.filter((it) => it.state === "go" && it.off < 120).length, spoken: crowd.spoken.map((it) => it.text), near: crowd.mind.list.filter((it) => it.off < 12).map((it) => `${crowd.pack.looks[it.which].name}:${it.state}:${it.name}${it.near ? ":whole" : ""}`) };
};
/** One picture further, `dt` seconds on. `walk`: metres a second he goes where he looks. */
window.next = async (one, dt, n) => { const { eye, to, walk = 0 } = one, d = [to[0] - eye[0], to[2] - eye[2]], l = Math.hypot(...d), s = walk * dt * (n + 1), x = (d[0] / l) * s, z = (d[1] / l) * s, him = looks({ ...one, eye: [eye[0] + x, eye[1], eye[2] + z], to: [to[0] + x, to[1], to[2] + z] }); for (let k = 0; k < 2; k += 1) crowd.step(dt / 2, him); crowd.show(dt); made.all.seconds.value = crowd.mind.seconds; made.follow(him.x, him.z); await made.settled(); made.render(); return canvas.toDataURL("image/jpeg", 0.9); };
/** What a picture costs, in milliseconds, the middle one of five: thinking, making ready to draw, drawing (up to the last dot). */
window.cost = () => { const gl = made.renderer.getContext(), dot = new Uint8Array(4), rows = [[], [], []]; let said = null; for (let n = 0; n < 5; n += 1) { const a = performance.now(); crowd.step(1 / 60, null); const b = performance.now(); crowd.show(1 / 60); const c = performance.now(); said = made.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot); const d = performance.now(); [b - a, c - b, d - c].forEach((v, k) => rows[k].push(v)); } const [think, ready, draw] = rows.map((r) => +r.sort((p, q) => p - q)[2].toFixed(2)); return { think, ready, draw, calls: said.calls, triangles: said.triangles, people: Math.round(crowd.figures.triangles), drawn: crowd.figures.drawn }; };
/** For looking for jams: who can't go on where, and the ways about there. */
window.jam = ({ x, z, r }) => { const { place, mind } = crowd, near = (a, b) => Math.hypot(a - x, b - z) < r; const here = mind.list.filter((it) => it.state === "go" && near(it.x, it.z)); return { goes: here.length, held: here.filter((it) => it.v < 0.2).length, points: place.points.map(([a, h, b], n) => [n, +a.toFixed(1), +h.toFixed(1), +b.toFixed(1)]).filter(([, a, , b]) => near(a, b)), edges: place.edges.filter((e) => near(e.ax, e.az) || near(e.bx, e.bz)).map((e) => [e.n, e.a, e.b, e.wide]) }; };
window.made_ = () => made; window.crowd_ = () => crowd; window.ready = true;
