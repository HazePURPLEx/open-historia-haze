import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url";
import { WHOLE_HEADS } from "./heads-list.js"; import { openPack, openRims } from "./data.js"; import { FEATURES, PARTS, beardWhole, canMix, mixName, mixOf, mixPictures, mixShape, toned, lipsOn } from "./mixed.js"; import { mixOn, mixesWith, onHead, setMix } from "../page/heads.js";
const at = fileURLToPath(new URL("../../../../public/scene-maker/assets/people/", import.meta.url)), mixes = WHOLE_HEADS.filter((h) => h.mixes), women = mixes.filter((h) => h.who === "her"), men = mixes.filter((h) => h.who === "him"), [a, b, c] = women, beard = men.find((h) => h.beard), [d, e] = men.filter((h) => !h.beard);
globalThis.fetch = async (u) => new Response(fs.readFileSync(at + u));

test("a head as it was made is never put together: nothing, its own features, or heads that aren't there or can't be mixed", () => {
  for (const mix of [undefined, null, {}, "x", { eyes: a.key }, { eyes: "nobody" }, { eyes: "sophie" }, { eyes: d.key }, { ears: "nobody" }, { ears: d.key }, { eyes: 3 }]) assert.equal(mixOf(a.key, mix), null, JSON.stringify(mix));
  assert.equal(mixOf("sophie", { eyes: a.key }), null); assert.equal(mixOf(d.key, { eyes: a.key }), null); assert.deepEqual(mixOf(a.key, { jaw: b.key, eyes: "nobody", nose: a.key }), { jaw: b.key });
});
test("two faces have one name only when they are the same", () => { assert.equal(mixName(a.key, { eyes: b.key, nose: c.key }), mixName(a.key, { nose: c.key, eyes: b.key })); assert.notEqual(mixName(a.key, { eyes: b.key }), mixName(a.key, { nose: b.key })); assert.notEqual(mixName(a.key, { eyes: b.key }), mixName(b.key, { eyes: a.key })); });
test("in the editor a feature is chosen, changed and given back, and what else was set on the head stays", () => {
  const look = { head: a.key, heads: { [a.key]: { skin: "deep" } } }; setMix(look, a, "eyes", b.key); setMix(look, a, "nose", c.key); assert.deepEqual(onHead(look, a), { skin: "deep", mix: { eyes: b.key, nose: c.key } });
  setMix(look, a, "eyes", ""); assert.deepEqual(mixOn(look, a), { nose: c.key }); setMix(look, a, "nose", ""); assert.deepEqual(look, { head: a.key, heads: { [a.key]: { skin: "deep" } } }); assert.deepEqual(mixOn(look, null), {});
});
test("a head is offered every other that can be mixed with it, and one that can't be mixed none", () => { assert.deepEqual(mixesWith(WHOLE_HEADS, a), mixes.filter((h) => h !== a && h.who === a.who)); for (const h of [null, ...WHOLE_HEADS.filter((x) => !x.mixes)]) assert.deepEqual(mixesWith(WHOLE_HEADS, h), []); assert.ok(canMix("her", a.key) && !canMix("him", a.key)); });

