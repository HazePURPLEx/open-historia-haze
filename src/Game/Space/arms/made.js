/*! Open Historia — weapons whose look the owner found: ready-made models, read from files © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// public/space-age/arms/<look>.bin and four pictures of each, made by scripts/space-age/arm-models/bake.py; whose they were: CREDITS.txt there. Metres, 0 where the web of
// the thumb lies, the muzzle to -z, as models.js has it. What moves is a part of its own; what the model never had (a magazine, a barrel under the slide) is built here.
import { BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, ObjectSpaceNormalMap, SRGBColorSpace, TextureLoader } from "three";
import { builder } from "./kit.js";

const FILES = `${import.meta.env?.BASE_URL || "/"}space-age/arms/`;
// (Millimetres, as in models.js.) `inner`: what is seen under the slide while it is back; `mag`: the magazine above its foot; `rounds`: whether its own screens show what is in it.
const LOOKS = Object.freeze({
  hazard: { inner: (b) => { b.of("dark").block(-8, 8, 14, 33, -52, 132, 1); b.of("steel").turn([[60, 7.6], [147, 7.6]], { y: 27.4 }); }, mag: [[-4, -28], [-26, -100], [-60, -96], [-38, -28]], muzzle: [155, 27.4], sight: [49.2, -150], eject: [15, 38, 42], down: [-0.35, -1] },
  calibrator: { inner: (b) => { b.of("dark").block(-5, 5, 32, 47, -40, 224, 1); b.of("steel").turn([[20, 5.6], [228, 5.6]], { y: 45 }); }, mag: [[0, -24], [-16, -84], [-50, -78], [-34, -24]], muzzle: [237, 45], sight: [74, -150], eject: [14, 60, 48], down: [-0.3, -1], glass: [[4, 74, 10.4, 7.4]], dot: "#ff2a1c", rounds: true },
});
// The eighteen rifles (scripts/space-age/arm-models/rifles.py): their measures are in their files.
const RIFLES = new Set(["ash", "bellows", "broker", "compact", "current", "forge", "furnace", "lantern", "lintel", "longreach", "patrol", "reef", "slab", "tide", "warden", "wheel", "willow", "wing"]);
export const isMade = (look) => Object.hasOwn(LOOKS, look ?? "") || RIFLES.has(look);

/** The shapes in one file: { parts: { name: geometry }, pivot, screens }. Pure. */
export const readMade = (buffer) => {
  const long = new DataView(buffer).getUint32(0, true), told = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, long))), base = 4 + long, wide = told.high.map((v, k) => v - told.low[k]), parts = {};
  for (const [name, { at, points, corners }] of Object.entries(told.parts)) {
    const spots = new Uint16Array(buffer, base + at, points * 3), flat = new Uint16Array(buffer, base + at + points * 6, points * 2), index = new Uint16Array(buffer, base + at + points * 10, corners), own = name === "trigger" ? told.pivot : [0, 0, 0], g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(Float32Array.from(spots, (v, n) => told.low[n % 3] + (v / 65535) * wide[n % 3] - own[n % 3]), 3)); g.setAttribute("uv", new BufferAttribute(flat, 2, true)); g.setIndex(new BufferAttribute(index, 1)); g.computeVertexNormals(); g.computeBoundingSphere(); parts[name] = g;
  }
  return { parts, pivot: told.pivot || [0, 0, 0], screens: told.screens || {}, hand: told.hand || null };
};

// Each figure as seven bars, as a small screen shows it: top, the two upper sides, middle, the two lower sides, bottom.
const BARS = [[1, 0, 4, 1], [0, 1, 1, 3], [5, 1, 1, 3], [1, 4, 4, 1], [0, 5, 1, 3], [5, 5, 1, 3], [1, 8, 4, 1]], FIGURES = ["1110111", "0010010", "1011101", "1011011", "0111010", "1101011", "1101111", "1010010", "1111111", "1111011"];
/** What the screen of a weapon shows: how many are in it, as a figure and as a row of marks. `ink`: a canvas' 2d. */
const drawRounds = (ink, wide, high, left, holds) => {
  ink.fillStyle = "#020506"; ink.fillRect(0, 0, wide, high); const size = high / 13.5, figures = String(left).padStart(2, "0");
  [...figures].forEach((one, n) => { BARS.forEach(([x, y, w, h], k) => { ink.fillStyle = FIGURES[one][k] === "1" ? "#5dff8a" : "#08210f"; ink.fillRect(wide * 0.48 + (n * 7.6 + x) * size, (1.6 + y) * size, w * size * 0.94, h * size * 0.94); }); });
  const step = (wide * 0.31) / Math.ceil(holds / 2); for (let n = 0; n < holds; n += 1) { ink.fillStyle = n < left ? "#35e0d0" : "#0a2a28"; ink.fillRect(wide * 0.13 + Math.floor(n / 2) * step, (n % 2 ? 6.4 : 1.6) * size, step * 0.6, size * 4); } ink.fillStyle = "#35e0d0"; ink.fillRect(wide * 0.13, 11.6 * size, wide * 0.71 * (left / holds), size * 0.7);
};

