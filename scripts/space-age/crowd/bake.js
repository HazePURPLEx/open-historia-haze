/*! Open Historia — a crowd: the game's people made light, once and beforehand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game; bake.mjs opens it. Each of the game's own people is stood up as they are, photographed from all sides without any light, and those colours are laid on a shape with far
// fewer triangles. So somebody in a crowd is the same somebody as close by, with their own face, hair and clothes, in four finenesses. How they move is moves.js.
import { BufferAttribute, BufferGeometry, DoubleSide, FloatType, HalfFloatType, Mesh, NearestFilter, OrthographicCamera, Quaternion, RGBAFormat, Scene, ShaderMaterial, Vector3, WebGLRenderer, WebGLRenderTarget } from "three";
import { MeshoptSimplifier as Simplify } from "meshoptimizer/simplifier";
import { residents } from "../made-worlds/residents.js";
import { clipsFor } from "../../../src/Game/Space/made/crowd/moves.js";
import { BONES } from "../../../src/SceneMaker/js/move/rig.js";
import { buildOf } from "../../../src/Game/Space/arms/gait.js";
import { surfaceOf } from "./surface.js";

const canvas = document.getElementById("c"), renderer = new WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }); renderer.toneMapping = 0;
const plain = (material) => { for (const m of [material].flat()) { if (!m?.isMeshStandardMaterial || m.userData.plain) continue; m.userData.plain = true; m.blending = 0; m.alphaToCoverage = false; const was = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { was.call(m, s, r); /* (hair works out how far off it is as an eye sees it, not as these photographs do) */ s.vertexShader = s.vertexShader.replace(/gl_Position\.z = \(hairZ[^;]*;/, ""); s.fragmentShader = s.fragmentShader.replace(/gl_FragDepth = [^;]*;/g, "").replace("#include <opaque_fragment>", "outgoingLight=diffuseColor.rgb*(1.-.35*metalnessFactor)+totalEmissiveRadiance*.55;\n#include <opaque_fragment>"); }; m.customProgramCacheKey = () => `${key}-plain`; m.needsUpdate = true; } };
// How far off what is seen is, for shapes that stand as they were made.
const depthOf = () => new ShaderMaterial({ side: DoubleSide, vertexShader: "varying float d;void main(){vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}", fragmentShader: "varying float d;void main(){gl_FragColor=vec4(d,0.,0.,1.);}" });
const WAYS = (() => { const out = []; for (const [up, many, off] of [[4, 10, 0], [36, 7, 0.4], [-36, 6, 0], [80, 3, 0.2], [-78, 2, 0.6]]) for (let n = 0; n < many; n += 1) { const a = ((n + off) / many) * Math.PI * 2, e = (up * Math.PI) / 180; out.push(new Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e))); } return out; })();

