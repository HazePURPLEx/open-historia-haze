// REAL PARTS: extras cut off a finished model (tools/scene-maker-parts) instead of made by code. Here is what sets one on a body: how it is bent and
// stretched, how deep its foot stands in the skin, how the skin rises round it, and what it is drawn with. All of it plain numbers but the material.
//   data (openPart): { pos, nor, uv, along (0 at its foot .. 32767 at its tip), I, meta: { line, up, rim, light } }: in metres, its foot at 0, as it stands on the temples of a head
//   once turned so that +Y faces the way they do. meta.line: the line through its middle; up: which way it comes out of the skin; rim: the corners round its foot.
import { MeshStandardMaterial, Color } from "three"; import { openPack } from "../people/data.js"; import { pictured } from "../people/heads.js";
const FILES = "part.", U = .0286;   // (U: half the distance between a woman's eyes. What was tried by eye is written in it)
/** Its file and its two pictures. */
export const openPart = async (at, key, onBytes) => {
  const picture = async (name, colour) => { const res = await fetch(at + name); if (!res.ok) throw new Error(`${name}: ${res.status}`); const blob = await res.blob(); onBytes?.(blob.size); return pictured(blob, colour); };
  const data = await openPack(`${at}${FILES}${key}.bin`, onBytes), [map, slopes] = await Promise.all([picture(data.meta.colours, true), picture(data.meta.slopes)]); return { data, map, slopes };
};

const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; a[0] /= l; a[1] /= l; a[2] /= l; return a; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const turned = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), x = cross(k, v), d = dot(k, v) * (1 - c); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d]; };
/** Longer (`long`), thicker (`wide`) or more curled (`curve`, -1 .. 1): { pos, nor }. The line through its middle is bent, and the rest goes along with it. */
export const bent = ({ pos, nor, along, meta: { line } }, { long = 1, wide = 1, curve = 0 } = {}) => {
  const n = line.length / 3, P = new Float32Array(pos.length), N = new Float32Array(pos.length), at = (l, i) => [l[i * 3], l[i * 3 + 1], l[i * 3 + 2]], less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const way = norm(cross(less(at(line, 1), at(line, 0)), less(at(line, n - 1), at(line, 0)))), new_ = [0, 0, 0], angle = [], seg = (i) => norm(less(at(line, i + 1), at(line, i))), first = seg(0), own = (i) => { const s = seg(Math.min(i, n - 2)); return Math.atan2(dot(cross(first, s), way), dot(first, s)); };   // (`way`: what it curls round. A shorter one is less curled, or it would fold into itself)
  for (let i = 0; i < n; i++) angle.push(curve * 1.5 * (i / (n - 1)) ** 1.5 - Math.max(0, 1 - long) * own(i)); for (let i = 1; i < n; i++) { const d = turned(less(at(line, i), at(line, i - 1)), way, (angle[i] + angle[i - 1]) / 2); for (let c = 0; c < 3; c++) new_.push(new_[i * 3 - 3 + c] + d[c] * long); }
  const from = at(line, 0); for (let c = 0; c < 3; c++) new_[c] += from[c]; for (let i = 3; i < new_.length; i++) new_[i] += from[i % 3];
  for (let v = 0; v < along.length; v++) {
    const f = along[v] / 32767 * (n - 1), i = Math.min(n - 2, Math.floor(f)), t = f - i, a = angle[i] + (angle[i + 1] - angle[i]) * t, o = v * 3, off = [0, 1, 2].map((c) => pos[o + c] - line[i * 3 + c] - (line[i * 3 + 3 + c] - line[i * 3 + c]) * t);
    const r = turned(off, way, a), m = turned([nor[o] / 127, nor[o + 1] / 127, nor[o + 2] / 127], way, a); for (let c = 0; c < 3; c++) { P[o + c] = new_[i * 3 + c] + (new_[i * 3 + 3 + c] - new_[i * 3 + c]) * t + r[c] * wide; N[o + c] = m[c]; }
  }
  return { pos: P, nor: N };
};

