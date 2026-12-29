/*! Open Historia — weapons whose look the owner found: ready-made models, read from files © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// public/space-age/arms/<look>.bin and four pictures of each, made by scripts/space-age/arm-models/bake.py; whose they were: CREDITS.txt there. Metres, 0 where the web of
// the thumb lies, the muzzle to -z, as models.js has it. What moves is a part of its own; what the model never had (a magazine, a barrel under the slide) is built here.
import { BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, Mesh, MeshBasicMaterial, MeshStandardMaterial, ObjectSpaceNormalMap, SRGBColorSpace, TextureLoader } from "three";
import { hew, readHewn } from "./hewn.js";
import { builder, KIND } from "./kit.js";

const FILES = `${import.meta.env?.BASE_URL || "/"}space-age/arms/`;
// Tape somebody wound round it, from one spot to another: \`high\` and \`wide\` from its middle, each turn over the end of the last.
const TAPE = { color: "#6b2a24", rough: 0.86, metal: 0, kind: KIND.cloth, wear: 0 }, taped = (b, [f0, y0], [f1, y1], high, wide, turns) => {
  const l = Math.hypot(f1 - f0, y1 - y0), u = [(f1 - f0) / l, (y1 - y0) / l], ring = (t, out) => ({ f: 0, ring: Array.from({ length: 28 }, (_, n) => { const a = (n / 28) * 6.28319, c = Math.cos(a), s = Math.sin(a), h = Math.sign(s) * Math.abs(s) ** 0.6 * (high + out); return [Math.sign(c) * Math.abs(c) ** 0.6 * (wide + out), h, t]; }) });
  for (let n = 0; n < turns; n += 1) { const at = (k) => ((n + k) / turns) * l + Math.sin(n * 2.3) * 0.8, rows = [[0, 0], [0.02, 0.9], [0.98, 1.3], [1.1, 0.2]].map(([k, out]) => ring(at(k), out + (n % 2) * 0.25).ring); b.net(TAPE, rows.length - 1, 28, (i, k) => { const [x, h, t] = rows[i][k % 28]; return [x, y0 + u[1] * t + u[0] * h, -(f0 + u[0] * t - u[1] * h)]; }, (i, k) => { const [x, h] = rows[i][k % 28], n = Math.hypot(x / wide, h / high) || 1; return [x / wide / n, (u[0] * h) / high / n, (u[1] * h) / high / n]; }); }
};
// (Millimetres, as in models.js.) `inner`: what is seen under the slide while it is back; `mag`: the magazine above its foot; `rounds`: whether its own screens show what is in it.
const LOOKS = Object.freeze({
  hazard: { inner: (b) => { b.of("dark").block(-8, 8, 14, 33, -52, 132, 1); b.of("steel").turn([[60, 7.6], [147, 7.6]], { y: 27.4 }); taped(b, [-26, -46], [-42, -78], 31, 17.5, 5); }, mag: [[-4, -28], [-26, -100], [-60, -96], [-38, -28]], muzzle: [155, 27.4], sight: [49.2, -150], eject: [15, 38, 42], down: [-0.35, -1] },
  calibrator: { inner: (b) => { b.of("dark").block(-5, 5, 32, 47, -40, 224, 1); b.of("steel").turn([[20, 5.6], [228, 5.6]], { y: 45 }); }, mag: [[0, -24], [-16, -84], [-50, -78], [-34, -24]], muzzle: [237, 45], sight: [74, -150], eject: [14, 60, 48], down: [-0.3, -1], glass: [[4, 74, 10.4, 7.4]], dot: "#ff6a2a", rounds: true },
});
// Those cut of small faces (hewn.js): what they are made of, and which of it moves: [f, y] it turns round, and the box it lies in ([f0, f1, y0, y1, how far to a side]). `chain`: hangs, and swings.
const HEWN = Object.freeze({
  abyss: {
    stuffs: [{ color: "#17140f", rough: 0.4, metal: 0.82, kind: KIND.metal, wear: 0.15 }, { color: "#3a2a24", rough: 0.42, metal: 0.1, kind: KIND.polymer, wear: 0 }, { color: "#7a5f38", rough: 0.3, metal: 0.97, kind: KIND.metal, wear: 0 }, { color: "#ff741c", rough: 0.1, metal: 0, kind: KIND.crystal, wear: 0 }],
    rims: [{ color: "#5c5147", rough: 0.36, metal: 0.95, kind: KIND.metal, wear: 0 }, { color: "#5a3c2e", rough: 0.4, metal: 0.4, kind: KIND.metal, wear: 0 }, { color: "#a8875a", rough: 0.28, metal: 1, kind: KIND.metal, wear: 0 }, null],
    moves: { trigger: [[17, -4], [4, 28, -30, -6, 7]], chain: [[47.5, -28], [42, 53, -70, -28, 9]] }, light: [[-52, 38], [-38, 38], 19], muzzle: [236, 32], sight: [80, -27], eject: null, down: null,
  },
});
export const isHewn = (look) => Object.hasOwn(HEWN, look ?? ""), isMade = (look) => Object.hasOwn(LOOKS, look ?? "") || isHewn(look);
const inBox = ([f0, f1, y0, y1, w], [x, y, z]) => -z > f0 && -z < f1 && y > y0 && y < y1 && Math.abs(x) < w;
/** What is cut out of such a file: { name: geometry }, each round the spot it turns about. */
export const hewnParts = (look, file) => {
  const { stuffs, rims, moves, light: [a, c, r] } = HEWN[look], read = readHewn(file), parts = {}, cut = (keep, [f, y] = [0, 0], more = () => {}) => { const b = builder(); b.moved(([x, h, z]) => [x, h - y, z + f], () => { hew(b, read, { stuffs, rims, keep }); more(b); }); return b.done(); };
  for (const [name, [at, box]] of Object.entries(moves)) parts[name] = cut((p) => inBox(box, p), at); parts.body = cut((p) => !Object.values(moves).some(([, box]) => inBox(box, p)), [0, 0], (b) => b.of(stuffs[3]).lit([0, a[1], -a[0]], [0, c[1], -c[0]], r)); return parts;
};