/** Photographs `scene` from everywhere round `mid`: [{ way, camera, w, h, colour, depth }]. `wide`, `tall`: metres; `dot`: metres a dot. */
const photograph = (scene, show, mid, wide, tall, dot, ways = WAYS) => {
  const w = Math.round(wide / dot), h = Math.round(tall / dot), rt = new WebGLRenderTarget(w, h, { type: HalfFloatType, format: RGBAFormat, minFilter: NearestFilter, magFilter: NearestFilter, samples: 0 }), rd = new WebGLRenderTarget(w, h, { type: FloatType, format: RGBAFormat, minFilter: NearestFilter, magFilter: NearestFilter }), out = [];
  renderer.setClearColor(0x000000, 0);
  for (const way of ways) {
    const camera = new OrthographicCamera(-wide / 2, wide / 2, tall / 2, -tall / 2, 0.1, 9); camera.position.copy(mid).addScaledVector(way, 4); if (Math.abs(way.y) > 0.95) camera.up.set(0, 0, 1); camera.lookAt(mid); camera.updateMatrixWorld(); const views = {};
    for (const [name, on] of Object.entries(show)) { const depth = name.startsWith("depth"), to = depth ? rd : rt; on(); renderer.setRenderTarget(to); renderer.clear(); renderer.render(scene, camera); const raw = depth ? new Float32Array(w * h * 4) : new Uint16Array(w * h * 4); renderer.readRenderTargetPixels(to, 0, 0, w, h, raw); if (depth) { const d = new Float32Array(w * h); for (let n = 0; n < d.length; n += 1) d[n] = raw[n * 4 + 3] > 0.5 ? raw[n * 4] : 0; views[name] = d; } else { const c = new Float32Array(w * h * 4); for (let n = 0; n < c.length; n += 1) c[n] = half(raw[n]); views[name] = c; } }
    out.push({ way, m: camera.matrixWorldInverse.elements.slice(), w, h, wide, tall, ...views });
  }
  renderer.setRenderTarget(null); rt.dispose(); rd.dispose(); return out;
};
const half = (h) => { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, f = h & 1023; return e === 0 ? s * f * 2 ** -24 : e === 31 ? 0 : s * (1 + f / 1024) * 2 ** (e - 15); };
/** Where a point is in a photograph: [dot, dot, how far off]. */
const seenAt = (v, x, y, z) => { const { m } = v, a = m[0] * x + m[4] * y + m[8] * z + m[12], b = m[1] * x + m[5] * y + m[9] * z + m[13], c = -(m[2] * x + m[6] * y + m[10] * z + m[14]); return [(a / v.wide + 0.5) * v.w, (b / v.tall + 0.5) * v.h, c]; };
/** The mean colour round a dot. Only where there is something. */
const mean = (v, name, px, py, r, to) => { const c = v[name]; let R = 0, G = 0, B = 0, n = 0; for (let y = Math.max(0, py - r); y <= Math.min(v.h - 1, py + r); y += 1) for (let x = Math.max(0, px - r); x <= Math.min(v.w - 1, px + r); x += 1) { const o = (y * v.w + x) * 4; if (c[o + 3] < 0.5) continue; R += c[o]; G += c[o + 1]; B += c[o + 2]; n += 1; } if (!n) return false; to[0] = R / n; to[1] = G / n; to[2] = B / n; return true; };

/** Colours for points from the photographs: `r`: how wide a dot of colour is (metres). Gives { rgb, seen }. */
const coloured = (at, nor, sets, colour, depth, r, slack = 0.006) => {
  const many = at.length / 3, rgb = new Float32Array(many * 3), seen = new Float32Array(many), one = [0, 0, 0];
  for (const views of sets) for (const v of views) {
    const dots = Math.max(0, Math.round((r / v.wide) * v.w / 2)), fine = v.w / v.wide > 600 ? 6 : 1;   // (the close photographs of the head count for more)
    for (let n = 0; n < many; n += 1) { const x = at[n * 3], y = at[n * 3 + 1], z = at[n * 3 + 2], face = nor[n * 3] * v.way.x + nor[n * 3 + 1] * v.way.y + nor[n * 3 + 2] * v.way.z; if (face < 0.12) continue; const [px, py, d] = seenAt(v, x, y, z), ix = Math.floor(px), iy = Math.floor(py); if (ix < 2 || iy < 2 || ix >= v.w - 2 || iy >= v.h - 2) continue; const got = v[depth][iy * v.w + ix]; if (!got || d - got > slack) continue; if (!mean(v, colour, ix, iy, dots, one)) continue; const w = face ** 5 * fine; for (let k = 0; k < 3; k += 1) rgb[n * 3 + k] += one[k] * w; seen[n] += w; }
  }
  for (let n = 0; n < many; n += 1) if (seen[n]) for (let k = 0; k < 3; k += 1) rgb[n * 3 + k] /= seen[n]; return { rgb, seen };
};

