import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url"; import { openPack, withFaces } from "./data.js"; import { Figure, Tie } from "./figure.js"; import { collarDown, shorter, layDown, strapsUp, without } from "./nape.js"; import { fitHead, WHOLE_HEADS } from "./heads.js";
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
  const f = await body(h.who), head = { data: await openPack(`${h.key}.head.bin`) }; f.set({}); const t = fitHead(f, head), y = t.cut + t.fade, all = [], neck = [...Array(t.pos.length / 3).keys()].filter((i) => Math.abs(t.pos[i * 3]) < .06);   // (four stray points float beside Sophie's neck in Meshy's own file)
  for (let up = .002; up < .030; up += .004) all.push(wide(t.pos, y + up, neck)); assert.ok(all.at(-1) - all[0] < .001, `${h.name}: ${all.map((v) => (v * 1e3).toFixed(1))}`);   // (upwards it gets narrower, or stays as it is: it never stands out over the body)
});
test("her neck is shorter, she is as tall as before, her face goes down with her head, and his is as it was", async () => {
  const was = await body("her", 0), now = await body("her"), at = (f, n) => f.joints[f.data.meta.bones.indexOf(n) * 6 + 1]; for (const shape of [{}, { height: 155 }, { height: 185, weight: 1 }]) {
    was.set(shape); now.set(shape); const long = (f) => at(f, "head") - at(f, "neck01"), crown = (f) => f.pos[f.data.meta.crown * 3 + 1]; assert.ok(long(was) - long(now) > .012 && long(was) - long(now) < .020, `${long(was)} ${long(now)}`); assert.ok(Math.abs(crown(was) - crown(now)) < 1e-3);
    for (const k of Object.keys(was.mouth)) assert.ok(Math.hypot(...was.mouth[k].map((v, c) => v - now.mouth[k][c])) < .0015, k); for (const w of ["left", "right"]) assert.ok(Math.hypot(...[0, 1, 2].map((c) => was.eyes[w][c] - now.eyes[w][c])) < .0015, w); }
  const him = await body("him", 0), same = await body("him"); him.set({}); same.set({}); assert.deepEqual(him.pos, same.pos);
});
for (const [who, keys] of [["her", ["tee", "jumper", "dress", "evening"]], ["him", ["tee", "jumper", "vest"]]]) test(`${who}: what is worn lies on the shoulders beside the neck, on any build, and is never pressed into the skin`, async () => {
  const f = await body(who), at = f.data.meta.bones.indexOf("neck01") * 6; for (const key of keys) {
    const d = await openPack(`${who}.${key}.bin`), tri = Uint32Array.from(d.I, (i) => d.V[i]), out = Float32Array.from(d.tn, (v) => v / 127), tie = new Tie(f, d.pos, out, d.meta.tie), to = new Float32Array(d.pos.length);
    for (const shape of [{}, { weight: 1 }, { weight: -1, muscle: -1 }]) {
      f.set(shape); tie.move(f, d.pos, to); tie.ease(d.pos, to, out, tri); const was = to.slice(), y = f.joints[at + 1]; layDown(f, tie, d, to);
      const off = (P, i) => { let near = 9, h = 0; for (const j of tie.ix.subarray(tie.start[i], tie.start[i + 1])) { const v = [0, 1, 2].map((c) => P[i * 3 + c] - f.pos[j * 3 + c]), l = Math.hypot(...v); if (l < near) { near = l; h = v[0] * f.nor[j * 3] + v[1] * f.nor[j * 3 + 1] + v[2] * f.nor[j * 3 + 2]; } } return h; };
      const over = [[], []]; for (let i = 0; i < d.pos.length / 3; i++) { const o = i * 3, x = Math.abs(was[o]), moved = Math.hypot(to[o] - was[o], to[o + 1] - was[o + 1], to[o + 2] - was[o + 2]); if (was[o + 1] < y - .11 || x > .19) assert.equal(moved, 0, `${key}: moved away from the shoulders`); if (x < .06 || x > .11 || was[o + 1] < y - .03) continue; const [a, b] = [off(was, i), off(to, i)]; over[0].push(a); over[1].push(b); if (a > .003) assert.ok(b > 0, `${key} ${JSON.stringify(shape)}: pressed in, ${a} ${b}`); }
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
    f.set(shape); tie.move(f, d.pos, to); tie.ease(d.pos, to, out, tri); layDown(f, tie, d, to); const was = to.slice(); strapsUp(f, tie, d, to); let low = 0, still = 0, all = 0;
    for (let i = 0; i < to.length / 3; i++) { const o = i * 3, x = Math.abs(d.pos[o]); if (d.pos[o + 1] < y - .07) { assert.equal(to[o + 1], was[o + 1], "what is not on the shoulders stays"); continue; } if (x < .05 || x > .19 || off(d.pos, f.data.pos, f.restNor, i) <= .001) continue; all++; if (off(was, f.pos, f.nor, i) < .0005) low++; if (off(to, f.pos, f.nor, i) < .0005) still++; }
    assert.ok(all > 20 && still <= all * .04, `${JSON.stringify(shape)}: ${still} of ${all} in the skin (${low} before)`); }
});
