// Clothes from found models: who may be put in them by chance (nobody), and how they lie over and under others (layers.js overBelt, intoCuff).
import assert from "node:assert/strict"; import test from "node:test";
import { Tie } from "./figure.js"; import { underHood } from "./wear.js"; import { anybody } from "./anybody.js"; import { belowCuff, calmed, closer, hanging, intoCuff, overBelt, pairUp, weighed, wholePieces, slitShut, slitSat, slitUnder, intoBand, evenly } from "./layers.js"; import { WARDROBE } from "./names.js"; import { PORTRAIT_WARDROBE } from "../page/portrait.js";

const painted = ["him", "her"].flatMap((who) => Object.entries(WARDROBE[who]).flatMap(([kind, rows]) => rows.filter((r) => r.painted).map((r) => [who, kind, r.key])));
test("only the player puts them on somebody: not a name, not a portrait, not an AI", () => {
  assert.ok(painted.length >= 2); for (const [who, kind, key] of painted) { assert.ok(WARDROBE[who][kind].find((r) => r.key === key).late); assert.ok(!PORTRAIT_WARDROBE[who][kind]?.some((r) => r.key === key)); }
  const keys = painted.map(([, , key]) => key); for (let i = 0; i < 400; i += 1) for (const v of Object.values(anybody("her", `Somebody ${i}`).look.wear)) assert.ok(!keys.includes(v));
});
const tube = (rows, turns, at) => { const pos = []; for (let k = 0; k < rows; k += 1) for (let a = 0; a < turns; a += 1) pos.push(...at(k, a / turns * 2 * Math.PI)); return Float32Array.from(pos); };
test("a top goes out over a belt, level and no further than it must", () => {
  const jeans = tube(20, 60, (k, a) => { const r = .15 + (k === 15 && a < .3 ? .02 : 0); return [Math.sin(a) * r, .8 + k * .01, Math.cos(a) * r]; }), top = tube(20, 60, (k, a) => [Math.sin(a) * .14, .85 + k * .01, Math.cos(a) * .14]), was = top.slice(); assert.ok(overBelt(top, jeans, 0));
  for (let o = 0; o < top.length; o += 3) { const r = Math.hypot(top[o], top[o + 2]); assert.equal(top[o + 1], was[o + 1]); if (top[o + 1] < .985) assert.ok(r > .149 && r < .185, `${r} at ${top[o + 1]}`); if (top[o + 1] > 1.03) assert.ok(Math.abs(r - .14) < 1e-6); }
});
test("a wide sleeve goes into a coat's cuff, over the arm, and opens again past it; its lining stays inside it", () => {
  const A = [.3, 1.2, 0], B = [.3, .95, 0], along = (r) => (k, a) => [.3 + Math.cos(a) * r(k * .01), 1.2 - k * .01, Math.sin(a) * r(k * .01)], wide = (t) => .05 + t * .12, sleeve = tube(33, 40, along(wide)), lining = tube(33, 40, along((t) => wide(t) - .002)), coat = tube(24, 40, along(() => .05)), arm = tube(40, 40, along(() => .03));
  const all = Float32Array.from([...sleeve, ...lining]), on = new Uint8Array(all.length / 3).fill(1), freed = []; assert.ok(intoCuff(all, on, coat, new Uint8Array(coat.length / 3).fill(1), [[A, B]], arm, (i) => freed.push(i))); const n = sleeve.length / 3, r = (i) => Math.hypot(all[i * 3] - .3, all[i * 3 + 2]);
  for (let i = 0; i < n; i += 1) { const t = 1.2 - all[i * 3 + 1]; assert.ok(r(i) > r(i + n), "the lining came out"); assert.ok(r(i + n) > .03, "the arm came out"); if (t > .02 && t < .225) assert.ok(r(i) < .0495, `${r(i)} at ${t}`); if (t > .229) assert.ok(freed.includes(i)); } assert.ok(r(n - 1) > .075);
});
test("a lining is left out and drawn in as the cloth before it is", () => {
  const flat = (y, up) => ({ pos: Float32Array.from([0, y, 0, .02, y, 0, 0, y, .02]), nor: Float32Array.from([0, up, 0, 0, up, 0, 0, up, 0]) }), cloth = flat(0, 1), under = flat(-.002, -1), inner = { pos: Float32Array.from([...cloth.pos, ...under.pos]), nor: Float32Array.from([...cloth.nor, ...under.nor]), behind: Uint16Array.from([3, 0, 1, 2, 4, 1, 0, 2, 5, 2, 0, 1]), lined: Uint8Array.from([255, 0, 0, 255, 0, 0, 255, 0, 0]) }, over = { ...flat(.005, 1), rims: new Float32Array(3).fill(.08) };
  const p = pairUp(inner, over); assert.ok(p.draw[0] > 0 && p.deep[0] > 0); for (const [a, b] of [[3, 0], [4, 1], [5, 2]]) { assert.ok(Math.abs(p.draw[a] - p.draw[b]) < 1e-6); assert.ok(Math.abs(p.deep[a] - p.deep[b]) < 1e-6); }
});
test("hair stays inside a hood that is up, and what is long is not drawn below the cape", () => {
  // a hood: a ball round the head, open in front, on a cape that slopes down from the neck
  const cloth = [], mid = [0, 1.5, 0], low = 1.4; for (let a = 0; a < 90; a += 1) { const u = a / 90 * 2 * Math.PI, x = Math.sin(u), z = Math.cos(u); if (z < .6) for (let e = -7; e < 15; e += 1) { const v = e / 15 * Math.PI / 2; cloth.push(x * .16 * Math.cos(v), 1.5 + .16 * Math.sin(v), z * .16 * Math.cos(v)); } for (let k = 0; k < 14; k += 1) cloth.push(x * (.07 + k * .01), 1.40 - k * .008, z * (.07 + k * .01)); }
  const hair = [[-.2, 1.5, 0], [0, 1.6, -.2], [0, 1.5, .12], [.05, 1.5, -.05], [.12, 1.3, -.1], [0, 1.2, -.12]], pos = Float32Array.from(hair.flat()), ha = new Uint8Array(24).fill(200), gone = underHood(Float32Array.from(cloth), mid, low, pos, ha, new Uint8Array(24).fill(200)), far = (i) => Math.hypot(pos[i * 3], pos[i * 3 + 1] - 1.5, pos[i * 3 + 2]);
  assert.ok(far(0) < .16 && far(1) < .16, "it came out through the hood"); assert.ok(Math.abs(pos[8] - .12) < .02, "what is in the opening stays"); assert.ok(Math.abs(far(3) - Math.hypot(.05, .05)) < 1e-3); assert.deepEqual([...gone], [0, 0, 0, 0, 1, 1]);
});
test("a thick stiff thing keeps its shape: what lies near each other goes the same way", () => {
  // two sides of a cloth, 4 mm apart; one goes 3 cm, the other nowhere, and every third point jumps
  const from = []; for (let a = 0; a < 40; a += 1) for (let b = 0; b < 40; b += 1) for (const z of [0, .004]) from.push(a * .005, b * .005, z); const was = Float32Array.from(from), to = was.slice(); for (let i = 0; i < to.length / 3; i += 1) to[i * 3 + 1] += (i % 2 ? .03 : 0) + (i % 3 ? 0 : .01);
  Tie.even(was, to); const up = (i) => to[i * 3 + 1] - was[i * 3 + 1]; for (let i = 0; i + 2 < to.length / 3; i += 1) if (i % 80 < 78) assert.ok(Math.abs(up(i) - up(i + 2)) < 2e-3, "a crumple"); for (let i = 0; i < to.length / 3; i += 2) { assert.ok(Math.abs(up(i) - up(i + 1)) < 1e-3, "one side came through the other"); assert.ok(Math.abs(up(i) - .0183) < 4e-3, `${up(i)}`); }
  const all = was.map((v, k) => v + (k % 3 === 0 ? .02 : 0)); Tie.even(was, all); for (let k = 0; k < all.length; k += 1) assert.ok(Math.abs(all[k] - was[k] - (k % 3 === 0 ? .02 : 0)) < 1e-5);
});
test("under a cape a wide short sleeve lies closer round the arm, level, and nothing breaks at the shoulder", () => {
  const n = 40, r = (k) => .05 + .03 * Math.sin(k / 19 * Math.PI), pos = tube(20, n, (k, a) => [.2 + Math.cos(a) * r(k), 1.4 - k * .01, Math.sin(a) * r(k)]), was = pos.slice(), share = Float32Array.from(pos.subarray(0, pos.length / 3), (_, i) => Math.min(1, Math.floor(i / n) / 8)), none = new Float32Array(share.length); weighed(pos, [share, none], [[[.2, 1.4, 0], [.2, 1.1, 0]], [[-.2, 1.4, 0], [-.2, 1.1, 0]]]);
  const far = (P, i) => Math.hypot(P[i * 3] - .2, P[i * 3 + 2]); for (let i = 0; i < share.length; i += 1) { assert.ok(Math.abs(pos[i * 3 + 1] - was[i * 3 + 1]) < 1e-6); assert.ok(far(pos, i) <= far(was, i) + 1e-6 && far(pos, i) > .0499); if (i >= n) assert.ok(Math.abs((far(was, i) - far(pos, i)) - (far(was, i - n) - far(pos, i - n))) < 4e-3, "a step"); if (i < n) assert.ok(Math.abs(far(pos, i) - far(was, i)) < 1e-6); } assert.ok(far(was, 10 * n) - far(pos, 10 * n) > .008);
});
test("a wide skirt hangs from the waist while they walk, and goes all the way with the thighs when they sit", () => {
  const legs = [false, true, true, false], sk = { I: Uint8Array.from([0, 1, 0, 0, 1, 2, 0, 0, 3, 1, 0, 0]), W: Uint8Array.from([255, 0, 0, 0, 155, 100, 0, 0, 205, 50, 0, 0]) }, of = ({ I, W }, v, on) => [0, 1, 2, 3].reduce((s, c) => s + (on(I[v * 4 + c]) ? W[v * 4 + c] : 0), 0), leg = (r, v) => of(r, v, (b) => legs[b]);
  const walk = hanging(sk, legs, 0, .45, 0), sat = hanging(sk, legs, 0, .45, 1), half = hanging(sk, legs, 0, .45, .5); assert.deepEqual([...sat.W], [...sk.W]); assert.deepEqual([...sat.I].filter((_, i) => sat.W[i]), [...sk.I].filter((_, i) => sk.W[i]));
  for (const r of [walk, sat, half]) for (let v = 0; v < 3; v += 1) assert.equal(of(r, v, () => true), 255); assert.equal(leg(walk, 0), 0); assert.ok(Math.abs(leg(walk, 1) - 115) < 3 && of(walk, 1, (b) => b === 0) > 130, "its hem goes not quite half the way"); assert.ok(leg(half, 1) > leg(walk, 1) && leg(half, 1) < 255); assert.ok(leg(walk, 2) > 45, "by the hips hardly anything changes");
});
test("a top goes out over trousers as far down as they say something stands out there (leathers with buckles at the hips), and no further without a word", () => {
  const leathers = tube(50, 60, (k, a) => { const r = .15; return [Math.sin(a) * r, .55 + k * .01, Math.cos(a) * r]; }), top = () => tube(50, 60, (k, a) => [Math.sin(a) * .14, .55 + k * .01, Math.cos(a) * .14]), at = (P, y) => { let m = 9; for (let i = 0; i < P.length; i += 3) if (Math.abs(P[i + 1] - y) < .004) m = Math.min(m, Math.hypot(P[i], P[i + 2])); return m; };
  const plain = top(), far = top(); overBelt(plain, leathers, 0); overBelt(far, leathers, 0, null, .003, .30); assert.ok(at(plain, .95) > .149 && at(far, .95) > .149); assert.ok(at(plain, .78) < .141, "left as it was"); assert.ok(at(far, .78) > .149, "goes out there too");
});
test("a short skirt or dress made from a found model has shorts sewn in: sitting, one looks in under it from in front", async () => {
  const { gunzipSync } = await import("node:zlib"), fs = await import("node:fs"), says = (key) => { const raw = gunzipSync(fs.readFileSync(new URL(`../../../../public/scene-maker/assets/people/her.${key}.bin`, import.meta.url))); return JSON.parse(raw.subarray(4, 4 + raw.readUInt32LE(0)).toString()).meta; }, skirts = painted.filter(([who, kind, key]) => who === "her" && (kind === "bottom" && /skirt/.test(key) || kind === "onepiece")); assert.ok(skirts.length);
  for (const [, , key] of skirts) { const m = says(key); assert.equal(m.shorts?.length, 4, key); assert.ok(m.shorts[3] > m.low + .02 && m.shorts[3] < .80, "they end above its hem and well down the thigh"); assert.ok(Math.max(...m.shorts.slice(0, 3)) < .05, "dark"); }
});
test("a shirt goes by an open jacket as one calm surface: no button pressed through, nothing pushed sideways at the front edge", () => {
  // a sheet with a button's bump and a deep buttonhole; its open edges stay where they are
  const n = 41, at = (i, j) => i * n + j, pos = new Float32Array(n * n * 3), tri = []; for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) { const r = Math.hypot(i - 20, j - 12), q = Math.hypot(i - 20, j - 28); pos.set([i * .005, j * .005, r < 2 ? .006 : q < 2 ? -.004 : 0], at(i, j) * 3); if (i < n - 1 && j < n - 1) tri.push(at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)); }
  const nor = new Float32Array(n * n * 3); for (let i = 2; i < nor.length; i += 3) nor[i] = 1; const outer = { pos, nor, tri: Uint32Array.from(tri), rims: Float32Array.from({ length: n * n }, (_, v) => { const i = Math.floor(v / n), j = v % n; return Math.min(.08, Math.min(i, j, n - 1 - i, n - 1 - j) * .005); }) }, calm = calmed(pos, nor, outer);
  for (let v = 0; v < n * n; v += 1) { assert.ok(calm.pos[v * 3 + 2] <= pos[v * 3 + 2] + 1e-6, "never out"); if (outer.rims[v] === 0) assert.equal(calm.pos[v * 3 + 2], pos[v * 3 + 2]); } assert.ok(calm.pos[at(20, 12) * 3 + 2] < .003, "the button is pressed through");
  // the front edge faces across: a shirt point beside it is not paired with it, but one under the cloth is
  const across = { pos: Float32Array.from([.03, 0, 0]), nor: Float32Array.from([-.95, 0, .31]), rims: Float32Array.from([.05]) }, shirt = { pos: Float32Array.from([0, 0, 0]), nor: Float32Array.from([0, 0, 1]) }; assert.equal(pairUp(shirt, { ...across, loose: true }).to[0], -1); assert.equal(pairUp(shirt, across).to[0], 0);
});
test("a long sleeve ends inside a jacket's turned-up cuff, and nowhere where the jacket's sleeve reaches the wrist", () => {
  const elbow = [.4, 1.2, 0], wrist = [.6, 1.0, 0], sleeve = (far) => Float32Array.from([.4, 1.2, .03, .4 + far * .2, 1.2 - far * .2, .03]), on = Uint8Array.from([1, 1]), below = belowCuff(sleeve(.5), on, elbow, wrist);
  assert.ok(below(.58, 1.02, .02) && below(-.58, 1.02, .02), "both forearms"); assert.ok(!below(.42, 1.18, .02), "well up in the sleeve"); assert.ok(!below(.2, .7, 0), "never her hip"); assert.equal(belowCuff(sleeve(1), on, elbow, wrist), null);
});
test("stockings lie close to the leg from a skirt's hem up, and below it stay as they are", () => {
  const leg = (r) => tube(40, 24, (k, a) => [Math.sin(a) * r(k), .4 + k * .01, Math.cos(a) * r(k)]), skin = leg(() => .08), nor = tube(40, 24, (_, a) => [Math.sin(a), 0, Math.cos(a)]), made = leg((k) => (k > 35 ? .1 : .088)), now = made.slice(), n = made.length / 3;
  closer(now, made, { start: Uint32Array.from({ length: n + 1 }, (_, i) => i), ix: Uint32Array.from({ length: n }, (_, i) => i), we: new Float32Array(n).fill(1) }, { pos: skin, nor }, .6);
  for (let i = 0; i < n; i += 1) { const y = made[i * 3 + 1], off = Math.hypot(now[i * 3], now[i * 3 + 2]) - .08; if (y < .565) assert.ok(Math.abs(off - .008) < 1e-6); if (y > .635) assert.ok(off > .0019 && off < .0041, `${off} at ${y}`); }
});
test("a bow under other clothes is there whole or not at all, and a lining is left alone", () => {
  // Points 0 to 2 are the cloth, 3 to 10 a bow that hangs from it, 11 to 13 a lining with places of its own.
  const behind = [], W = []; for (let i = 3; i < 11; i += 1) { behind.push(i, 0, 1, 2); W.push(85, 85, 85); } for (let i = 11; i < 14; i += 1) { behind.push(i, 0, 1, 2); W.push(200 - i, 20 + i, 35); }
  const V = Uint16Array.from({ length: 14 }, (_, i) => i), I = [0, 1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13], deep = new Float32Array(14), run = (well, gone) => { deep.fill(well, 0, 3); return [...wholePieces(Uint8Array.from(gone), deep, behind, W, V, I)]; };
  assert.deepEqual(run(.02, [0, 0, 1, 0]), [0, 1, 1, 0]); assert.deepEqual(run(0, [0, 0, 1, 1]), [0, 0, 0, 1]);
});
test("the hem of a top goes a quarter of the way with a leg, however little of it hangs from that, and all the way when they sit", () => {
  // Bone 0 is the hips, 1 a thigh. Three points: half, a quarter and none of it the leg's.
  const sk = { I: Uint8Array.from([0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]), W: Uint8Array.from([127, 128, 0, 0, 191, 64, 0, 0, 255, 0, 0, 0]) }, legs = [false, true], leg = ({ I, W }, p) => [0, 1, 2, 3].reduce((m, c) => m + (I[p * 4 + c] === 1 ? W[p * 4 + c] : 0), 0);
  const walk = hanging(sk, legs, 0, .25, 0, true), sat = hanging(sk, legs, 0, .25, 1, true); assert.deepEqual([0, 1, 2].map((p) => leg(walk, p)), [32, 16, 0]); assert.deepEqual([0, 1, 2].map((p) => leg(sat, p)), [128, 64, 0]);
  for (const { W } of [walk, sat]) for (let p = 0; p < 3; p += 1) assert.equal(W[p * 4] + W[p * 4 + 1] + W[p * 4 + 2] + W[p * 4 + 3], 255);
});
test("the edge of a belly does not draw itself on the skirt that hangs over it, and the skirt's own folds and hem stay", () => {
  const rows = 60, round = 48, y = (k) => .3 + k * .01, pos = tube(rows, round, (k, a) => [Math.sin(a) * .15, y(k), Math.cos(a) * .15]), n = pos.length / 3, tri = []; for (let k = 0; k + 1 < rows; k += 1) for (let j = 0; j < round; j += 1) { const a = k * round + j, b = k * round + (j + 1) % round; tri.push(a, b, a + round, b, b + round, a + round); }
  const out = tube(rows, round, (k, a) => { const b = a + .3 * Math.sin(a * 12); return [Math.sin(b), 0, Math.cos(b)]; }), nor = out.slice(), crease = 30 * round; for (let i = crease; i < crease + round; i += 1) { nor[i * 3 + 1] = -.7; for (const e of [0, 2]) nor[i * 3 + e] *= .714; }
  const calm = (plain) => { const N = nor.slice(); Tie.prototype.calm.call({ n }, pos, N, out, Uint32Array.from(tri), .85, plain); return N; }, folded = calm(false), smooth = calm(true), across = (N, k) => { let m = 0; for (let j = 0; j < round; j += 1) { const a = j / round * 2 * Math.PI, o = (k * round + j) * 3; m = Math.max(m, Math.abs(N[o] * Math.cos(a) - N[o + 2] * Math.sin(a))); } return m; };
  assert.ok(Math.abs(folded[crease * 3 + 1]) < .2, "the crease is gone"); assert.ok(across(folded, 20) > .25, "its folds are not"); assert.ok(across(smooth, 20) < .12, "but a plain one has none"); for (let i = 0; i < round * 3; i += 1) assert.equal(folded[i], nor[i]); for (let i = (rows - 3) * round * 3; i < n * 3; i += 1) assert.equal(folded[i], nor[i]);
});

