/*! Open Historia — trees, bushes and grass, close enough to stand under © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A tree is a trunk that forks and some hundred small sprays of leaves on its twigs. Three are grown once and set down many times, each turned and sized for
// itself; far off a rounder one with few leaves stands for them. The spray is drawn here, no picture is fetched.
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, InstancedMesh, LinearMipmapLinearFilter, Matrix4, MeshStandardMaterial, Quaternion, SRGBColorSpace, Vector3 } from "three";
import { hash } from "../ground/land.js";
import { FAR, SKY } from "./air.js";
import { builder, KIND } from "./shapes.js";

const spray = (tones = null) => {
  const c = document.createElement("canvas"), S = 256; c.width = c.height = S; const g = c.getContext("2d"); g.clearRect(0, 0, S, S); g.strokeStyle = "#5a4a30"; g.lineWidth = 3;
  const leaf = (x, y, a, l, w) => { const v = 0.78 + 0.35 * hash(Math.round(x), Math.round(y), 5); g.save(); g.translate(x, y); g.rotate(a); const own = tones && new Color(tones[Math.round(x) % 3 === 0 ? 2 : 0]).multiplyScalar(v); g.fillStyle = own ? own.getStyle() : `rgb(${92 * v},${128 * v},${50 * v})`; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w, -l * 0.45, 0, -l); g.quadraticCurveTo(-w, -l * 0.45, 0, 0); g.fill(); g.strokeStyle = own ? own.multiplyScalar(1.4).getStyle() : `rgb(${120 * v},${150 * v},${74 * v})`; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l * 0.9); g.stroke(); g.restore(); };
  for (let k = 0; k < 7; k += 1) { const a = (k / 7) * 6.283 + 0.3, long = 78 + 34 * hash(k, 1, 7); for (let n = 0; n < 7; n += 1) { const t = (n + 1.2) / 7.6, x = S / 2 + Math.sin(a) * long * t, y = S / 2 - Math.cos(a) * long * t; for (const s of [-1, 1]) leaf(x, y, a + s * (0.75 + 0.35 * hash(k, n, s + 2)), 30 - 9 * t, 9); } leaf(S / 2 + Math.sin(a) * long, S / 2 - Math.cos(a) * long, a, 26, 9); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; return t;
};
// (`tones`: colours of its own instead of ours, the last of them the light at the tip of some.)
const blade = (tones = null) => { const c = document.createElement("canvas"), W = 256, H = 128; c.width = W; c.height = H; const g = c.getContext("2d"); for (let n = 0; n < 60; n += 1) { const x = hash(n, 1, 2) * W, h = 40 + 80 * hash(n, 2, 2), lean = (hash(n, 3, 2) - 0.5) * 46, v = 0.7 + 0.5 * hash(n, 4, 2); const own = tones && new Color(tones[n % (tones.length - 1)]).multiplyScalar(0.8 + 0.5 * hash(n, 4, 2)); g.fillStyle = own ? own.getStyle() : `rgb(${96 * v},${126 * v},${46 * v})`; g.beginPath(); g.moveTo(x - 3, H); g.quadraticCurveTo(x + lean * 0.3, H - h * 0.6, x + lean, H - h); g.quadraticCurveTo(x + lean * 0.4 + 3, H - h * 0.5, x + 3, H); g.fill(); if (tones && n % 5 === 0) { g.fillStyle = tones.at(-1); g.beginPath(); g.ellipse(x + lean, H - h, 2.6, 5, 0, 0, 6.3); g.fill(); } } const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; };
// Leaves on flat cards: [middle, how big, turned by]. They take the light as a ball round the tree's own middle would.
const cards = (rows, mid) => { const pos = [], nor = [], uv = [], index = []; for (const { at, size, turn } of rows) { const a = new Vector3(1, 0, 0).applyQuaternion(turn), b = new Vector3(0, 1, 0).applyQuaternion(turn), n = pos.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = at.clone().addScaledVector(a, u * size).addScaledVector(b, v * size), m = p.clone().sub(mid).normalize(); m.y = m.y * 0.8 + 0.25; m.normalize(); pos.push(p.x, p.y, p.z); nor.push(m.x, m.y, m.z); uv.push((u + 1) / 2, (v + 1) / 2); } index.push(n, n + 1, n + 2, n, n + 2, n + 3); } const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(Float32Array.from(pos), 3)); g.setAttribute("normal", new BufferAttribute(Float32Array.from(nor), 3)); g.setAttribute("uv", new BufferAttribute(Float32Array.from(uv), 2)); g.setIndex(index); return g; };
const turned = (n, k) => new Quaternion(hash(n, k, 1) - 0.5, hash(n, k, 2) - 0.5, hash(n, k, 3) - 0.5, hash(n, k, 4) - 0.5).normalize();
// (One whose crown is 1 to each side, its middle 2.1 up.) `up`: how far its branches rise, `flat`: how far they lie down, `long`: its trunk, `bark`: its colour, `thick`: how thick it is.
const grow = (seed, twigs, size, { up = 0.36, flat = 0, long: trunk = 1.25, bark = "#6d5846", thick = 0.085, wide = 1 } = {}) => {
  const wood = builder(), rows = []; let count = 0;
  const branch = (from, way, long, r, left) => { const to = from.clone().addScaledVector(way, long); wood.bar(from.toArray(), to.toArray(), r, KIND.trodden, bark, { sides: left > 2 ? 9 : 5, r2: r * 0.68 }); if (left <= 1) for (let n = 0; n < twigs; n += 1) { count += 1; const at = from.clone().lerp(to, 0.25 + 0.85 * hash(count, seed, 9)).add(new Vector3(hash(count, seed, 11) - 0.5, hash(count, seed, 12) - 0.5, hash(count, seed, 13) - 0.5).multiplyScalar(0.34 * wide)); rows.push({ at, size: size * (0.75 + 0.5 * hash(count, seed, 14)), turn: turned(count, seed) }); } if (!left) return;
    const forks = left > 2 ? 4 : 3; for (let n = 0; n < forks; n += 1) { const a = (n / forks) * 6.283 + hash(count + n, seed, 20 + left) * 2, w = new Vector3(Math.cos(a), (0.45 + 0.55 * hash(n, seed, left)) * (1 - flat), Math.sin(a)).normalize().lerp(way, up).normalize(); branch(from.clone().lerp(to, 0.72 + 0.28 * hash(n, left, seed)), w, long * (0.58 + 0.16 * hash(n, seed + left, 3)), r * 0.6, left - 1); } };
  branch(new Vector3(0, -0.1, 0), new Vector3((hash(seed, 1, 1) - 0.5) * 0.12, 1, (hash(seed, 2, 1) - 0.5) * 0.12).normalize(), trunk, thick, 3); return { wood: wood.done(), leaves: cards(rows, new Vector3(0, trunk + 0.5, 0)) };
};
// The kinds a town plants (`kind` of a tree): its shape, the colour of its leaves, how high and wide its crown is against a round one, and for those far off how its ball of leaves is stretched.
const KINDS = [
  { how: [1, 7, 0.27], hue: [1, 1, 1], tall: 1.12, wide: 0.95, far: [1, 1.9, 1] },
  // slim and upright, planted in rows
  { how: [7, 8, 0.2, { up: 0.74, long: 1.5, wide: 0.7 }], hue: [0.72, 0.9, 0.8], tall: 1.3, wide: 0.8, far: [0.5, 2.5, 2.7] },
  // pale bark and light, thin leaves
  { how: [4, 5, 0.19, { up: 0.55, long: 1.45, bark: "#d2ccc0", thick: 0.055 }], hue: [1.3, 1.16, 0.8], tall: 1.25, wide: 0.85, far: [0.68, 2.3, 1.7] },
  // broad and low, a roof of leaves
  { how: [5, 9, 0.28, { up: 0.16, flat: 0.45, long: 1.15, thick: 0.11 }], hue: [0.86, 0.95, 0.8], tall: 1, wide: 1.1, far: [1.25, 1.75, 0.62] },
  // dark red leaves
  { how: [2, 7, 0.29], hue: [1.55, 0.36, 0.62], tall: 1.05, wide: 0.95, far: [1, 1.85, 1] },
];
const ball = (seed, many, size) => cards(Array.from({ length: many }, (_, n) => { const y = hash(n, seed, 1) * 2 - 1, a = hash(n, seed, 2) * 6.283, r = 0.55 + 0.4 * hash(n, seed, 3), k = Math.sqrt(1 - y * y) * r; return { at: new Vector3(Math.cos(a) * k, y * r * 0.85, Math.sin(a) * k), size, turn: turned(n, seed + 40) }; }), new Vector3(0, -0.2, 0));

export const leafStuff = (all, map, { test = 0.42, key = "leaf", lit = null } = {}) => {
  const m = new MeshStandardMaterial({ map, alphaTest: test, alphaToCoverage: true, side: DoubleSide, roughness: 0.62 }); m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt;").replace("#include <project_vertex>", "#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvAt=(modelMatrix*q).xyz;}");
    // (Leaves let some of the Sun through: seen against it they are brighter and yellower. They hardly shine: a field of them would turn white.)
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt;${SKY}${FAR}`).replace("#include <map_fragment>", "#include <map_fragment>\n{vec2 a=dFdx(vMapUv)*256.,b=dFdy(vMapUv)*256.;float l=.5*log2(max(max(dot(a,a),dot(b,b)),1.));diffuseColor.a=min(1.,diffuseColor.a*(1.+l*.42));}").replace("#include <normal_fragment_begin>", "vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;").replace("#include <opaque_fragment>", (lit ? "outgoingLight+=diffuseColor.rgb*smoothstep(.5,.7,sampledDiffuseColor.b)*2.2;" : "") + "{vec3 v=normalize(vAt-cameraPosition);float t=pow(max(dot(v,toSun),0.),3.);outgoingLight+=reflectedLight.directDiffuse*vec3(" + (lit ? ".7,1.,.95" : ".9,1.,.35") + ")*t*1.1-reflectedLight.directSpecular*.9;}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  }; m.customProgramCacheKey = () => `walk-${key}${lit ? "-lit" : ""}`; return m;
};
const put = new Matrix4(), turn = new Quaternion(), where = new Vector3(), big = new Vector3(), UP = new Vector3(0, 1, 0), hue = new Color();
// One shape set down many times. `fill(rows)`: where they stand now; each keeps its own turn and tint by its number (`id`), whichever of them are drawn. `room`: how many there can ever be.
export const many = (shape, material, room, { shade = true, tone = 1, plain = false } = {}) => {
  const mesh = new InstancedMesh(shape, material, Math.max(1, room)); mesh.castShadow = shade; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.setColorAt(0, hue.setRGB(1, 1, 1));
  return { mesh, fill(rows) { mesh.count = rows.length; rows.forEach((one, n) => { const id = one.id ?? n, v = (0.95 + 0.5 * hash(id, 2, 77)) * tone; mesh.setMatrixAt(n, put.compose(where.set(one.x, one.y, one.z), turn.setFromAxisAngle(UP, hash(id, 1, 77) * 6.283), big.set(one.r, one.r * (one.tall || 1), one.r))); plain ? hue.setRGB(1, 1, 1) : hue.setRGB(v * (0.85 + 0.45 * hash(id, 3, 77)), v, v * 0.85); if (one.hue) hue.setRGB(hue.r * one.hue[0], hue.g * one.hue[1], hue.b * one.hue[2]); mesh.setColorAt(n, hue); }); mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true; mesh.visible = rows.length > 0; } };
};

/** How high a tree out on the land is for how wide it is: some are slim, some broad, by their number. */
export const slim = (id) => 0.72 + 0.75 * hash(id, 6, 77) ** 1.4;
/** Trees for open ground: three whole ones, a ball of leaves for those far off, a bush, and what leaves are drawn with. */
export const createTreeShapes = (all) => { const map = spray(), leafy = leafStuff(all, map), whole = [grow(1, 7, 0.27), grow(2, 7, 0.29), grow(5, 8, 0.25)], far = ball(6, 15, 0.52), bush = ball(4, 34, 0.32); return { leafy, whole, far, bush, dispose() { for (const one of [leafy, map, far, bush, ...whole.flatMap((kind) => [kind.wood, kind.leaves])]) one.dispose(); } }; };
/** `trees`: [{ x, y, z, r, bush, kind }], `kind` one of KINDS by its number; `forest`: those out on the land, `y` the ground they stand on. `near(x, z, reach)`: where he is now. The trees round him are whole ones, the rest are balls of leaves. */
export const createGreen = (all, stuff, { trees, forest = [], theme = null }) => {
  const map = spray(theme?.blades), leafy = leafStuff(all, map), kinds = KINDS.map(({ how }) => grow(...how)), ROOM = 900;
  const full = [...trees.filter((one) => !one.bush), ...forest.map((one) => ({ ...one, wild: true }))].map((one, id) => ({ ...one, id })), town = full.filter((one) => !one.wild).length;
  const made = kinds.map((kind) => ({ wood: many(kind.wood, stuff, ROOM, { plain: true }), leaves: many(kind.leaves, leafy, ROOM) })), rest = many(ball(3, 90, 0.27), leafy, town), wild = many(ball(6, 15, 0.52), leafy, full.length - town, { shade: false, tone: 0.8 }), bushes = many(ball(4, 34, 0.32), leafy, trees.length - town, { shade: false });
  bushes.fill(trees.filter((one) => one.bush).map((one) => ({ ...one, y: one.y + one.r * 0.55 })));
  const all_ = [...made.flatMap((one) => [one.wood, one.leaves]), rest, wild, bushes].map((one) => one.mesh);
  return {
    meshes: all_,
    near(x, z, reach = 120) {
      const close = KINDS.map(() => []), far = [], out = [];
      for (const one of full) {
        const kind = one.wild ? one.id % 4 === 1 ? 3 : 0 : one.kind || 0, { hue: tint, tall, wide, far: [across, up, high] } = KINDS[kind], row = close[kind];
        if (Math.hypot(one.x - x, one.z - z) < reach && row.length < ROOM) row.push(one.wild ? { ...one, r: one.r * 0.8, y: one.y - 0.2, tall: slim(one.id) } : { ...one, r: one.r * wide, tall, hue: tint }); else if (one.wild) out.push({ ...one, y: one.y + one.r * 0.75, tall: 1.15 }); else far.push({ ...one, r: one.r * across, y: one.y + one.r * up, tall: high, hue: tint });
      }
      close.forEach((rows, k) => { made[k].wood.fill(rows.map((one) => ({ ...one, hue: null }))); made[k].leaves.fill(rows); }); rest.fill(far); wild.fill(out);
    },
    dispose() { for (const m of all_) { m.geometry.dispose(); m.dispose(); } leafy.dispose(); map.dispose(); },
  };
};
/** One tuft, and what it is drawn with: { shape, material, dispose }. */
export const createGrassShape = (all, theme = null) => { const tones = theme?.blades ? [...theme.blades, theme.colours.light] : null, map = blade(tones), m = leafStuff(all, map, { test: 0.35, key: "grass", lit: tones }), g = new BufferGeometry(), pos = [], nor = [], uv = [], index = []; for (let n = 0; n < 3; n += 1) { const a = (n / 3) * Math.PI, c = Math.cos(a) * 0.5, s = Math.sin(a) * 0.5, o = n * 4; pos.push(-c, 0, -s, c, 0, s, c, 0.42, s, -c, 0.42, -s); for (let k = 0; k < 4; k += 1) nor.push(0, 1, 0); uv.push(0, 0, 1, 0, 1, 1, 0, 1); index.push(o, o + 1, o + 2, o, o + 2, o + 3); } g.setAttribute("position", new BufferAttribute(Float32Array.from(pos), 3)); g.setAttribute("normal", new BufferAttribute(Float32Array.from(nor), 3)); g.setAttribute("uv", new BufferAttribute(Float32Array.from(uv), 2)); g.setIndex(index); return { shape: g, material: m, dispose() { g.dispose(); m.dispose(); map.dispose(); } }; };
export const createGrass = (all, spots, theme = null) => { const one_ = createGrassShape(all, theme), rows = []; for (const one of spots) rows.push({ x: one.x, y: one.y || 0, z: one.z, r: 0.75 + 0.6 * hash(Math.round(one.x * 9), Math.round(one.z * 9), 1), tall: one.tall || 0.7 }); const { mesh, fill } = many(one_.shape, one_.material, rows.length, { shade: false, tone: 0.8 }); fill(rows); return { mesh, dispose() { one_.dispose(); mesh.dispose(); } }; };