/** One shape out of some meshes of somebody who stands as they were made. */
const joined = (meshes) => {
  let many = 0, tri = 0; for (const { geometry: g } of meshes) { many += g.attributes.position.count; tri += g.index.count; } const at = new Float32Array(many * 3), nor = new Float32Array(many * 3), si = new Uint8Array(many * 4), sw = new Float32Array(many * 4), order = new Uint32Array(tri), v = new Vector3(); let o = 0, t = 0;
  for (const mesh of meshes) { const { position, normal, skinIndex, skinWeight } = mesh.geometry.attributes; for (let n = 0; n < position.count; n += 1) { v.fromBufferAttribute(position, n).applyMatrix4(mesh.bindMatrix).toArray(at, (o + n) * 3); v.fromBufferAttribute(normal, n).normalize().toArray(nor, (o + n) * 3); let sum = 0; for (let k = 0; k < 4; k += 1) { si[(o + n) * 4 + k] = skinIndex.getComponent(n, k); sum += sw[(o + n) * 4 + k] = skinWeight.getComponent(n, k); } for (let k = 0; k < 4; k += 1) sw[(o + n) * 4 + k] /= sum || 1; } const ix = mesh.geometry.index, from = mesh.geometry.drawRange.start || 0, to = Math.min(ix.count, from + mesh.geometry.drawRange.count); for (let n = from; n < to; n += 1) order[t++] = ix.getX(n) + o; o += position.count; }
  return { at, nor, si, sw, order: order.slice(0, t) };
};
/** Only the corners that are used. */
const packed = (s, order) => { const to = new Map(), out = []; for (const n of order) { if (!to.has(n)) to.set(n, to.size); out.push(to.get(n)); } const many = to.size, r = { at: new Float32Array(many * 3), nor: new Float32Array(many * 3), si: new Uint8Array(many * 4), sw: new Float32Array(many * 4), rgb: new Float32Array(many * 3), order: Uint32Array.from(out) }; for (const [a, b] of to) { for (let k = 0; k < 3; k += 1) { r.at[b * 3 + k] = s.at[a * 3 + k]; r.nor[b * 3 + k] = s.nor[a * 3 + k]; if (s.rgb) r.rgb[b * 3 + k] = s.rgb[a * 3 + k]; } for (let k = 0; k < 4; k += 1) { r.si[b * 4 + k] = s.si[a * 4 + k]; r.sw[b * 4 + k] = s.sw[a * 4 + k]; } } return r; };
const fewer = (s, triangles, tints = 0.5, bends = 0.25) => {
  const many = s.at.length / 3, own = new Float32Array(many * 6); for (let n = 0; n < many; n += 1) for (let k = 0; k < 3; k += 1) { own[n * 6 + k] = s.nor[n * 3 + k]; own[n * 6 + 3 + k] = Math.sqrt(Math.max(0, s.rgb[n * 3 + k])); }
  const [order] = Simplify.simplifyWithAttributes(s.order, s.at, 3, own, 6, [bends, bends, bends, tints, tints, tints], null, triangles * 3, 1, ["Prune", "Permissive"]); return packed(s, order);
};

