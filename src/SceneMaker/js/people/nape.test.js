import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url"; import { wornData } from "./worn.checks.js"; import { openPack, withFaces } from "./data.js"; import { Figure, Tie } from "./figure.js"; import { besideNeck, collarDown, shorter, layDown, lieOn, strapsUp, without } from "./nape.js"; import { fitHead, WHOLE_HEADS, WHOLLY } from "./heads.js";
const dir = fileURLToPath(new URL("../../../../public/scene-maker/assets/people/", import.meta.url)); globalThis.fetch = async (f) => new Response(fs.readFileSync(dir + f));
const body = async (who, much) => new Figure(shorter(withFaces(await openPack(`${who}.bin`), await openPack(`${who}.faces.bin`)), much));
const root = (f) => f.joints[f.data.meta.bones.indexOf("neck01") * 6 + 1];
/** How far out to the side somebody is at a height over the neck's lowest bone. */
const wide = (pos, y, ids = null) => { let out = 0; for (let k = 0; k < (ids ?? pos).length / (ids ? 1 : 3); k++) { const i = (ids ? ids[k] : k) * 3; if (Math.abs(pos[i + 1] - y) < .004) out = Math.max(out, Math.abs(pos[i])); } return out; };
for (const who of ["her", "him"]) test(`${who}: the neck slopes into the shoulders, the same on both sides, and the face and what is below the shoulders stay as they were`, async () => {
  const f = await body(who); for (const shape of [{}, { weight: 1 }, { weight: -1, muscle: -1 }]) {
    f.set(shape); const y = root(f), ids = [...new Set(f.data.bodyV)], at = [.030, .010, 0].map((v) => wide(f.pos, y + v, ids)); assert.ok(at[1] - at[0] > .004 && at[2] > at[1] && at[2] - at[0] > .015, `${JSON.stringify(shape)} ${at}`); }
  f.set({}); const { ids, go } = f.data.nape, P = f.data.pos, y = f.data.joints[f.data.meta.bones.indexOf("neck01") * 6 + 1]; let left = 0, right = 0;
  ids.forEach((i, k) => { const d = Math.hypot(go[k * 3], go[k * 3 + 1], go[k * 3 + 2]); assert.ok(d < .035 && P[i * 3 + 1] > y - .13 && P[i * 3 + 1] < y + .16); if (P[i * 3] > .005) left += d; if (P[i * 3] < -.005) right += d; }); assert.ok(Math.abs(left - right) < .06 * left, `${left} ${right}`);
  for (const i of ids) assert.ok(P[i * 3 + 2] < .09 || P[i * 3 + 1] < y + .05, `a point of the face moved: ${i}`);
});
for (const h of WHOLE_HEADS.filter((x) => x.who === "her")) test(`${h.name}: no step at the sides of the neck where the head and the body meet`, async () => {
  const f = await body(h.who), head = { data: await wornData(h) }; f.set({}); const t = fitHead(f, head), y = t.cut + t.fade, all = [], neck = [...Array(t.pos.length / 3).keys()].filter((i) => Math.abs(t.pos[i * 3]) < .06);   // (four stray points float beside Sophie's neck in Meshy's own file)
  for (let up = .002; up < .030; up += .004) all.push(wide(t.pos, y + up, neck)); const say = `${h.name}: ${all.map((v) => (v * 1e3).toFixed(1))}`; assert.ok(Math.max(...all.slice(0, 4)) - all[0] < .001, say); all.forEach((v, i) => assert.ok(!i || v - all[i - 1] < .0026, say));   // (upwards it gets narrower, or stays as it is, and then goes out to the jaw little by little: it never stands out over the body)
});
test("her neck is shorter, she is as tall as before, her face goes down with her head, and his is as it was", async () => {
  const was = await body("her", 0), now = await body("her"), at = (f, n) => f.joints[f.data.meta.bones.indexOf(n) * 6 + 1]; for (const shape of [{}, { height: 155 }, { height: 185, weight: 1 }]) {
    was.set(shape); now.set(shape); const long = (f) => at(f, "head") - at(f, "neck01"), crown = (f) => f.pos[f.data.meta.crown * 3 + 1]; assert.ok(long(was) - long(now) > .012 && long(was) - long(now) < .020, `${long(was)} ${long(now)}`); assert.ok(Math.abs(crown(was) - crown(now)) < 1e-3);
    for (const k of Object.keys(was.mouth)) assert.ok(Math.hypot(...was.mouth[k].map((v, c) => v - now.mouth[k][c])) < .0015, k); for (const w of ["left", "right"]) assert.ok(Math.hypot(...[0, 1, 2].map((c) => was.eyes[w][c] - now.eyes[w][c])) < .0015, w); }
  const him = await body("him", 0), same = await body("him"); him.set({}); same.set({}); assert.deepEqual(him.pos, same.pos);
});
for (const [who, keys] of [["her", ["tee", "jumper", "dress", "evening"]], ["him", ["tee", "jumper", "vest"]]]) test(`${who}: what is worn lies on the shoulders beside the neck, on any build, and is never pressed into the skin`, async () => {
  const f = await body(who), at = f.data.meta.bones.indexOf("neck01") * 6, at0 = at; for (const key of keys) {
    const d = await openPack(`${who}.${key}.bin`), tri = Uint32Array.from(d.I, (i) => d.V[i]), out = Float32Array.from(d.tn, (v) => v / 127), tie = new Tie(f, d.pos, out, d.meta.tie), to = new Float32Array(d.pos.length);
    for (const shape of [{}, { weight: 1 }, { weight: -1, muscle: -1 }]) {
      f.set(shape); tie.move(f, d.pos, to); tie.ease(d.pos, to, out, tri); const was = to.slice(), y = f.joints[at + 1]; layDown(f, tie, d, to, tri);
      const off = (P, i) => { let near = 9, h = 0; for (const j of tie.ix.subarray(tie.start[i], tie.start[i + 1])) { const v = [0, 1, 2].map((c) => P[i * 3 + c] - f.pos[j * 3 + c]), l = Math.hypot(...v); if (l < near) { near = l; h = v[0] * f.nor[j * 3] + v[1] * f.nor[j * 3 + 1] + v[2] * f.nor[j * 3 + 2]; } } return h; };
      const over = [[], []]; for (let i = 0; i < d.pos.length / 3; i++) { const o = i * 3, x = Math.abs(was[o]), moved = Math.hypot(to[o] - was[o], to[o + 1] - was[o + 1], to[o + 2] - was[o + 2]); if (was[o + 1] < y - .11 || x > .19) assert.equal(moved, 0, `${key}: moved away from the shoulders`); if (x < .06 || x > .11 || was[o + 1] < y - .03) continue; const [a, b] = [off(was, i), off(to, i)]; over[0].push(a); over[1].push(b); if (a > .003) assert.ok(b > -.001, `${key} ${JSON.stringify(shape)}: pressed in, ${a} ${b}`); }
      // (and the neckline itself, on top of the shoulder, lies on the skin: no gap to look into)
      { let far = 9; const at = [...Array(d.pos.length / 3).keys()].filter((i) => { const x = Math.abs(was[i * 3]); return x > .05 && x < .12 && was[i * 3 + 1] > y - .03 && Math.abs(was[i * 3 + 2] - f.joints[at0 + 2]) < .012; }); for (const i of at) far = Math.min(far, Math.abs(was[i * 3])); const rim = at.filter((i) => Math.abs(was[i * 3]) < far + .004); assert.ok(rim.length); for (const i of rim) { const b = off(to, i); assert.ok(b < .003, `${key} ${JSON.stringify(shape)}: its neckline stands off, ${b}`); } }
      const [a, b] = over.map((l) => l.sort((p, q) => p - q)[Math.floor(l.length * .9)]); assert.ok(over[0].length > 4 && b < .0065 && b < a * .8, `${key} ${JSON.stringify(shape)}: ${a} ${b}`);
    }
  }
});
for (const [key, has] of [["her.shirt", true], ["him.polo", true], ["him.shirt", true], ["him.hoodie", false]]) test(`${key}: ${has ? "the edge of its collar comes down on to the shirt, once, and hair isn't laid on that edge" : "it has no collar to bring down, and stays as it was made"}`, async () => {
  const d = await openPack(`${key}.bin`), tri = Uint32Array.from(d.I, (v) => d.V[v]), was = d.pos.slice(); collarDown(d, tri); const moved = []; for (let i = 0; i < was.length / 3; i++) { const m = Math.hypot(...[0, 1, 2].map((c) => d.pos[i * 3 + c] - was[i * 3 + c])); if (m > 1e-5) moved.push(i); assert.ok(m < .016, `${m}`); }
  if (!has) { assert.equal(moved.length, 0); return; } assert.ok(moved.length > 20 && moved.length < was.length / 3 * .2, `${moved.length}`); for (const i of moved) assert.ok(d.free[i >> 3] & (1 << (i & 7)) && d.lip.includes(i));
  const now = d.pos.slice(); collarDown(d, tri); assert.deepEqual(d.pos, now); const hair = without(d.pos, d.lip); assert.ok(d.lip.every((i) => hair[i * 3 + 1] === -9) && d.pos.every((v, i) => v === now[i]));
});
test("the straps of her camisole lie on her shoulders all the way over, on any build", async () => {
  const f = await body("her"), d = await openPack("her.camisole.bin"), tri = Uint32Array.from(d.I, (i) => d.V[i]), out = Float32Array.from(d.tn, (v) => v / 127), tie = new Tie(f, d.pos, out, d.meta.tie), to = new Float32Array(d.pos.length), y = f.data.joints[f.data.meta.bones.indexOf("neck01") * 6 + 1];
  const off = (P, B, N, i) => { let near = 9, h = 0; for (const j of tie.ix.subarray(tie.start[i], tie.start[i + 1])) { const v = [0, 1, 2].map((c) => P[i * 3 + c] - B[j * 3 + c]), l = Math.hypot(...v); if (l < near) { near = l; h = v[0] * N[j * 3] + v[1] * N[j * 3 + 1] + v[2] * N[j * 3 + 2]; } } return h; };
  for (const shape of [{}, { weight: .8 }, { weight: -.7 }]) {
    f.set(shape); tie.move(f, d.pos, to); tie.ease(d.pos, to, out, tri); layDown(f, tie, d, to, tri); const was = to.slice(); strapsUp(f, tie, d, to); let low = 0, still = 0, all = 0;
    for (let i = 0; i < to.length / 3; i++) { const o = i * 3, x = Math.abs(d.pos[o]); if (d.pos[o + 1] < y - .07) { assert.equal(to[o + 1], was[o + 1], "what is not on the shoulders stays"); continue; } if (x < .05 || x > .19 || off(d.pos, f.data.pos, f.restNor, i) <= .001) continue; all++; if (off(was, f.pos, f.nor, i) < .0005) low++; if (off(to, f.pos, f.nor, i) < .0005) still++; }
    assert.ok(all > 20 && still <= all * .07, `${JSON.stringify(shape)}: ${still} of ${all} in the skin (${low} before)`); }
});
for (const key of ["camisole", "slip", "chemise"]) test(`the straps of her ${key} go over the shoulder as one even band, and do not spread out there on a fuller woman`, async () => {
  const f = await body("her"), d = await openPack(`her.${key}.bin`), tri = Uint32Array.from(d.I, (i) => d.V[i]), out = Float32Array.from(d.tn, (v) => v / 127), tie = new Tie(f, d.pos, out, d.meta.tie), to = new Float32Array(d.pos.length), y = f.data.joints[f.data.meta.bones.indexOf("neck01") * 6 + 1], long = (P, a, b) => Math.hypot(...[0, 1, 2].map((c) => P[a * 3 + c] - P[b * 3 + c]));
  for (const shape of [{}, { weight: .54, stomach: .35 }, { weight: 1 }, { weight: -1 }]) { f.set(shape); tie.move(f, d.pos, to); tie.ease(d.pos, to, out, tri); layDown(f, tie, d, to, tri); strapsUp(f, tie, d, to); const on = d.strap.filter(([, w]) => w > .99).map(([i]) => i), mine = new Set(on); assert.ok(on.length > 20, `${on.length}`); let all = 0;
    // across the band only: a flap is a band grown wide (it was up to three and a half times as wide). Along its length a strap may stretch, as it must on another build, but not in a step
    const run = (a) => { const v = [0, 0, 0]; for (const j of on) { if (d.pos[j * 3] * d.pos[a * 3] < 0 || long(d.pos, a, j) > .03) continue; const s = d.pos[j * 3 + 2] < d.pos[a * 3 + 2] ? -1 : 1; for (let c = 0; c < 3; c++) v[c] += s * (d.pos[j * 3 + c] - d.pos[a * 3 + c]); } return v; };
    for (let t = 0; t < tri.length; t++) { const a = tri[t], b = tri[t - t % 3 + (t + 1) % 3]; if (!mine.has(a) || !mine.has(b) || long(d.pos, a, b) < .004) continue; const v = run(a), dot = v[0] * (d.pos[b * 3] - d.pos[a * 3]) + v[1] * (d.pos[b * 3 + 1] - d.pos[a * 3 + 1]) + v[2] * (d.pos[b * 3 + 2] - d.pos[a * 3 + 2]); if (Math.abs(dot) > .35 * Math.hypot(...v) * long(d.pos, a, b)) { assert.ok(long(to, a, b) < 2 * long(d.pos, a, b), `${JSON.stringify(shape)} ${a} ${b}: a step in the strap`); continue; }
      all++; const k = long(to, a, b) / long(d.pos, a, b); assert.ok(k > .8 && k < 1.35, `${JSON.stringify(shape)} ${a} ${b}: ${k}`); } assert.ok(all > 20 && d.strap.every(([i]) => d.pos[i * 3 + 1] > y - .08)); }
});
for (const key of ["camisole", "slip", "chemise"]) test(`the top edge of her ${key} lies on her at the back, tall and fuller too, and nothing below it is moved`, async () => {
  const f = await body("her"), d = await openPack(`her.${key}.bin`), tri = Uint32Array.from(d.I, (i) => d.V[i]), out = Float32Array.from(d.tn, (v) => v / 127), tie = new Tie(f, d.pos, out, d.meta.tie), to = new Float32Array(d.pos.length);
  const gap = (P, i) => { let near = 9, h = 0; for (const j of tie.ix.subarray(tie.start[i], tie.start[i + 1])) { const v = [0, 1, 2].map((c) => P[i * 3 + c] - f.pos[j * 3 + c]), l = Math.hypot(...v); if (l < near) { near = l; h = v[0] * f.nor[j * 3] + v[1] * f.nor[j * 3 + 1] + v[2] * f.nor[j * 3 + 2]; } } return h; }, mean = (P, on) => on.reduce((a, i) => a + gap(P, i), 0) / on.length;
  assert.equal(d.lies.length, d.pos.length / 3); const edge = [...d.lies.keys()].filter((i) => d.lies[i] > 250 && d.pos[i * 3 + 2] < -.02); assert.ok(edge.length > 20, `${edge.length}`);
  for (const shape of [{}, { height: 183, weight: 1 }, { height: 153, weight: .8 }, { weight: -1 }]) { f.set(shape); tie.move(f, d.pos, to); tie.ease(d.pos, to, out, tri); layDown(f, tie, d, to, tri); const was = to.slice(); lieOn(f, tie, d, to);
    const a = mean(was, edge), b = mean(to, edge); assert.ok(b > 0 && b < .0026 && b < a + .0005, `${JSON.stringify(shape)}: ${(b * 1000).toFixed(1)} mm off her, ${(a * 1000).toFixed(1)} before`);
    for (let i = 0; i < d.lies.length; i++) if (!d.lies[i]) for (let c = 0; c < 3; c++) assert.equal(to[i * 3 + c], was[i * 3 + c], "what hangs is left as it hung"); }
});
for (const who of ["her", "him"]) test(`${who}: a lifted arm takes no skin beside the neck with it, takes hold little by little, and the armpit is as it was`, async () => {
  const d = (await body(who)).data, sw = besideNeck(d, d), B = d.meta.bones, arm = B.map((b) => /^upperarm/.test(b)), out = d.joints[B.indexOf("upperarm01.L") * 6], low = d.joints[B.indexOf("neck01") * 6 + 1], took = new Float32Array(d.pos.length / 3); let less = 0;
  for (let i = 0; i < d.pos.length / 3; i++) {
    const x = Math.abs(d.pos[i * 3]), y = low - d.pos[i * 3 + 1]; let was = 0, now = 0, all = 0; for (let c = i * 4; c < i * 4 + 4; c++) { all += sw[c]; if (arm[d.si[c]]) { was += d.sw[c]; now += sw[c]; } } took[i] = now;
    assert.equal(all, d.sw[i * 4] + d.sw[i * 4 + 1] + d.sw[i * 4 + 2] + d.sw[i * 4 + 3]); if (y > .13 || y < -.09 || x > .245) assert.equal(now, was); else { assert.ok(now <= was); if (now < was) less++; if (x < .42 * out && y < .045) assert.ok(now < 8 || now === was, `${i} ${was} ${now}`); }
  }
  assert.ok(less > 60, `${less}`);
  // on top of the shoulder no two neighbours are far apart, or the skin folds between them
  for (let t = 0; t < d.bodyI.length; t++) { const a = d.bodyV[d.bodyI[t]], b = d.bodyV[d.bodyI[t - t % 3 + (t + 1) % 3]], far = Math.hypot(...[0, 1, 2].map((c) => d.pos[a * 3 + c] - d.pos[b * 3 + c])); if (Math.abs(d.pos[a * 3]) > .06 && low - d.pos[a * 3 + 1] < .03 && low - d.pos[a * 3 + 1] > -.02) assert.ok(Math.abs(took[a] - took[b]) < 8 + 4000 * far, `${a} ${b} ${took[a]} ${took[b]} ${far}`); }
});
for (const h of WHOLE_HEADS) test(`${h.name}: the outline of the neck has no corner where the head's comes out of the body's`, async () => {
  const f = await body(h.who), { data } = { data: await openPack(`${h.key}.head.bin`) }; f.set({}); const { pos, cut, fade } = fitHead(f, { data }), I = data.I, y = cut + fade;
  const at = (up) => { let out = 0; for (let t = 0; t < I.length; t++) { const a = I[t] * 3, b = I[t - t % 3 + (t + 1) % 3] * 3, p = pos[a + 1] - y - up, q = pos[b + 1] - y - up; if (p < 0 !== q < 0 && Math.abs(pos[a]) < .08) out = Math.max(out, pos[a] + (pos[b] - pos[a]) * p / (p - q)); } return out; };
  const under = at(0) - at(-.004), over = at(.004) - at(0); assert.ok(over - under > -.0009, `${under} ${over}`);   // (it may flare out into the shoulders below, and not turn in above)
});
for (const h of WHOLE_HEADS.filter((h) => h.bald)) test(`${h.name}: the back of the neck bends in one curve when the head goes back, with no fold in it`, async () => {
  const f = await body(h.who), data = await wornData(h); f.set({}); const { pos, si, sw, cut, z0 } = fitHead(f, { data }), B = f.data.meta.bones, J = (n) => { const o = B.indexOf(n) * 6; return [f.joints[o + 1], f.joints[o + 2]]; };
  // each bone of the neck a little further back than the one below it, as in the Talk scene
  const turns = new Map(); let to = ([y, z]) => [y, z]; for (const n of ["neck01", "neck02", "neck03", "head"]) { const [y0, z1] = J(n), before = to, a = .15, c = Math.cos(a), s = Math.sin(a); to = ([y, z]) => before([y0 + (y - y0) * c + (z - z1) * s, z1 - (y - y0) * s + (z - z1) * c]); turns.set(B.indexOf(n), to); }
  const line = []; for (let i = 0; i < pos.length / 3; i++) { const y = pos[i * 3 + 1], z = pos[i * 3 + 2]; if (Math.abs(pos[i * 3]) > .012 || z > z0 - .01 || y < cut + .008 || y > cut + .065) continue; const at = [0, 0]; for (let j = i * 4; j < i * 4 + 4; j++) { const q = (turns.get(si[j]) ?? ((p) => p))([y, z]); at[0] += q[0] * sw[j] / 255; at[1] += q[1] * sw[j] / 255; } line.push([y, at[0] - y, at[1] - z]); }
  line.sort((a, b) => a[0] - b[0]); const mid = []; for (let y = cut + .014; y < cut + .043; y += .004) { const l = line.filter((p) => Math.abs(p[0] - y) < .0056); assert.ok(l.length, `nothing at ${y}`); const m = l.reduce((s, p) => s + p[0], 0) / l.length, wide = l.reduce((s, p) => s + (p[0] - m) ** 2, 0); mid.push([1, 2].map((c) => { const all = l.reduce((s, p) => s + p[c], 0) / l.length; return all + (y - m) * l.reduce((s, p) => s + (p[0] - m) * (p[c] - all), 0) / wide; })); }   // (at that very height: where an older neck has creases the points lie thick at one edge)
  let most = 0; for (let i = 2; i < mid.length; i++) most = Math.max(most, Math.hypot(...[0, 1].map((c) => mid[i][c] - 2 * mid[i - 1][c] + mid[i - 2][c]))); assert.ok(most < .0012, `${most}`);
});
test("under the chin of somebody small nothing is see-through that has no skin of the body behind it", async () => {
  const f = await body("her"), soft = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  for (const name of ["Sophie", "Camila", "Signe", "Carmen", "Maren"]) for (const shape of [{}, { height: 150 }]) {
    const head = { data: await openPack(`${WHOLE_HEADS.find((h) => h.name === name).key}.head.bin`) }; f.set(shape); const t = fitHead(f, head), P = t.pos, near = [...new Set(f.data.bodyV)].filter((v) => Math.abs(f.pos[v * 3 + 1] - t.cut) < .05); let far = 0, face = 0;
    for (const i of new Set(head.data.I)) { const [x, y, z] = P.subarray(i * 3, i * 3 + 3); if (y < t.cut || Math.abs(x) > .05) continue; const over = soft(t.cut, t.cut + t.fade, y), all = Math.max(over, 1 - soft(...WHOLLY.map(Number), t.low[i] / 255)); if (over < .9 && all >= .9) face++; if (all < .9) far = Math.max(far, near.reduce((b, v) => Math.min(b, Math.hypot(f.pos[v * 3] - x, f.pos[v * 3 + 1] - y, f.pos[v * 3 + 2] - z)), 9)); }
    assert.ok(far < .016, `${name} ${JSON.stringify(shape)}: ${far}`); if (shape.height) assert.ok(face > 5, `${name}: her chin comes down that far`);
  }
});
