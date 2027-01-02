/*! Open Historia — the trial of a colony one walks in: how roads and paths look on its sand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. The pressed sand of a road, its wheel tracks and what was pushed aside are laid over the ground as one sheet, which darkens or brightens what is under it: so it has the ground's own light and shade. Stones, slabs and lamps are shapes of the town's own materials (made/street/), lit as the sand beside them is.
import { BufferAttribute, BufferGeometry, CustomBlending, DstColorFactor, Mesh, MeshBasicMaterial, ShaderMaterial, SrcColorFactor } from "three";
import { covers, placed } from "../plan/boxes.js";
import { HALF } from "../plan/ways.js";
import { level, PAD } from "./ground.js";
import { GOALS, ROADS, TOWN } from "./places.js";

const REACH = 100, CELL = 0.25, WIDE = (2 * REACH) / CELL + 1, AROUND = 1.1, LAMPS = 15, POOL = 4.2;
// (made/street's numbers for what something is made of.)
const GLOW = 2, STEEL = 8, LIME = 22, BROKEN = 27, WORN = 32, SAND = 20;
const luck = (seed) => { let n = seed; return () => (n = (n * 16807) % 2147483647) / 2147483647; }, lin = (hex) => [1, 3, 5].map((k) => (parseInt(hex.slice(k, k + 2), 16) / 255) ** 2.2), smooth = (a, b, v) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
const TAN = lin("#a98a72"), PALE = lin("#cf8a5e"), IRON = lin("#5a5f66"), OCHRE = lin("#a07c42"), DARK = lin("#3a3d42"), STONES = ["#94492f", "#a5583a", "#7f3f2a", "#b0623a"].map(lin);

/** How bright the sand of the town lies there, as its light was worked out beforehand: each material's colour times this is how it looks. Metre by half metre, out of the sand's own points. */
const lightOf = (town) => {
  const STEP = 0.5, MOST = 62, many = (2 * MOST) / STEP + 1, sum = new Float32Array(many * many * 4);
  for (const mesh of town.children) {
    if (!(mesh.userData.zone < 2)) continue; const e = mesh.matrix.elements, { position: p, stuff, dye, light } = mesh.geometry.attributes;
    for (let n = 0; n < p.count; n += 1) { if (stuff.array[n * 2 + 1] !== SAND) continue; const x = (p.array[n * 3] / 65535) * e[0] + e[12], y = (p.array[n * 3 + 1] / 65535) * e[5] + e[13], z = (p.array[n * 3 + 2] / 65535) * e[10] + e[14]; if (Math.abs(x) > MOST || Math.abs(z) > MOST || Math.abs(y - level(x, z)) > 0.03) continue; const at = (Math.round((x + MOST) / STEP) * many + Math.round((z + MOST) / STEP)) * 4, a = light.array[n * 4 + 3] / 255; for (let c = 0; c < 3; c += 1) { const l = (light.array[n * 4 + c] / 255) * a * 8, d = dye.array[n * 4 + c] / 255; sum[at + c] += (l * l) / Math.max(0.02, d * d); } sum[at + 3] += 1; }
  }
  const all = [0, 0, 0, 0]; for (let n = 0; n < sum.length; n += 4) if (sum[n + 3]) { for (let c = 0; c < 3; c += 1) all[c] += sum[n + c] / sum[n + 3]; all[3] += 1; } const mean = all.slice(0, 3).map((v) => v / Math.max(1, all[3]));
  const at = (i, j) => { const o = (Math.min(many - 1, Math.max(0, i)) * many + Math.min(many - 1, Math.max(0, j))) * 4; return sum[o + 3] ? [0, 1, 2].map((c) => sum[o + c] / sum[o + 3]) : mean; };
  return (x, z) => { const u = (x + MOST) / STEP, v = (z + MOST) / STEP, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, [a, b, c, d] = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)]; return [0, 1, 2].map((k) => (a[k] * (1 - f) + b[k] * f) * (1 - g) + (c[k] * (1 - f) + d[k] * f) * g); };
};

