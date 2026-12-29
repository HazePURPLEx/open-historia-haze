import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url"; import { ShaderLib } from "three";
import { WHOLE_HEADS } from "./heads-list.js"; import { canMix, mixOf, wornMix } from "./mixes.js"; import { mixPictures } from "./mixed.js"; import { dress, dressLids, skinMeta } from "./skin.js"; import { SCALES_AT, scaleColours, scalesOff } from "./scales.js"; import { headMaterial } from "./heads.js"; import { skinMaterial } from "./materials.js"; import { hornsOn } from "./horns.js"; import { mixOn, mixesWith, setMix } from "../page/heads.js";

const at = fileURLToPath(new URL("../../../../public/scene-maker/assets/people/", import.meta.url)), SCALY = ["#b9966e", "#4a3828", "#8b6949", "#cfa170"], beast = { key: "woman-40-beast", name: "Beast", who: "her", mixes: true, ears: "bare", scaly: SCALY };   // (there is no such head in the list yet)
const withBeast = (f) => { WHOLE_HEADS.push(beast); try { return f(); } finally { WHOLE_HEADS.pop(); } }, one = (who) => WHOLE_HEADS.find((h) => h.who === who && h.mixes && h.ears === true);

test("the skin of a head that is no human's can go on her and on him, and no human's is offered as one", () => withBeast(() => {
  const her = one("her"), him = one("him"); for (const h of [her, him]) { assert.deepEqual(mixesWith(WHOLE_HEADS, h, "skin").filter((x) => !x.scaly), []); assert.ok(mixesWith(WHOLE_HEADS, h, "skin").includes(beast)); assert.ok(!canMix(h.who, her.key, "skin")); const look = { head: h.key }; setMix(look, h, "skin", beast.key); assert.deepEqual(mixOn(look, h), { skin: beast.key }); setMix(look, h, "skin", her.key); assert.deepEqual(mixOn(look, h), {}); }
  assert.ok(mixesWith(WHOLE_HEADS, him, "nose").every((h) => h !== beast)); assert.equal(mixOf(beast.key, { skin: beast.key }), null); assert.ok(!mixesWith(WHOLE_HEADS, beast, "skin").includes(beast));
}));
test("a head with such a skin is always put together, so that its body can have it too; any other only where something is another's", () => withBeast(() => { assert.deepEqual(wornMix(beast.key, null), {}); assert.equal(wornMix(one("her").key, null), null); assert.equal(wornMix("nobody", null), null); }));
test("with no such head in the list there is no skin to choose", () => { if (!WHOLE_HEADS.some((h) => h.scaly)) assert.deepEqual(mixesWith(WHOLE_HEADS, one("her"), "skin"), []); });
test("whoever is said to have such a skin has its files", () => { assert.ok(fs.existsSync(`${at}scales.webp`)); for (const h of WHOLE_HEADS.filter((x) => x.scaly)) { assert.equal(h.scaly.length, 4); assert.ok(h.mixes); for (const w of ["her", "him"]) assert.ok(fs.existsSync(`${at}${h.key}.skin-${w}.webp`), `${h.key}, on ${w}`); } });