/** The skin near a place, to ask it for its nearest point (every third corner of it: they are a millimetre or two apart). `skins`: [{ pos, nor }] (nor -1..1 or in bytes), `off`: where the bone is that `at` is measured from. */
export const skinNear = (skins, off, at, reach) => {
  const P = [], N = [], cells = new Map(), C = .008, key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512, cell = (v) => Math.floor(v / C);
  for (const { pos, nor } of skins) for (let i = 0; i < pos.length; i += 9) { const x = pos[i] - off[0], y = pos[i + 1] - off[1], z = pos[i + 2] - off[2]; if (Math.abs(x - at[0]) > reach || Math.abs(y - at[1]) > reach || Math.abs(z - at[2]) > reach) continue; const k = key(cell(x), cell(y), cell(z)); (cells.get(k) ?? cells.set(k, []).get(k)).push(P.length / 3); P.push(x, y, z); N.push(...norm([nor[i], nor[i + 1], nor[i + 2]])); }
  // (the ones nearest to `p`, as [how far squared, which]; none further away than `far`)
  const near = (p, many = 1, far = .036) => {
    const X = cell(p[0]), Y = cell(p[1]), Z = cell(p[2]), out = [], most = Math.ceil(far / C);
    for (let r = 0; r <= most; r++) {
      for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let d = -r, by = Math.abs(a) === r || Math.abs(b) === r ? 1 : 2 * r || 1; d <= r; d += by) {
        const l = cells.get(key(X + a, Y + b, Z + d)); if (l) for (const i of l) { const e = (P[i * 3] - p[0]) ** 2 + (P[i * 3 + 1] - p[1]) ** 2 + (P[i * 3 + 2] - p[2]) ** 2; if (out.length === many && e >= out[many - 1][0]) continue; let k = out.length < many ? out.push(0) - 1 : many - 1; for (; k > 0 && out[k - 1][0] > e; k--) out[k] = out[k - 1]; out[k] = [e, i]; }
      }
      if (r && out.length === many && out[many - 1][0] <= (r * C) ** 2) break;
    }
    return out;
  };
  /** How high over the skin a place is (below 0: in it), from the few points of it that are nearest; null: nowhere near. */
  const over = (p, many = 1, far) => { const l = near(p, many, far); if (!l.length) return null; let s = 0; for (const [, i] of l) s += (p[0] - P[i * 3]) * N[i * 3] + (p[1] - P[i * 3 + 1]) * N[i * 3 + 1] + (p[2] - P[i * 3 + 2]) * N[i * 3 + 2]; return s / l.length; };
  return { over, many: P.length / 3 };
};
/** Where the skin is along a line: the last place on it that is still under it, up to `far` metres out and in. */
export const surface = (skin, at, way, far = .05) => { const under = (t) => { const h = skin.over([at[0] + way[0] * t, at[1] + way[1] * t, at[2] + way[2] * t]); return h !== null && h <= 0; }; let best = null; for (let t = far; t >= -far && best === null; t -= .003) if (under(t)) best = t; if (best !== null) while (under(best + .0005)) best += .0005; return best === null ? at : at.map((v, c) => v + way[c] * best); };
/** How far back it has to go along `up` until all of its foot is in the skin. `rim`: the points round its foot. */
export const sunk = (skin, rim, up, most = 1.5 * U, deep = .06 * U) => { const under = (t) => rim.every((p) => { const h = skin.over([p[0] - up[0] * t, p[1] - up[1] * t, p[2] - up[2] * t]); return h !== null && h < -deep; }); for (let t = 0; t < most; t += .006) if (under(t)) { while (t > 0 && under(t - .001)) t -= .001; return Math.max(0, t); } return most / 3; };

