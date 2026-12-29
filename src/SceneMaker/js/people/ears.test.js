import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url";
import { WHOLE_HEADS } from "./heads-list.js"; import { openPack } from "./data.js"; import { canMix, mixOf, mixShape, toned } from "./mixed.js"; import { earsOn, withEars } from "./ears.js"; import { mixOn, mixesWith, setMix } from "../page/heads.js"; import { anyhead } from "./anyhead.js";
const at = fileURLToPath(new URL("../../../../public/scene-maker/assets/people/", import.meta.url)), of = (who) => WHOLE_HEADS.filter((h) => h.mixes && h.ears && h.who === who);
globalThis.fetch = async (u) => new Response(fs.readFileSync(at + u));
const apart = (P, i, Q, j) => Math.hypot(...[0, 1, 2].map((c) => P[i * 3 + c] - Q[j * 3 + c]));

test("every head that says it has ears to give is one that mixes, and has two of them, with their pictures", async () => {
  assert.ok(WHOLE_HEADS.filter((h) => h.ears).length > 30); for (const h of WHOLE_HEADS) { if (!h.ears) continue; assert.ok(h.mixes, h.key); const E = await openPack(`${h.key}.ears.bin`); assert.equal(E.meta.ears.length, 2, h.key); assert.ok(E.at.every(Number.isFinite)); assert.ok(E.meta.ears.every(([m, t, ring]) => m > 500 && t > 500 && ring > 20), `${h.key} ${E.meta.ears}`); for (const f of ["ears-c", "ears-n"]) assert.ok(fs.existsSync(`${at}${h.key}.${f}.webp`), `${h.key}.${f}`); }
});
test("in the editor ears are chosen and given back like the other features, and only from heads that have them to give", () => {
  const [a, b] = of("her"), look = { head: a.key }; assert.ok(mixesWith(WHOLE_HEADS, a, "ears").every((h) => h.ears && h.who === "her" && h !== a)); assert.ok(mixesWith(WHOLE_HEADS, a, "ears").includes(b));
  assert.deepEqual(mixesWith([a, { ...b, ears: undefined, key: "nobody" }], a, "ears"), []); setMix(look, a, "ears", b.key); assert.deepEqual(mixOn(look, a), { ears: b.key }); assert.deepEqual(mixOf(a.key, { ears: b.key }), { ears: b.key }); setMix(look, a, "ears", ""); assert.deepEqual(look, { head: a.key });
});
test("\"Surprise me\" leaves a head the ears it has", () => { for (const who of ["her", "him"]) for (let s = 0; s < 60; s++) { const { look } = anyhead(who, s); assert.equal(look.heads?.[look.head]?.mix?.ears, undefined); } });
for (const who of ["her", "him"]) test(`${who}: the ears are sewn on without a gap, nothing of them is torn, and the rest of the face stays where it was`, async () => {
  const S = await openPack(`shared.${who}.bin`), H = await openPack(`shared.${who}.ears.bin`), all = of(who), A = await openPack(`${all[0].key}.mix.bin`), face = mixShape(S, A, {}), m = S.place.length;
  for (const h of [all[0], ...all.slice(1).filter((_, i) => i % 5 === 0)]) {
    const own = h === all[0], E = await openPack(`${h.key}.ears.bin`), { data } = withEars(S, H, face, E, own), k = E.place.length, corner = new Map(); S.I.forEach((i) => { if (!corner.has(S.place[i])) corner.set(S.place[i], i); });
    assert.ok(data.pos.every(Number.isFinite), h.key); assert.deepEqual(data.pos.subarray(0, m * 3), face.pos.subarray(0, m * 3)); assert.ok(data.I.every((i) => i < data.pos.length / 3), h.key);
    let v = 0, r = 0, e = 0; E.meta.ears.forEach(([many, , ring], side) => {   // each place on the edge of an ear lies on the edge that was left for it
      const spot = new Map(); for (let i = v; i < v + many; i++) if (!spot.has(E.place[i])) spot.set(E.place[i], m + i); const edge = Array.from(H.ring.subarray(e, e + H.meta.rings[side]), (p) => corner.get(p)), long = Math.max(...edge.map((a, j) => apart(face.pos, a, face.pos, edge[(j + 1) % edge.length])));
      for (const p of E.ring.subarray(r, r + ring)) { const i = spot.get(p), near = Math.min(...edge.map((a) => apart(data.pos, i, face.pos, a))); assert.ok(near < long * .75, `${h.key}: ${near} from the edge`); }
      v += many; r += ring; e += H.meta.rings[side];
    });
    let far = 0; for (let t = 0; t < E.I.length; t += 3) for (let q = 0; q < 3; q++) { const a = E.I[t + q], b = E.I[t + (q + 1) % 3]; far = Math.max(far, apart(data.pos, m + a, data.pos, m + b) - 1.6 * apart(E.at, E.place[a], E.at, E.place[b])); } assert.ok(far < .5, `${h.key}: a side longer by ${far}`);
    assert.equal(data.skull.many, m); assert.equal(data.skull.far.length, k); assert.equal(data.skull.I, S.I);
  }
});

