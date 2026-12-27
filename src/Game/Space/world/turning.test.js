/*! Open Historia — the world from space turns, and stands still when he asked for that © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// WorldView.jsx itself, put together with esbuild, with a pretend screen, clock and ball: what the ball is told to draw is what is looked at. It once stood
// still for everybody, and no comet ever fell, since "has he asked for less motion?" was never really asked.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import test from "node:test";

const { build } = createRequire(import.meta.url)("esbuild");
const PRETEND = {
  "react": `const it = globalThis.__world; export const useRef = (now) => { const at = it.at++; return (it.refs[at] ??= { current: it.nodes[at] ?? now }); }; export const useState = (now) => [now, () => {}]; export const useEffect = (run) => { it.effects.push(run); }; export default { createElement: () => null, Fragment: "" };`,
  "globeGl.js": `export const createGlobe = () => ({ wear() {}, destroy() {}, draw: (what) => globalThis.__world.drawn.push(what) });`,
  "worldMaps.js": `export const heightAt = () => 0; export const seaLevel = () => -9900; export const loadMaps = async () => ({ heights: { w: 8, h: 8, data: new Uint8Array(256) } });`,
  "mapSettings.js": `export const reduceMotionEnabled = () => globalThis.__world.still;`,
};
const made = build({
  entryPoints: [fileURLToPath(new URL("./WorldView.jsx", import.meta.url))], bundle: true, write: false, format: "cjs", loader: { ".css": "empty" }, logLevel: "silent",
  plugins: [{ name: "pretend", setup(at) {
    at.onResolve({ filter: /(^react|globeGl\.js|worldMaps\.js|mapSettings\.js)$/ }, ({ path }) => ({ path: path.split("/").at(-1), namespace: "pretend" }));
    at.onLoad({ filter: /.*/, namespace: "pretend" }, ({ path }) => ({ contents: PRETEND[path] }));
  } }],
}).then(({ outputFiles }) => outputFiles[0].text);

// The world open for `seconds`, sixty times a second: { drawn: what the ball was told, lines: how many lines were drawn over it (a comet's tail), asks: is another picture asked for }.
const watch = async (t, { still = false, comets = false, seconds = 3, held = false } = {}) => {
  const heard = {}, waiting = []; let lines = 0;
  const pen = new Proxy({}, { get: (own, key) => own[key] ?? (key === "stroke" ? () => { lines += 1; } : () => {}), set: (own, key, value) => { own[key] = value; return true; } });
  const canvas = () => ({ width: 0, height: 0, clientWidth: 600, clientHeight: 600, getContext: () => pen, addEventListener: (name, f) => { heard[name] = f; }, removeEventListener() {} });
  const box = { clientWidth: 600, clientHeight: 600, getBoundingClientRect: () => ({ width: 600, height: 600 }) };
  const pretend = {
    __world: { at: 0, refs: [], nodes: [box, canvas(), canvas()], effects: [], drawn: [], still },
    window: { devicePixelRatio: 1 }, document: { hidden: false, addEventListener() {}, removeEventListener() {} }, ResizeObserver: class { observe() {} disconnect() {} },
    requestAnimationFrame: (f) => waiting.push(f), cancelAnimationFrame() {},
  };
  const real = Object.fromEntries(Object.keys(pretend).map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  for (const [key, value] of Object.entries(pretend)) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  t.after(() => { for (const [key, was] of Object.entries(real)) if (was) Object.defineProperty(globalThis, key, was); else delete globalThis[key]; });
  const module = { exports: {} }; new Function("module", "exports", await made)(module, module.exports);
  const it = globalThis.__world, opened = new Promise((done) => { module.exports.WorldView({ place: "mars", bars: { air: 0.5, warmth: 0.5, water: 0.5, life: 0.2 }, comets, onReady: done }); });
  for (const run of it.effects) run();
  await opened;
  if (held) heard.pointerdown({ clientX: 0, clientY: 0, pointerId: 1 });
  for (let n = 1; n <= seconds * 60; n += 1) for (const run of waiting.splice(0)) run((n * 1000) / 60);
  return { drawn: it.drawn, lines, asks: waiting.length > 0 };
};

test("it turns by itself, slowly and evenly, and its clouds drift", async (t) => {
  const { drawn, asks } = await watch(t), [first, last] = [drawn[0], drawn.at(-1)];
  assert.ok(drawn.length > 150, `${drawn.length} pictures in three seconds`); assert.ok(asks);
  const turned = first.lon - last.lon; assert.ok(turned > 0.05 && turned < 0.2, `turned by ${turned}`); assert.ok(last.drift > first.drift);
  for (let n = 1; n < drawn.length; n += 1) assert.ok(drawn[n].lon <= drawn[n - 1].lon);
});
test("a comet is drawn while comets fall there, and none otherwise", async (t) => {
  assert.ok((await watch(t, { comets: true })).lines > 100); assert.equal((await watch(t)).lines, 0);
});
test("with Reduce motion it stands still, no comet falls and nothing is drawn again and again", async (t) => {
  const { drawn, lines, asks } = await watch(t, { still: true, comets: true });
  assert.ok(drawn.length >= 1 && drawn.length < 4, String(drawn.length)); assert.equal(new Set(drawn.map(({ lon }) => lon)).size, 1); assert.equal(lines, 0); assert.equal(asks, false);
});
test("it waits while he holds it", async (t) => { const { drawn } = await watch(t, { held: true }); assert.equal(new Set(drawn.map(({ lon }) => lon)).size, 1); });
