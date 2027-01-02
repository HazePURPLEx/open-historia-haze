/*! Open Historia — made worlds: the tree of light of the Ordin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It is made of nothing but points of white light: threads that climb the trunk and part into ever thinner branches, leaves at their ends, and some of those let go and drift away, always to the same side. It floats; its foot touches nothing.
// It says nothing about what it is for. Two picture calls, and the same two in the mirror of the ground.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial } from "three";
import { AIR, noted } from "../look.js";
import { hash, mix } from "../noise.js";
import { TREE } from "./ordinPlan.js";

const BIG = 1.22; // (How many times larger it stands there than it is drawn.)
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); }, lot = (k, n) => hash(k, n, 61) * 2 - 1, HIGH = 3.6;
/** How it grew: a short thick trunk, then branches that reach for the light, each point of light taken by whoever is nearest. Metres, its foot at 0. Gives { at: [x, y, z] of each knot, from: the knot it grew out of, thick: half as thick there, tips: [knot, …] }. */
export const grown = () => {
  // (The light it reaches for lies in cushions on a wide low dome, more of them where the wind blows to.)
  const light = []; for (let k = 0; k < 86; k += 1) { const a = k * 2.39996, out = Math.sqrt((k + 0.5) / 86), up = Math.sqrt(Math.max(0, 1 - out * out * 0.94)), y = 4.9 + up * 9.6 * (0.74 + 0.26 * hash(k, 1, 60)) + lot(k, 2) * 0.5, lean = -0.055 * Math.max(0, y - 3.5) ** 1.35; const mid = [Math.cos(a) * out * 11.6 + lean, y - 1.0 * out ** 6, Math.sin(a) * out * 9.0], big = 1.15 + 0.75 * hash(k, 3, 60); for (let n = 0; n < 21; n += 1) { const t = hash(n, k, 62) * Math.PI * 2, c = hash(n, k, 63) * 2 - 1, r = big * hash(n, k, 64) ** 0.45, f = Math.sqrt(1 - c * c); light.push([mid[0] + Math.cos(t) * f * r * 1.35, mid[1] + c * r * 0.55, mid[2] + Math.sin(t) * f * r * 1.2]); } }
  // (And a few deeper in, so that the great limbs go out low and not all at the top.)
  for (let k = 0; k < 90; k += 1) { const a = hash(k, 5, 65) * Math.PI * 2, r = 2.2 + 6.5 * hash(k, 6, 65); light.push([Math.cos(a) * r, 4.2 + 3.4 * hash(k, 7, 65) + r * 0.10, Math.sin(a) * r * 0.8]); }
  const at = [], from = [], way = [], add = (p, parent, w) => { at.push(p); from.push(parent); way.push(w); return at.length - 1; }, STEP = 0.34; for (let k = 0; k <= Math.round(HIGH / STEP); k += 1) { const y = k * STEP; add([0.22 * Math.sin(y * 0.9) - 0.035 * y, y, 0.16 * Math.sin(y * 1.3 + 1)], k - 1, [0, 1, 0]); }
  // (From the trunk's top seven limbs at once: a tree that parts like this looks old.)
  const top = at.length - 1; for (let k = 0; k < 7; k += 1) { const a = k * 0.8976 + 0.35 * lot(k, 8), base = Math.max(6, top - Math.floor(hash(k, 9, 61) * 4)), rise = [0.50, 0.95, 0.38, 0.72, 0.42, 1.1, 0.55][k]; let p = at[base], last = base; for (let n = 0; n < 8; n += 1) { const w = unit([Math.cos(a + 0.10 * n * lot(k, 10)), rise * (1 - 0.07 * n) + 0.10 * lot(k * 9 + n, 11), Math.sin(a + 0.10 * n * lot(k, 10)) * 0.9]); p = p.map((c, i) => c + w[i] * STEP); last = add(p, last, w); } }
  const near = light.map(() => [Infinity, -1]), gone = new Uint8Array(light.length); let seen = 8; for (let turn = 0; turn < 90; turn += 1) {
    const many = at.length; light.forEach((q, n) => { if (gone[n]) return; for (let k = seen; k < many; k += 1) { const p = at[k], d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (d < near[n][0]) { near[n][0] = d; near[n][1] = k; } } if (near[n][0] < 0.30) gone[n] = 1; }); seen = many;
    const pull = new Map(); light.forEach((q, n) => { if (gone[n] || near[n][0] > 45) return; const k = near[n][1], p = at[k], w = unit(q.map((c, i) => c - p[i])), sum = pull.get(k) || [0, 0, 0]; pull.set(k, sum.map((c, i) => c + w[i])); }); if (!pull.size) break;
    let grew = 0; for (const [k, sum] of pull) { const pulled = unit(sum), w = unit(pulled.map((c, i) => c + way[k][i] * 0.75 + 0.26 * lot(k * 3 + i, turn + 20))), p = at[k].map((c, i) => c + w[i] * STEP); if (from.some((f, n) => f === k && Math.hypot(...at[n].map((c, i) => c - p[i])) < 0.1)) continue; add(p, k, w); grew += 1; } if (!grew || at.length > 5200) break;
  }
  // (As thick as all it carries.)
  const sum = new Float64Array(at.length), kids = new Uint16Array(at.length); for (let k = at.length - 1; k >= 0; k -= 1) { if (!sum[k]) sum[k] = 0.020 ** 2.15; if (from[k] >= 0) { sum[from[k]] += sum[k]; kids[from[k]] += 1; } } const thick = Array.from(sum, (v) => v ** (1 / 2.15)), most = thick[0], tips = []; for (let k = 0; k < at.length; k += 1) { thick[k] *= 0.62 / most; if (k > 12 && thick[k] < 0.045) tips.push(k); } return { at, from, thick, tips };
};
const SHAPE = `float pane=smoothstep(1.,.25,dot(vOn_,vOn_));`;
/** `all`: what the shaders of this world share. */
export const createTree = (all) => {
  const { at: knots, from: parent, thick, tips } = grown(), at = [], how = [], put = (p, size, bright, lot_) => { at.push(...p); how.push(size, bright, lot_, 0); }, run = new Float32Array(knots.length); let n = 0;
  for (let k = 1; k < knots.length; k += 1) {
    // (Threads of light along the wood, a little twisted: so a trunk looks woven and not like a cloud. At its foot they spread into roots.)
    const a = knots[parent[k]], b = knots[k], q = unit(b.map((c, i) => c - a[i])), long = Math.hypot(...b.map((c, i) => c - a[i])), r0 = Math.min(thick[parent[k]], thick[k] * 1.5), r1 = thick[k], threads = Math.max(1, Math.min(34, Math.round(r1 * 58))), step = mix(0.05, 0.026, Math.min(1, r1 / 0.2)), many = Math.max(2, Math.ceil(long / step)), s = unit(Math.abs(q[1]) < 0.9 ? [q[2], 0, -q[0]] : [1, 0, -q[0] * 0.2]), u = [q[1] * s[2] - q[2] * s[1], q[2] * s[0] - q[0] * s[2], q[0] * s[1] - q[1] * s[0]]; run[k] = run[parent[k]] + long;
    for (let t = 0; t < threads; t += 1) for (let m = 0; m < many; m += 1) { n += 1; const v = (m + hash(n, 1, 62)) / many, w = (t / threads) * Math.PI * 2 + (run[parent[k]] + v * long) * 0.55 + 0.10 * lot(n, 2), low = mix(a[1], b[1], v), foot = low < 1.5 ? 1 + (1.5 - low) ** 2 * (0.34 + 0.42 * Math.max(0, Math.sin(w * 5 + 1)) ** 2) : 1, r = mix(r0, r1, v) * foot * (threads > 6 ? 0.90 + 0.16 * Math.sin(w * 7 + low * 1.3) : 1); put(a.map((c0, i) => mix(c0, b[i], v) + (s[i] * Math.cos(w) + u[i] * Math.sin(w)) * r), r1 > 0.1 ? 0.020 : 0.017, (r1 > 0.1 ? 0.55 : 0.85) + 0.6 * hash(n, 3, 62), hash(n, 4, 62)); }
  }
  // (Leaves: small, in flat cushions about the thinnest twigs, thinner out at their edge.)
  const woody = at.length / 3, ends = tips.map((k) => [knots[k], unit(knots[k].map((c, i) => c - knots[parent[k]][i]))]); for (const [[x, y, z], way] of ends) for (let k = 0; k < 32; k += 1) { n += 1; const s = 0.62 * hash(n, 5, 62) ** 0.75, a = hash(n, 6, 62) * Math.PI * 2, c = lot(n, 7), f = Math.sqrt(1 - c * c); put([x + way[0] * 0.2 + Math.cos(a) * f * s * 1.25 - 0.12 * s, y + c * s * 0.55 + 0.05, z + way[2] * 0.2 + Math.sin(a) * f * s * 1.2], 0.022 + 0.034 * hash(n, 8, 62) ** 2, 0.35 + 0.9 * hash(n, 9, 62), hash(n, 10, 62)); }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(at), 3)); g.setAttribute("how", new BufferAttribute(new Float32Array(how), 4));
  // (What drifts away: from an end of a branch, more of them where the crown already leans.)
  const many = 9000, from = new Float32Array(many * 3), more = new Float32Array(many * 4); for (let k = 0; k < many; k += 1) { let e = ends[Math.floor(hash(k, 1, 63) * ends.length)][0]; for (let t = 2; t < 5; t += 1) { const o = ends[Math.floor(hash(k, t, 63) * ends.length)][0]; if (-o[0] + o[1] * 0.3 > -e[0] + e[1] * 0.3) e = o; } from.set(e.map((c, i) => c + 0.5 * lot(k, 12 + i)), k * 3); more.set([0.024 + 0.03 * hash(k, 8, 63), 0.6 + 0.8 * hash(k, 9, 63), hash(k, 10, 63), hash(k, 11, 63)], k * 4); }
  const loose = new BufferGeometry(); loose.setAttribute("position", new BufferAttribute(from, 3)); loose.setAttribute("how", new BufferAttribute(more, 4));
  const look = (drifts) => noted(new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: all,
    vertexShader: `attribute vec4 how;uniform float seconds;uniform vec3 eye;uniform vec2 mfPoint;uniform float mfOver;varying float vBright;varying vec3 vAt;
    void main(){vec3 p=position;float b=how.y,s=how.x;${drifts ? `float t=fract(how.z+seconds*(.035+.02*how.w)),go=t*t*.55+t*.45;p+=vec3(-go*(11.+9.*how.w),go*(2.6*how.w-1.1)+.35*sin(t*9.+how.z*40.)*t,.9*sin(t*6.+how.w*30.)*t);b*=smoothstep(0.,.06,t)*smoothstep(1.,.45,t)*1.15;s*=1.-.35*t;` : `float sway=max(0.,p.y-3.)*.012;p.x+=sway*sin(seconds*.55+p.x*.35+p.z*.2)+sway*.4*sin(seconds*1.3+p.y);p.y+=.05*sin(seconds*.4);b*=.82+.18*sin(seconds*(.7+how.z)+how.z*50.);`}
    vAt=p*${BIG.toFixed(2)}+vec3(${TREE.x.toFixed(1)},${TREE.foot.toFixed(2)},${TREE.z.toFixed(1)});vec4 q=viewMatrix*vec4(vAt,1.);gl_Position=projectionMatrix*q;/* (A point never gets smaller than one of the screen's: it gets fainter instead.) */ float wide=s*2.*projectionMatrix[1][1]*mfPoint.y/max(.1,-q.z);gl_PointSize=clamp(wide,1.35,22.);vBright=b*pow(min(1.,wide/1.35),1.7)*(mfOver>-9e3?.6:1.);}`,
    fragmentShader: `precision highp float;varying float vBright;varying vec3 vAt;uniform float mfOver;${AIR}void main(){if(vAt.y<mfOver)discard;vec2 vOn_=gl_PointCoord*2.-1.;${SHAPE}vec3 c=vec3(.80,.91,1.)*vBright*(film>.5?1.0:.5)*pane;float off=distance(vAt,eye);c*=exp(-pow(off*thick.x,1.35));gl_FragColor=vec4(shown(c),1.);\n#include <colorspace_fragment>\n}` }), all);
  const meshes = [[g, look(false)], [loose, look(true)]].map(([net, m]) => { const mesh = new Points(net, m); mesh.frustumCulled = false; mesh.renderOrder = 11; mesh.userData.what = "tree"; return mesh; });
  return { meshes, many: at.length / 3 + many, woody, dispose() { for (const { geometry, material } of meshes) { geometry.dispose(); material.dispose(); } } };
};