// A head without human ears (`ears: "bare"`): one of the others stands in for it, as there is none in the list yet.
test("a head without ears can wear another's, and is never asked for its own", () => {
  const [a, b] = of("her"), scaly = { key: "woman-40-scaly", name: "Scaly", who: "her", mixes: true, ears: "bare" }; WHOLE_HEADS.push(scaly);
  try { assert.ok(canMix("her", scaly.key) && !canMix("her", scaly.key, "ears")); assert.ok(mixesWith(WHOLE_HEADS, scaly, "ears").includes(a)); assert.ok(!mixesWith(WHOLE_HEADS, a, "ears").includes(scaly)); assert.ok(mixesWith(WHOLE_HEADS, a, "nose").includes(scaly)); assert.deepEqual(mixOf(scaly.key, { ears: a.key }), { ears: a.key }); assert.deepEqual(mixOf(a.key, { ears: scaly.key, nose: scaly.key, jaw: b.key }), { nose: scaly.key, jaw: b.key }); } finally { WHOLE_HEADS.pop(); }
});
test("ears on a head that has none take the colours of its skin, all of them at the edge and fewer towards the tip; its own side stays as it is", async () => {
  const [a, b] = of("her"), S = await openPack("shared.her.bin"), H = await openPack("shared.her.ears.bin"), A = await openPack(`${a.key}.mix.bin`), Own = await openPack(`${a.key}.ears.bin`), E = await openPack(`${b.key}.ears.bin`), face = mixShape(S, A, {}), { tile: W, size, room } = H.meta, LIN = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);
  const flat = (w, h, ...c) => { const data = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < data.length; i += 4) data.set([...c, 255], i); return { width: w, height: h, data }; }, green = [70, 110, 60], step = (l) => Math.round(255 * l ** (1 / 2.2)), its = E.meta.tone.map(step), even = [128, 128, 255];
  const go = (e, own, colour, opts) => { const { ears } = withEars(S, H, face, e, own), base = { colour: flat(size, size, ...green), slopes: flat(size, size, ...even) }; earsOn(ears, base, { colour: flat(W * 2, W * 2, ...colour), slopes: flat(W * 2, W * 2, ...even) }, own ? [LIN, LIN, LIN] : toned(A, E), opts); return { ears, at: (i) => { const x = Math.floor(ears.E.spot[i * 2]), y = Math.floor(ears.E.spot[i * 2 + 1]), side = x >= W ? 1 : 0, low = y >= W ? 1 : 0, [X, Y] = room[side * 2 + low], o = ((y - low * W + Y) * size + x - side * W + X) * 4; return [...base.colour.data.subarray(o, o + 3)]; } }; };
  const bare = { E: Own, colour: flat(W * 2, W * 2, ...green), slopes: flat(W * 2, W * 2, ...even) }; withEars(S, H, face, Own, true); const { ears, at: got } = go(E, false, its, { bare }), like = (c, d) => Math.max(...c.map((v, i) => Math.abs(v - d[i])));
  let edge = 0, ear = 0, tip = 0, tips = 0; for (let i = 0; i < E.place.length; i++) { const p = E.place[i], c = got(i); assert.ok(c.every(Number.isFinite)); if (E.far[i] > 250) edge = Math.max(edge, like(c, green)); if (E.far[i]) continue; ear = Math.max(ear, c[0] - c[1]); const s = ears.sewn.find((e) => e.mine.has(p)), up = Math.hypot(...s.mid.map((v, k) => ears.at[p * 3 + k] - v)) / s.tall; if (up > .9) { tip += c[0] - c[1]; tips++; } }
  assert.ok(edge < 12, `the edge is ${edge} off`); assert.ok(ear < its[0] - its[1], "no part of the ear is as pink as it was"); assert.ok(tips && tip / tips > green[0] - green[1] - 1);
  const side = go(Own, true, green, { asIs: true }); for (let i = 0; i < Own.place.length; i += 7) assert.ok(like(side.at(i), green) < 3, String(side.at(i)));
});
