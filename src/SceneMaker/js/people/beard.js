// A full beard for him: thick locks, each rooted at one place of his skin (three points of it, and how much of each), so that it goes with every face and with every
// look on it. The skin's own paint is the stubble (look.beard); from GROWN on these tufts come out of it, longer the further the slider is pushed.
import { BufferAttribute, BufferGeometry } from "three"; import { BEND, JAW, KIND } from "./mouth.js";
export const GROWN = .55;
/** How long the tufts are, 0..1, for this much beard. */
export const beardLength = (v) => { const t = Math.min(1, Math.max(0, ((Number.isFinite(+v) ? +v : 0) - GROWN) / (1 - GROWN))); return t && .30 + .70 * t; };
const LOOKS = ["open", "wide", "round", "smile", "press", "cheek", "lift", "down", "tuck", "smirk"];
/** Something (three numbers for each point of the skin) at the root of every tuft, given to all its corners. */
const atRoots = (d, from, to, k = 1) => { const EACH = d.off.length / d.on.length; for (let t = 0; t < d.on.length / 3; t++) for (let c = 0; c < 3; c++) { const o = t * 3, v = (from[d.on[o] * 3 + c] * d.by[o] + from[d.on[o + 1] * 3 + c] * d.by[o + 1] + from[d.on[o + 2] * 3 + c] * d.by[o + 2]) / 255 * k; for (let i = 0; i < EACH; i++) to[(t * EACH + i) * 3 + c] = v; } return to; };
export const beardGeometry = (d, figure, head) => {
  const n = d.off.length / 3, g = new BufferGeometry(), at = (a, k, u) => new BufferAttribute(a, k, u), i8 = (a) => Int8Array.from(a);
  g.setIndex(at(Uint16Array.from(d.I), 1)); g.setAttribute("position", at(new Float32Array(n * 3), 3)); g.setAttribute("normal", at(i8(d.nor), 3, true)); g.setAttribute("tan", at(i8(d.tan), 3, true)); g.setAttribute("uv", at(Float32Array.from(d.uv, (v) => v / 32767), 2)); g.setAttribute("ha", at(Uint8Array.from(d.ha), 4, true));
  const bone = new Uint8Array(n * 4), much = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { bone[i * 4] = head; much[i * 4] = 255; } g.setAttribute("skinIndex", at(bone, 4)); g.setAttribute("skinWeight", at(much, 4, true));
  const D = figure.data, all = new Float32Array(figure.n * 3); g.morphTargetsRelative = true;
  g.morphAttributes.position = LOOKS.map((k) => { all.fill(0); if (D.more?.[k]) all.set(D.more[k]); const ix = D[`x_${k}i`] ?? [], v = D[`x_${k}d`]; for (let i = 0; i < ix.length; i++) for (let c = 0; c < 3; c++) all[ix[i] * 3 + c] = v[i * 3 + c] * 5e-5; return at(atRoots(d, all, new Float32Array(n * 3)), 3); });
  return g;
};
export const fitBeard = (d, figure, mesh, long) => { const p = mesh.geometry.attributes.position; atRoots(d, figure.pos, p.array); for (let i = 0; i < p.array.length; i++) p.array[i] += d.off[i] * long; p.needsUpdate = true; };
export const faceBeard = (mesh, get) => LOOKS.forEach((k, i) => { mesh.morphTargetInfluences[i] = get(k); });

