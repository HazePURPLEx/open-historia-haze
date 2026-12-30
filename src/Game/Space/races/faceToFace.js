/*! Open Historia — somebody of another people, face to face © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One of them before their own sky, alive: they breathe, blink and look at whoever is there. Drawn on a canvas of its own, which gives its memory back when it is shut.
import { ACESFilmicToneMapping, DirectionalLight, PCFShadowMap, PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { createPeople } from "../arms/people.js";
import { createSolid } from "../walk/solid.js";
import { madeReady, picturesReady } from "../zoom/madeReady.js";
import { lookOfRace } from "./looks.js";

const HOMES = Object.freeze({ liss: async () => (await import("./lissHome.js")).createLissHome(), hurn: async () => (await import("./hurnHome.js")).createHurnHome() }), homeFor = async (id) => (HOMES[id] ? HOMES[id]() : (await import("./homeBehind.js")).createHomeBehind(id));
const OPEN = Object.freeze({ domes: [{ x: 0, z: 0, open: [] }], ways: [], under: () => 0, airAt: () => 1, chokes: () => 0, pull: () => [0, 0], stopped: (_, x, z) => ({ x, z }) });
const soft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const BLINK = 0.16, RATE = 1 / 30;
// Who changes how they look does it behind closed eyes (ilvane.js): from the first form to the next, and so on round.
const FORMS = ["lilac", "blue", "green", "red"], KEEPS = 7, TAKES = 3;

/** `who`: { kind, drawn, name, home, beside: [others who stand there, with x and z] } (runtime/space/age/races.js `speakerOf`); `base`: where the game's files are, `maker`: the scene maker's. Gives { size(w, h, dots), dispose() }; `onReady` once they stand there. */
export const createFaceToFace = async ({ canvas, who, base, maker, calm = false, onReady = () => {} }) => {
  const renderer = new WebGLRenderer({ canvas, antialias: true }), scene = new Scene(), camera = new PerspectiveCamera(24, 960 / 550, 0.1, 100); let gone = false, frame = 0, before = 0, seconds = 0, next = 2.2, home = null, people = null;
  renderer.toneMapping = ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; camera.position.set(0.1, 1.7, 1.72); camera.lookAt(-0.05, 1.645, 0); camera.updateMatrixWorld();
  const dispose = () => { if (gone) return; gone = true; cancelAnimationFrame(frame); people?.dispose(); home?.dispose(); renderer.dispose(); renderer.forceContextLoss(); };
  try {
    const rows = [who, ...(who.beside || [])].map(({ kind = who.kind, body, name, drawn, x = 0, z = 0 }) => ({ kind, body, name, drawn, lit: 1, age: 34, x, z, turn: 0, stays: true })), row = rows[0], [made, ...owns] = await Promise.all([homeFor(who.home), ...rows.map((one) => lookOfRace(one.kind, one, base))]), own = owns[0]; home = made; if (gone) { home.dispose(); return { size() {}, dispose }; }
    if (home.eye) { camera.position.set(...home.eye.at); camera.lookAt(...home.eye.to); camera.updateMatrixWorld(); }
    scene.add(home.group); home.light(scene, renderer);
    const sun = new DirectionalLight(home.sun.colour, home.sun.much), rim = new DirectionalLight(home.rim.colour, home.rim.much); sun.position.set(...home.sun.at); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 3; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.004; Object.assign(sun.shadow.camera, { left: -1.3, right: 1.3, top: 2, bottom: -1.2, near: 0.5, far: 14 }); rim.position.set(...home.rim.at); scene.add(sun, rim);
    people = createPeople({ scene, base: maker, city: { domes: [], ways: [], plots: [] }, air: OPEN, solid: createSolid(), looks: (one) => owns[rows.indexOf(one)] }); await people.fill(rows); if (gone) return { size() {}, dispose };
    const { person } = row.body.view; for (const { body } of rows) body.talks = { x: camera.position.x, z: camera.position.z };
    const draw = (dt) => {
      seconds += dt; if (seconds > next + BLINK) next = seconds + 2 + 3.5 * ((Math.sin(seconds * 12.9) + 1) / 2); let shut = seconds > next ? Math.sin(((seconds - next) / BLINK) * Math.PI) : 0;
      if (own.ways?.form && !calm) { const n = Math.floor(seconds / (KEEPS + TAKES)), s = seconds - n * (KEEPS + TAKES) - KEEPS, from = FORMS[n % FORMS.length]; if (s > 0) { own.ways.form(from, FORMS[(n + 1) % FORMS.length], s < 0.25 ? -0.1 : -0.03 + 0.85 * ((s - 0.25) / 2.3) ** 1.55); shut = Math.max(shut, soft(0.05, 0.3, s) * soft(1.35, 1.05, s)); } else own.ways.form(from, from, 2); }
      people.step(dt, { threat: null, camera }); person.setFace({ blinkL: shut, blinkR: shut }); home.step(calm ? 0 : seconds); renderer.render(scene, camera);
    };
    const turn = (now) => { if (gone) return; frame = requestAnimationFrame(turn); const dt = Math.min(0.1, (now - before) / 1000); if (dt < RATE) return; before = now; draw(dt); };
    // (What draws them is made ready beside the game, while their still picture stands there: on Windows that takes seconds, and the first time they are drawn everything would wait for it.)
    const meshes = []; scene.traverseVisible((one) => { if (one.isMesh) meshes.push(one); }); await madeReady(renderer, meshes, scene, camera); if (!gone) await picturesReady(renderer, meshes, () => gone); if (gone) return { size() {}, dispose };
    for (let n = 0; n < 12; n += 1) people.step(RATE, { threat: null, camera }); draw(0); onReady(); before = performance.now(); if (!calm) frame = requestAnimationFrame(turn);
    return { size(w, h, dots) { renderer.setPixelRatio(dots); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); draw(0); }, dispose };
  } catch (error) { dispose(); throw error; }
};