/** The shapes in one file: { parts: { name: geometry }, pivot, screens }. Pure. */
export const readMade = (buffer) => {
  const long = new DataView(buffer).getUint32(0, true), told = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, long))), base = 4 + long, wide = told.high.map((v, k) => v - told.low[k]), parts = {};
  for (const [name, { at, points, corners }] of Object.entries(told.parts)) {
    const spots = new Uint16Array(buffer, base + at, points * 3), flat = new Uint16Array(buffer, base + at + points * 6, points * 2), index = new Uint16Array(buffer, base + at + points * 10, corners), own = name === "trigger" ? told.pivot : [0, 0, 0], g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(Float32Array.from(spots, (v, n) => told.low[n % 3] + (v / 65535) * wide[n % 3] - own[n % 3]), 3)); g.setAttribute("uv", new BufferAttribute(flat, 2, true)); g.setIndex(new BufferAttribute(index, 1)); g.computeVertexNormals(); g.computeBoundingSphere(); parts[name] = g;
  }
  return { parts, pivot: told.pivot || [0, 0, 0], screens: told.screens || {} };
};

// Each figure as seven bars, as a small screen shows it: top, the two upper sides, middle, the two lower sides, bottom.
const BARS = [[1, 0, 4, 1], [0, 1, 1, 3], [5, 1, 1, 3], [1, 4, 4, 1], [0, 5, 1, 3], [5, 5, 1, 3], [1, 8, 4, 1]], FIGURES = ["1110111", "0010010", "1011101", "1011011", "0111010", "1101011", "1101111", "1010010", "1111111", "1111011"];
/** What the screen of a weapon shows: how many are in it, as a figure and as a row of marks. `ink`: a canvas' 2d. */
const drawRounds = (ink, wide, high, left, holds) => {
  ink.fillStyle = "#020506"; ink.fillRect(0, 0, wide, high); const size = high / 13.5, figures = String(left).padStart(2, "0");
  [...figures].forEach((one, n) => { BARS.forEach(([x, y, w, h], k) => { ink.fillStyle = FIGURES[one][k] === "1" ? "#a8dcff" : "#0a1c2a"; ink.fillRect(wide * 0.48 + (n * 7.6 + x) * size, (1.6 + y) * size, w * size * 0.94, h * size * 0.94); }); });
  const step = (wide * 0.31) / Math.ceil(holds / 2); for (let n = 0; n < holds; n += 1) { ink.fillStyle = n < left ? "#5cb3f2" : "#0c2233"; ink.fillRect(wide * 0.13 + Math.floor(n / 2) * step, (n % 2 ? 6.4 : 1.6) * size, step * 0.6, size * 4); } ink.fillStyle = "#5cb3f2"; ink.fillRect(wide * 0.13, 11.6 * size, wide * 0.71 * (left / holds), size * 0.7);
};