// Where each view lies in the picture of somebody, in dots: their whole from four sides, and their head larger.
const LAID = [["front", 0, 0, 208, 256], ["back", 208, 0, 208, 256], ["left", 416, 0, 96, 256], ["right", 416, 256, 96, 256], ["front", 0, 256, 208, 128, 1], ["back", 208, 256, 208, 128, 1], ["left", 0, 384, 208, 128, 1], ["right", 208, 384, 208, 128, 1]], SIDES = { front: new Vector3(0, 0, 1), back: new Vector3(0, 0, -1), left: new Vector3(1, 0, 0), right: new Vector3(-1, 0, 0) };
const pictured = (scene, show, top, headAt) => {
  const data = new Uint8ClampedArray(512 * 512 * 4), views = LAID.map(([side, x, y, w, h, isHead]) => { const tall = isHead ? 0.30 : top + 0.04, wide = (tall * w) / h, mid = isHead ? headAt.clone().add(new Vector3(0, 0.025, 0)) : new Vector3(0, tall / 2 - 0.01, 0.0), [v] = photograph(scene, { whole: show.whole, depthAll: show.depthAll }, mid, wide, tall, tall / h / 3, [SIDES[side]]); return { ...v, x, y, W: w, H: h, isHead }; });
  for (const v of views) {
    const c = new Float32Array(v.W * v.H * 4); for (let j = 0; j < v.H; j += 1) for (let i = 0; i < v.W; i += 1) { let n = 0; const o = (j * v.W + i) * 4; for (let b = 0; b < 3; b += 1) for (let a = 0; a < 3; a += 1) { const q = (Math.min(v.h - 1, Math.floor(((j + (b + 0.5) / 3) / v.H) * v.h)) * v.w + Math.min(v.w - 1, Math.floor(((i + (a + 0.5) / 3) / v.W) * v.w))) * 4; if (v.whole[q + 3] < 0.5) continue; for (let k = 0; k < 3; k += 1) c[o + k] += v.whole[q + k]; n += 1; } if (n) { for (let k = 0; k < 3; k += 1) c[o + k] /= n; c[o + 3] = 1; } }
    // (Beyond their edge the colour goes on, so that nothing of what lies behind comes in.)
    for (let round = 0; round < 40; round += 1) { const was = c.slice(); for (let j = 0; j < v.H; j += 1) for (let i = 0; i < v.W; i += 1) { const o = (j * v.W + i) * 4; if (was[o + 3]) continue; let n = 0, R = 0, G = 0, B = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= v.W || q >= v.H) continue; const e = (q * v.W + p) * 4; if (!was[e + 3]) continue; R += was[e]; G += was[e + 1]; B += was[e + 2]; n += 1; } if (n) { c[o] = R / n; c[o + 1] = G / n; c[o + 2] = B / n; c[o + 3] = 1; } } }
    for (let j = 0; j < v.H; j += 1) for (let i = 0; i < v.W; i += 1) { const o = (j * v.W + i) * 4, t = ((v.y + j) * 512 + v.x + i) * 4; for (let k = 0; k < 3; k += 1) data[t + k] = 255 * Math.min(1, Math.max(0, c[o + k])) ** (1 / 2.2); data[t + 3] = 255; }
  }
  const sheet = document.createElement("canvas"); sheet.width = sheet.height = 512; sheet.getContext("2d").putImageData(new ImageData(data, 512, 512), 0, 0); return { views, url: sheet.toDataURL("image/webp", 0.86) };
};
/** Each triangle takes its colours from the view that sees it best; what no view sees well keeps the colours of its corners (`uv` under 0). */
const laid = (s, { views }) => {
  const at = [], own = new Map(), order = [], many = s.at.length / 3, spots = views.map((v) => { const p = new Float32Array(many * 3); for (let n = 0; n < many; n += 1) { const [x, y, d] = seenAt(v, s.at[n * 3], s.at[n * 3 + 1], s.at[n * 3 + 2]), ix = Math.floor(x), iy = Math.floor(y), m = v.w / v.W; let free = 0; if (ix > m && iy > m && ix < v.w - m && iy < v.h - m) { for (const [a, b] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]]) { const got = v.depthAll[(iy + b) * v.w + ix + a]; if (got && d - got < 0.03) { free = 1; break; } } } p[n * 3] = (v.x + (x / v.w) * v.W) / 512; p[n * 3 + 1] = (v.y + (y / v.h) * v.H) / 512; p[n * 3 + 2] = free; } return p; }), a = new Vector3(), b = new Vector3(), c = new Vector3();
  for (let n = 0; n < s.order.length; n += 3) { const f = [s.order[n], s.order[n + 1], s.order[n + 2]]; a.fromArray(s.at, f[0] * 3); b.fromArray(s.at, f[1] * 3).sub(a); c.fromArray(s.at, f[2] * 3).sub(a); b.cross(c).normalize(); let best = -1, most = 0.28; views.forEach((v, k) => { const face = b.dot(v.way) * (v.isHead ? 1.6 : 1); if (face > most && f.every((i) => spots[k][i * 3 + 2])) { most = face; best = k; } }); for (const i of f) { const key = i * 9 + best + 1; if (!own.has(key)) { own.set(key, at.length); at.push([i, best]); } order.push(own.get(key)); } }
  const r = { at: new Float32Array(at.length * 3), nor: new Float32Array(at.length * 3), si: new Uint8Array(at.length * 4), sw: new Float32Array(at.length * 4), rgb: new Float32Array(at.length * 3), uv: new Float32Array(at.length * 2), order }; at.forEach(([i, k], n) => { for (let j = 0; j < 3; j += 1) { r.at[n * 3 + j] = s.at[i * 3 + j]; r.nor[n * 3 + j] = s.nor[i * 3 + j]; r.rgb[n * 3 + j] = s.rgb[i * 3 + j]; } for (let j = 0; j < 4; j += 1) { r.si[n * 4 + j] = s.si[i * 4 + j]; r.sw[n * 4 + j] = s.sw[i * 4 + j]; } r.uv[n * 2] = k < 0 ? -1 : spots[k][i * 3]; r.uv[n * 2 + 1] = k < 0 ? -1 : spots[k][i * 3 + 1]; }); return r;
};