/** A coat's front from the hem at .4 to .9, open from .8 down and hardly wider there, and its back. */
const coat = (laps) => { const front = [], back = []; for (let y = .4; y < .901; y += .02) for (let k = 0; k <= 10; k++) for (const s of [-1, 1]) { const gap = y < .8 ? .004 : .0001; front.push(laps + s * (gap + (.2 - gap) * k / 10), y, .15 - .01 * k); back.push(s * .02 * k, y, -.15); } return Float32Array.from([...front, ...back]); }, SLIT = { laps: 0, slit: .8 };
test("the slit of a long coat closes, her left side well over the other, and what is above it and behind stays", () => {
  for (const laps of [-.05, 0, .05]) {
    const rest = coat(laps), pos = rest.slice(), meta = { laps, slit: .8 }; slitShut(rest, pos, 0, .95, meta);
    for (let i = 0; i < rest.length; i += 3) { const y = rest[i + 1], moved = Math.hypot(pos[i] - rest[i], pos[i + 1] - y, pos[i + 2] - rest[i + 2]); if (rest[i + 2] < 0) assert.ok(moved < 1e-6, `the back at ${y}`); assert.ok(moved < .12, `${moved} at ${y}`); if (rest[i + 2] > 0 && Math.abs(rest[i] - laps) > .199) assert.ok(Math.abs(pos[i] - rest[i]) < .002, "its side seam moved"); }
    for (let i = 0; i < 26; i++) { const o = i * 22 * 3, y = rest[o + 1]; if (y > .70) continue; assert.ok(pos[o + 3] < pos[o] - .03, `it doesn't lap over at ${y}`); assert.ok(pos[o + 5] > pos[o + 2] + .005, `her left side isn't in front at ${y}`); }
  }
});
test("sitting, the other side still goes a little way in under it and is drawn behind it, and nothing else is", () => {
  const rest = coat(0), pos = rest.slice(), apart = rest.slice(), n = rest.length / 3; slitShut(rest, pos, 0, .95, SLIT); for (let i = 0; i < apart.length; i += 1) apart[i] -= pos[i];
  const to = new Float32Array(n * 4); slitSat(rest, to, apart, 0, SLIT); const x = (p) => pos[p * 3] + to[p * 4], z = (p) => pos[p * 3 + 2] + to[p * 4 + 2];
  for (let i = 0; i < 18; i++) { const r = i * 22, l = r + 1, y = rest[r * 3 + 1]; if (y > .76) continue; assert.ok(x(r) > x(l), `a gap at ${y}`); assert.ok(z(l) > z(r) + .01, `the wrong way over at ${y}`); }
  const V = Uint32Array.from({ length: n }, (_, i) => i), under = slitUnder(rest, V, 0, SLIT); for (let p = 0; p < n; p += 1) { const o = p * 3; if (rest[o] >= 0 || rest[o + 1] > .8 || rest[o + 2] < 0 || rest[o] < -.12) assert.equal(under[p], 0); if (rest[o] < 0 && rest[o] > -.04 && rest[o + 1] < .7 && rest[o + 2] > 0) assert.equal(under[p], 255); }
});
test("a close top goes in to a skirt's waistband all round, and is itself again above it", () => {
  const band = tube(6, 72, (k, a) => [Math.sin(a) * .13, .95 + k * .01, Math.cos(a) * .13]), top = tube(30, 60, (k, a) => { const r = .14 + .006 * Math.sin(a * 5); return [Math.sin(a) * r, .85 + k * .01, Math.cos(a) * r]; }), was = top.slice(); assert.ok(intoBand(top, null, band, 0, 1.0));
  for (let i = 0; i < top.length; i += 3) { const r = Math.hypot(top[i], top[i + 2]), y = top[i + 1]; assert.equal(y, was[i + 1]); if (y > .93 && y < 1.0) assert.ok(r < .1225 && r > .118, `${r} at ${y}`); if (y > 1.07) assert.ok(Math.hypot(top[i] - was[i], top[i + 2] - was[i + 2]) < 1e-6); }
});
test("beside the edge of a loose jacket a top goes in evenly, and what lies surely under it as far as it must", () => {
  const rows = 20, n = rows * 60, was = tube(rows, 60, (k, a) => [Math.sin(a) * .15, .9 + k * .01, Math.cos(a) * .15]), nor = tube(rows, 60, (_, a) => [Math.sin(a), 0, Math.cos(a)]), pos = was.slice(), sure = new Float32Array(n).fill(1), odd = 10 * 60 + 5; for (let p = 0; p < n; p += 1) { if (p % 60 < 10) sure[p] = .5; const by = p === odd ? .02 : .004; for (const e of [0, 2]) pos[p * 3 + e] -= nor[p * 3 + e] * by; }
  evenly({ sure }, was, pos, nor, null); const by = (p) => Math.hypot(pos[p * 3] - was[p * 3], pos[p * 3 + 2] - was[p * 3 + 2]); assert.ok(by(odd) < .009 && by(odd) > .003, `${by(odd)}`); assert.ok(Math.abs(by(10 * 60 + 40) - .004) < 1e-5);
});
