import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url"; import { openPack } from "./data.js"; import { between, rounded } from "./round.js"; import { Figure, Tie } from "./figure.js"; import { fitHead, seat } from "./heads.js";
const dir = fileURLToPath(new URL("../../../../public/scene-maker/assets/people/", import.meta.url)); globalThis.fetch = async (f) => new Response(fs.readFileSync(dir + f));
const styles = fs.readdirSync(dir).filter((f) => /^(her|him)\.hair-.*\.bin$/.test(f));
/** One lock 10 mm wide that goes round a circle of `r` metres, `turn` degrees at every row. */
const lock = (turn, rows = 9, r = .05) => { const pos = [], tan = [], nor = [], uv = [], ha = [], si = [], sw = [], I = []; for (let i = 0; i < rows; i++) { const a = i * turn * Math.PI / 180; for (const x of [0, .01]) { pos.push(x, r * Math.sin(a) - .5 * (x ? 0 : 0), r * Math.cos(a)); tan.push(0, Math.round(127 * Math.cos(a)), Math.round(-127 * Math.sin(a))); nor.push(0, Math.round(127 * Math.sin(a)), Math.round(127 * Math.cos(a))); uv.push(x ? 4000 : 0, i * 3000); ha.push(100, 200, 50, 0); si.push(1, 2, 0, 0); sw.push(200 - i, 55 + i, 0, 0); } if (i) { const b = i * 2; I.push(b - 2, b - 1, b, b - 1, b + 1, b); } }
  return { pos: Float32Array.from(pos), tan: Int8Array.from(tan), nor: Int8Array.from(nor), uv: Int16Array.from(uv), ha: Uint8Array.from(ha), si: Uint8Array.from(si), sw: Uint8Array.from(sw), I: Uint16Array.from(I), meta: {} }; };
test("a bend is made round: the new points lie on the curve, and what was there stays as it was", () => {
  const d = lock(20, 30), r = rounded({ ...d }), n = d.pos.length / 3, N = r.pos.length / 3; assert.ok(N > n); assert.deepEqual([...r.pos.slice(0, n * 3)], [...d.pos]); assert.equal(r.plain, d.I);
  for (let i = n; i < N; i++) { assert.ok(Math.abs(Math.hypot(r.pos[i * 3 + 1], r.pos[i * 3 + 2]) - .05) < 1e-4, "on the circle (flat across, it would be 0.8 mm inside it)"); assert.equal(r.sw[i * 4] + r.sw[i * 4 + 1] + r.sw[i * 4 + 2] + r.sw[i * 4 + 3], 255); }
});
test("what hangs straight, and what is all coils, comes back as it is", () => { for (const turn of [0, 6, 45]) { const d = lock(turn); assert.equal(rounded(d), d); } });
test("no style gets a hole, a turned piece or more points than can be counted", async () => {
  for (const f of styles) {
    const d = await openPack(f), r = rounded(d), n = d.pos.length / 3, N = r.pos.length / 3; assert.ok(N <= 65535, f); if (r === d) continue; assert.ok(N <= n * 1.25 + 1, f);
    // The ends of the strip pieces, counted: a side that only one piece has is an edge of a lock. None may come where there was none but along a side that was halved.
    const sides = (I) => { const m = new Map(); for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const a = I[t + e], b = I[t + (e + 1) % 3], k = a < b ? a * 65536 + b : b * 65536 + a; m.set(k, (m.get(k) ?? 0) + 1); } return m; };
    const was = sides(d.I), now = sides(r.I); let gone = 0; for (const [k, c] of was) if (c === 1 && now.get(k) !== 1) gone++; let open = 0; for (const [k, c] of now) if (c === 1 && was.get(k) !== 1) open++; assert.equal(open, gone * 2, `${f}: ${gone} edges halved, ${open} new ones`);
    for (let i = 0; i < r.I.length; i++) assert.ok(r.I[i] < N, f); const area = (o) => { let s = 0; for (let t = 0; t < o.I.length; t += 3) { const [a, b, c] = [0, 1, 2].map((q) => o.uv.subarray(o.I[t + q] * 2, o.I[t + q] * 2 + 2)); s += Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])); } return s; }, x = area(d), y = area(r); assert.ok(Math.abs(y / x - 1) < .002, `${f}: covers as much of the picture of strands as before (${x} ${y})`);
  }
});
test("hair cut close lies on the skin of another head, down the nape too, and the skin under it has its colour", async () => {
  const f = new Figure(await openPack("him.bin")); f.set({}); const hy = f.joints[f.data.meta.bones.indexOf("head") * 6 + 1], d = await openPack("him.hair-buzz.bin"), tie = new Tie(f, d.pos, Float32Array.from(d.nor), d.meta.tie), laid = new Float32Array(d.pos.length); tie.move(f, d.pos, laid);   // (on our own head as it is now)
  for (const key of ["man-30-east-asian-1", "man-62-white-1"]) {
    const head = { data: await openPack(`${key}.head.bin`) }, fit = fitHead(f, head), s = seat(f, fit, head), P = laid.slice(); s.move(P, d.edge); const near = []; let far = 0, seen = 0;
    for (let i = 0; i < fit.pos.length; i += 3) if (fit.pos[i + 2] < fit.z0 && Math.abs(fit.pos[i]) < .05) near.push(i);
    for (let i = 0; i < P.length; i += 3) { if (P[i + 2] > fit.z0 - .03 || Math.abs(P[i]) > .03 || P[i + 1] > hy + .06) continue; let best = 9; for (const o of near) best = Math.min(best, Math.hypot(P[i] - fit.pos[o], P[i + 1] - fit.pos[o + 1], P[i + 2] - fit.pos[o + 2])); seen++; if (best > .007) far++; }
    assert.ok(seen > 100 && far < seen * .03, `${key}: ${far} of ${seen} stand off`);
    const T = s.tint(d.edge, .34, P); let bare = 0, back = 0; near.forEach((o) => { const y = fit.pos[o + 1]; if (y < hy || y > hy + .08) return; back++; if (T[o / 3] < 200) bare++; }); assert.ok(back > 100 && bare < back * .02, `${key}: ${bare} of ${back} bare`);
  }
});
test("hair that lies on a pillow lies there as it did before its bends were made round, and the new points lie between the others", async () => {
  const f = "her.hair-loose.bin", d = await openPack(f), r = rounded({ ...d }), n = d.pos.length / 3; assert.ok(r.ends.length > 0); assert.equal(r.ends.length / 2, r.pos.length / 3 - n);
  const of = (x) => ({ pos: x.pos, nor: Float32Array.from(x.nor), tan: Float32Array.from(x.tan) }), all = between(r.ends, { ...of(d), open: new Uint8Array(n).fill(200) }); assert.equal(all.pos.length, r.pos.length); assert.ok(all.open.every((v) => v === 200));
  let worst = 0; for (let i = 0; i < r.pos.length; i++) worst = Math.max(worst, Math.abs(all.pos[i] - r.pos[i])); assert.ok(worst < 1e-5, `moved by nothing, they are where they were: ${worst}`);
});