const HIGH = .44 * U, WIDE = .8 * U;
const welded = new WeakMap();   // (by the triangles of a head: which of its corners lie in the same place, where its picture is cut)
const placesOf = (pos, I) => { let of = welded.get(I); if (of) return of; const n = pos.length / 3, seen = new Map(); of = new Int32Array(n); for (let i = 0; i < n; i++) { const k = `${Math.round(pos[i * 3] * 1e5)},${Math.round(pos[i * 3 + 1] * 1e5)},${Math.round(pos[i * 3 + 2] * 1e5)}`, p = seen.get(k); if (p === undefined) seen.set(k, of[i] = i); else of[i] = p; } welded.set(I, of); return of; };
/** How the skin of a whole head rises round what stands in it: how much each corner of it goes out. `I`: its triangles; `points`: those of the part near the skin, from the same bone as `pos` less `off`; `by`: how large the part is; `much`: how much of it there is room for; `still`: places that stay as they are (the eyes, the mouth), as [x, y, z, how far round, how far until it rises in full]. */
export const swell = (pos, I, off, points, by = 1, still = [], much = 1) => {
  const high = HIGH * Math.min(1.2, by) * much, wide = WIDE * Math.min(1.2, by) * Math.sqrt(much), kept = (x, y, z) => { let k = 1; for (const [a, b, c, near, far] of still) k *= Math.min(1, Math.max(0, (Math.hypot(x - a, y - b, z - c) - near) / (far - near))); return k; };
  const n = pos.length / 3, of = placesOf(pos, I), cells = new Map(), C = wide / 2, key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512, R = new Float32Array(n), low = [9, 9, 9], top = [-9, -9, -9];
  for (let i = 0; i < points.length; i += 6) { const k = key(Math.floor(points[i] / C), Math.floor(points[i + 1] / C), Math.floor(points[i + 2] / C)); (cells.get(k) ?? cells.set(k, []).get(k)).push(i); } for (let i = 0; i < points.length; i++) { const c = i % 3; low[c] = Math.min(low[c], points[i] - wide); top[c] = Math.max(top[c], points[i] + wide); }
  for (let i = 0; i < n; i++) {
    if (of[i] !== i) continue; const x = pos[i * 3] - off[0], y = pos[i * 3 + 1] - off[1], z = pos[i * 3 + 2] - off[2]; if (x < low[0] || x > top[0] || y < low[1] || y > top[1] || z < low[2] || z > top[2]) continue; const X = Math.floor(x / C), Y = Math.floor(y / C), Z = Math.floor(z / C); let best = wide * wide;
    for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) for (let c = -2; c < 3; c++) { const l = cells.get(key(X + a, Y + b, Z + c)); if (l) for (const k of l) { const d = (points[k] - x) ** 2 + (points[k + 1] - y) ** 2 + (points[k + 2] - z) ** 2; if (d < best) best = d; } }
    if (best < wide * wide) R[i] = high * (1 - Math.sqrt(best) / wide) ** 2.2 * kept(x, y, z);
  }
  // evened out over its neighbours, so that no corner stands out
  const tris = []; for (let t = 0; t < I.length; t += 3) if (R[of[I[t]]] || R[of[I[t + 1]]] || R[of[I[t + 2]]]) tris.push(t);
  const on = new Set(); for (const t of tris) for (let k = 0; k < 3; k++) on.add(of[I[t + k]]); const sum = new Float32Array(n), many = new Float32Array(n);
  for (let go = 0; go < 4; go++) { for (const i of on) sum[i] = many[i] = 0; for (const t of tris) for (let k = 0; k < 3; k++) { const a = of[I[t + k]], b = of[I[t + (k + 1) % 3]]; sum[a] += R[b]; sum[b] += R[a]; many[a]++; many[b]++; } for (const i of on) R[i] = (R[i] + sum[i] / many[i]) / 2; }
  return { up: R, of, tris };
};
/** Lifts the skin of a mesh round what stands in it, and gives what puts it back as it was (what was made anew since stays as it is). */
export const raise = (geometry, off, points, by, still, much) => {
  const A = geometry.attributes.position, B = geometry.attributes.normal, P = A.array, N = B.array, full = N instanceof Int8Array ? 127 : 1, I = geometry.index.array, { up, of, tris } = swell(P, I, off, points, by, still, much), was = new Map();
  // Which way the skin faces at each place, by its triangles alone: what that changes by is what turns.
  const faces = () => { const o = new Map(); for (const t of tris) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, m = cross([P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]]); for (let k = 0; k < 3; k++) { const p = of[I[t + k]], l = o.get(p); if (l) { l[0] += m[0]; l[1] += m[1]; l[2] += m[2]; } else o.set(p, m.slice()); } } for (const l of o.values()) norm(l); return o; };
  const before = faces(); for (const t of tris) for (let k = 0; k < 3; k++) { const i = I[t + k], o = i * 3; if (!was.has(i)) was.set(i, [P[o], P[o + 1], P[o + 2], N[o], N[o + 1], N[o + 2]]); }
  for (const [i, w] of was) { const m = norm([w[3], w[4], w[5]]), h = up[of[i]]; for (let c = 0; c < 3; c++) P[i * 3 + c] += m[c] * h; } const after = faces();
  for (const [i, w] of was) { const o = i * 3, a = after.get(of[i]), b = before.get(of[i]), m = norm([w[3], w[4], w[5]]); for (let c = 0; c < 3; c++) m[c] += a[c] - b[c]; norm(m); for (let c = 0; c < 3; c++) N[o + c] = full > 1 ? Math.round(m[c] * full) : m[c]; w.push(P[o], P[o + 1], P[o + 2]); }
  A.needsUpdate = B.needsUpdate = true;
  return () => { for (const [i, w] of was) { const o = i * 3; if (P[o] === w[6] && P[o + 1] === w[7] && P[o + 2] === w[8]) for (let c = 0; c < 3; c++) { P[o + c] = w[c]; N[o + c] = w[c + 3]; } } A.needsUpdate = B.needsUpdate = true; };
};

/** What it is drawn with. Its picture says how light each point is beside the rest; `colour` what colour that is. Near the skin (`over`, how high above it) it is darker and rougher, and at the very foot it is skin, with an uneven edge. */
export const partMaterial = ({ data: { meta }, map, slopes }, { colour, skin, rough }) => {
  const m = new MeshStandardMaterial({ map, normalMap: slopes, color: colour, roughness: rough }), u = m.userData.u = { under: { value: new Color(skin) }, light: { value: 1 / meta.light } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float over;varying float vOver;varying vec3 vAt;").replace("#include <begin_vertex>", `#include <begin_vertex>\nvOver=over;vAt=position*${(1 / U).toFixed(2)};`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying float vOver;varying vec3 vAt;uniform vec3 under;uniform float light;float footD,footS;
      float h3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
      float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace("#include <map_fragment>", `#include <map_fragment>
      diffuseColor.rgb*=light;{float n=n3(vAt*9.)*.55+n3(vAt*24.)*.3+n3(vAt*60.)*.15,h=vOver+(n-.5)*.22;footS=1.-smoothstep(.24,.37,h);footD=1.-smoothstep(.24,.97,h);diffuseColor.rgb*=mix(1.,.42+.4*n,footD);diffuseColor.rgb=mix(diffuseColor.rgb,under*vec3(.68,.54,.49)*(.75+.5*n),footS*.92);}`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.88,footD);roughnessFactor=mix(roughnessFactor,.6,footS);")
      .replace("#include <normal_fragment_maps>", "vec3 nPlain=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nPlain,footS));");
  };
  m.customProgramCacheKey = () => "real"; return m;
};
export const PER = 1 / U;