// Pictures of 8 by 8 points of one colour, a mask of the same width (its left half: eyes, nose, mouth; its right half: jaw, eyeball, lips), and a skin of 4 by 4 in three parts, one below the other.
const flat = (w, h, c) => ({ width: w, height: h, data: Uint8ClampedArray.from({ length: w * h * 4 }, (_, i) => c[i % 4]) }), N = 8, face = () => ({ colour: flat(N, N, [200, 150, 130, 255]), slopes: flat(N, N, [120, 130, 140, 255]) });
const mask = (l = [0, 0, 0], r = [0, 0, 0]) => { const m = flat(N, N / 2, [0, 0, 0, 255]); for (let y = 0; y < N / 2; y++) for (let x = 0; x < N; x++) for (let c = 0; c < 3; c++) m.data[(y * N + x) * 4 + c] = (x < N / 2 ? l : r)[c]; return m; };
const hide = (painted = 0) => { const k = flat(4, 12, [140, 100, 70, 255]); k.data.fill(200, 4 * 4 * 4, 8 * 4 * 4); k.data.fill(painted, 8 * 4 * 4); return k; }, TONE = [200, 150, 130].map((v) => (v / 255) ** 2.2), point = (p, o = 0) => [...p.data.slice(o, o + 4)];
test("a face takes the colours of the skin, lit as its own is, and where the scales stand out goes along", () => {
  const f = face(), dark = [100, 75, 65]; for (let c = 0; c < 3; c++) f.colour.data[c] = dark[c]; dress(f, hide(), mask(), TONE); assert.deepEqual(point(f.colour, 40), [140, 100, 70, 255]); const [r, g, b] = point(f.colour); assert.ok(r < 80 && Math.abs(r / g - 1.4) < .05 && g > b, "a shadow stays one"); assert.deepEqual(point(f.slopes, 40), [120, 130, 140, 200]);
});
test("eyeballs stay as they are, without scales, and lips keep most of their own", () => {
  const e = face(); e.colour.data.set([230, 228, 225], 40); dress(e, hide(), mask([0, 0, 0], [0, 255, 0]), TONE); assert.deepEqual(point(e.colour, 40), [230, 228, 225, 255]); assert.equal(point(e.slopes, 40)[3], 0);
  const l = face(); l.colour.data.set([190, 80, 80, 255], 40); const bare = face(); bare.colour.data.set([190, 80, 80, 255], 40); dress(l, hide(), mask([0, 0, 0], [0, 0, 255]), TONE); dress(bare, hide(), mask(), TONE); assert.ok(l.colour.data[40] / l.colour.data[41] > bare.colour.data[40] / bare.colour.data[41] * 1.2); assert.ok(l.slopes.data[43] < 40);
});
test("on the head it comes from it stays as it was painted, and only what was filled in is made anew", () => {
  const own = face(); dress(own, hide(255), mask(), TONE, { same: true }); assert.deepEqual(point(own.colour, 40), [200, 150, 130, 255]); const filled = face(); dress(filled, hide(0), mask(), TONE, { same: true }); assert.deepEqual(point(filled.colour, 40), [140, 100, 70, 255]); assert.ok(own.slopes.data[43] < filled.slopes.data[43]);
});
test("of a head that gives one feature only that is touched; and a pale muzzle is held back on another's face", () => {
  const f = face(); dress(f, hide(), mask(), TONE, { parts: [1] }); assert.deepEqual(point(f.colour, 40), [200, 150, 130, 255]); assert.equal(f.slopes.data[43], 255); dress(f, hide(), mask([0, 255, 0]), TONE, { parts: [1] }); assert.deepEqual(point(f.colour, 40), [140, 100, 70, 255]);
  const m = face(); dress(m, hide(255), mask([0, 0, 255]), TONE, { same: true, parts: [2] }); const [r] = point(m.colour, 40); assert.ok(r > 140 && r < 185, `${r}`);
});
test("where two features in one skin meet, how far the scales stand out goes over evenly", () => {
  const a = face(), b = face(); for (let i = 3; i < a.slopes.data.length; i += 4) { a.slopes.data[i] = 100; b.slopes.data[i] = 200; } const LIN = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2), part = { part: 1, by: [LIN, LIN, LIN], lips: null, scales: 0, colour: b.colour.data, slopes: b.slopes.data }, go = (more) => { const base = { colour: a.colour.data.slice(), slopes: a.slopes.data.slice(), scales: 0 }; for (const _ of mixPictures(N, base, mask([0, 128, 0]).data, [{ ...part, ...more }])); return base.slopes[43]; };
  assert.ok(Math.abs(go({ four: true }) - 150) < 3); assert.equal(go({}), 100);
});
test("shut lids and horns go with it", () => {
  const lids = dressLids(Uint8Array.from([200, 150, 130, 90]), TONE, [.3, .15, .06]); assert.equal(lids[3], 90); assert.ok(Math.abs(lids[0] - 255 * .3 ** (1 / 2.2)) < 2);
  const base = face(), horn = { colour: flat(N, 2, [9, 9, 9, 255]), slopes: flat(N, 2, [9, 9, 9, 255]) }; hornsOn({ meta: { row: 6 } }, base, horn); assert.equal(base.slopes.data.at(-1), 255); hornsOn({ meta: { row: 6 } }, { ...base, scaly: SCALY }, horn); assert.equal(base.slopes.data.at(-1), 115); assert.equal(base.slopes.data[3], 255);
});
test("the scales of the body are dyed as the face is", () => {
  const u = scalesOff(), meta = skinMeta({ who: "her" }, SCALY), hex = () => u.scaleC.value.map((c) => `#${c.getHexString()}`); assert.equal(meta.skin, SCALY[0]); scaleColours(u, meta, [1, 1, 1]); assert.deepEqual(hex(), SCALY.slice(1)); scaleColours(u, meta, [.2, .6, .3]); const [r, g, b] = u.scaleC.value[1].toArray(); assert.ok(g > r && g > b); assert.ok(u.scaleC.value[0].g < g && g < u.scaleC.value[2].g);
});
test("face and body draw the same scales, off unless somebody has them", () => {
  const data = { meta: { corner: [.8, -2], skin: "#d8a893", at: { lips: [0, -2, 3] } }, shut: new Uint8Array(64 * 88 * 4), ring: new Uint8Array(96), lips: new Uint8Array(4) }, body = skinMaterial({ a: null, b: null, c: null, m: null, d: null, e: null, f: null }), { scaled, scaleMap, scaleC } = body.userData.u; assert.equal(scaled.value, 0);
  for (const m of [headMaterial({ data, map: null, slopes: null }, { scaled, scaleMap, scaleC }), body]) { const s = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader }; m.onBeforeCompile(s); for (const [k, v] of Object.entries({ scaled, scaleMap, scaleC })) assert.equal(s.uniforms[k], v, k); assert.ok(s.fragmentShader.includes(SCALES_AT)); assert.match(s.vertexShader, /vFaces ?= ?normal;/); const f = s.fragmentShader.replace(SCALES_AT, ""); for (const use of ["scalesAt(", "scalesTurn(", "scalesDull("]) { const i = f.indexOf(use); assert.ok(i > 0, use); assert.match(f.slice(Math.max(0, f.lastIndexOf("\n", i) - 1), i), /if ?\(scaled ?> ?0\.|much/); } }
});
