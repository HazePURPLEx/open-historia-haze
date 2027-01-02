/*! Open Historia — tests of prison and the way out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/space/age/prison.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { addGameDays } from "../../gameDates.js";
import { withCrime } from "./crimes.js";
import { cantLeave, fledFrom, heldOn } from "./held.js";
import { wayFor, withHimHome } from "./him.js";
import { priceFor } from "./law.js";
import { withKnown } from "./others.js";
import { guardsOn, longSaid, prisonRules, withArmsBack, withEscape, withTried, withYearsServed } from "./prison.js";
import { pricesOn, withPricePaid } from "./wanted.js";
import { ageOf } from "./record.js";
import { sheetOf } from "./galaxyAdvisor.js";
import { bigFirst } from "./whatHappened.js";

const ME = "Somebody", DAY = "2190-03-04", GUN = { id: "id-g", name: "A rifle", arm: "rifle", wearing: true, place: "back" }, COAT = { id: "id-c", name: "A coat" };
const world = (more = {}) => withKnown({ person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 5 } }, character: { settings: { fortuneStat: "fortune" }, name: ME, possessions: [GUN, COAT] }, circle: { people: [] }, hisSpace: { age: { credits: 1e6 } }, ...more }, "liss", "met", "2190-01-01");
const caught = (now, crime = {}, date = DAY) => withCrime(now, ME, "liss", { step: 3, ended: "caught", killed: 1, ...crime }, { date });

test("caught after killing he goes to prison for years, his weapons into their store, and no day goes by itself", () => {
  const got = caught(world(), { killed: 2 }), held = heldOn(got.world, DAY); assert.equal(got.years, 50); assert.equal(got.days, 0); assert.equal(got.prison, 18263); assert.equal(held.people, "liss"); assert.equal(held.days, 18263); assert.equal(held.killed, 2); assert.deepEqual(held.arms, [GUN]); assert.deepEqual(got.world.character.possessions, [COAT]);
  assert.match(got.says.join(". "), /sentenced to 50 years in prison, 25 for each of the 2 you killed/); assert.equal(heldOn(got.world, "2200-03-04").days, 18263 - 3652);
});
test("only a hurt, or an attack that killed nobody, is no prison", () => { assert.equal(heldOn(caught(world(), { step: 2, killed: 0 }).world, DAY), null); const got = caught(world(), { step: 5, killed: 0, attacked: "docks" }); assert.equal(heldOn(got.world, DAY), null); assert.equal(got.days, 365); });
test("he can't leave, by any button, until he is out", () => { const now = caught(world()).world; assert.match(cantLeave(now, DAY), /in prison/); assert.match(wayFor({ ...now, builtInRules: now.builtInRules }, "moon", DAY).problem, /prison|ship/); assert.ok(withHimHome(now, { date: DAY }).problem); assert.equal(cantLeave(withEscape(now, {}, { date: DAY }).world, DAY), ""); });
test("the store gives his weapons back, once", () => { const got = withArmsBack(caught(world()).world, DAY); assert.deepEqual(got.got, ["A rifle"]); assert.deepEqual(got.world.character.possessions, [COAT, GUN]); assert.deepEqual(withArmsBack(got.world, DAY).got, []); });
test("out: a price for good that no money ends, for everybody who keeps a law, and no pirate", () => {
  const got = withEscape(withKnown(caught(world()).world, "robbers", "met", DAY, "band"), {}, { date: DAY }), late = "2350-01-01"; assert.equal(heldOn(got.world, DAY), null); assert.equal(fledFrom(got.world, "liss").left, 9131);
  for (const party of ["other:liss", "other:hurn"]) assert.ok(priceFor(got.world, party, late), party); assert.equal(priceFor(got.world, "other:robbers", DAY), null); assert.equal(pricesOn(got.world, late)[0].pays.money, 5e7); assert.match(withPricePaid(got.world, ME, "other:liss", { date: DAY }).problem, /no money/); assert.match(ageOf(got.world).told.at(-1).says, /You escaped from prison, with 25 years still to serve/);
});
test("known again: back in with what was left, no fine, and the price is gone", () => {
  const out = withEscape(caught(world()).world, {}, { date: DAY }).world, got = withCrime(out, ME, "liss", { step: 0, ended: "caught" }, { date: "2191-03-04" }); assert.equal(got.fine, 0); assert.equal(got.prison, 9131); assert.equal(heldOn(got.world, "2191-03-04").days, 9131); assert.equal(pricesOn(got.world, "2191-03-04").length, 0);
  assert.equal(withCrime(out, ME, "liss", { step: 0, ended: "away" }, { date: DAY }).world, out);
});
test("caught again after killing more, all of it comes together; after less, what was left alone", () => {
  const out = withEscape(caught(world()).world, {}, { date: DAY }).world, more = caught(out); assert.equal(more.prison, 18262); assert.match(more.says.join(". "), /The 25 years you still had come on top/); assert.equal(heldOn(more.world, DAY).killed, 2);
  const less = caught(out, { step: 1, killed: 0 }); assert.equal(less.prison, 9131); assert.match(less.says.join(". "), /You go back to prison, with 25 years still to serve/);
});
test("a crime he gets away with makes a price that stays higher, and it still stays", () => { const out = withEscape(caught(world()).world, {}, { date: DAY }).world, got = withCrime(out, ME, "liss", { step: 1, ended: "away" }, { date: DAY }); const [one] = pricesOn(got.world, "2400-01-01"); assert.ok(one.stays); assert.equal(one.pays.money, 5e7 + 1e5); });
test("the way he tried by has twice the guards for 30 days", () => { const now = withTried(caught(world()).world, "quiet", { date: DAY }); assert.equal(guardsOn(now, "quiet", DAY), 2); assert.equal(guardsOn(now, "force", DAY), 1); assert.equal(guardsOn(now, "quiet", addGameDays(DAY, 30)), 1); });
test("his years over he is free, with his things and no price", () => { const now = caught(world()).world, end = heldOn(now, DAY).till; assert.equal(withYearsServed(now, "liss", { date: DAY }).free, false); const got = withYearsServed(now, "liss", { date: end }); assert.ok(got.free); assert.deepEqual(got.world.character.possessions, [COAT, GUN]); assert.equal(pricesOn(got.world, end).length, 0); assert.equal(cantLeave(got.world, end), ""); });
test("how long, in words; and the numbers of the place", () => { assert.equal(longSaid(9131), "25 years"); assert.equal(longSaid(90), "3 months"); assert.equal(longSaid(1), "1 day"); assert.deepEqual(prisonRules(world()), { sees: 22, hears: 7, every: 120, away: 26, guards: 3 }); });
test("his own log has every crime, and the galaxy Advisor's AI is sent none of them", () => {
  const sentenced = caught(world(), { killed: 2 }).world, hurt = caught(world(), { step: 2, killed: 0 }).world, away = withCrime(world(), ME, "liss", { step: 3, ended: "away", killed: 1 }, { date: DAY }).world;
  const out = withEscape(sentenced, {}, { date: DAY }).world, back = withCrime(out, ME, "liss", { ended: "caught" }, { date: DAY }).world, served = withYearsServed(sentenced, "liss", { date: addGameDays(DAY, 18263) }).world;
  for (const [now, date] of [[sentenced, DAY], [hurt, DAY], [away, DAY], [out, DAY], [back, DAY], [served, addGameDays(DAY, 18263)]]) {
    const own = bigFirst(now, { to: date }).filter(({ what }) => what === "crime"), sent = sheetOf(now, ME, date); assert.ok(own.length); assert.ok(sent.includes("[The game's count"));
    for (const { says } of own) for (const one of says.split(". ")) assert.ok(!sent.includes(one), one);
    assert.doesNotMatch(sent, /\b(killed|prison|caught|got away|hurt somebody)\b/i);
  }
});
