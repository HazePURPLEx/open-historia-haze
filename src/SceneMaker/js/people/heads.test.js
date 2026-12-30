import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url"; import { wornData } from "./worn.checks.js"; import { openPack, openRims } from "./data.js"; import { Figure } from "./figure.js"; import { WHOLE_HEADS, fitHead, headMaterial, lookOf, hatOn, paintHead, seat, soundHead, underHead } from "./heads.js"; import { skullOf } from "./wear.js";
const dir = fileURLToPath(new URL("../../../../public/scene-maker/assets/people/", import.meta.url)); globalThis.fetch = async (f) => new Response(fs.readFileSync(dir + f));
// A head made up here (a ball on a tube, in halves of the distance between the eyes): his own change, this one doesn't.
const made = (who) => { const pos = [], at = (y, r) => { for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; pos.push(Math.sin(a) * r, y, Math.cos(a) * r); } }; for (let y = -4.5; y <= -2.6; y += .1) at(y, 1.9); for (let y = -1.4; y <= 4; y += .3) at(y, 3); const I = []; for (let v = 0; v + 48 <= pos.length / 3; v += 24) for (let i = 0; i < 24; i++) { const j = (i + 1) % 24; I.push(v + i, v + j, v + 24 + i, v + j, v + 24 + j, v + 24 + i); } return { data: { pos: Float32Array.from(pos), I: Uint32Array.from(I), meta: { who, at: { lips: [0, -2, 4], chin: [0, -2.8, 3.6], eye: [1, 0, 3.5], lobe: [2.2, -1.1, .7] } } } }; };
test("a head goes on whoever it was made for, and any other key is our own face", () => { for (const h of WHOLE_HEADS) { assert.equal(soundHead(h.who, h.key), h.key); assert.equal(soundHead(h.who === "her" ? "him" : "her", h.key), ""); } for (const k of ["", "nobody", undefined, null, 3]) assert.equal(soundHead("her", k), ""); });
for (const who of ["her", "him"]) test(`${who}: the neck goes onto the skin, the face stays as it was made, and all of it hangs on the bones`, async () => {
  const f = new Figure(await openPack(`${who}.bin`)), H = made(who), n = H.data.pos.length / 3; for (const shape of [{}, { height: who === "her" ? 155 : 168, neck: -1 }, { height: who === "her" ? 185 : 198, neck: 1, weight: 1 }]) {
    f.set(shape); const t = fitHead(f, H), B = f.data.meta.bones, D = f.data; let far = 0, seen = 0;
    for (let i = 0; i < n; i++) { const o = i * 3; assert.equal(t.sw[i * 4] + t.sw[i * 4 + 1] + t.sw[i * 4 + 2] + t.sw[i * 4 + 3], 255); assert.ok(Number.isFinite(t.pos[o] + t.pos[o + 1] + t.pos[o + 2]));
      if (H.data.pos[o + 1] > -1.5) { assert.equal(B[t.si[i * 4]], "head"); assert.ok(Math.abs(t.pos[o] - H.data.pos[o] * t.unit) < 1e-5); continue; }
      if (t.pos[o + 1] < t.cut || t.pos[o + 1] > t.cut + t.fade) continue; let best = 9; for (const v of D.bodyV) best = Math.min(best, Math.hypot(f.pos[v * 3] - t.pos[o], f.pos[v * 3 + 1] - t.pos[o + 1], f.pos[v * 3 + 2] - t.pos[o + 2])); far = Math.max(far, best); seen++; }
    assert.ok(seen > 20 && far < .009, `${JSON.stringify(shape)} ${seen} ${far}`);
    const under = underHead(f, t), to = new Float32Array(D.bodyV.length * 3); D.bodyV.forEach((v, i) => { for (let c = 0; c < 3; c++) to[i * 3 + c] = f.pos[v * 3 + c]; }); const was = to.slice(); under.sink(to); let gone = 0; for (let i = 0; i < D.bodyI.length; i += 3) if (under.gone(D.bodyI[i], D.bodyI[i + 1], D.bodyI[i + 2])) gone++; assert.ok(gone > 20);
    D.bodyV.forEach((v, i) => { if (f.pos[v * 3 + 1] < t.cut) assert.equal(to[i * 3], was[i * 3]); });
  }
});
test("nowhere just under a head's edge does our neck stand out over a thinner one", async () => {
  const f = new Figure(await openPack("her.bin")), D = f.data; f.set({});
  for (const { key } of WHOLE_HEADS.filter((h) => h.who === "her")) {
    const t = fitHead(f, { data: await openPack(`${key}.head.bin`) }), to = new Float32Array(D.bodyV.length * 3); D.bodyV.forEach((v, i) => { for (let c = 0; c < 3; c++) to[i * 3 + c] = f.pos[v * 3 + c]; }); underHead(f, t).sink(to); let most = -9, seen = 0;
    D.bodyV.forEach((v, i) => { const x = to[i * 3], y = f.pos[v * 3 + 1], z = to[i * 3 + 2] - t.z0; if (y < t.cut + t.fade * .5 || y > t.cut + t.fade || Math.abs(x) > .09) return; seen++; most = Math.max(most, Math.hypot(x, z) - t.round(Math.atan2(x, z), y)); });
    assert.ok(seen > 5 && most < 1e-4, `${key} ${seen} ${most}`);
  }
});
test("the skull our hair is set on is the one that asking every point of it gives, and a kept one is taken as it is", async () => {
  const f = new Figure(await openPack("her.bin")), head = { data: await openPack("hazel.head.bin") }, H = head.data, ROWS = 60, ROUND = 120; f.set({ weight: .5 }); const fit = fitHead(f, head), got = seat(f, fit, head), again = seat(f, fit, head, got); assert.equal(again.skull, got.skull);
  // Every point of every triangle, the slow way; then the same evening out: where nothing was asked it is filled from round about, so only places that were asked are compared, by the furthest they can be off.
  const hy = f.joints[f.data.meta.bones.indexOf("head") * 6 + 1], P = fit.pos, eye = hy + fit.lies.eye[1]; let a = -9, b = 9; for (let i = 0; i < P.length; i += 3) if (P[i + 1] > hy - .03 && Math.abs(P[i + 1] - eye - .045) < .012 && Math.abs(P[i]) < .03) { a = Math.max(a, P[i + 2]); b = Math.min(b, P[i + 2]); }
  const cy = eye + .03, cz = (a + b) / 2, out = new Float32Array(ROWS * ROUND); for (let t = 0; t < H.I.length; t += 3) { const c = [0, 1, 2].map((k) => { const v = H.I[t + k] * 3; return [P[v], P[v + 1] - cy, P[v + 2] - cz, P[v + 1]]; }); if (Math.min(...c.map((q) => q[3])) < hy - .06) continue;
    for (let i = 0; i <= 5; i++) for (let j = 0; j <= 5 - i; j++) { const u = i / 5, w = j / 5, q = 1 - u - w, [x, y, z] = [0, 1, 2].map((k) => c[0][k] * u + c[1][k] * w + c[2][k] * q), d = Math.hypot(x, y, z), o = Math.round((Math.asin(y / d) / Math.PI + .5) * (ROWS - 1)) * ROUND + Math.round((Math.atan2(x, z) / (2 * Math.PI) + 1) % 1 * ROUND) % ROUND; if (d > out[o]) out[o] = d; } }
  let seen = 0; for (let r = 1; r < ROWS - 1; r++) for (let g = 0; g < ROUND; g++) { let s = 0, w = 0, whole = true; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const v = out[(r + i) * ROUND + (g + j + ROUND) % ROUND], k = (2 - Math.abs(i)) * (2 - Math.abs(j)); if (!v) whole = false; s += k * v; w += k; } if (!whole) continue; seen++; assert.ok(Math.abs(got.skull[r * ROUND + g] - s / w) < 1e-7, `${r} ${g}`); }
  assert.ok(seen > 4000, `${seen}`);
});
test("a hat sits over the brows of every head, clear of the eyes, and nothing of the skull comes through it", async () => {
  const bodies = {}; for (const who of ["her", "him"]) (bodies[who] = new Figure(await openPack(`${who}.bin`))).set({});
  for (const h of WHOLE_HEADS) {
    const { key, who, bald } = h, f = bodies[who], B = f.data.meta.bones, at = (n) => Array.from(f.joints.subarray(B.indexOf(n) * 6, B.indexOf(n) * 6 + 3)), fit = fitHead(f, { data: await wornData(h) }), on = hatOn(fit, at("head"), bald), s = skullOf({ figure: on, headPoints: () => on.ids, at, bone: (n) => B.indexOf(n) });
    const [, y, z] = on.mouth.forehead, up = y - fit.lies.eye[1]; assert.ok(up > .035 && up < (h.scaly ? .065 : .060), `${key} ${up}`); assert.ok(z > fit.lies.eye[2] - (h.scaly ? .025 : .010) && s.top > .05 && s.top < .16, `${key} ${z} ${s.top}`);
    let out = -9; for (const i of on.ids) { const [u, v, k] = s.inn(on.pos[i * 3], on.pos[i * 3 + 1], on.pos[i * 3 + 2]), r = Math.hypot(u, v, k); if (k > .012) out = Math.max(out, r - s.reach(Math.atan2(u, v), Math.asin(k / r))); } assert.ok(out < (bald ? .0045 : .0095), `${key} ${out}`);   // (a cap is a centimetre off the skull there; hair of its own may use most of that)
  }
});
for (const h of WHOLE_HEADS) test(`${h.name}: what is over her eyes when they are shut, and the colour of her neck, are skin`, async () => {
  const { shut, ring } = await openPack(`${h.key}.head.bin`); assert.equal(shut.length, 2 * 44 * 64 * 4); assert.equal(ring.length, 24 * 4);
  for (const eye of [0, 1]) for (let y = 8; y < 36; y++) for (let x = 12; x < 52; x++) { const o = ((eye * 44 + y) * 64 + x) * 4, [r, g, b, on] = shut.subarray(o, o + 4); assert.ok(r > g && g > b && r < 3 * b + 60, `${eye} ${x} ${y}: ${r} ${g} ${b}`); if (y > 14 && y < 30 && x > 18 && x < 46) assert.ok(on > 240, "the whole eye is covered"); }
  for (let i = 0; i < 24; i++) assert.ok(ring[i * 4] > ring[i * 4 + 1] && ring[i * 4 + 1] > ring[i * 4 + 2]);
});
test("the fine relief of a head is read the way its picture lies, as strong as its file says", async () => {
  for (const h of WHOLE_HEADS) { const data = await openPack(`${h.key}.head.bin`), s = headMaterial({ data, map: null, slopes: null }).normalScale, k = data.meta.slopes ?? 1; assert.deepEqual([s.x, s.y], [k, -k], h.key); }
});
for (const h of WHOLE_HEADS) test(`${h.name}: make-up has the edges of the eyes and lips to go by`, async () => {
  const { rims, lit } = await openRims("", h.key), { meta } = await openPack(`${h.key}.head.bin`); assert.ok(h.does.includes("makeup")); assert.equal(rims.length, 3 * 48 * 4); assert.ok(lit.every((v) => v > .003 && v < .6), String(lit));
  const row = (r) => Array.from({ length: 48 }, (_, i) => Array.from(rims.subarray((r * 48 + i) * 4, (r * 48 + i) * 4 + 4)));
  for (const r of [0, 1]) { const eye = row(r).map(([u, l]) => [u / 255 * .8 - .35, l / 255 * .8 - .35]), [, , from, to] = row(r)[0].map((v) => .36 + v / 255 * 1.32); assert.ok(from > .4 && from < .7 && to > 1.35 && to < 1.65, `${from} ${to}`); const wide = eye.map(([u, l]) => u - l); assert.ok(Math.min(...wide) > -.01); const most = Math.max(...wide); assert.ok(most > .17 && most < .45, `open ${most}`); const [u, l] = eye[23]; assert.ok(u > .06 && l < -.02, `${u} ${l}`); }   // (the iris lies between them)
  const lips = row(2), on = lips.map((v, i) => [v, i]).filter(([v]) => v[3] > 0), at = (v) => v / 255 * 1.4 - .7, half = (on.at(-1)[1] - on[0][1]) / 47 * 1.25; assert.ok(half > .55 && half < 1, `half as wide: ${half}`); for (const [[u, l, m]] of on) assert.ok(u >= m - 2 && m >= l - 2); const [u, l, m] = lips[24].map(at); assert.ok(u - m > .08 && u - m < .5 && m - l > .1 && m - l < .55, `${u} ${m} ${l}`); assert.ok(Math.abs(m) < .3); assert.ok(meta.at.lips);
});
for (const h of WHOLE_HEADS) test(`${h.name}: the eyes can look aside: two whole irises, alike, and white where they were`, async () => {
  const { sight: S, irises } = await openRims("", h.key), at = (x, y) => Array.from(S.subarray((y * 96 + x) * 4, (y * 96 + x) * 4 + 4)); assert.equal(S.length, 96 * 144 * 4); for (const [x, y, r] of irises) assert.ok(Math.abs(x - 1) < .06 && y > 0 && y < .11 && r > .155 && r < (h.scaly ? .24 : .22), String([x, y, r])); assert.ok(irises[0].every((v, i) => Math.abs(v - irises[1][i]) < .045), String(irises));
  // (a lizard's eye has no white, and a light in the middle of it)
  irises.forEach(([x, y], i) => { const white = at(Math.round((x - .42) / 1.16 * 96), i * 48 + Math.round((y - .02 + .26) / .58 * 48)), middle = at(i * 48 + 24, 96 + 24), corner = at(i * 48 + 1, 96 + 1), light = (c) => c[0] + c[1] + c[2]; assert.ok(white[3] > 250 && (h.scaly || light(white) > 330), `white ${white}`); assert.ok(middle[3] === 255 && (h.scaly || (light(middle) < 260 && light(middle) < light(white) * .6)), `middle ${middle}`); assert.equal(corner[3], 0); });
  const { sight: _, irises: __, ...old } = await openRims("", h.key), m = headMaterial({ data: { ...await openPack(`${h.key}.head.bin`), ...old }, map: null, slopes: null }); assert.equal(m.userData.u.irisL.value.z, 0);   // (a head without that picture looks ahead, as before)
});
test("where they look: nowhere but ahead at rest, as far to one side as to the other, never out of the eye, and in towards what is near", () => {
  assert.deepEqual(lookOf(), [0, 0, 0]); assert.equal(lookOf(.6)[0], -lookOf(-.6)[0]); assert.ok(lookOf(1, 1).every((v) => v < .2)); assert.ok(lookOf(0, 0, 2)[2] > lookOf(0, 0, 1)[2] && lookOf(0, 0, 99)[2] <= .06);
});
test("make-up on a head: none unless it is set, one amount for all of it, each kind apart, and nothing that isn't a number", async () => {
  const data = { ...await openPack("woman-27-white-1.head.bin"), ...await openRims("", "woman-27-white-1") }, m = headMaterial({ data, map: null, slopes: null }), u = m.userData.u, now = (on, d = data) => { paintHead(m, { data: d }, on); return [...u.made.value.toArray(), u.madeLash.value]; };
  assert.deepEqual(now(), [0, 0, 0, 0, 0]); assert.deepEqual(now({ skin: "deep", eyes: "green" }), [0, 0, 0, 0, 0]); assert.deepEqual(now({ makeup: .5 }), [.5, .5, .5, .5, .5]); assert.deepEqual(now({ makeup: .5, paint: { lips: 1, cheeks: 0, lashes: 9 } }), [.5, .5, 0, 1, 1]); assert.deepEqual(now({ makeup: "x", paint: { lips: NaN } }), [0, 0, 0, 0, 0]);
  now({ makeup: 1, paint: { lipColour: "red", shadowColour: "#112233" } }); assert.equal(`#${u.lipTone.value.getHexString()}`, "#a8161f"); assert.equal(`#${u.lidTone.value.getHexString()}`, "#112233"); now({ makeup: 1 }); assert.equal(`#${u.lipTone.value.getHexString()}`, "#a84d55");
  assert.deepEqual(now({ makeup: 1 }, { ...data, rims: undefined }), [0, 0, 0, 0, 0]); assert.deepEqual(await openRims("", "nobody"), {});   // (a head without that file wears none)
});
test("a neck and a weight at their most: our own neck stays under the head's, however wide it is", async () => {
  const f = new Figure(await openPack("him.bin")), D = f.data, H = await openPack("man-35-white-1.head.bin");
  for (const shape of [{ neck: 1, weight: 1 }, { neck: 1 }, { weight: 1 }]) {
    f.set(shape); const t = fitHead(f, { data: H }), to = new Float32Array(D.bodyV.length * 3); D.bodyV.forEach((v, i) => { for (let c = 0; c < 3; c++) to[i * 3 + c] = f.pos[v * 3 + c]; }); underHead(f, t).sink(to); let most = -9, seen = 0;
    D.bodyV.forEach((v, i) => { const x = to[i * 3], y = f.pos[v * 3 + 1], z = to[i * 3 + 2] - t.z0; if (y < t.cut + t.fade * .5 || y > t.cut + t.fade || Math.abs(f.pos[v * 3]) > t.half + .005) return; seen++; most = Math.max(most, Math.hypot(x, z) - t.round(Math.atan2(x, z), y)); });
    assert.ok(seen > 5 && most < 1e-4, `${JSON.stringify(shape)} ${seen} ${most}`);
  }
});
test("a head on the shared mesh has its triangles and picture places from there, and a copy of its own of them", async () => {
  let some = 0; for (const h of WHOLE_HEADS) { const { meta, uv, I, pos } = await openPack(`${h.key}.head.bin`); assert.equal(uv?.length / 2, pos.length / 3, h.name); assert.ok(I?.length > 1000, h.name); if (!meta.mesh) continue; some++; const S = await openPack(`${meta.mesh}.bin`), again = await openPack(`${h.key}.head.bin`); assert.equal(meta.mesh, `shared.${h.who}`); assert.ok(uv.every((v, i) => v === S.uv[i]) && I.every((v, i) => v === S.I[i]), h.name); assert.notEqual(again.I.buffer, I.buffer); }
  assert.ok(some > 0);
});
test("nothing pale stands in a nostril: no lump of skin with dark all round it", async () => {
  for (const h of WHOLE_HEADS) {
    const { dark: D, pos: P, I, meta } = await openPack(`${h.key}.head.bin`); if (!D) continue; const nose = meta.at.nose, near = (i) => Math.abs(P[i * 3]) < .6 && Math.abs(P[i * 3 + 1] - nose[1]) < .6 && P[i * 3 + 2] > nose[2] - 1.5, one = new Map(), same = new Map(), to = [];
    const place = (i) => { if (!same.has(i)) { const k = [0, 1, 2].map((o) => Math.round(P[i * 3 + o] * 1e4)).join(); if (!one.has(k)) { one.set(k, to.length); to.push({ up: to.length, many: 1, out: !near(i) }); } same.set(i, one.get(k)); } return same.get(i); }, top = (a) => { while (to[a].up !== a) a = to[a].up; return a; };
    for (let t = 0; t < I.length; t += 3) { const T = [I[t], I[t + 1], I[t + 2]]; if (!T.some(near)) continue; const l = T.filter((i) => D[i] < 90).map(place); for (let k = 1; k < l.length; k++) { const a = top(l[0]), b = top(l[k]); if (a !== b) { to[b].up = a; to[a].many += to[b].many; to[a].out ||= to[b].out; } } }
    const lump = Math.max(0, ...to.filter((v, k) => v.up === k && !v.out).map((v) => v.many)); assert.ok(lump < 40, `${h.name}: a pale lump of ${lump} corners in a nostril`);
  }
});