// The same beard on a whole head (heads.js). Those are other skins, each with corners of its own, so our face is laid on the head first: eyes on eyes, mouth on mouth, chin on chin, jaw on jaw. Where a tuft's root, or a place of the
// stubble, comes to lie, the nearest skin of the head takes it, and from there on it goes with that: with the sliders, the jaw, a smile and the neck.
const hold = (v) => Math.min(1, Math.max(0, v)), soft = (a, b, x) => { const k = hold((x - a) / (b - a)); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
/** Through the points [from, to] in order, and on in the same direction beyond the ends. */
const through = (points) => (v) => { let i = 1; while (i < points.length - 1 && v > points[i][0]) i++; const [[a, p], [b, q]] = [points[i - 1], points[i]]; return mix(p, q, (v - a) / (b - a)); };
/** Our own face as it came (`D`, the figure's data), laid on the head `H`: (x, y, z) => a place in the head's measures (halves of the distance between the eyes). */
export const laidOn = (D, H) => {
  const { land, eyes } = D.meta, mid = land.lips.at[0], eye = eyes.left.at, u = eye[0] - mid, own = (p) => [(p[0] - mid) / u, (p[1] - eye[1]) / u, (p[2] - land.lobeL.at[2]) / u], [lips, chin, lobe] = [land.lips, land.chin, land.lobeL].map((l) => own(l.at)), at = H.meta.at, back = at.lobe[2];
  const up = through([[chin[1], at.chin[1]], [lips[1], at.lips[1]], [0, 0]]), far = through([[chin[1], (at.chin[2] - back) / chin[2]], [lips[1], (at.lips[2] - back) / lips[2]], [0, (at.eye[2] - back) / own(eye)[2]]]), wide = at.lobe[0] / lobe[0], ends = [chin[1], 0];
  return (x, y, z) => { const p = own([x, y, z]), a = Math.abs(p[0]); return [p[0] * mix(1, wide, soft(.8, 2, a)), up(p[1]), back + p[2] * far(Math.min(ends[1], Math.max(ends[0], p[1])))]; };
};
/** Corners by where they are: `near(x, y, z, reach, use)` calls `use(which, how far, squared)` for each within reach. */
const placed = (P, ids, S) => { const at = new Map(), key = (a, b, c) => (a + 64) * 16384 + (b + 64) * 128 + c + 64, cell = (v) => Math.floor(v / S); for (const i of ids) { const k = key(cell(P[i * 3]), cell(P[i * 3 + 1]), cell(P[i * 3 + 2])); let l = at.get(k); if (!l) at.set(k, l = []); l.push(i); }
  return (x, y, z, reach, use) => { for (let a = cell(x - reach); a <= cell(x + reach); a++) for (let b = cell(y - reach); b <= cell(y + reach); b++) for (let c = cell(z - reach); c <= cell(z + reach); c++) for (const i of at.get(key(a, b, c)) ?? []) { const d = (P[i * 3] - x) ** 2 + (P[i * 3 + 1] - y) ** 2 + (P[i * 3 + 2] - z) ** 2; if (d <= reach * reach) use(i, d); } }; };
/** The corners of the head's skin a beard can stand on, to be found by where they are; and the nearest of them to a place: [which, how far (squared)]. */
const jawline = (H) => { const P = H.pos, ids = [], back = H.meta.at.lobe[2] - 1; for (let i = 0; i < (H.skinned ?? P.length / 3); i++) if (P[i * 3 + 1] < 1 && P[i * 3 + 2] > back) ids.push(i); return { ids, near: placed(P, ids, .25) }; };
const nearest = (near, p) => { let best = [-1, 9]; for (const reach of [.25, .7, 1.6]) { near(...p, reach, (i, d) => { if (d < best[1]) best = [i, d]; }); if (best[0] >= 0) break; } return best; };
/** How thick a beard stands at a place of the head's skin, 0 to 1: full on jaw, chin and lip; it thins out to nothing along a line that curves from in front of the ear down to the corner of the mouth, and behind the jaw. Up in front of the ear it runs on into the hair, and right under the nostrils there is none: from there the edge over the lip falls away to both corners of the mouth, as a moustache does. */
export const thickOn = ({ meta: { at, corner } }) => {
  const front = at.lobe[2] + .5, end = at.lips[2] - .55, low = corner[1] + .45, top = .45, bend = 2.3;
  return (x, y, z) => { const s = Math.min(1, Math.max(0, (z - front) / (end - front))), line = low + (top - low) * (1 - s) ** bend, steep = (top - low) * bend * (1 - s) ** (bend - 1) / (end - front), cheek = soft(-.05, .85, (line - y) / Math.hypot(1, steep)), back = soft(-.25, .75, z - at.lobe[2] - .1 + Math.max(0, at.lobe[1] - y) * .12); const over = mix(at.nose[1] - .30, corner[1] + .30, soft(.15, 1.25, Math.abs(x))), lip = soft(over, over - .36, y); return mix(lip, 1, soft(1.05, 1.5, Math.abs(x))) * mix(1, cheek, soft(.85, 1.35, Math.abs(x))) * mix(1, back, soft(1.2, 1.8, Math.abs(x))); };
};
/** Which corner of that head each tuft is rooted in, and how many corners a tuft has. */
export const tuftsOn = (d, D, H) => {
  const to = laidOn(D, H), T = d.on.length / 3, { near } = jawline(H), at = new Int32Array(T); for (let t = 0; t < T; t++) { const p = [0, 0, 0]; for (let k = 0; k < 3; k++) for (let c = 0; c < 3; c++) p[c] += D.pos[d.on[t * 3 + k] * 3 + c] * d.by[t * 3 + k] / 255; at[t] = Math.max(0, nearest(near, to(...p))[0]); }
  // Under the jaw some would stand by themselves, as loose dots: they go to where hair is.
  const P = H.pos, far = (a, b) => (P[a * 3] - P[b * 3]) ** 2 + (P[a * 3 + 1] - P[b * 3 + 1]) ** 2 + (P[a * 3 + 2] - P[b * 3 + 2]) ** 2, by = Array.from(at, (a) => at.reduce((n, b) => n + (far(a, b) < .16), -1)), thick = at.filter((_, t) => by[t] >= 12), low = H.meta.at.lips[1] - .6;
  for (let t = 0; t < T; t++) if (by[t] < 11 && P[at[t] * 3 + 1] < low) at[t] = thick.reduce((best, b) => (far(at[t], b) < far(at[t], best) ? b : best));
  // Towards its edge they are fewer, and shorter.
  const dense = thickOn(H), much = Float32Array.from(at, (a, t) => { const k = dense(P[a * 3], P[a * 3 + 1], P[a * 3 + 2]), luck = Math.abs(Math.sin(t * 12.9898) * 43758.5453) % 1; return k < .12 + luck * .5 ? 0 : mix(.4, 1, soft(.2, .95, k)); });
  // On a few noses the nearest skin of a tuft over the lip is the nose's own: nothing grows there, and its root goes to where hair is.
  const nose = H.meta.at.nose[1] - .25; for (let t = 0; t < T; t++) if (!much[t] && Math.abs(P[at[t] * 3]) < .5 && P[at[t] * 3 + 1] > nose) at[t] = thick.reduce((best, b) => (P[b * 3 + 1] <= nose && far(at[t], b) < far(at[t], best) ? b : best));
  return { at, much, each: d.off.length / d.on.length };
};
/** How much stubble each corner of the head has (0 to 255): where the tufts are rooted (`at`, as tuftsOn has it) and up into the sideburns, as thick as thickOn says; it goes on further down the throat than up the cheek. */
export const stubbleOn = (H, at) => {
  const P = H.pos, out = new Uint8Array(P.length / 3), { ids } = jawline(H), DOWN = .45, thick = thickOn(H), ear = H.meta.at.lobe[2] + .5, R = Float32Array.from([...new Set(at)].flatMap((r) => [P[r * 3], P[r * 3 + 1], P[r * 3 + 2]]));
  // (and the skin that was cut in two where the lips part)
  for (let i = H.skinned ?? out.length; i < out.length; i++) if ([KIND.skin, KIND.slit].includes(Math.round(H.lips[i * 4 + 2] / 40))) ids.push(i);
  for (const i of ids) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], k = thick(x, y, z); if (k < .01) continue; let sum = 0;
    for (let r = 0; r < R.length && sum < 10; r += 3) { const v = R[r + 1] - y, h = v * (v > 0 ? DOWN : 1.2), a = R[r] - x, b = R[r + 2] - z, d = a * a + b * b + h * h; if (d < .5) sum += Math.exp(-d / .085); }
    const burn = soft(1.5, 1.8, Math.abs(x)) * soft(ear - .1, ear + .15, z) * soft(-1.2, -.7, y) * soft(.75, .25, y); out[i] = Math.round(255 * k * Math.max(soft(.2, 10, sum), burn)); }
  return out;
};
const SMILED = "if(smile>0.&&hp.z>2.){float side=sign(hp.x);vec2 q=vec2(abs(hp.x),hp.y)-corner;transformed+=smile*unit*exp(-dot(q,q)/.095)*vec3(side*.0768,.1257,-.0559);q-=vec2(.373,.990);transformed+=smile*unit*exp(-dot(q,q)/.178)*vec3(side*.014,.0489,.0384);}";
/** The tufts as a mesh on that head. */
export const wholeBeard = (d, H, { at, much, each }) => {
  const n = d.off.length / 3, g = new BufferGeometry(), put = (k, a, s, u) => g.setAttribute(k, new BufferAttribute(a, s, u)), i8 = (a) => Int8Array.from(a), hp = new Float32Array(n * 3), lips = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { const v = at[(i / each) | 0]; hp.set(H.pos.subarray(v * 3, v * 3 + 3), i * 3); if (H.lips) { lips[i * 4] = H.lips[v * 4]; lips[i * 4 + 1] = H.lips[v * 4 + 1]; lips[i * 4 + 3] = H.lips[v * 4 + 3]; } }
  g.setIndex(new BufferAttribute(Uint16Array.from(d.I), 1)); put("position", new Float32Array(n * 3), 3); put("normal", i8(d.nor), 3, true); put("tan", i8(d.tan), 3, true); put("uv", Float32Array.from(d.uv, (v) => v / 32767), 2); put("ha", Uint8Array.from(d.ha), 4, true); put("hp", hp, 3); put("lips", lips, 4, true); put("skinIndex", new Uint8Array(n * 4), 4); put("skinWeight", new Uint8Array(n * 4), 4, true); Object.assign(g.userData, { at, much }); return g;
};
/** Where they stand on the head as it is now (`fit`, of heads.js). */
export const fitWhole = (d, mesh, fit, long) => { const { attributes: a, userData: { at, much } } = mesh.geometry, P = a.position.array, each = P.length / 3 / at.length; for (let i = 0; i < P.length / 3; i++) { const t = (i / each) | 0, v = at[t], l = long * much[t]; for (let c = 0; c < 3; c++) P[i * 3 + c] = fit.pos[v * 3 + c] + d.off[i * 3 + c] * l; for (let c = 0; c < 4; c++) { a.skinIndex.array[i * 4 + c] = fit.si[v * 4 + c]; a.skinWeight.array[i * 4 + c] = fit.sw[v * 4 + c]; } } a.position.needsUpdate = a.skinIndex.needsUpdate = a.skinWeight.needsUpdate = true; };
/** Their hair goes with the jaw and the smile of that head (`u`: its material's). */
export const alongJaw = (mat, { jaw, hinge, unit, smile, corner }) => { for (const m of [mat, mat.userData.first]) { const was = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { was(s, r); Object.assign(s.uniforms, { jaw, hinge, unit, smile, corner }); s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nattribute vec3 hp;uniform float unit,smile;uniform vec2 corner;${JAW}`).replace("#include <begin_vertex>", `#include <begin_vertex>\n${SMILED}${BEND}`); }; m.customProgramCacheKey = () => `${key}-whole`; } return mat; };
