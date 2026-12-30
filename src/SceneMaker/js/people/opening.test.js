import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import { fileURLToPath } from "node:url"; import { JOBS, memoryOf } from "./opened.js"; import { opened } from "./opening.js"; import { Figure, Tie, groundOf } from "./figure.js"; import { fitHead } from "./fit.js"; import { toLay } from "./head-shape.js";
const at = fileURLToPath(new URL("../../../../public/scene-maker/assets/people/", import.meta.url)), count = () => {};
globalThis.fetch = async (url) => { try { return new Response(fs.readFileSync(url)); } catch { return new Response("", { status: 404 }); } };
// (as it comes from the worker: its memory handed over, nothing copied twice)
const over = (made) => { const all = [...memoryOf(made)]; assert.equal(new Set(all).size, all.length); return structuredClone(made, { transfer: all }); };

test("a body comes from the worker whole, with all that is found once for everybody, and works as one opened on the page", async () => {
  for (const who of ["her", "him"]) {
    const mine = await opened(at, count)("body", who, true), data = over(await JOBS.body(at, count, who, true)); assert.ok(data.hands && data.faced && data.grid && data.nape && data.lined);
    const a = new Figure(mine), b = new Figure(data); assert.deepEqual(b.pos, a.pos); assert.equal(groundOf(b), data.grid, "not looked for again"); assert.equal(data.faced.head.length, data.faced.names.length); assert.equal(data.faced.head[0][0].length, data.headV.length * 3); assert.equal(data.faced.lash[0][1].length, data.lashV.length * 3);
    const some = Float32Array.from([.1, 1.2, .1, 0, 1, .12]), out = Float32Array.from([0, 0, 1, 0, 0, 1]); assert.deepEqual(new Tie(b, some, out).ix, new Tie(a, some, out).ix); assert.equal(Boolean(data.more), who === "him", "his beard goes by it");
  }
});

test("what a head's sliders do can be worked out ahead: then nothing of it is left for the page, and the face is the same", async () => {
  const f = new Figure(await JOBS.body(at, count, "him", false)), key = "man-30-black-1", shape = { jaw: -.4, noseLength: .5, lips: .3 }, one = await JOBS.shape(at, count, key), two = await JOBS.shape(at, count, key); assert.equal(one.mouth, true);
  const ends = toLay(f.data, two.data, shape); assert.equal(ends.length, 3); two.data.over = over(await JOBS.laid(at, count, "him", two.data, false, ends, null)); assert.deepEqual(toLay(f.data, two.data, shape), []);
  const a = fitHead(f, one, null, shape), b = fitHead(f, two, null, shape); let most = 0; for (let i = 0; i < a.pos.length; i++) most = Math.max(most, Math.abs(a.pos[i] - b.pos[i])); assert.ok(most < 1e-6, `${most} m`);
  const more = toLay(f.data, two.data, { ...shape, chinLength: .5 }); assert.equal(more.length, 1); const next = await JOBS.laid(at, count, "him", two.data, false, more, { ...two.data.over, fields: null }); assert.deepEqual([...next.fields.keys()], more);
});