/** What stands on the sand also gets the red light it throws back: without it pale things out there were violet from the sky. */
const warmed = ([r, g, b]) => [r * 1.18, g * 1.02, Math.min(b, g * 0.86)];
/** Shapes of the town's materials, put together point by point. */
const builder = (lightAt, sun) => {
  const pos = [], way = [], dye = [], light = [], stuff = [], on = [], order = [], flat = Math.hypot(sun.x, sun.z), UP = Math.max(0.05, sun.y), SUN = [0.249, 0.164, 0.095];
  /** One flat or bent piece: points, which way each looks, the corners. `glow`: shines by itself. `low`: how much darker it is at its foot. */
  const add = (p, n, t, colour, kind, { rough = 0.8, glow = null, foot = 0, dark = 0.45 } = {}) => {
    const from = pos.length / 3; let sum = [0, 0]; for (const q of p) { sum[0] += q[0]; sum[1] += q[2]; } const e = warmed(lightAt(sum[0] / p.length, sum[1] / p.length)), open = smooth(0.05, 0.9, e[0] / (SUN[0] * 1.6 + 0.12));
    p.forEach(([x, y, z], k) => { const [a, b, c] = n[k], faces = Math.max(0, a * sun.x + b * sun.y + c * sun.z), shade = 1 - dark * smooth(0.16, 0, y - foot), sky = 0.62 + 0.38 * b; pos.push(x, y, z); way.push(a, b, c, rough); dye.push(...colour.map(Math.sqrt), 1); const own = colour.map((v, i) => (glow ? glow[i] : v * shade * (Math.max(0, e[i] - SUN[i] * open) * sky + ((SUN[i] * faces) / UP) * open * Math.min(1, 0.35 + UP * 2)))); light.push(...own.map((v) => Math.sqrt(Math.max(0, v)) / 8), 1); stuff.push(0, kind / 255); on.push(Math.abs(a) > Math.abs(c) ? z : x, Math.abs(b) > 0.7 ? z : y); });
    for (const k of t) order.push(k + from);
  };
  const quad = (a, b, c, d, n, ...rest) => add([a, b, c, d], [n, n, n, n], [0, 1, 2, 0, 2, 3], ...rest);
  return {
    add, quad, flat,
    /** A slab or box with its upper edges taken off: middle, half sizes, turned, its top at `y`. */
    slab(x, y, z, w, l, deep, turn, colour, kind, lean = [0, 0]) {
      const s = Math.sin(turn), c = Math.cos(turn), put = (a, b, h) => [x + a * c + b * s, y + h + a * lean[0] + b * lean[1], z - a * s + b * c], to = (a, b, h) => { const k = Math.hypot(a, b, h); return [(a * c + b * s) / k, h / k, (-a * s + b * c) / k]; }, e = 0.018, W = w - e, L = l - e, foot = y - deep; quad(put(-W, L, 0), put(W, L, 0), put(W, -L, 0), put(-W, -L, 0), to(-lean[0], -lean[1], 1), colour, kind, { foot, dark: 0 });
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = (k, q, h) => (a ? put(a * q, k * (h === 0 ? L : l), h) : put(k * (h === 0 ? W : w), b * q, h)), near = a ? W : L, far = a ? w : l; quad(p(-1, near, 0), p(1, near, 0), p(1, far, -e), p(-1, far, -e), to(a, b, 1), colour, kind, { foot }); quad(p(-1, far, -e), p(1, far, -e), p(1, far, -deep), p(-1, far, -deep), to(a, b, 0), colour, kind, { foot }); }
    },
    /** Something round: rows of [height, how wide], turned about an upright line. */
    round(x, y, z, rows, many, colour, kind, more) { const p = [], n = [], t = []; rows.forEach(([h, r], k) => { const [h0, r0] = rows[Math.max(0, k - 1)], [h1, r1] = rows[Math.min(rows.length - 1, k + 1)], l = Math.hypot(h1 - h0, r1 - r0) || 1; for (let q = 0; q <= many; q += 1) { const a = (q / many) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); p.push([x + c * r, y + h, z + s * r]); n.push([(c * (h1 - h0)) / l, -(r1 - r0) / l, (s * (h1 - h0)) / l]); if (k && q) { const i = k * (many + 1) + q; t.push(i, i - 1, i - many - 2, i, i - many - 2, i - many - 1); } } }); add(p, n, t, colour, kind, { foot: y, ...more }); },
    /** A pipe from one point to another. */
    pipe(a, b, r, many, colour, kind, more) { const d = [0, 1, 2].map((k) => b[k] - a[k]), l = Math.hypot(...d), w = d.map((v) => v / l), u = Math.abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], e = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], k0 = Math.hypot(...e), E = e.map((v) => v / k0), F = [w[1] * E[2] - w[2] * E[1], w[2] * E[0] - w[0] * E[2], w[0] * E[1] - w[1] * E[0]], rows = Math.max(1, Math.ceil(l / 0.6)), p = [], n = [], t = []; for (let k = 0; k <= rows; k += 1) for (let q = 0; q <= many; q += 1) { const g = (q / many) * Math.PI * 2, out = E.map((v, i) => v * Math.cos(g) + F[i] * Math.sin(g)); p.push(out.map((v, i) => a[i] + (d[i] * k) / rows + v * r)); n.push(out); if (k && q) { const i = k * (many + 1) + q; t.push(i, i - 1, i - many - 2, i, i - many - 2, i - many - 1); } } add(p, n, t, colour, kind, { foot: -9, ...more }); },
    /** A broken stone, half in the sand, each side one plain face. */
    stone(x, y, z, r, turn, colour, rnd) {
      const top = [], belt = [], foot = [], many = 6, tall = 0.55 + rnd() * 0.3; for (let k = 0; k < many; k += 1) { const a = turn + ((k + rnd() * 0.5) / many) * Math.PI * 2, wide = r * (0.85 + rnd() * 0.4) * (1 + 0.25 * Math.cos(2 * (a - turn))), c = Math.cos(a), s = Math.sin(a), up = 0.5 + rnd() * 0.24; foot.push([x + c * wide, y - 0.06, z + s * wide]); belt.push([x + c * wide * 0.94, y + r * tall * 0.52, z + s * wide * 0.94]); top.push([x + c * wide * up, y + r * tall * (0.86 + rnd() * 0.24), z + s * wide * up]); }
      const face = (...p) => { const [a, b, c] = p, u = a.map((v, i) => b[i] - v), v = a.map((w, i) => c[i] - w); let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1, out = (a[0] - x) * n[0] + (a[1] - y) * n[1] + (a[2] - z) * n[2] < 0 ? -1 : 1; n = n.map((w) => (w / l) * out); add(p, p.map(() => n), p.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2], colour, BROKEN, { foot: y, rough: 0.9 }); }, mid = [x, y + r * tall, z]; for (let k = 0; k < many; k += 1) { const m = (k + 1) % many; face(foot[k], foot[m], belt[m], belt[k]); face(belt[k], belt[m], top[m], top[k]); face(top[k], top[m], mid); }
    },
    get many() { return order.length / 3; },
    shape() { const g = new BufferGeometry(); for (const [name, list, size] of [["position", pos, 3], ["way", way, 4], ["dye", dye, 4], ["light", light, 4], ["stuff", stuff, 2], ["on", on, 2]]) g.setAttribute(name, new BufferAttribute(new Float32Array(list), size)); g.setIndex(new BufferAttribute(new Uint32Array(order), 1)); g.computeBoundingSphere(); return g; },
  };
};

