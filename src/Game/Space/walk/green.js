/*! Open Historia — trees, bushes and grass, close enough to stand under © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A tree is a trunk that forks and some hundred small sprays of leaves on its twigs. Three are grown once and set down many times, each turned and sized for
// itself; far off a rounder one with few leaves stands for them. The spray is drawn here, no picture is fetched.
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, InstancedMesh, LinearMipmapLinearFilter, Matrix4, MeshStandardMaterial, Quaternion, SRGBColorSpace, Vector3 } from "three";
import { hash } from "../ground/land.js";
import { FAR, SKY } from "./air.js";
import { builder } from "./shapes.js";
import { createStuff } from "./stuff.js";

// A twig that forks, with small leaves of many greens: those near its foot lie in the shade of the rest. (`tones`: a world's own colours instead of ours.)
const spray = (tones = null) => {
  const c = document.createElement("canvas"), S = 512; c.width = c.height = S; const g = c.getContext("2d"), M = S / 2; g.clearRect(0, 0, S, S); g.lineCap = "round"; let n = 0;
  const leaf = (x, y, a, l, dim) => {
    n += 1; const w = l * (0.3 + 0.1 * hash(n, 1, 5)), v = dim * (0.72 + 0.5 * hash(n, 2, 5)), warm = hash(n, 3, 5), own = tones && new Color(tones[n % 3 === 0 ? 2 : 0]).getHex(), [r, h, b] = own === null ? [(66 + 46 * warm) * v, (108 + 14 * warm) * v, (52 - 10 * warm) * v] : [(own >> 16) * v, ((own >> 8) & 255) * v, (own & 255) * v], tone = (k) => `rgb(${r * k},${h * k},${b * k})`; g.save(); g.translate(x, y); g.rotate(a);
    for (const [s, k] of [[1, 1.1], [-1, 0.84]]) { g.fillStyle = tone(k); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * w * 0.9, -l * 0.2, s * w * 0.8, -l * 0.7, 0, -l); g.lineTo(0, 0); g.fill(); }
    g.strokeStyle = tone(1.42); g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l * 0.94); g.stroke(); g.lineWidth = 0.7; for (let k = 1; k < 5; k += 1) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -l * 0.17 * k); g.lineTo(s * w * 0.5, -l * (0.17 * k + 0.13)); g.stroke(); } g.restore();
  };
  const twig = (x, y, a, long, left) => { const ex = x + Math.sin(a) * long, ey = y - Math.cos(a) * long; g.strokeStyle = "#54432c"; g.lineWidth = 1.5 + left * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke(); if (left) for (const s of [-1, 1]) twig(x + (ex - x) * 0.45, y + (ey - y) * 0.45, a + s * (0.62 + 0.2 * hash(n, 4, 5)), long * 0.6, left - 1); const many = Math.round(long / 15); for (let k = 1; k <= many; k += 1) { const t = k / many, px = x + (ex - x) * t, py = y + (ey - y) * t, dim = 0.62 + 0.42 * Math.min(1, Math.hypot(px - M, py - M) / (M * 0.7)); for (const s of [-1, 1]) leaf(px, py, a + s * (0.7 + 0.4 * hash(n, 6, 5)), 27 - 5 * t, dim); } leaf(ex, ey, a, 27, 1.05); };
  for (let k = 0; k < 6; k += 1) twig(M, M, (k / 6) * 6.283 + 0.5 * hash(k, 1, 7), 148 + 58 * hash(k, 2, 7), 1);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 4; return t;
};
// (`tones`: colours of its own instead of ours, the last of them the light at the tip of some. `roots`: the colour they go over into at the ground; such a tuft stands by itself on bare ground, so its blades spread from a narrow foot and none begins just where the next does, or one would see it cut off in a straight line.)
const blade = (tones = null, roots = null) => { const c = document.createElement("canvas"), W = 256, H = 128; c.width = W; c.height = H; const g = c.getContext("2d"); for (let n = 0; n < 60; n += 1) { const x = hash(n, 1, 2) * W, h = 40 + 80 * hash(n, 2, 2), lean = (hash(n, 3, 2) - 0.5) * 46, v = 0.7 + 0.5 * hash(n, 4, 2); const own = tones && new Color(tones[n % (tones.length - 1)]).multiplyScalar(0.8 + 0.5 * hash(n, 4, 2)); g.fillStyle = own ? own.getStyle() : `rgb(${96 * v},${126 * v},${46 * v})`; g.beginPath(); if (roots) { const foot = W / 2 + (x - W / 2) * 0.6, low = H - 12 * hash(n, 5, 2); g.moveTo(foot, low); g.quadraticCurveTo(foot + (x - foot) * 0.7 - 3.4, low - (h - 12) * 0.45, x + lean, H - h); g.quadraticCurveTo(foot + (x - foot) * 0.7 + 3.4, low - (h - 12) * 0.45, foot, low); } else { g.moveTo(x - 3, H); g.quadraticCurveTo(x + lean * 0.3, H - h * 0.6, x + lean, H - h); g.quadraticCurveTo(x + lean * 0.4 + 3, H - h * 0.5, x + 3, H); } g.fill(); if (tones && n % 5 === 0) { g.fillStyle = tones.at(-1); g.beginPath(); g.ellipse(x + lean, H - h, 2.6, 5, 0, 0, 6.3); g.fill(); } } if (roots) { g.globalCompositeOperation = "source-atop"; g.fillStyle = roots; for (let y = 0; y < 72; y += 1) { g.globalAlpha = (1 - y / 72) ** 1.3; g.fillRect(0, H - 1 - y, W, 1); } } const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; };
// Leaves on flat cards: [middle, how big, turned by]. They take the light as a ball round the tree's own middle would; the deeper in the crown and the lower, the less of
// it, and no two sprays are of quite the same green.
const cards = (rows, mid) => { const pos = [], nor = [], uv = [], index = [], tints = [], out = Math.max(...rows.map(({ at }) => at.distanceTo(mid))); for (const [k, { at, size, turn }] of rows.entries()) { const deep = Math.min(1, at.distanceTo(mid) / out), up = (at.y - mid.y) / out, light = (0.3 + 0.7 * deep ** 1.3) * (0.86 + 0.24 * up) * (0.8 + 0.4 * hash(k, 1, 61)), warm = hash(k, 2, 61); for (let n = 0; n < 4; n += 1) tints.push(light * (0.8 + 0.45 * warm), light, light * (1.12 - 0.42 * warm)); const a = new Vector3(1, 0, 0).applyQuaternion(turn), b = new Vector3(0, 1, 0).applyQuaternion(turn), n = pos.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = at.clone().addScaledVector(a, u * size).addScaledVector(b, v * size), m = p.clone().sub(mid).normalize(); m.y = m.y * 0.8 + 0.25; m.normalize(); pos.push(p.x, p.y, p.z); nor.push(m.x, m.y, m.z); uv.push((u + 1) / 2, (v + 1) / 2); } index.push(n, n + 1, n + 2, n, n + 2, n + 3); } const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(Float32Array.from(pos), 3)); g.setAttribute("normal", new BufferAttribute(Float32Array.from(nor), 3)); g.setAttribute("uv", new BufferAttribute(Float32Array.from(uv), 2)); g.setAttribute("color", new BufferAttribute(Float32Array.from(tints), 3)); g.setIndex(index); return g; };
const turned = (n, k) => new Quaternion(hash(n, k, 1) - 0.5, hash(n, k, 2) - 0.5, hash(n, k, 3) - 0.5, hash(n, k, 4) - 0.5).normalize();
// (One whose crown is 1 to each side, its middle 2.1 up.) `up`: how far its branches rise, `flat`: how far they lie down, `long`: its trunk, `bark`: its colour, `thick`: how thick it is.
const grow = (seed, twigs, size, { up = 0.36, flat = 0, long: trunk = 1.25, bark = "#5e5349", thick = 0.085, wide = 1 } = {}) => {
  const wood = builder().lathe(0, 0, [[-0.03, thick * 1.95], [0.03, thick * 1.5], [0.1, thick * 1.18], [0.22, thick * 0.96]], BARK, bark, { sides: 14 }), rows = []; let count = 0;
  const branch = (from, way, long, r, left) => { const to = from.clone().addScaledVector(way, long); wood.bar(from.toArray(), to.toArray(), r, BARK, bark, { sides: left > 2 ? 12 : left > 1 ? 7 : 5, r2: r * 0.68 }); if (left > 1) wood.bar(to.toArray(), to.clone().addScaledVector(way, r * 5).toArray(), r * 0.68, BARK, bark, { sides: left > 2 ? 12 : 7, r2: r * 0.12 }); if (left <= 1) for (let n = 0; n < twigs; n += 1) { count += 1; const at = from.clone().lerp(to, 0.25 + 0.85 * hash(count, seed, 9)).add(new Vector3(hash(count, seed, 11) - 0.5, hash(count, seed, 12) - 0.5, hash(count, seed, 13) - 0.5).multiplyScalar(0.34 * wide)); rows.push({ at, size: size * (0.75 + 0.5 * hash(count, seed, 14)), turn: turned(count, seed) }); } if (!left) return;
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
// A plant that stands on the ground, from its middle outwards: leaves all through it, the lowest at the earth. 1 high.
const mound = (seed, many, size) => cards(Array.from({ length: many }, (_, n) => { const y = hash(n, seed, 1) ** 1.2, a = hash(n, seed, 2) * 6.283, k = Math.sqrt(1 - y * y * 0.85) * 0.78 * Math.sqrt(hash(n, seed, 3)); return { at: new Vector3(Math.cos(a) * k, size * 0.5 + y * (1 - size), Math.sin(a) * k), size, turn: turned(n, seed + 40) }; }), new Vector3(0, 0.1, 0));
const ball = (seed, many, size) => cards(Array.from({ length: many }, (_, n) => { const y = hash(n, seed, 1) * 2 - 1, a = hash(n, seed, 2) * 6.283, r = 0.55 + 0.4 * hash(n, seed, 3), k = Math.sqrt(1 - y * y) * r; return { at: new Vector3(Math.cos(a) * k, y * r * 0.85, Math.sin(a) * k), size, turn: turned(n, seed + 40) }; }), new Vector3(0, -0.2, 0));

// Bark: ridges that run up the tree with dark clefts between them; on a pale one dark lines that lie across.
const BARK = 45, barkStuff = (all) => createStuff(all, { extra: { key: "bark", uses: [], kinds: `else if(k==${BARK}.){float a=texture2D(grain,vec2(q.x*3.4,q.y*.42)).r,f=texture2D(grain,vec2(q.x*9.+.3,q.y*1.5)).g,ridge=smoothstep(.30,.66,a*.6+f*.4),pale=smoothstep(.45,.6,vTint.g);float marks=smoothstep(.60,.68,texture2D(grain,vec2(q.x*.35,q.y*3.1)).r);c*=mix(.34+1.05*ridge,.92+.16*f-.72*marks,pale);c*=.86+.3*mid.r;lean.x+=(f-.5)*mix(1.3,.2,pale)*close;rough_=.95;bump_=.7;}` } });
export const leafStuff = (all, map, { test = 0.42, key = "leaf", toned = false, lit = null } = {}) => {
  const m = new MeshStandardMaterial({ map, vertexColors: toned, alphaTest: test, alphaToCoverage: true, side: DoubleSide, roughness: 0.62 }); m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt;").replace("#include <project_vertex>", "#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvAt=(modelMatrix*q).xyz;}");
    // (Leaves let some of the Sun through: seen against it they are brighter and yellower. They hardly shine: a field of them would turn white. And under a street lamp they keep their dark green.)
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt;uniform float lamps;${SKY}${FAR}`).replace("#include <map_fragment>", "#include <map_fragment>\n{vec2 a=dFdx(vMapUv)*256.,b=dFdy(vMapUv)*256.;float l=.5*log2(max(max(dot(a,a),dot(b,b)),1.));diffuseColor.a=min(1.,diffuseColor.a*(1.+l*.42));}").replace("#include <normal_fragment_begin>", "vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;").replace("#include <opaque_fragment>", (lit === "night" ? "outgoingLight+=diffuseColor.rgb*smoothstep(.80,.92,sampledDiffuseColor.g)*2.4*smoothstep(.10,-.05,toSun.y);" : lit ? "outgoingLight+=diffuseColor.rgb*smoothstep(.5,.7,sampledDiffuseColor.b)*2.2;" : "") + "{vec3 v=normalize(vAt-cameraPosition);float t=pow(max(dot(v,toSun),0.),3.);outgoingLight+=reflectedLight.directDiffuse*vec3(" + (lit ? ".7,1.,.95" : ".9,1.,.35") + ")*t*1.1-reflectedLight.directSpecular*.9;outgoingLight-=reflectedLight.directDiffuse*.5*min(1.,lamps);}outgoingLight=seenFar(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>");
  }; m.customProgramCacheKey = () => `walk-${key}${lit === "night" ? "-night" : lit ? "-lit" : ""}`; return m;
};
const put = new Matrix4(), turn = new Quaternion(), where = new Vector3(), big = new Vector3(), UP = new Vector3(0, 1, 0), hue = new Color();
// One shape set down many times. `fill(rows)`: where they stand now; each keeps its own turn and tint by its number (`id`), whichever of them are drawn. `room`: how many there can ever be.
export const many = (shape, material, room, { shade = true, tone = 1, plain = false } = {}) => {
  const mesh = new InstancedMesh(shape, material, Math.max(1, room)); mesh.castShadow = shade; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.setColorAt(0, hue.setRGB(1, 1, 1));
  return { mesh, fill(rows) { mesh.count = rows.length; rows.forEach((one, n) => { const id = one.id ?? n, v = (0.95 + 0.5 * hash(id, 2, 77)) * tone; mesh.setMatrixAt(n, put.compose(where.set(one.x, one.y, one.z), turn.setFromAxisAngle(UP, hash(id, 1, 77) * 6.283), big.set(one.r, one.r * (one.tall || 1), one.r))); plain ? hue.setRGB(1, 1, 1) : hue.setRGB(v * (0.85 + 0.45 * hash(id, 3, 77)), v, v * 0.85); if (one.hue) hue.setRGB(hue.r * one.hue[0], hue.g * one.hue[1], hue.b * one.hue[2]); mesh.setColorAt(n, hue); }); mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true; mesh.visible = rows.length > 0; } };
};

// The same for what stands all over a city: a mesh to each square of it, so that those behind him are left out. `all`: every one there can be, by where it stands. Whatever is drawn looks as it does with `many`.
const SQUARE = 128, squareOf = ({ x, z }) => `${Math.floor(x / SQUARE)},${Math.floor(z / SQUARE)}`;
export const manyWide = (shape, material, all, how) => {
  const rooms = new Map(); for (const one of all) { const key = squareOf(one); rooms.set(key, (rooms.get(key) || 0) + 1); }
  const squares = [...rooms].map(([key, room]) => { const own = many(shape, material, room, how); own.mesh.frustumCulled = true; own.mesh.count = 0; own.mesh.visible = false; return { key, ...own }; });
  return { meshes: squares.map(({ mesh }) => mesh), fill(rows) {
    const by = new Map(); rows.forEach((one, n) => { const key = squareOf(one), own = by.get(key) || by.set(key, []).get(key); own.push(one.id === undefined ? { ...one, id: n } : one); });
    // (A little more room than they take, for the wind in them.)
    for (const { key, mesh, fill } of squares) { fill(by.get(key) || []); if (!mesh.visible) continue; mesh.computeBoundingSphere(); mesh.boundingSphere.radius += 1; }
  } };
};

/** How high a tree out on the land is for how wide it is: some are slim, some broad, by their number. */
export const slim = (id) => 0.72 + 0.75 * hash(id, 6, 77) ** 1.4;
/** Trees of milder, wetter land than those: tall, and full all round. */
export const createBroad = () => [grow(3, 11, 0.34, { up: 0.3, long: 0.92, wide: 1.9, thick: 0.08 }), grow(9, 11, 0.33, { up: 0.4, long: 0.86, wide: 2, thick: 0.075 }), grow(6, 12, 0.34, { up: 0.24, long: 0.96, wide: 1.9, thick: 0.085 })];
/** Trees for open ground: three whole ones, a ball of leaves for those far off, a bush, and what leaves are drawn with. */
export const createTreeShapes = (all) => { const map = spray(), leafy = leafStuff(all, map, { key: "leaves", toned: true }), bark = barkStuff(all), whole = [grow(1, 7, 0.27), grow(2, 7, 0.29), grow(5, 8, 0.25)], far = ball(6, 15, 0.52), bush = ball(4, 34, 0.32), sprig = mound(9, 64, 0.22); return { leafy, bark, whole, far, bush, sprig, dispose() { for (const one of [leafy, bark, map, far, bush, sprig, ...whole.flatMap((kind) => [kind.wood, kind.leaves])]) one.dispose(); } }; };
/** `trees`: [{ x, y, z, r, bush, kind }], `kind` one of KINDS by its number; `forest`: those out on the land, `y` the ground they stand on. `near(x, z, reach)`: where he is now. The trees round him are whole ones, the rest are balls of leaves. */
export const createGreen = (all, { trees, forest = [], theme = null }) => {
  if (!trees.length && !forest.length) return { meshes: [], near() {}, dispose() {} }; // (Where nothing grows nothing is made ready for it either.)
  const map = spray(theme?.blades), leafy = leafStuff(all, map, { key: "leaves", toned: true }), bark = barkStuff(all), kinds = KINDS.map(({ how }) => grow(...how)), ROOM = 900;
  const full = [...trees.filter((one) => !one.bush), ...forest.map((one) => ({ ...one, wild: true }))].map((one, id) => ({ ...one, id })), post = builder().bar([0, -0.1, 0], [0, 1, 0], 0.075, BARK, "#5e5349", { sides: 6, r2: 0.045 }).done();
  const made = kinds.map((kind) => ({ wood: many(kind.wood, bark, ROOM, { plain: true }), leaves: many(kind.leaves, leafy, ROOM) })), low = trees.filter((one) => one.bush), rest = manyWide(ball(3, 90, 0.27), leafy, full.filter((one) => !one.wild)), posts = manyWide(post, bark, full.filter((one) => !one.wild), { plain: true }), wild = manyWide(ball(6, 15, 0.52), leafy, full.filter((one) => one.wild), { shade: false, tone: 0.8 }), bushes = manyWide(ball(4, 34, 0.32), leafy, low, { shade: false });
  bushes.fill(low.map((one) => ({ ...one, y: one.y + one.r * 0.55 })));
  const all_ = [...made.flatMap((one) => [one.wood.mesh, one.leaves.mesh]), ...[rest, posts, wild, bushes].flatMap((one) => one.meshes)];
  return {
    meshes: all_,
    near(x, z, reach = 120) {
      const close = KINDS.map(() => []), far = [], out = [];
      for (const one of full) {
        const kind = one.wild ? one.id % 4 === 1 ? 3 : 0 : one.kind || 0, { hue: tint, tall, wide, far: [across, up, high] } = KINDS[kind], row = close[kind];
        if (Math.hypot(one.x - x, one.z - z) < reach && row.length < ROOM) row.push(one.wild ? { ...one, r: one.r * 0.8, y: one.y - 0.2, tall: theme ? slim(one.id) : 1 } : { ...one, r: one.r * wide, tall, hue: tint }); else if (one.wild) out.push({ ...one, y: one.y + one.r * 0.75, tall: 1.15 }); else far.push({ ...one, foot: one.y, high: one.r, r: one.r * across, y: one.y + one.r * up, tall: high, hue: tint });
      }
      close.forEach((rows, k) => { made[k].wood.fill(rows.map((one) => ({ ...one, hue: null }))); made[k].leaves.fill(rows); }); rest.fill(far); posts.fill(far.map((one) => ({ ...one, r: one.high, y: one.foot, tall: (one.y - one.foot) / one.high, hue: null }))); wild.fill(out);
    },
    dispose() { for (const m of all_) { m.geometry.dispose(); m.dispose(); } leafy.dispose(); bark.dispose(); map.dispose(); },
  };
};
/** One tuft, and what it is drawn with: { shape, material, dispose }. */
export const createGrassShape = (all, theme = null) => { const tones = theme?.blades ? [...theme.blades, theme.tips || theme.colours.light] : null, map = blade(tones, theme?.roots), m = leafStuff(all, map, { test: 0.35, key: "grass", lit: theme?.unlit ? null : theme?.veins ? "night" : theme?.colours?.light ? tones : null }), g = new BufferGeometry(), pos = [], nor = [], uv = [], index = [], foot = theme?.roots ? -0.025 : 0; for (let n = 0; n < 3; n += 1) { const a = (n / 3) * Math.PI, c = Math.cos(a) * 0.5, s = Math.sin(a) * 0.5, o = n * 4; pos.push(-c, foot, -s, c, foot, s, c, 0.42, s, -c, 0.42, -s); for (let k = 0; k < 4; k += 1) nor.push(0, 1, 0); uv.push(0, 0, 1, 0, 1, 1, 0, 1); index.push(o, o + 1, o + 2, o, o + 2, o + 3); } g.setAttribute("position", new BufferAttribute(Float32Array.from(pos), 3)); g.setAttribute("normal", new BufferAttribute(Float32Array.from(nor), 3)); g.setAttribute("uv", new BufferAttribute(Float32Array.from(uv), 2)); g.setIndex(index); return { shape: g, material: m, dispose() { g.dispose(); m.dispose(); map.dispose(); } }; };
export const createGrass = (all, spots, theme = null) => { const one_ = createGrassShape(all, theme), rows = []; for (const one of spots) rows.push({ x: one.x, y: one.y || 0, z: one.z, r: 0.75 + 0.6 * hash(Math.round(one.x * 9), Math.round(one.z * 9), 1), tall: one.tall || 0.7 }); const { mesh, fill } = many(one_.shape, one_.material, rows.length, { shade: false, tone: 0.8 }); fill(rows); return { mesh, dispose() { one_.dispose(); mesh.dispose(); } }; };
