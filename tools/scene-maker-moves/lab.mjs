// (LAB_DIR may be another copy of the game, to compare with: it needs src/, public/ and node_modules/.)
// Real people (their drawn meshes and clothes) in node, no browser. LAB_DIR: which copy of the game.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url";
const dir = path.resolve(process.env.LAB_DIR || fileURLToPath(new URL("../..", import.meta.url))), url = (p) => pathToFileURL(path.join(dir, p)).href;
const was = globalThis.fetch; globalThis.fetch = async (u) => { const s = String(u); if (!s.startsWith("file:")) return was(u); const f = new URL(s); if (/webp$/.test(f.pathname)) return { ok: true, blob: async () => ({ size: 0 }), arrayBuffer: async () => new ArrayBuffer(0) }; const b = fs.readFileSync(f); return { ok: true, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; };
globalThis.createImageBitmap = async () => ({ width: 8, close() {} });
globalThis.OffscreenCanvas = class { constructor(w) { this.w = w; } getContext() { return { drawImage() {}, getImageData: () => ({ data: new Uint8ClampedArray(8 * 8 * 4) }) }; } };
export const { createMover, blankPose, blankAnimation, STARTS } = await import(url("src/SceneMaker/js/move/move.js"));
export const { loadPeople } = await import(url("src/SceneMaker/js/people/people.js"));
export const { PLACES, PIECES } = await import(url("src/SceneMaker/js/stage/places.js"));
export const press = await import(url("src/SceneMaker/js/move/press.js"));
export const cast = await loadPeople({ base: pathToFileURL(path.join(dir, "public/scene-maker/assets/")).href });
const room = (id) => { const P = PLACES.find((p) => p.id === id), ps = P.pieces.map(([k, x, z, yaw]) => ({ w: PIECES[k], k, x, z, c: Math.cos(yaw * Math.PI / 180), s: Math.sin(yaw * Math.PI / 180), yaw })); const ground = (x, z) => { let h = 0; for (const p of ps) for (const [a, b, c, d, y] of p.w.top || []) { const dx = x - p.x, dz = z - p.z, u = dx * p.c - dz * p.s, v = dx * p.s + dz * p.c; if (u > a && u < b && v > c && v < d) h = Math.max(h, y); } return h; };
  ground.rest = (x, z) => { let best = null, high = .2; for (const p of ps) for (const [a, b, c, d, y] of p.w.top || []) { const dx = x - p.x, dz = z - p.z, u = dx * p.c - dz * p.s, v = dx * p.s + dz * p.c; if (u > a && u < b && v > c && v < d && y > high) { high = y; best = { turned: p.yaw, ...(p.w.back ? { yaw: p.yaw, high: p.w.back[0], behind: v - p.w.back[1] } : {}) }; } } return best; };   // (as in stage.js)
  ground.board = (x, z) => { for (const p of ps) { const t = p.w.board; if (!t) continue; const dx = x - p.x, dz = z - p.z, u = dx * p.c - dz * p.s, v = dx * p.s + dz * p.c; if (t.round ? Math.hypot(u, v) < t.round : Math.abs(u) < t.wide && Math.abs(v) < t.deep) return t.high; } return 0; };   // (as in stage.js)
  const spots = [...P.spots, ...ps.flatMap((p) => p.w.spots.map((s) => ({ ...s, yaw: s.yaw + p.yaw, at: [p.x + s.at[0] * p.c + s.at[2] * p.s, s.at[1], p.z - s.at[0] * p.s + s.at[2] * p.c] })))]; return { ground, places: [{ id, label: P.label, spots }] }; };
export const ROOMS = { living: room("living"), bedroom: room("bedroom"), cafe: room("cafe") };
export const PAIRS = {
  shorts: { him: { shape: {}, look: { wear: { bottom: "shorts", top: "tee" } } }, her: { shape: {}, look: { hair: "wavy", wear: { top: "tee", bottom: "shorts", onepiece: "none" } } } },
  shortstall: { him: { shape: { height: 198 }, look: { wear: { bottom: "shorts", top: "tee" } } }, her: { shape: { height: 153 }, look: { hair: "wavy", wear: { top: "tee", bottom: "shorts", onepiece: "none" } } } },
  herhat: { him: { shape: {}, look: {} }, her: { shape: {}, look: { hair: "wavy", wear: { top: "tee", bottom: "jeans", onepiece: "none", hat: "widebrim" } } } },
  hishat: { him: { shape: {}, look: { wear: { hat: "widebrim" } } }, her: { shape: {}, look: { hair: "wavy", wear: { top: "tee", bottom: "jeans", onepiece: "none" } } } },
  twohats: { him: { shape: { height: 190 }, look: { wear: { hat: "widebrim" } } }, her: { shape: { height: 160 }, look: { hair: "wavy", wear: { top: "tee", bottom: "jeans", onepiece: "none", hat: "widebrim" } } } },
  usual: { him: { shape: {}, look: {} }, her: { shape: {}, look: { hair: "wavy", wear: { top: "tee", bottom: "jeans", onepiece: "none" } } } },
  tallshort: { him: { shape: { height: 198, muscle: .5 }, look: { wear: { over: "jacket", bottom: "trousers" } } }, her: { shape: { height: 153 }, look: { hair: "flowing", wear: { onepiece: "evening", shoes: "heels" } } } },
  shorttall: { him: { shape: { height: 166, weight: .7, stomach: .5 }, look: { wear: { top: "jumper", bottom: "chinos" } } }, her: { shape: { height: 184 }, look: { hair: "straight", wear: { top: "blouse", bottom: "skirt", onepiece: "none" } } } },
  broad: { him: { shape: { height: 186, muscle: 1, chest: .6, shoulders: .7 }, look: { wear: { top: "tee", bottom: "jeans" } } }, her: { shape: { height: 165, weight: .6, bust: .5, hips: .5 }, look: { hair: "loose", wear: { onepiece: "dress", over: "none" } } } },
};
const made = {}; export const people = async (key) => { if (made[key]) return made[key]; const o = {}; for (const who of ["him", "her"]) { const p = cast.create(who); p.setShape(PAIRS[key][who].shape); await p.setLook(PAIRS[key][who].look); await p.settled; p.root.visible = true; o[who] = p; } return made[key] = o; };
export const moverFor = async (key, place = "living") => { const P = await people(key), R = ROOMS[place], m = createMover({ ground: R.ground, places: () => R.places }); m.attach("him", P.him).attach("her", P.her); m.people = P; m.room = R; return m; };
