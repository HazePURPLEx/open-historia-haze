/** What every whole head has to stand, for the tests head-shape.test.js and its -2, -3 and -4: each takes every fourth head, so that they run side by side (one head takes half a minute). */
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url"; import { openPack, withFaces } from "./data.js"; import { Figure } from "./figure.js"; import { WHOLE_HEADS, fitHead } from "./heads.js"; import { CARRIED } from "./head-shape.js";
const dir = fileURLToPath(new URL("../../../../public/scene-maker/assets/people/", import.meta.url)); globalThis.fetch = async (f) => new Response(fs.readFileSync(dir + f));
const body = async (who) => withFaces(withFaces(await openPack(`${who}.bin`), await openPack(`${who}.faces.bin`)), await openPack(`${who}.faces-hand.bin`));
const PARTS = 4;
export const everyFourth = (part) => {
  for (const [i, h] of WHOLE_HEADS.entries()) if (i % PARTS === part) test(`${h.name}: every slider moves her face where it should, both sides alike, and nothing tears`, async () => {
    const data = await body(h.who), f = new Figure(data), head = { data: await openPack(`${h.key}.head.bin`) }, H = head.data, n = H.pos.length / 3; f.set({}); const plain = fitHead(f, head), at = (p, i) => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    for (let i = 0; i < n; i++) if (!plain.low[i] && plain.pos[i * 3 + 1] > plain.cut + .02) for (let c = i * 3; c < i * 3 + 3; c++) assert.ok(Math.abs(plain.turn[c] - H.nor[c]) < 4, `the light on her face changed: ${c}`); assert.ok(plain.ties.length > 50 && plain.turn.some((v, c) => v !== H.nor[c]), "near the cut it is turned as the body's own skin"); for (const none of [{}, { age: 1, height: 1, noseLength: 0, jaw: NaN }]) { const p = fitHead(f, head, null, none).pos; assert.ok(p.every((v, i) => v === plain.pos[i])); }
    const same = new Map(); for (let i = 0; i < n; i++) { const k = at(H.pos, i).map((v) => Math.round(v * 900)).join(); if (!same.has(k)) same.set(k, []); same.get(k).push(i); }
    for (const key of CARRIED) for (const v of [-1, 1]) {
      const t = fitHead(f, head, null, { [key]: v }); let most = 0, back = 0, left = 0, right = 0; for (let i = 0; i < n; i++) { const d = far(at(t.pos, i), at(plain.pos, i)); assert.ok(d < .03, `${key} ${v}: ${d}`); most = Math.max(most, d); if (H.pos[i * 3 + 2] < -1.2) back = Math.max(back, d); if (H.pos[i * 3] > .1) left = Math.max(left, d); if (H.pos[i * 3] < -.1) right = Math.max(right, d); }
      if (data.meta.ends.some((e) => e.k === key && e.s === v)) assert.ok(most > .0004, `${key} ${v} does nothing: ${most}`); if (h.bald && !["ears", "forehead", "faceWidth"].includes(key)) assert.ok(back < .003, `${key} ${v} moves the back of the head: ${back}`); assert.ok(Math.abs(left - right) < .004, `${key} ${v}: ${left} ${right}`);
      if (v > 0) for (const l of same.values()) for (const i of l) assert.ok(far(at(t.pos, i), at(t.pos, l[0])) < 2e-4 + far(at(plain.pos, i), at(plain.pos, l[0])), `${key}: a seam opened`);
    }
    const wide = fitHead(f, head, null, { lips: 1, chinLength: 1 }); assert.ok(far(wide.lies.chin, plain.lies.chin) > .001);
  });
};
