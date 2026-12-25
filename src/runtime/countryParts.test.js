// The fifteen numbers a country is made of (countryParts.js). Run with: node --test src/runtime/countryParts.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { HEADS, HEAD_KEYS, PARTS, PART_KEYS, figureOf, headOf, inCrisis, jobsFrom, oneDay, partsForHead, startOf, trendsOf, whyOf, withPartMoved, withPartsSet } from "./countryParts.js";

const UK = "United Kingdom";
const from = (start, trends = []) => ({ start, now: { ...start }, lasting: {}, scar: {}, yours: {}, trends });
const britain = () => from(startOf(UK, { support: 42, stability: 80 }), trendsOf(UK));
const run = (sums, days) => { let next = sums; for (let day = 0; day < days; day += 1) next = oneDay(next); return next; };

test("fifteen parts under five headlines, each headline's weights adding to one, each part fed only by parts there are", () => {
  assert.equal(PART_KEYS.length, 15);
  for (const head of HEAD_KEYS) {
    assert.ok(Math.abs(Object.values(HEADS[head]).reduce((a, b) => a + b, 0) - 1) < 1e-9);
    assert.deepEqual(Object.keys(HEADS[head]).sort(), PART_KEYS.filter((part) => PARTS[part].of === head).sort());
  }
  for (const part of PART_KEYS) for (const [fed] of PARTS[part].feeds) assert.ok(PARTS[fed] && fed !== part);
});

test("Britain starts on its real figures, with Support and Stability exactly as the scenario has them", () => {
  const start = startOf(UK, { support: 42, stability: 80 });
  assert.ok(Math.abs(headOf(start, "support") - 42) < 1e-9 && Math.abs(headOf(start, "stability") - 80) < 1e-9);
  assert.deepEqual([start.growth, start.jobs, start.prices, start.money, start.services], [55, 68, 91, 55, 73]);
  assert.equal(figureOf("jobs", start.jobs), "5.3% out of work");
  for (let support = 0; support <= 100; support += 10) for (let stability = 0; stability <= 100; stability += 10) for (const place of [UK, "Narnia"]) {
    const one = startOf(place, { support, stability });
    assert.ok(PART_KEYS.every((part) => one[part] >= 0 && one[part] <= 100), `${place} ${support} ${stability}`);
    assert.ok(Math.abs(headOf(one, "stability") - stability) < 1e-6, `${place} ${support} ${stability}`);
    assert.ok(Math.abs(headOf(one, "support") - support) < 1e-6, `${place} ${support} ${stability}`);
  }
});

test("whatever a country is thrown to, it settles; nothing runs away", () => {
  let seed = 7;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let n = 0; n < 60; n += 1) {
    const start = Object.fromEntries(PART_KEYS.map((part) => [part, random() * 100]));
    const after = run({ ...from(start), now: Object.fromEntries(PART_KEYS.map((part) => [part, random() * 100])) }, 7300);
    for (const part of PART_KEYS) assert.ok(Math.abs(after.now[part] - start[part]) < 1, `${n} ${part}`);
  }
});

test("what happens shows at once, and then fades, heals or lasts", () => {
  const scandal = withPartMoved(britain(), "leader", -10);
  assert.equal(Math.round(headOf(scandal.now, "support")), 35);
  assert.ok(headOf(run(scandal, 180).now, "support") > 41);
  const left = run(britain(), 720).now.growth;
  const heals = run(withPartMoved(britain(), "growth", -20, "heals"), 720).now.growth - left, lasts = run(withPartMoved(britain(), "growth", -20, "lasts"), 720).now.growth - left;
  assert.ok(heals > -10 && heals < -4, `${heals}`);
  assert.ok(lasts < -19, `${lasts}`);
});

test("a crisis is not a bad week, and a country that starts low is not in one", () => {
  assert.equal(inCrisis(withPartMoved(britain(), "leader", -20), "leader"), false, "news alone never makes one");
  assert.equal(inCrisis(withPartsSet(britain(), { leader: 10 }), "leader"), true);
  const low = from({ ...britain().start, leader: 15 });
  assert.equal(inCrisis(low, "leader"), false);
});

test("a headline set to a number is that number, whichever of its parts hits an end", () => {
  for (const head of HEAD_KEYS) for (const value of [0, 3, 50, 90, 100]) {
    const set = withPartsSet(britain(), partsForHead(britain().now, head, value));
    assert.ok(Math.abs(headOf(set.now, head) - value) < 0.01, `${head} ${value}`);
  }
});

test("why a part moved names what fed it, what lasts, what heals and his companies", () => {
  const jobs = jobsFrom(UK, 100000);
  assert.deepEqual([1000, 12000, 100000, 300000, 5000000].map((staff) => Math.round(jobsFrom(UK, staff))), [1, 3, 11, 19, 20]);
  assert.equal(jobsFrom(UK, 500), 0);
  const sums = run({ ...withPartMoved(britain(), "jobs", -6, "lasts"), yours: { jobs } }, 30);
  assert.deepEqual(whyOf(sums, "jobs").map((one) => one.from), ["yours", "lasting"]);
  assert.equal(whyOf(run(sums, 300), "pay")[0].from, "jobs");
});

test("how far a country reaches goes by its size as well as its calm (B-108)", () => {
  const reach = (country, support, stability) => Math.round(headOf(startOf(country, { support, stability }), "influence"));
  // The same calm for every one of them, so that only their size and their figures tell them apart.
  const [russia, japan, albania, nauru] = ["Russia", "Japan", "Albania", "Nauru"].map((country) => reach(country, 50, 67));
  assert.equal(russia, 61);
  assert.ok(japan > russia && russia > albania && albania > nauru, `${japan} ${russia} ${albania} ${nauru}`);
  assert.ok(albania < 45 && reach("North Korea", 50, 87) === 20);
  assert.equal(reach("Nowhere at all", 50, 60), 53, "one nobody counted goes by its calm, as before");
  const steady = startOf("Albania", { support: 41, stability: 67 });
  assert.ok(Math.abs(headOf(steady, "support") - 41) < 0.01 && Math.abs(headOf(steady, "stability") - 67) < 0.01);
});