test("a beard goes on whole or not at all: mouth and jaw are then of the same man, whichever was chosen, and given back together", () => {
  assert.deepEqual(mixOf(d.key, { jaw: beard.key }), { mouth: beard.key, jaw: beard.key }); assert.equal(mixOf(d.key, { mouth: beard.key }), null); assert.deepEqual(mixOf(d.key, { mouth: beard.key, jaw: e.key }), { mouth: e.key, jaw: e.key }); assert.deepEqual(mixOf(beard.key, { eyes: d.key, jaw: d.key }), { eyes: d.key, mouth: d.key, jaw: d.key }); assert.deepEqual(mixOf(d.key, { mouth: e.key }), { mouth: e.key });
  for (const [on, first, then] of [[d, beard, e], [beard, d, e]]) for (const [part, other] of [["mouth", "jaw"], ["jaw", "mouth"]]) { const look = { head: on.key }; setMix(look, on, "nose", e.key); setMix(look, on, part, first.key); assert.deepEqual(mixOn(look, on), Object.fromEntries(FEATURES.filter((p) => p !== "eyes").map((p) => [p, p === "nose" ? e.key : first.key]))); setMix(look, on, other, then.key); assert.equal(mixOn(look, on)[other], then.key); if (on === d) assert.equal(mixOn(look, on)[part], then.key); setMix(look, on, "jaw", ""); if (on === beard) assert.deepEqual(mixOn(look, on), { nose: e.key }); }
  assert.deepEqual(beardWhole(a.key, { mouth: b.key }), { mouth: b.key });
});
test("every head that says it mixes has its files, on the one mesh of all of them", async () => {
  assert.ok(mixes.length > 15);
  for (const who of new Set(mixes.map((h) => h.who))) { const S = await openPack(`shared.${who}.bin`); assert.ok(fs.existsSync(`${at}shared.${who}.parts.webp`)); for (const h of mixes.filter((x) => x.who === who)) { const H = await openPack(`${h.key}.mix.bin`); assert.equal(H.off.length, S.at.length, h.key); for (const p of FEATURES) assert.equal(H[p].length, S.at.length, h.key); assert.equal(H.meta.tone.length, 3); for (const f of ["mix-c", "mix-n"]) assert.ok(fs.existsSync(`${at}${h.key}.${f}.webp`), `${h.key}.${f}`); } }
});
for (const [who, three] of [["her", [a, b, c]], ["him", [d, e, beard]]]) test(`${who}: the shape: each feature is as it is on the head it comes from, nothing is torn, and the eyes stay where every head has them`, async () => {
  const S = await openPack(`shared.${who}.bin`), heads = await Promise.all(three.map((h) => openPack(`${h.key}.mix.bin`))), [A, B, C] = heads, got = mixShape(S, A, { eyes: B, nose: C }), n = S.at.length / 3, P = new Float32Array(n * 3); S.place.forEach((v, i) => { for (let k = 0; k < 3; k++) P[v * 3 + k] = got.pos[i * 3 + k]; });
  assert.ok(got.pos.every(Number.isFinite)); assert.equal(got.pos.length, S.place.length * 3); assert.equal(got.I, S.I);
  // inside a feature the distances between neighbours are those of the head it is from (a little of it is given up to meet the rest)
  for (const [part, H] of [["eyes", B], ["nose", C]]) { const i = PARTS.indexOf(part); let off = 0, all = 0; for (let t = 0; t < S.I.length; t += 3) { const [u, v] = [S.place[S.I[t]], S.place[S.I[t + 1]]]; if (u === v || S.part[u * 4 + i] < .98 || S.part[v * 4 + i] < .98) continue; const d = (f) => Math.hypot(...[0, 1, 2].map((k) => f(u * 3 + k) - f(v * 3 + k))), was = d((o) => S.at[o] + H.off[o]); off += Math.abs(d((o) => P[o]) - was); all += was; } assert.ok(all > 1, part); assert.ok(off / all < .08, `${part} ${off / all}`); }
  let far = 0; for (let t = 0; t < S.I.length; t += 3) for (let k = 0; k < 3; k++) { const u = S.place[S.I[t + k]], v = S.place[S.I[t + (k + 1) % 3]], d = (f) => Math.hypot(...[0, 1, 2].map((q) => f(u * 3 + q) - f(v * 3 + q))); far = Math.max(far, d((o) => P[o]) - Math.max(...heads.map((H) => d((o) => S.at[o] + H.off[o])))); } assert.ok(far < .05, `a side longer by ${far}`);
  assert.deepEqual(got.meta.iris, B.meta.iris); for (const k of Object.keys(A.meta.at)) assert.ok(got.meta.at[k].every(Number.isFinite), k);
});
test("make-up on a mixed face goes round the eyes it has and on the lips it has, where they came to be", async () => {
  const S = await openPack("shared.her.bin"), [A, B, C] = await Promise.all([a, b, c].map(async (h) => ({ ...await openPack(`${h.key}.mix.bin`), ...await openRims("", h.key) }))), eyes = 2 * 48 * 4, both = mixShape(S, A, { eyes: B, mouth: C });
  assert.deepEqual(both.rims.subarray(0, eyes), B.rims.subarray(0, eyes)); assert.deepEqual(both.rims.subarray(eyes), C.rims.subarray(eyes)); const [wide, bent, end] = both.meta.mouth; assert.ok(Math.abs(wide - 1) < .15 && Math.abs(bent) < .1 && end === both.meta.corner[0], String(both.meta.mouth));
  assert.deepEqual([both.sight, both.irises], [B.sight, B.irises]);   // (and they look aside as the head does that they are from)
  const nose = mixShape(S, A, { nose: B }); assert.deepEqual(nose.rims, A.rims); assert.equal(nose.sight, A.sight); assert.ok(nose.lit.every((v, i) => Math.abs(v - A.lit[i]) < 1e-9)); assert.equal(mixShape(S, { ...A, rims: null }, { nose: B }).rims, undefined);
});
test("the pictures: only where the feature is, in the skin of the head it goes on, and an eyeball in its own colour", () => {
  const size = 4, dot = (v) => Uint8ClampedArray.from({ length: size * size * 4 }, (_, i) => (i % 4 === 3 ? 255 : v)), mask = new Uint8ClampedArray(size * size * 4), base = { colour: dot(200), slopes: dot(128) }, other = { part: 0, by: toned({ meta: { tone: [.2, .2, .2] } }, { meta: { tone: [.4, .4, .4] } }), colour: dot(200), slopes: dot(90) };
  const go = (m) => { const at_ = { colour: base.colour.slice(), slopes: base.slopes.slice() }; for (const _ of mixPictures(size, at_, m, [other])); return at_; };
  assert.deepEqual(go(mask), base); const eye = mask.slice(); for (let i = 0; i < eye.length; i += 4) if ((i / 4) % size < 2) eye[i] = 255; const got = go(eye); assert.ok(got.colour[0] < 160 && got.colour[0] > 130, String(got.colour[0])); assert.equal(got.slopes[0], 90);
  const ball = eye.slice(); for (let i = 0; i < ball.length; i += 4) if ((i / 4) % size > 1) ball[i + 1] = 255; assert.equal(go(ball).colour[0], 200);
});
test("skin becomes the other's skin, on lighter skin what stands out from it doesn't go white, and between two alike nothing changes", () => {
  const of = (...tone) => ({ meta: { tone } }), dark = of(.08, .05, .04), pale = of(.5, .35, .27), step = (l) => Math.round(255 * l ** (1 / 2.2)); toned(pale, dark).forEach((t, c) => { assert.ok(Math.abs(t[step(dark.meta.tone[c])] - pale.meta.tone[c]) < .02); assert.ok(t[step(dark.meta.tone[c] * 2.5)] < pale.meta.tone[c] * 1.9); });
  toned(pale, pale)[0].forEach((l, i) => assert.ok(Math.abs(l - (i / 255) ** 2.2) < 1e-6));
});
test("the lips of dark skin are darker than the skin round them on light skin, and as they are on dark", () => {
  const of = (...tone) => ({ meta: { tone } }), dark = of(.10, .045, .024), pale = of(.76, .4, .28), size = 4, dot = (...c) => Uint8ClampedArray.from({ length: size * size * 4 }, (_, i) => [...c, 255][i % 4]), mask = dot(0, 0, 255), step = (l) => Math.round(255 * l ** (1 / 2.2)), go = (B, H) => { const at_ = { colour: dot(...B.meta.tone.map(step)), slopes: dot(128, 128, 128) }, skin = [...at_.colour.slice(0, 3)]; for (const _ of mixPictures(size, at_, mask, [{ part: 2, by: toned(B, H), lips: lipsOn(B, H), colour: dot(...[.28, .092, .083].map(step)), slopes: dot(128, 128, 128) }])); return [skin, [...at_.colour.slice(0, 3)]]; };
  const [skin, lips] = go(pale, dark); assert.ok(lips[1] < skin[1] * .9 && lips[0] > lips[1] * 1.2, `${skin} ${lips}`); assert.equal(lipsOn(dark, pale), null); assert.equal(lipsOn(dark, dark), null);
});
