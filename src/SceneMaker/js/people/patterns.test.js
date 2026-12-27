import test from "node:test"; import assert from "node:assert/strict"; import { ShaderLib } from "three"; import { headMaterial } from "./heads.js"; import { HIDE_AT, HIDES } from "./materials.js";
const data = { meta: { corner: [.8, -2], skin: "#d8a893", at: { lips: [0, -2, 3] } }, shut: new Uint8Array(64 * 88 * 4), ring: new Uint8Array(96) }, lips = new Uint8Array(4), hide = { hideKind: { value: 0 }, hideB: { value: 1 }, hideGlow: { value: 2 }, hideSet: { value: 3 } };
const shaders = (d) => { const m = headMaterial({ data: d, map: null, slopes: null }, hide), s = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader }; m.onBeforeCompile(s); return s; };
test("a ready-made head has the pattern of the body's skin: the same sums, the same settings, at the same place on the body", () => {
  for (const d of [data, { ...data, lips }]) { const s = shaders(d); for (const [k, v] of Object.entries(hide)) assert.equal(s.uniforms[k], v, k); assert.ok(s.fragmentShader.includes(HIDE_AT)); assert.ok(s.fragmentShader.includes("hideP=hideAt(vRest)")); assert.ok(s.vertexShader.includes("vRest=position;")); assert.ok(!/\bundefined\b/.test(s.fragmentShader)); }
  assert.equal(HIDES[0], "none");
});
test("with no pattern nothing of it is run: every use asks for one first", () => {
  const f = shaders({ ...data, lips }).fragmentShader.replace(HIDE_AT, ""), uses = [...f.matchAll(/hideP|hideB|hideGlow|hideSet/g)].map((m) => f.lastIndexOf("\n", m.index)); assert.ok(uses.length > 5);
  for (const line of new Set(uses)) { const from = f.lastIndexOf("if(hideKind>0", f.indexOf("hide", line)); assert.ok(from >= 0, f.slice(line, line + 90)); }
});