window.bake = async ({ name, kind, drawn, nth, levels }) => {
  await Simplify.ready; const t0 = performance.now(), scene = new Scene(), air = { scene, all: { toSun: { value: new Vector3(0.4, 0.7, 0.6) } } }, folk = await residents(air)(); await folk.fill([{ age: 32, stays: true, lit: 1, kind, nth, drawn, name, x: 0, z: 0, turn: 0 }]);
  const [{ view }] = folk.all, { person, group } = view, rest = Object.fromEntries(Object.entries(person.rest).map(([bone, { head }]) => [bone, [...head]])); const seen = new OrthographicCamera(); seen.position.set(0, 1, 3); seen.updateMatrixWorld(); for (let n = 0; n < 3; n += 1) folk.step(1 / 30, { threat: null, camera: seen }); group.position.set(0, 0, 0); group.rotation.set(0, 0, 0); person.skeleton.pose(); group.updateMatrixWorld(true); person.skeleton.update();
  const main = [], over = [], hair = [], all = []; person.root.traverse((mesh) => { if (!mesh.isMesh) return; plain(mesh.material); let shown = mesh.visible; for (let p = mesh.parent; p; p = p.parent) shown &&= p.visible; if (!shown) return; all.push(mesh); if (!mesh.isSkinnedMesh) return; (mesh.geometry.attributes.tan ? hair : mesh.userData.clear || mesh.material.isMeshPhysicalMaterial ? over : main).push(mesh); });
  const solid = joined(main), shape = new BufferGeometry(); shape.setAttribute("position", new BufferAttribute(solid.at, 3)); shape.setIndex(new BufferAttribute(solid.order, 1)); const far = new Mesh(shape, depthOf()); far.frustumCulled = false; far.visible = false; scene.add(far);
  // Hair is cut out of a picture, so how far off it is comes from its own drawing.
  const hairDepth = hair.map((mesh) => { const m = new ShaderMaterial({ side: DoubleSide, uniforms: { strips: mesh.material.userData.u.strips }, vertexShader: "varying vec2 u_;varying float d;void main(){u_=uv;vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}", fragmentShader: "uniform sampler2D strips;varying vec2 u_;varying float d;void main(){vec4 h=textureLod(strips,u_,1.);if(h.r<.34)discard;gl_FragColor=vec4(d,1.,0.,1.);}" }), it = new Mesh(mesh.geometry, m); it.frustumCulled = false; it.visible = false; scene.add(it); return it; });
  const none = () => { for (const mesh of all) mesh.visible = false; far.visible = false; for (const mesh of hairDepth) mesh.visible = false; }, show = { body: () => { none(); for (const mesh of [...main, ...over]) mesh.visible = true; }, whole: () => { none(); for (const mesh of all) mesh.visible = true; }, depthBody: () => { none(); far.visible = true; }, depthAll: () => { none(); far.visible = true; for (const mesh of hairDepth) mesh.visible = true; }, depthHair: () => { none(); for (const mesh of hairDepth) mesh.visible = true; } };
  let top = 0; for (let n = 1; n < solid.at.length; n += 3) top = Math.max(top, solid.at[n]); const headAt = new Vector3(...rest.head).add(new Vector3(0, 0.03, 0.02));
  const wide = photograph(scene, show, new Vector3(0, top / 2, 0), 2.2, top + 0.1, 0.0036), near = photograph(scene, show, headAt, 0.62, 0.72, 0.0011), t1 = performance.now(), sets = [wide, near];
  // What nobody ever sees of the body under the clothes is left out.
  const first = coloured(solid.at, solid.nor, sets, "body", "depthBody", 0.004), order = []; for (let n = 0; n < solid.order.length; n += 3) { const [a, b, c] = [solid.order[n], solid.order[n + 1], solid.order[n + 2]]; if (first.seen[a] || first.seen[b] || first.seen[c]) order.push(a, b, c); }
  const fill = (s, got) => { /* (a corner not seen takes the colour of what it hangs together with) */ const { rgb, seen } = got; for (let round = 0; round < 12; round += 1) for (let n = 0; n < s.order.length; n += 3) { const f = [s.order[n], s.order[n + 1], s.order[n + 2]], from = f.find((k) => seen[k]); if (from === undefined) continue; for (const k of f) if (!seen[k]) { seen[k] = 1e-6; for (let c = 0; c < 3; c += 1) rgb[k * 3 + c] = rgb[from * 3 + c]; } } return rgb; };
  const body = packed({ ...solid, rgb: first.rgb }, order); body.rgb = fill(body, coloured(body.at, body.nor, sets, "body", "depthBody", 0.004));
  // The hair as one surface, out of the photographs as well.
  const locks = hair.length ? surfaceOf(near.concat(wide), hair, seenAt) : null; if (locks) { locks.rgb = fill(locks, coloured(locks.at, locks.nor, sets, "whole", "depthAll", 0.005, 0.02)); }
  const said = { before: solid.order.length / 3 + hair.reduce((n, m) => n + m.geometry.index.count / 3, 0), seen: order.length / 3, hair: locks ? locks.order.length / 3 : 0 }, t2 = performance.now(), out = [];
  // Close by: their own shape. Further off: one skin round all of it, which has no gaps however few triangles are left.
  const atlas = pictured(scene, show, top, headAt), [skin, curls] = levels[0], close = [fewer(body, skin, 0.6), locks && fewer(locks, curls, 0.25)].filter(Boolean); for (const [k, one] of close.entries()) one.rgb = fill(one, coloured(one.at, one.nor, sets, k ? "whole" : "body", k ? "depthAll" : "depthBody", 0.008, k ? 0.03 : 0.012)); out.push(close.map((one) => laid(one, atlas)));
  for (const [n, many] of levels.slice(1).entries()) { const cube = [0.0085, 0.013, 0.016][n], round = surfaceOf(wide.concat(n ? [] : near).filter(({ way }) => way.y > -0.3), [...main, ...hair], seenAt, { cube, only: false, out: 0.05 }); round.rgb = fill(round, coloured(round.at, round.nor, sets, "whole", "depthAll", [0.012, 0.025, 0.05][n], 0.03)); const one = fewer(round, many, 0.4); one.rgb = fill(one, coloured(one.at, one.nor, sets, "whole", "depthAll", [0.014, 0.03, 0.06][n], 0.04)); out.push([laid(one, atlas)]); }
  for (const mesh of hairDepth) mesh.material.dispose(); folk.dispose(); shape.dispose(); renderer.renderLists.dispose();
  return { name, drawn, nth, picture: atlas.url, rest, stand: view.stand, top, said, ms: [t1 - t0, t2 - t1, performance.now() - t2].map(Math.round), levels: out.map((l) => l.map((one) => Object.fromEntries(Object.entries(one).map(([k, v]) => [k, Array.from(v)])))) };
};