const kept = new Map(), SHINES = 1.6;
/** Fetches one, once: afterwards `madeNow(look)` has it. */
export const fetchMade = (look) => {
  if (!kept.has(look)) kept.set(look, (async () => {
    if (isHewn(look)) { const answer = await fetch(`${FILES}${look}.bin`); if (!answer.ok) throw new Error(`The weapon ${look}: ${answer.status}`); const now = { parts: hewnParts(look, await answer.arrayBuffer()) }; kept.get(look).now = now; return now; }
    const pictures = new TextureLoader(), [file, ...maps] = await Promise.all([fetch(`${FILES}${look}.bin`).then((answer) => { if (!answer.ok) throw new Error(`The weapon ${look}: ${answer.status}`); return answer.arrayBuffer(); }), ...["colour", "faces", "surface", "glow"].map((name) => pictures.loadAsync(`${FILES}${look}-${name}.webp`))]), [colour, faces, surface, glow] = maps;
    for (const map of maps) { map.flipY = false; map.anisotropy = 8; } colour.colorSpace = glow.colorSpace = SRGBColorSpace;
    const now = { ...readMade(file), stuff: new MeshStandardMaterial({ map: colour, normalMap: faces, normalMapType: ObjectSpaceNormalMap, roughnessMap: surface, metalnessMap: surface, roughness: 1, metalness: 1, emissive: "#ffffff", emissiveMap: glow, emissiveIntensity: SHINES, envMapIntensity: 1.5, side: DoubleSide }) }; kept.get(look).now = now; return now;
  })().catch((error) => { kept.delete(look); throw error; }));
  return kept.get(look);
};
export const madeNow = (look) => kept.get(look)?.now || null;

/** What models.js's createArm needs of one that has been fetched: its measures, its parts as meshes, and `rounds(left, holds)` for its screens. `stuff`: createArmStuff's, for what is built here. */
export const madeArm = (look, stuff) => {
  if (isHewn(look)) { const { moves, muzzle, sight, eject, down } = HEWN[look], parts = {}, still = [], own = []; for (const [name, shape] of Object.entries(madeNow(look).parts)) { const one = new Mesh(shape, stuff); one.frustumCulled = false; one.receiveShadow = true; if (moves[name]) { const [f, y] = moves[name][0]; one.position.set(0, y / 1000, -f / 1000); parts[name] = one; } else still.push(one); } return { muzzle, sight, eject, down, parts, still, own, rounds: null, hold: "both", fore: [0, 0], lamps: madeNow(look).parts.body.userData.lamps }; }
  const now = madeNow(look), row = LOOKS[look], parts = {}, own = [], still = []; const mesh = (shape, of) => { const one = new Mesh(shape, of); one.frustumCulled = false; one.receiveShadow = true; return one; }, built = (work) => { const b = builder(); work(b); const shape = b.done(); own.push(shape); return mesh(shape, stuff); };
  for (const [name, shape] of Object.entries(now.parts)) { const one = mesh(shape, now.stuff); if (name === "body") still.push(one); else parts[name] = one; } parts.trigger.position.set(...now.pivot); still.push(built(row.inner)); parts.mag.add(built((b) => b.of("black").side(row.mag, -11, 11, { b: 1 }).of("brass").turn([[-26, 0.1], [-26, 4.9], [-8, 4.9], [-2, 3], [0, 0.4]], { x: 0, y: row.mag[0][1] + 4, many: 14 })));
  let rounds = null; if (row.rounds) {
    const canvas = document.createElement("canvas"); canvas.width = 256; canvas.height = 88; const ink = canvas.getContext("2d"), map = new CanvasTexture(canvas), of = new MeshBasicMaterial({ map, toneMapped: false }); map.colorSpace = SRGBColorSpace; map.anisotropy = 8; own.push(map, of);
    for (const corners of Object.values(now.screens)) { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(Float32Array.from(corners.flat()), 3)); const [a, b] = [corners[0], corners[1]].map((p) => p[2]), [c, d] = [corners[3], corners[2]].map((p) => p[2]), long = b - a; g.setAttribute("uv", new BufferAttribute(Float32Array.from([0, 1, 1, 1, (d - a) / long, 0, (c - a) / long, 0]), 2)); g.setIndex(corners[0][0] < 0 ? [0, 3, 2, 0, 2, 1] : [0, 3, 2, 0, 2, 1]); own.push(g); parts.slide.add(mesh(g, of)); }
    let shown = -1; rounds = (left, holds) => { if (left === shown) return; shown = left; drawRounds(ink, canvas.width, canvas.height, left, holds); map.needsUpdate = true; };
  }
  return { ...row, parts, still, own, rounds, hold: "both", fore: [0, 0] };
};
