import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url";
import { WHOLE_HEADS } from "./heads-list.js"; import { openPack } from "./data.js"; import { mixOf, mixShape } from "./mixed.js"; import { withEars } from "./ears.js"; import { mixOn, mixesWith, setMix } from "../page/heads.js"; import { anyhead } from "./anyhead.js";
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
