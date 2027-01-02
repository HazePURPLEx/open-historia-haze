/*! Open Historia — letting go of the people fetched for a place in Space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { createCast, createSharedCast } from "./castOf.js";

const casts = () => { const made = [], load = async (how) => { const one = { how, gone: 0, dispose() { one.gone += 1; } }; made.push(one); await null; return one; }; return { made, load }; }, soon = () => new Promise((go) => { setTimeout(go, 0); });

test("they are fetched once, however many ask, and let go of with their pictures", async () => {
  const { made, load } = casts(), cast = createCast("/people/", load), [a, b] = await Promise.all([cast.open(), cast.open()]); assert.equal(a, b); assert.equal(made.length, 1); assert.deepEqual(a.how, { base: "/people/", light: false });
  cast.dispose(); await soon(); assert.equal(a.gone, 1); cast.dispose(); await soon(); assert.equal(a.gone, 1);
});
test("whoever leaves while they are still on their way lets go of them when they come", async () => {
  const { made, load } = casts(), cast = createCast("/people/", load); cast.open(); cast.dispose(); await soon(); assert.equal(made[0].gone, 1);
});
test("nobody was asked for: nothing is fetched and nothing goes wrong", async () => { const { made, load } = casts(); createCast("/people/", load).dispose(); await soon(); assert.equal(made.length, 0); });
test("where fetching them failed, the next who asks fetches them again", async () => {
  let many = 0; const cast = createCast("/people/", async () => { many += 1; if (many === 1) throw new Error("no line"); return { dispose() {} }; }); await assert.rejects(cast.open()); await soon(); await cast.open(); assert.equal(many, 2);
});
test("those who share one open it once, and it goes with the last of them", async () => {
  const { made, load } = casts(), all = createSharedCast("/people/", load), a = all.joins(), b = all.joins(); assert.equal(await a.open(), await b.open()); assert.equal(made.length, 1);
  a.dispose(); a.dispose(); await soon(); assert.ok(!made[0].gone); b.dispose(); await soon(); assert.equal(made[0].gone, 1); await all.joins().open(); assert.equal(made.length, 2);
});