/** The sheet over the sand. `aside`: metres from the middle of the road; `along`; `half`: its half width, below 0 for a path; `old`: one of the town's own, whose sand is dark already; `pool`: how near a lamp. */
const sheetLook = (all) => new ShaderMaterial({
  transparent: true, depthWrite: false, toneMapped: false, side: 2, blending: CustomBlending, blendSrc: DstColorFactor, blendDst: SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { grain: all.grain, film: all.film, toSun: all.toSun, eye: all.eye },
  vertexShader: "attribute vec4 on_;attribute vec4 more;varying vec4 vOn;varying vec4 vMore;varying vec3 vAt;void main(){vOn=on_;vMore=more;vAt=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",
  // (on_: aside, along, half, sure. more: the way across, old, pool.)
  fragmentShader: `varying vec4 vOn,vMore;varying vec3 vAt;uniform sampler2D grain;uniform float film;uniform vec3 toSun,eye;
void main(){float road=step(0.,vOn.z),half_=abs(vOn.z),d=abs(vOn.x),s=vOn.y,sure=smoothstep(.9,1.,vOn.w),off=length(vAt-eye),near_=smoothstep(55.,18.,off);vec2 across=normalize(vMore.xy+1e-5)*sign(vOn.x+1e-5),to=toSun.xz/max(length(toSun.xz),.05);
vec4 a=texture2D(grain,vAt.xz*.071),b=texture2D(grain,vAt.xz*.53),c=texture2D(grain,vAt.xz*2.1);float torn=(a.r-.5)*.9+(b.r-.5)*.5,edge=half_+torn*mix(.25,.55,road)-.15;
float body=smoothstep(edge+.22,edge-.38,d);vec3 k=vec3(1.);vec3 pressed=mix(vec3(.80,.77,.75),vec3(.56,.52,.50),road)*(1.+.30*(a.g-.5)+.22*(b.g-.5)+.18*(c.r-.5));k=mix(k,pressed,body*(1.-vMore.z));
// Two wheels, each there and back, never quite in the same track; the tread shows close by.
float lean=0.,w1=d-.78-.16*(a.b-.5)*2.-.05,w2=d-.78+.22*(a.a-.5)*2.+.05;float t1=exp(-w1*w1*55.),t2=exp(-w2*w2*55.)*.75,rut=max(t1,t2)*road*sure;lean+=road*sure*(t1*w1+t2*w2)*11.;float px=fwidth(s),bars=smoothstep(.16,.05,px)*sure;k*=1.-rut*(.27+.22*bars*(.5+.5*sin(s*31.+d*6.))*smoothstep(.34,.66,a.r*.5+b.b*.5+.12));
// What was pushed aside lies along both edges, higher in some places, and runs out.
float q=(d-half_-.18-torn*.6)/.26,berm=exp(-q*q)*(.35+.9*a.g)*mix(.25,1.,road);lean+=-berm*q*1.25;k*=1.+.10*berm;k*=clamp(1.-dot(across,to)*lean*.95,.45,1.55);
k*=1.+vMore.w*vMore.w*vec3(1.55,.92,.46);float ends=smoothstep(half_+${AROUND.toFixed(1)},half_+.55,d);k=mix(mix(vec3(1.),1.+vMore.w*vMore.w*vec3(1.55,.92,.46),1.-ends),k,ends);
gl_FragColor=vec4((film<.5?pow(k,vec3(.4545)):k)*.5,1.);}`,
});
/** Long soft shades of the low sun behind stones and posts. */
const shadeLook = (all) => new ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: 2, blending: CustomBlending, blendSrc: DstColorFactor, blendDst: SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { film: all.film, eye: all.eye }, vertexShader: "attribute vec3 on_;varying vec3 vOn;varying vec3 vAt;void main(){vOn=on_;vAt=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}", fragmentShader: "varying vec3 vOn;varying vec3 vAt;uniform float film;uniform vec3 eye;void main(){float soft=.12+.6*vOn.y,k=1.-vOn.z*smoothstep(1.,1.-soft,abs(vOn.x))*smoothstep(1.,.35,vOn.y)*smoothstep(110.,60.,length(vAt-eye));gl_FragColor=vec4(vec3(film<.5?pow(k,.4545):k)*.5,1.);}" });