/** How somebody drawn like that moves: for each clip, the turns of all bones and where the root is, moment by moment, for the body of one of them. */
window.moves = async ({ kind, drawn, nth, name }) => {
  const scene = new Scene(), folk = await residents({ scene, all: { toSun: { value: new Vector3(0.4, 0.7, 0.6) } } })(); await folk.fill([{ age: 32, stays: true, lit: 1, kind, nth, drawn, name, x: 0, z: 0, turn: 0 }]); const [{ view }] = folk.all, { person, body, group } = view, x = body.x, rest = Object.fromEntries(Object.entries(person.rest).map(([bone, { head }]) => [bone, [...head]])), to = new Vector3().toArray(), out = {};
  group.position.set(0, 0, 0); group.rotation.set(0, 0, 0); const build = buildOf(body), at = new Vector3(), q = new Quaternion(), one = new Vector3(), pose = () => { body.trunk(); for (let k = 0; k < 2; k += 1) { body.handGoal(to, k); body.arm(k, to); body.leg(k); } body.write(); group.updateMatrixWorld(true); return BONES.flatMap((bone) => { person.bones[bone].matrixWorld.decompose(at, q, one); return [...at.toArray(), ...q.toArray()]; }); };
  for (const [key, clip] of Object.entries(clipsFor(drawn))) { const rows = []; for (let n = 0; n < clip.many; n += 1) { clip.row(x, n / clip.many, build); rows.push(pose()); } out[key] = { many: clip.many, seconds: clip.seconds, rows }; } const stand = build.stand; folk.dispose(); return { rest, stand, clips: out };
};
window.ready = true;