const kept = new Map(), SHINES = 1.6;
/** Fetches one, once: afterwards `madeNow(look)` has it. */
export const fetchMade = (look) => {
  if (!kept.has(look)) kept.set(look, (async () => {
    const pictures = new TextureLoader(), [file, ...maps] = await Promise.all([fetch(`${FILES}${look}.bin`).then((answer) => { if (!answer.ok) throw new Error(`The weapon ${look}: ${answer.status}`); return answer.arrayBuffer(); }), ...["colour", "faces", "surface", "glow"].map((name) => pictures.loadAsync(`${FILES}${look}-${name}.webp`))]), [colour, faces, surface, glow] = maps;
    for (const map of maps) { map.flipY = false; map.anisotropy = 8; } colour.colorSpace = glow.colorSpace = SRGBColorSpace;
    const now = { ...readMade(file), stuff: new MeshStandardMaterial({ map: colour, normalMap: faces, normalMapType: ObjectSpaceNormalMap, roughnessMap: surface, metalnessMap: surface, roughness: 1, metalness: 1, emissive: "#ffffff", emissiveMap: glow, emissiveIntensity: SHINES, envMapIntensity: 1.5, side: DoubleSide }) }; kept.get(look).now = now; return now;
  })().catch((error) => { kept.delete(look); throw error; }));
  return kept.get(look);
};
export const madeNow = (look) => kept.get(look)?.now || null;

// One of the rifles: it has no trigger of its own to move, and only some have a magazine that comes off. What shines on it does so more as it is used.
const madeRifle = (now, stuff) => {
  const { hand } = now, parts = { trigger: new Group() }, own = [], still = []; const mesh = (shape, of) => { const one = new Mesh(shape, of); one.frustumCulled = false; one.receiveShadow = true; return one; };
  for (const [name, shape] of Object.entries(now.parts)) { if (name === "body") still.push(mesh(shape, now.stuff)); else parts[name] = mesh(shape, now.stuff); }
  if (hand.bore) { const b = builder(), [f, y] = hand.muzzle; b.of("bore").turn([[f - 4, 0.1], [f - 4, hand.bore], [f + 0.8, hand.bore], [f + 0.8, 0.1]], { y }); const shape = b.done(); own.push(shape); still.push(mesh(shape, stuff)); }
  return { ...hand, parts, still, own, hold: "under", shines: (much) => { now.stuff.emissiveIntensity = SHINES * (1 + 1.2 * much); } };
};

/** What models.js's createArm needs of one that has been fetched: its measures, its parts as meshes, and `rounds(left, holds)` for its screens. `stuff`: createArmStuff's, for what is built here. */
export const madeArm = (look, stuff) => {
  const now = madeNow(look); if (now.hand) return madeRifle(now, stuff); const row = LOOKS[look], parts = {}, own = [], still = []; const mesh = (shape, of) => { const one = new Mesh(shape, of); one.frustumCulled = false; one.receiveShadow = true; return one; }, built = (work) => { const b = builder(); work(b); const shape = b.done(); own.push(shape); return mesh(shape, stuff); };
  for (const [name, shape] of Object.entries(now.parts)) { const one = mesh(shape, now.stuff); if (name === "body") still.push(one); else parts[name] = one; } parts.trigger.position.set(...now.pivot); still.push(built(row.inner)); parts.mag.add(built((b) => b.of("black").side(row.mag, -11, 11, { b: 1 }).of("brass").turn([[-26, 0.1], [-26, 4.9], [-8, 4.9], [-2, 3], [0, 0.4]], { x: 0, y: row.mag[0][1] + 4, many: 14 })));
  let rounds = null; if (row.rounds) {
    const canvas = document.createElement("canvas"); canvas.width = 256; canvas.height = 88; const ink = canvas.getContext("2d"), map = new CanvasTexture(canvas), of = new MeshBasicMaterial({ map, toneMapped: false }); map.colorSpace = SRGBColorSpace; map.anisotropy = 8; own.push(map, of);
    for (const corners of Object.values(now.screens)) { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(Float32Array.from(corners.flat()), 3)); const [a, b] = [corners[0], corners[1]].map((p) => p[2]), [c, d] = [corners[3], corners[2]].map((p) => p[2]), long = b - a; g.setAttribute("uv", new BufferAttribute(Float32Array.from([0, 1, 1, 1, (d - a) / long, 0, (c - a) / long, 0]), 2)); g.setIndex(corners[0][0] < 0 ? [0, 3, 2, 0, 2, 1] : [0, 3, 2, 0, 2, 1]); own.push(g); parts.slide.add(mesh(g, of)); }
    let shown = -1; rounds = (left, holds) => { if (left === shown) return; shown = left; drawRounds(ink, canvas.width, canvas.height, left, holds); map.needsUpdate = true; };
  }
  return { ...row, parts, still, own, rounds, hold: "both", fore: [0, 0] };
};