/** What a list of lines gives: for every spot of the ground near one, how it lies to the nearest. */
const fieldOf = () => {
  const own = { far: new Float32Array(WIDE * WIDE).fill(1e9), aside: new Float32Array(WIDE * WIDE), along: new Float32Array(WIDE * WIDE), half: new Float32Array(WIDE * WIDE), to: new Float32Array(WIDE * WIDE * 2), old: new Uint8Array(WIDE * WIDE), who: new Uint16Array(WIDE * WIDE), cells: [] };
  const lays = ({ line, half, kind, old = false }, who) => { let s = 0; for (let n = 1; n < line.length; n += 1) { const [ax, az] = line[n - 1], [bx, bz] = line[n], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz); if (l < 1e-6) continue; const more = half + AROUND + CELL, i0 = Math.max(0, Math.floor((Math.min(ax, bx) - more + REACH) / CELL)), i1 = Math.min(WIDE - 1, Math.ceil((Math.max(ax, bx) + more + REACH) / CELL)), j0 = Math.max(0, Math.floor((Math.min(az, bz) - more + REACH) / CELL)), j1 = Math.min(WIDE - 1, Math.ceil((Math.max(az, bz) + more + REACH) / CELL));
    for (let i = i0; i <= i1; i += 1) for (let j = j0; j <= j1; j += 1) { const x = i * CELL - REACH - ax, z = j * CELL - REACH - az, k = Math.min(1, Math.max(0, (x * dx + z * dz) / (l * l))), d = Math.hypot(x - dx * k, z - dz * k); if (d > more) continue; const at = i * WIDE + j, far = d - half; if (far >= own.far[at]) continue; if (own.far[at] > 1e8) own.cells.push(at); const side = x * dz - z * dx < 0 ? -1 : 1; own.far[at] = far; own.aside[at] = d * side; own.along[at] = s + l * k; own.half[at] = kind === "road" ? half : -half; own.to[at * 2] = dz / l; own.to[at * 2 + 1] = -dx / l; own.old[at] = old ? 1 : 0; own.who[at] = who; } s += l; } };
  return { own, lays, clone() { const next = fieldOf(); for (const key of Object.keys(own)) { if (key === "cells") next.own.cells = [...own.cells]; else next.own[key].set(own[key]); } return next; } };
};

