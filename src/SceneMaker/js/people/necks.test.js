/** The neck under a head made in Meshy: as wide as suits its jaw, long enough under a face put together, and with a roll neck below the chin. */
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url";
import { openPack, withFaces } from "./data.js"; import { Figure, Tie } from "./figure.js"; import { fitHead, jawOf, paintHead } from "./heads.js"; import { mixShape } from "./mixed.js"; import { rollDown } from "./nape.js"; import { Color, Vector3, Vector4 } from "three";
const dir = fileURLToPath(new URL("../../../../public/scene-maker/assets/people/", import.meta.url)); globalThis.fetch = async (f) => new Response(fs.readFileSync(dir + f));
const data = withFaces(withFaces(await openPack("her.bin"), await openPack("her.faces.bin")), await openPack("her.faces-hand.bin")), S = await openPack("shared.her.bin"), mix = (k) => openPack(`${k}.mix.bin`);
const rowan = { data: await openPack("woman-25-ginger-1.head.bin") }, both = { mixed: true, data: mixShape(S, await mix("woman-25-ginger-1"), { jaw: await mix("woman-25-white-2") }) };
const stand = (head, shape) => { const f = new Figure(data); f.jaw = jawOf(head); f.set(shape); return { f, fit: fitHead(f, head) }; };
const neck = ({ f, fit }) => { let x = 0; for (let i = 0; i < f.n; i++) if (Math.abs(f.pos[i * 3 + 1] - fit.cut - .014) < .003 && Math.abs(f.pos[i * 3]) < .08) x = Math.max(x, f.pos[i * 3]); return x * 2; };
const chin = ({ f, fit }) => fit.lies.chin[1] + f.joints[data.meta.bones.indexOf("head") * 6 + 1] - fit.cut;

test("under a face put together a heavier woman's neck is no wider than suits her jaw, and the slider for it still counts", () => {
  const jaw = jawOf(both), at = (shape) => neck(stand(both, shape)); assert.ok(jaw.wide > .08 && jaw.wide < .13, `${jaw.wide}`);
  const was = new Figure(data); was.set({ weight: .4 }); const plain = neck({ f: was, fit: fitHead(was, both) }), now = at({ weight: .4 }); assert.ok(now < plain - .006, `${plain} ${now}`); assert.ok(now / jaw.wide < .92, `${now / jaw.wide}`);
  assert.ok(at({ weight: .4, neck: .6 }) > now + .003); assert.ok(at({ weight: 1 }) > at({ weight: .4 }));
});
test("a head worn as it was made keeps the neck it had on a body of the usual weight; without such a head nothing changes", () => {
  const f = new Figure(data), was = new Figure(data); f.jaw = jawOf(rowan); f.set({}); was.set({}); assert.deepEqual(f.pos, was.pos); f.jaw = null; f.set({ weight: .8 }); was.set({ weight: .8 }); assert.deepEqual(f.pos, was.pos); assert.equal(jawOf({ data: { meta: { who: "him" } } }), null);
});
test("a face put together stands higher, all of it alike, and its neck still reaches the body's all the way round", () => {
  const a = stand({ data: both.data }, {}), b = stand(both, {}); a.f.jaw = b.f.jaw; a.f.set({}); a.fit = fitHead(a.f, { data: both.data }); assert.ok(Math.abs(chin(b) - chin(a) - .009 * b.f.grown) < .001, `${chin(b) - chin(a)}`);
  const low = new Array(12).fill(9); for (let i = 0; i < b.fit.pos.length; i += 3) { const q = Math.floor((Math.atan2(b.fit.pos[i], b.fit.pos[i + 2] - b.fit.z0) / Math.PI + 1) * 6) % 12; low[q] = Math.min(low[q], b.fit.pos[i + 1]); } assert.ok(low.every((v) => v < b.fit.cut + .002), low.join());
});
test("a roll neck ends below the chin and lies round the neck, in one line; a jumper is left as it is", async () => {
  for (const [key, turned] of [["turtleneck", true], ["jumper", false]]) for (const head of [rowan, both]) {
    const s = stand(head, { height: 160 }), d = await openPack(`her.${key}.bin`), tie = new Tie(s.f, d.pos, Float32Array.from(d.tn, (v) => v / 127), d.meta.tie), to = new Float32Array(d.pos.length); tie.move(s.f, d.pos, to); const was = to.slice();
    assert.equal(rollDown(s.fit, to), turned, key); if (!turned) { assert.deepEqual(to, was); continue; }
    const top = new Array(24).fill(-9), far = new Array(24).fill(0); for (let i = 0; i < to.length; i += 3) { const r = Math.hypot(to[i], to[i + 2] - s.fit.z0), q = Math.round((Math.atan2(to[i], to[i + 2] - s.fit.z0) / (2 * Math.PI) + 1) * 24) % 24; if (r < .085 && to[i + 1] > top[q]) { top[q] = to[i + 1]; far[q] = r; } }
    assert.ok(top[0] - s.fit.cut < chin(s) - .012, `${top[0] - s.fit.cut} ${chin(s)}`); for (let q = 0; q < 24; q++) { assert.ok(Math.abs(top[q] - top[(q + 1) % 24]) < .006, `a step in the edge: ${q}`); assert.ok(far[q] < .066, `it stands off: ${q} ${far[q]}`); }
  }
});
test("the skin of a face put together is not paler than her neck; a head worn as it was made keeps its own", () => {
  const paint = (head) => { const u = { brows: { value: 0 }, skinBy: { value: new Vector3() }, neck: { value: new Vector3() }, irisBy: { value: new Vector4() }, made: { value: new Vector4() }, madeLash: { value: 0 }, madeOn: { value: new Vector4() }, lipTone: { value: new Color() }, lidTone: { value: new Color() } }; paintHead({ userData: { u } }, head, {}); return u; }, u = paint(both), t = both.data.meta.tone; assert.ok(t, "it says how light her skin is");
  assert.deepEqual(paint(rowan).skinBy.value.toArray(), [1, 1, 1]); const lit = (v) => .30 * v[0] + .59 * v[1] + .11 * v[2], on = u.skinBy.value.toArray().map((v, i) => t[i] * v / u.neck.value.toArray()[i]); assert.ok(lit(on) < 1.02, `${on}`); assert.ok(on[0] >= on[1], `${on}`);
});
