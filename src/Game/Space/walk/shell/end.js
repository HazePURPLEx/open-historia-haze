/*! Open Historia — the south end of the Ouranth's city: the great gate that shuts the valley, and the shell outside it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A wall across the mouth of the valley, as high over each terrace as over the avenue, and in its middle a gate of two folded wings, shut, between two horns that hold a small star, as the crown at the other end holds the great one. Outside lies the shell as it is everywhere: dark plates, light in their seams, and the ribs of what was to come next.
import { Group, InstancedMesh, Matrix4, Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from "three";
import { hash } from "../../ground/land.js";
import { SHELL_HEAD } from "../../open/shell.js";
import { airOf } from "../air.js";
import { KINDS, rib, ribStuff } from "../masts.js";
import { feather } from "./feather.js";
import { dais, ember, hoop } from "./kit.js";
import { mix, net, plus, tone, unit } from "./grow.js";
import { HUES, SHELL_KIND } from "./look.js";
import { END, GATE_HORNS, SOUTH, TIERS, topOf, TOWERS } from "./plan.js";

const { pearl: PEARL, gold: GOLD, deck: DECK, arcade: ARCADE, window: WINDOW, lamp: LAMP } = SHELL_KIND, { first: FIRST, storey: STOREY, storeys: STOREYS } = END, Z = SOUTH, COOL = "#e2e6f6", TURN = Math.PI * 2;
/** How far one rib of the wall stands from the next: two niches. The way in: half as wide as it is, where its sides begin to bend, how high its point is. */
const RIB = 12, GATE = { half: 21, straight: 34, high: 70 }, inGate = (y) => (y < GATE.straight ? GATE.half : GATE.half * Math.max(0, Math.cos(((y - GATE.straight) / (GATE.high - GATE.straight)) * Math.PI * 0.5)) ** 0.62);
/** A flat piece of it that looks up the valley. */
const face = (g, x0, x1, y0, y1, z, kind, hex, luck, v0 = 0) => { const xs = [x0, (x0 + x1) / 2, x1]; return g.grid([y0, y1].map((y) => xs.map((x) => [x, y, z])), (i, j) => [kind, hex, luck, xs[j], v0 + (i ? y1 - y0 : 0)], () => [x0, y0, Z + 9999], false); };
/** How many feathers hang in a row that has `n` of them near by, and how much wider each is then. */
const fewer = (g, n) => { const k = [1, 2, 2, 3][g.level]; return [Math.max(1, Math.round(n / k)), 1 + (k - 1) * 0.8]; };
const tower = (g, { x, y: foot, z, high, s: k, luck }) => {
  const nj = [48, 24, 24, 14][g.level], at = (a, r, y) => [x + Math.sin(a) * r * k, foot + y, z - Math.cos(a) * r * k], neck = high * 0.8, turn = (rows, kind, hex) => g.grid(rows.map(([y, r]) => Array.from({ length: nj + 1 }, (_, j) => at((j / nj) * TURN, r, y))), (i, j) => [kind, tone(hex), luck, (j / nj) * TURN * 14 * k, rows[i][0]], (i) => [x, foot + rows[i][0], z], false), ring = (y, r, thick, kind = PEARL, hex = HUES.pearl) => g.thread((t) => at(t * TURN, r, y), thick, nj, { kind, hex, sides: g.level ? 4 : 7 });
  turn([[-0.3, 19], [6, 16.4], [10, 15.6]], PEARL, HUES.pearl); turn([[10, 15], [neck, 13.4]], WINDOW, HUES.glass); turn([[neck, 13], [high, 10.2]], WINDOW, HUES.glass);
  const rows = [[10, 15.6, 9]]; for (let y = 35.2; y < neck - 12; y += 25.2) rows.push([y, 15.2 - (y / neck) * 0.9, 8]); rows.push([neck, 14.4, 13], [high, 11.4, 11]);
  for (const [y, r, l] of rows) { ring(y, r, 1.0); if (!g.level) ring(y + 0.9, r + 0.7, 0.2, GOLD, HUES.gold); const [many, wide] = fewer(g, 24); for (let n = 0; n < many; n += 1) { const a = ((n + 0.5) / many) * TURN, o = [Math.sin(a), 0, -Math.cos(a)]; feather(g, at(a, r + 0.9, y), unit([o[0] * 0.22, -1, o[2] * 0.22]), o, l * (0.9 + 0.25 * hash(n, y, 809)), 5.2 * k * wide, { luck: hash(n, y, 810), tip: 0.2, bow: 0.05, cup: 0.2, nu: 4, nv: 8 }); } }
  for (let row = 0; row < 6; row += 1) { const [many, wide] = fewer(g, 16); for (let n = 0; n < many; n += 1) { const a = ((n + (row % 2) / 2) / many) * TURN, o = [Math.sin(a), 0, -Math.cos(a)]; feather(g, at(a, 12.2 - row * 2, high + 3 + row * 5.6), unit([o[0] * 0.62, -1, o[2] * 0.62]), unit([o[0], 0.6, o[2]]), 10, (6.4 - row * 0.7) * k * wide, { luck: hash(n, row, 811), tip: 0.2, bow: 0.1, cup: 0.25, nu: 4, nv: 7 }); } }
  return g.horn([[x, foot + high - 2, z, 12 * k], [x, foot + high + 20, z, 5 * k], [x, foot + high + 38, z, 1.4 * k], [x, foot + high + 60, z, 0.05]], { sides: g.level ? 7 : 14, many: g.level ? 2 : 6, tip: HUES.gold });
};
/** The wall on one side (`s`: -1 west, 1 east) from terrace `from` to terrace `to`, with its towers. */
export const rampart = (s, from, to, level = 0) => {
  const g = net(level), pearl = tone(HUES.pearl), glass = tone(HUES.glass);
  for (let t = from; t <= to; t += 1) {
    const y0 = t * TIERS.step, y1 = y0 + TIERS.step, top = topOf(t), a = FIRST + (t - 1) * TIERS.deep, b = a + TIERS.deep + (t === TIERS.many ? 24 : 0), [x0, x1] = s > 0 ? [a, b] : [-b, -a], z = Z - 0.2, wide = b - a;
    face(g, x0, x1, y0 - TIERS.step, y1, z, ARCADE, pearl, 0.5, -TIERS.step); face(g, x0, x1, y1, top, z + 1.4, WINDOW, glass, hash(t, s, 801), 0.6); face(g, x0, x1, y1 - 0.01, y1, z, PEARL, pearl, 0.5);
    // (Where one part is higher than the next, its side, and along the top a walk.)
    g.grid([z - 0.1, z + 1.6].map((d) => [y0 - TIERS.step, top].map((y) => [s * a, y, d])), () => [PEARL, pearl, 0.5, 0, 0], () => [s * 9999, y0, Z], false); g.grid([z + 1.4, z + 26].map((d) => [y0, top].map((y) => [s * a, y, d])), (i, j) => [WINDOW, glass, 0.4, i * 24.6, j * (top - y0)], () => [s * 9999, y0, Z], false); g.grid([z + 1.4, z + 26].map((d) => [[x0, top, d], [x1, top, d]]), () => [DECK, tone(HUES.slate), 0.5, 0, 0], () => [0, -9999, 0], false);
    // (Bands of pearl with a line of gold, and under each a row of feathers.)
    const bands = [y1 + 0.2, ...Array.from({ length: Math.floor(STOREYS[t - 1] / 4) }, (_, k) => y1 + (k + 1) * 4 * STOREY).filter((y) => y < top - 6), top]; for (const y of bands) { g.thread((q) => [mix(x0, x1, q), y, z + 0.5], y === top ? 1.7 : 1.0, 1, { kind: PEARL, hex: HUES.pearl, sides: level ? 4 : 7 }); if (!level) g.thread((q) => [mix(x0, x1, q), y + 0.5, z - 0.6 - (y === top ? 0.6 : 0)], 0.17, 1, { sides: 4 }); const [n, broad] = fewer(g, wide / 3.6); for (let k = 0; k < n; k += 1) { const h = hash(k + t * 40, Math.round(y) + s, 802); feather(g, [mix(x0, x1, (k + 0.5) / n), y - 0.3, z - 0.5], unit([0.12 * (h - 0.5), -1, -0.10]), [0, 0.1, -1], (y === top ? 9 : 5.4) * (0.85 + 0.3 * h), 4.6 * broad, { luck: h, tip: 0.2, bow: 0.03, cup: 0.2, nu: 4, nv: 7 }); } }
    // (Ribs up the whole of it that stand out over the top as thorns, and between them a crest of feathers.)
    for (let k = Math.ceil((x0 + 0.5) / RIB); k * RIB < x1 - 0.5; k += 1) { const x = k * RIB, big = k & 1 ? 1 : 1.45; g.horn([[x, y0 - 0.4, z - 0.5, 1.15 * big], [x, y0 + 16, z - 0.9, 0.85 * big], [x, top - 6, z - 0.7, 0.75 * big], [x, top + 7 * big, z - 2.6, 0.55 * big], [x, top + 17 * big, z - 0.6, 0.04]], { sides: level ? 4 : 9, many: level ? 2 : 5, tip: HUES.gold }); for (const o of [-4.4, 0, 4.4]) feather(g, [x + RIB / 2 + o * 0.8, top, z + 0.4], unit([o * 0.05, 1, 0.12]), [0, 0.05, -1], (o ? 9 : 13) * (0.9 + 0.3 * hash(k, t + o, 803)), 5.2, { luck: hash(k, o + t, 804), tip: 0.1, bow: -0.08, cup: 0.35, nu: 4, nv: 9 }); }
  }
  for (const one of TOWERS) if (one.y && Math.sign(one.x) === s && one.y / TIERS.step + 1 >= from && one.y / TIERS.step + 1 <= to) tower(g, one); return { shapes: [g.done().translate(-s * middleOf(from, to), -from * TIERS.step, -Z)] };
};
const middleOf = (from, to) => FIRST + ((from + to - 1) / 2) * TIERS.deep;
/** The pieces the wall is drawn in: [which side, from which terrace, to which], and where the middle of each stands. */
export const RAMPARTS = Object.freeze([-1, 1].flatMap((s) => [[1, 2], [3, 4], [5, 7], [8, 9], [10, 11]].map(([from, to]) => Object.freeze({ s, from, to, x: s * middleOf(from, to), y: from * TIERS.step, z: Z }))));
/** The gate, the house over it, the two towers beside it and the horns before it, where they stand from the middle of the way in. */
export const gate = (level = 0) => {
  const g = net(level), pearl = tone(HUES.pearl), glass = tone(HUES.glass), some = (near, far) => (level ? far : near);
  // (The house over the gate.)
  const roof = 112; face(g, -FIRST, FIRST, 0, roof, Z + 1.2, WINDOW, glass, 0.63, 0.6); for (const y of [75, 92, roof]) { g.thread((q) => [mix(-FIRST, FIRST, q), y, Z + 0.4], 1.5, 1, { kind: PEARL, hex: HUES.pearl, sides: some(8, 4) }); g.thread((q) => [mix(-FIRST, FIRST, q), y + 0.7, Z - 1.1], 0.2, 1, { sides: 4 }); for (let k = 0; k < 20; k += 1) feather(g, [mix(-FIRST, FIRST, (k + 0.5) / 20), y - 0.3, Z - 1.0], unit([0, -1, -0.1]), [0, 0.1, -1], 8 + 2 * hash(k, y, 805), 5, { luck: hash(k, y, 806), tip: 0.2, cup: 0.2, nu: 4, nv: 8 }); }
  for (let k = 0; k < 9; k += 1) { const a = (k - 4) * 0.30; feather(g, [Math.sin(a) * 16, roof - 4 + Math.cos(a) * 4, Z + 0.6 + 0.12 * Math.abs(k - 4)], unit([Math.sin(a), Math.cos(a), 0]), [0, 0, -1], 40 - Math.abs(k - 4) * 3.4, 12, { luck: hash(k, 1, 807), tip: 0.12, bow: -0.08, cup: 0.4, nu: 8, nv: 16 }); }
  // (Its two leaves: behind them dark pearl, before that the feathers of two folded wings, each row over the one below, and the seam where they meet.)
  { const ys = Array.from({ length: 25 }, (_, k) => (k / 24) * GATE.high); g.grid(ys.map((y) => [-1, 0, 1].map((k) => [k * (inGate(y) + 0.6), y, Z - 0.6])), (i, j) => [PEARL, tone(HUES.dark), 0.5, j * 9, ys[i]], () => [0, 30, Z + 9999], false); }
  for (const s of [-1, 1]) { for (let row = 0; row < 8; row += 1) { const y = 11 + row * 7.4, w = inGate(Math.min(y, GATE.high - 1)), n = Math.max(1, Math.ceil(w / 5.6)); for (let k = 0; k < n; k += 1) { const h = hash(row, k * 2 + s, 808), x = (k + 0.5 + 0.12 * (h - 0.5)) * (w / n), o = x / GATE.half; feather(g, [s * (x + 0.8), y, Z - 1.0 - row * 0.14 - 0.10 * k], unit([-s * (0.08 + 0.34 * o), -1, -0.06]), [0, 0.06, -1], Math.min(y + 1.5, 15 + 9 * o + h * 2), 8.2, { luck: h, hex: "#cfc9e2", tip: 0.16, bow: 0.02, cup: 0.3, nu: 8, nv: 16 }); } } g.horn([[s * 0.55, 0, Z - 2.9, 0.5], [s * 0.55, 24, Z - 3.1, 0.42], [s * 0.5, 50, Z - 2.9, 0.34], [s * 0.2, GATE.high - 1, Z - 2.2, 0.1]], { kind: GOLD, hex: HUES.gold, sides: some(7, 4), many: some(4, 1) }); }
  ember(g, [0, 22, Z - 4.2], 2.9, { open: [0.2, 0.2, -1], rings: 2, sides: some(26, 12), plain: level > 1 }); if (!level) for (let k = 0; k < 8; k += 1) { const a = ((k + 0.5) / 8) * Math.PI * 2; g.horn([[Math.sin(a) * 4.6, 22 + Math.cos(a) * 4.6, Z - 3.6, 0.34], [Math.sin(a) * 7.4, 22 + Math.cos(a) * 7.4, Z - 3.9, 0.2], [Math.sin(a) * 10.6, 22 + Math.cos(a) * 10.6, Z - 3.0, 0.02]], { sides: 7, many: 4, tip: HUES.gold }); }
  // (Its frame: four arches one inside the other, each further forward, pearl and gold by turns.)
  for (const s of [-1, 1]) for (const [off, r, z, kind] of [[0.8, 0.9, -1.4, PEARL], [2.4, 0.26, -2.7, GOLD], [4.2, 1.8, -2.6, PEARL], [7.0, 0.3, -4.0, GOLD], [9.6, 2.7, -4.0, PEARL]]) g.horn([...[0, 12, 24, 34, 42, 50, 57, 63, 67].map((y) => [s * (inGate(y) + off * (y > 60 ? 0.8 : 1)), y * (1 + off * 0.012) - 0.3, Z + z, r]), [0, GATE.high + off * 1.45, Z + z, r * 0.4]], { kind, hex: kind === GOLD ? HUES.gold : COOL, sides: some(kind === GOLD ? 6 : 14, kind === GOLD ? 3 : 6), many: some(4, 1) });
  // (Two round towers beside it, and before them the horns.)
  for (const one of TOWERS) if (!one.y) tower(g, one);
  for (const foot of GATE_HORNS) {
    const s = Math.sign(foot.x), big = [[foot.x, -3, foot.z, 4.6], [s * 40, 40, Z - 21, 4.6], [s * 47, 98, Z - 24, 4.0], [s * 44, 158, Z - 21, 3.1], [s * 28, 206, Z - 16, 1.9], [s * 9, 234, Z - 12, 0.08]];
    g.horn(big, { hex: COOL, sides: some(18, 9), many: some(9, 4), tip: HUES.gold }); dais(g, foot.x, foot.z, foot.r, 0.7, some(40, 14)); for (let k = 0; k < 8; k += 1) { const f = 0.9 + k * 0.48, n = Math.floor(f), u = f - n, p = big[n].map((v, m) => mix(v, big[n + 1][m], u)); g.horn([[p[0] + s * p[3] * 0.5, p[1], p[2], p[3] * 0.42], [p[0] + s * (p[3] + 5.5), p[1] + 3, p[2] - 1, p[3] * 0.26], [p[0] + s * (p[3] + 7.5), p[1] + 14 - k, p[2] - 1, 0.04]], { sides: some(9, 5), many: some(6, 2), tip: HUES.gold }); }
    for (let k = 0; k < 20; k += 1) { const f = 0.15 + k * 0.2, n = Math.floor(f), u = f - n, p = big[n].map((v, m) => mix(v, big[n + 1][m], u)), way = unit([0, 1, 2].map((m) => big[n][m] - big[n + 1][m])); for (const e of [-0.7, 0.7]) feather(g, plus(p.slice(0, 3), unit([s, 0, e]), p[3] * 0.95), unit(plus(way, [s * 0.45, 0, e * 0.2])), unit([s, 0, e]), 17 - k * 0.55, 6.4 - k * 0.18, { luck: hash(k, e > 0, 812), tip: 0.2, bow: 0.03, cup: 0.3, nu: 4, nv: 8 }); }
    g.thread((t) => [s * 9 * (1 - t), mix(234, 176, t) - 8 * t * (1 - t), Z - 12], 0.16, some(10, 3), { sides: 4 });
  }
  ember(g, [0, 164, Z - 12], 9.5, { open: [0.15, 0.3, -1], rings: 3, sides: some(44, 18), plain: level > 1 }); hoop(g, [0, 164, Z - 12], 21, { lean: 0.25, thick: 0.18, many: some(64, 24) }); g.horn([[0, 153, Z - 12, 0.1], [0, 146, Z - 12, 1.7], [0, 136, Z - 12, 0.1]], { kind: LAMP, hex: HUES.lamp, sides: some(12, 6), many: some(5, 2) });
  return { shapes: [g.done().translate(0, 0, -Z)] };
};
/** What lies outside: the plates of the shell with the star's light in their seams, and the ribs. They stand in no air. */
export const createOutside = (all, toSun) => {
  const group = new Group(), bare = { ...airOf({ air: 0, warmth: 0, water: 0, life: 0 }, { sand: "#000000", airless: true }), grain: all.grain, toSun: { value: toSun }, seconds: all.seconds }, iron = ribStuff(bare), R = 714, LONG = 833, shapes = KINDS.flatMap((end) => [rib(end, R, 1), rib(end, R, 2)]), rows = shapes.map(() => []), up = new Vector3(0, 1, 0), way = new Vector3(), side = new Vector3(); iron.color.setScalar(3.2); // (So near the star their own dark iron would be lost against the dark.)
  // (They lean to one another two by two; where both were finished they meet as an arch, and most broke off on the way. The first two stand right behind the gate.)
  for (let j = -4; j < 11; j += 1) for (let i = -5; i <= 5; i += 1) for (const s of [-1, 1]) { const x = (i + (j % 2 ? 0.5 : 0)) * 2 * R + s * R, z = SOUTH + 330 + j * LONG, first = !j && !i; if (Math.abs(x) < 3300 && z < SOUTH + 200) continue; if (!first && hash(i * 2 + s, j, 821) < 0.14) continue; const kind = first ? (s > 0 ? 1 : 2) : Math.min(3, Math.floor(hash(i * 2 + s, j, 822) * 4.2)); way.set(-s, 0, 0); side.crossVectors(way, up); rows[kind * 2 + (Math.hypot(x, z - SOUTH) < 2200 ? 0 : 1)].push(new Matrix4().makeBasis(way, up, side).setPosition(x, -4, z)); }
  shapes.forEach((shape, k) => { const mesh = new InstancedMesh(shape, iron, Math.max(1, rows[k].length)); rows[k].forEach((m, n) => mesh.setMatrixAt(n, m)); mesh.count = rows[k].length; mesh.frustumCulled = false; group.add(mesh); });
  const plates = new ShaderMaterial({ uniforms: bare, vertexShader: "varying vec3 at;void main(){vec4 p=modelMatrix*vec4(position,1.);at=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}", fragmentShader: `precision highp float;precision highp int;varying vec3 at;uniform sampler2D grain;uniform vec3 toSun;${SHELL_HEAD}
  void main(){vec2 g=at.xz+vec2(20130.,20090.);vec3 i1,i2,i3,i5;vec3 b1=net_(g,1.,i1),b2=net_(g,.125,i2),b3=net_(g,.015625,i3),b5=net_(g,2.,i5);float px=max(length(fwidth(g))*.7,.004),e1=least_(b1),e2=least_(b2),e3=least_(b3),t1=dice_(i1.xy,41+int(i1.z)),t2=dice_(i2.xy,43+int(i2.z));float w=texture2D(grain,g*.013).r*.5+texture2D(grain,g*.11).r*.5,v=texture2D(grain,g*.0011).g;
  vec3 c=mix(vec3(.030,.035,.045),vec3(.125,.137,.155),clamp(.1+.5*t1+.34*t2*smoothstep(26.,5.,px),0.,1.))*(.55+.9*w);c*=1.-.6*smoothstep(.22+px,.06,e2)*smoothstep(4.,.5,px)-.4*smoothstep(.05+px,.012,e3)*smoothstep(.5,.05,px);vec3 look=normalize(at-cameraPosition),h=normalize(toSun-look);c*=.08+1.5*toSun.y;c+=vec3(1.,.95,.9)*pow(max(h.y,0.),60.)*.55*(.4+w);
  bool open_=t1<.34;float in_=open_?smoothstep(9.-px,50.+px,e1):0.;c=mix(c,vec3(.028,.022,.02)*(.6+w),in_);float line_=smoothstep(.45+px,max(0.,.45-px*.5),e1)*pow(.45/max(.45,px),.62),alive=.4+.6*smoothstep(.36,.62,v);
  vec3 glow=vec3(2.5,1.15,.30)*line_+vec3(1.5,.50,.12)*(exp(-e1*.5)*.10+exp(-e1*.07)*.022);glow+=in_*(vec3(1.5,.50,.12)*.05+vec3(2.5,1.15,.30)*.7*smoothstep(2.4+px,1.,e2)*pow(1./max(1.,px),.7));gl_FragColor=vec4(c+glow*alive,1.);}` });
  const plain = new Mesh(new PlaneGeometry(26000, 26000), plates); plain.rotation.x = -Math.PI / 2; plain.position.set(0, -4, 0); plain.frustumCulled = false; group.add(plain);
  return { group, dispose() { for (const s of shapes) s.dispose(); iron.dispose(); plates.dispose(); plain.geometry.dispose(); } };
};