export const createWays = ({ made, town, free }) => {
  const { scene, all } = made, lightAt = lightOf(town), some = town.children.find((mesh) => mesh.userData.zone === 0 && !mesh.material.transparent), sheetM = sheetLook(all), shadeM = shadeLook(all), sun = all.toSun.value, flat = Math.hypot(sun.x, sun.z), away = [-sun.x / flat, -sun.z / flat], held = [sheetM, shadeM];
  const fixed = fieldOf(); ROADS.forEach(([half], n) => { if (half > 1.7) fixed.lays({ ...GOALS[n], half, kind: "road", old: true }, n + 1); });
  let shown = [], stops = [], lamps = [], laid = null; const gone = () => { for (const mesh of shown) { scene.remove(mesh); mesh.geometry.dispose(); } shown = []; };
  const inTown = (x, z, r) => covers(TOWN, x, z, r) || Math.hypot(x - PAD.x, z - PAD.z) < 8.6 + r;
  /** `drawn`: [{ kind, line }], his own; `paths`: [{ line }], from the doors; `sites`: what stands. */
  const shows = ({ drawn, paths, sites }) => {
    gone(); stops = []; lamps = []; const field = fixed.clone(), { own } = field, mine = [...drawn.map(({ kind, line }) => ({ kind, line, half: HALF[kind] })), ...paths.filter(({ line }) => line.length > 1).map(({ line }) => ({ kind: "path", line, half: HALF.path }))]; mine.forEach((one, n) => field.lays(one, 100 + n)); laid = own;
    const clear = (x, z, r) => free(x, z, r) && !inTown(x, z, r) && !sites.some((site) => covers(site, x, z, r + 0.1)), build = builder(lightAt, sun), shades = [], cell = (x, z) => Math.round((x + REACH) / CELL) * WIDE + Math.round((z + REACH) / CELL), deepIn = (x, z, who) => { const at = cell(x, z); return own.far[at] < -0.05 && own.who[at] !== who; }, before = (x, z) => sites.some((site) => covers({ ...placed(site, 0, site.long / 2 + 1.5), turn: site.turn, wide: 3, long: 3.4 }, x, z));
    // (Where it goes, metre by metre: its middle, which way it runs, how far it has come.)
    const goes = (line, every, from, put) => { let s = 0, next = from; for (let n = 1; n < line.length; n += 1) { const [ax, az] = line[n - 1], dx = line[n][0] - ax, dz = line[n][1] - az, l = Math.hypot(dx, dz); while (next <= s + l) { const k = (next - s) / l; put(ax + dx * k, az + dz * k, dx / l, dz / l, next); next += every(); } s += l; } return s; };
    mine.forEach((one, nth) => {
      const r = luck(1 + Math.abs(Math.round(one.line[0][0] * 97 + one.line[0][1] * 1031)) % 90000), who = 100 + nth;
      if (one.kind === "road") {
        for (const side of [-1, 1]) goes(one.line, () => (r() < 0.3 ? 0.35 + r() * 0.3 : 0.9 + r() * 2.2), r() * 0.8, (x, z, tx, tz) => { const off = one.half + 0.1 + 0.5 * r() ** 1.6, px = x - tz * off * side, pz = z + tx * off * side, size = 0.06 + 0.2 * r() ** 2.2; if (own.far[cell(px, pz)] < 0 || !clear(px, pz, 0.15) || before(px, pz)) return; build.stone(px, level(px, pz), pz, size, r() * 6.28, STONES[Math.floor(r() * 3.99)].map((v) => v * (1.15 + r() * 0.5)), r); shades.push([px, pz, size * 0.95, size * 4.2, 0.55]); });
        const long = one.line.reduce((sum, [x, z], n) => (n ? sum + Math.hypot(x - one.line[n - 1][0], z - one.line[n - 1][1]) : 0), 0), many = Math.max(1, Math.round(long / LAMPS)); let side = 1; goes(one.line, () => long / many, long / many / 2, (x, z, tx, tz) => {
          for (const to of [side, -side]) for (const more of [0, 1.5, -1.5]) { const off = one.half + 0.55, px = x + tx * more - tz * off * to, pz = z + tz * more + tx * off * to; if (!clear(px, pz, 0.35) || before(px, pz) || own.far[cell(px, pz)] < 0.2 || lamps.some((l) => Math.hypot(l.x - px, l.z - pz) < 6)) continue; lamps.push({ x: px, z: pz, to: [tz * to, -tx * to] }); side = -to; return; }
        });
      } else for (const side of [-1, 1]) goes(one.line, () => 0.64, 0.45 + (side > 0 ? 0.05 : 0), (x, z, tx, tz) => { if (r() < 0.08) return; const off = 0.43 * side + (r() - 0.5) * 0.05, px = x - tz * off, pz = z + tx * off; if (deepIn(px, pz, who) || !clear(px, pz, 0.3) && inTown(px, pz, 0.3)) return; const y = level(px, pz) + 0.026 + r() * 0.022; build.slab(px, y, pz, 0.40, 0.285, 0.09, Math.atan2(tx, tz) + (r() - 0.5) * 0.11, ((tone) => TAN.map((v, c) => (v * 0.82 + PALE[c] * 0.18) * tone))(0.85 + r() * 0.34), LIME, [(r() - 0.5) * 0.03, (r() - 0.5) * 0.03]); shades.push([px, pz, 0.36, 0.52, 0.4]); });
    });
    for (const { x, z, to } of lamps) {
      const y = level(x, z), high = 3.3, put = (a, h) => [x + to[0] * a, y + h, z + to[1] * a]; build.round(x, y, z, [[-0.1, 0.24], [0.12, 0.21], [0.17, 0.11], [0.2, 0.07]], 14, PALE, LIME); build.pipe(put(0, 0.1), put(0, high), 0.045, 8, IRON, STEEL, { rough: 0.45 }); build.pipe(put(0, high), put(0.16, high + 0.2), 0.04, 8, IRON, STEEL, { rough: 0.45 }); build.pipe(put(0.16, high + 0.2), put(0.72, high + 0.25), 0.035, 8, IRON, STEEL, { rough: 0.45 });
      const head = put(0.76, high + 0.1); build.round(...head, [[-0.02, 0.17], [0.04, 0.17], [0.11, 0.1], [0.14, 0.02]], 14, DARK, WORN, { rough: 0.5 }); build.round(head[0], head[1] - 0.05, head[2], [[-0.05, 0.005], [-0.04, 0.07], [0, 0.125], [0.03, 0.13]], 12, [1, 0.9, 0.75], GLOW, { glow: [9, 6.4, 3.9] }); build.slab(x, y + 1.25, z, 0.075, 0.075, 0.26, Math.atan2(to[0], to[1]), OCHRE, WORN); stops.push([x, z, 0.16]); shades.push([x, z, 0.1, 7, 0.34]);
    }
    if (build.many) { const mesh = new Mesh(build.shape(), some.material); mesh.onBeforeRender = () => { some.material.uniforms.onAs.value.set(0, 0, 1, 1); some.material.uniformsNeedUpdate = true; }; shown.push(mesh); }
    // The sheet: every square near a road, each of its points as it lies there.
    const { cells } = own, put = new Map(), pos = [], on = [], more = [], order = [], point = (at) => { let n = put.get(at); if (n !== undefined) return n; n = put.size; put.set(at, n); const i = Math.floor(at / WIDE), x = i * CELL - REACH, z = (at - i * WIDE) * CELL - REACH; let pool = 0; for (const l of lamps) pool = Math.max(pool, 1 - Math.hypot(x - l.x - l.to[0] * 0.8, z - l.z - l.to[1] * 0.8) / POOL); pos.push(x, level(x, z) + 0.014, z); on.push(own.aside[at], own.along[at], own.half[at], 1); more.push(own.to[at * 2], own.to[at * 2 + 1], own.old[at], Math.max(0, pool)); return n; }; const near = (at) => own.far[at] < AROUND + CELL;
    for (const at of cells) { const j = at % WIDE, i = (at - j) / WIDE; if (i >= WIDE - 1 || j >= WIDE - 1) continue; const four = [at, at + WIDE, at + WIDE + 1, at + 1]; if (!four.every(near)) continue; const x = (i + 0.5) * CELL - REACH, z = (j + 0.5) * CELL - REACH; if (inTown(x, z, -0.2)) continue; const [a, b, c, d] = four.map(point); order.push(a, c, b, a, d, c); if (four.some((one) => own.who[one] !== own.who[at])) for (const n of [a, b, c, d]) on[n * 4 + 3] = 0; }
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("on_", new BufferAttribute(new Float32Array(on), 4)); g.setAttribute("more", new BufferAttribute(new Float32Array(more), 4)); g.setIndex(new BufferAttribute(new Uint32Array(order), 1)); g.computeBoundingSphere(); const sheet = new Mesh(g, sheetM); sheet.renderOrder = 2; shown.push(sheet);
    if (shades.length) { const p = [], o = [], t = []; for (const [x, z, w, l, dark] of shades) { const rows = Math.max(1, Math.ceil(l / 0.8)), n = p.length / 3, lit = smooth(0.12, 0.3, lightAt(x, z)[0]); for (let k = 0; k <= rows; k += 1) for (const side of [-1, 1]) { const v = k / rows, wide = w * (1 + 0.25 * v), px = x + away[0] * l * v - away[1] * wide * side, pz = z + away[1] * l * v + away[0] * wide * side; p.push(px, level(px, pz) + 0.02, pz); o.push(side, v, dark * lit); } for (let k = 0; k < rows; k += 1) t.push(...[0, 2, 1, 1, 2, 3].map((q) => q + n + k * 2)); } const s = new BufferGeometry(); s.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); s.setAttribute("on_", new BufferAttribute(new Float32Array(o), 3)); s.setIndex(t); s.computeBoundingSphere(); const mesh = new Mesh(s, shadeM); mesh.renderOrder = 2.5; shown.push(mesh); }
    for (const mesh of shown) { mesh.matrixAutoUpdate = false; scene.add(mesh); } return { triangles: shown.reduce((sum, { geometry }) => sum + geometry.index.count / 3, 0), lamps: lamps.length };
  };
  // --- While he draws: both its edges and its points, in light ----------------------------------------------------------------------------------------------
  const YES = new MeshBasicMaterial({ color: "#ffe2a0", side: 2, toneMapped: false, depthTest: false, transparent: true }), NO = new MeshBasicMaterial({ color: "#ff5a30", side: 2, toneMapped: false, depthTest: false, transparent: true }), pen = new Mesh(new BufferGeometry(), YES); pen.visible = false; pen.frustumCulled = false; pen.renderOrder = 20; pen.matrixAutoUpdate = false; scene.add(pen); held.push(YES, NO);
  return {
    shows, lightAt, /** Whether that spot lies on a road or path of his, or within `more` metres of its edge. */ on(x, z, more = 0) { const i = Math.round((x + REACH) / CELL), j = Math.round((z + REACH) / CELL); return Boolean(laid) && i >= 0 && j >= 0 && i < WIDE && j < WIDE && laid.who[i * WIDE + j] > 99 && laid.far[i * WIDE + j] < more; }, get stops() { return stops; }, get lamps() { return lamps; }, get meshes() { return shown; },
    /** The line in his hand, or null. `fat`: how wide its light is drawn. */
    draws(line, half, wrong, points = [], fat = 0.16) {
      if (!line?.length) { pen.visible = false; return; } const p = [], t = [], up = 0.12, band = (a, b) => { const n = p.length / 3; for (const q of [...a, ...b]) p.push(q[0], level(q[0], q[1]) + up, q[1]); for (let k = 0; k < a.length - 1; k += 1) t.push(n + k, n + k + 1, n + a.length + k, n + k + 1, n + a.length + k + 1, n + a.length + k); }, side = (off) => line.map(([x, z], n) => { const a = line[Math.max(0, n - 1)], b = line[Math.min(line.length - 1, n + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - ((b[1] - a[1]) / l) * off, z + ((b[0] - a[0]) / l) * off]; });
      if (line.length > 1) for (const s of [-1, 1]) band(side(s * half), side(s * (half + fat))); for (const [x, z] of points) { const round = (r) => Array.from({ length: 21 }, (_, k) => [x + Math.cos(k * 0.31416) * r, z + Math.sin(k * 0.31416) * r]); band(round(0.01), round(0.35 + fat)); }
      pen.geometry.dispose(); pen.geometry = new BufferGeometry(); pen.geometry.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); pen.geometry.setIndex(t); pen.material = wrong ? NO : YES; pen.visible = p.length > 0;
    },
    dispose() { gone(); scene.remove(pen); pen.geometry.dispose(); for (const one of held) one.dispose(); },
  };
};
