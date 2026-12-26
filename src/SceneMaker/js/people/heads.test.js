import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url"; import { openPack } from "./data.js"; import { Figure } from "./figure.js"; import { WHOLE_HEADS, fitHead, soundHead, underHead } from "./heads.js";
const dir = fileURLToPath(new URL("../../../../public/scene-maker/assets/people/", import.meta.url)); globalThis.fetch = async (f) => new Response(fs.readFileSync(dir + f));
// A head made up here (a ball on a tube, in halves of the distance between the eyes): his own change, this one doesn't.
const made = (who) => { const pos = [], at = (y, r) => { for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; pos.push(Math.sin(a) * r, y, Math.cos(a) * r); } }; for (let y = -4.5; y <= -2.6; y += .1) at(y, 1.9); for (let y = -1.4; y <= 4; y += .3) at(y, 3); return { data: { pos: Float32Array.from(pos), meta: { who, at: { lips: [0, -2, 4], chin: [0, -2.8, 3.6], eye: [1, 0, 3.5], lobe: [2.2, -1.1, .7] } } } }; };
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
