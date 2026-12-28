/*! Open Historia — trade, presents, a treaty and news with the Liss: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { fortuneOf } from "../../character.js";
import { settleSpace } from "../program.js";
import { ruleNumber } from "../../rules/numbers.js";
import { TOLD } from "./dials.js";
import { storeAt } from "./economy.js";
import { galaxyPrompt } from "./galaxyAdvisor.js";
import { cheapestTrade, goodsOfTrade, lissOn, lissPresent, lissTold, LISS_TELL, tradeOf, treatyTakes, withLissPresent, withLissTrade, withLissTreaty, withoutLissTreaty } from "./liss.js";
import { COUNT_MOST, lissCount, lissPrompt, lissSaid, PROMPT_MOST } from "./lissTold.js";
import { monthsOn, withKnown } from "./others.js";
import { withOrders } from "./orders.js";
import { ageOf } from "./record.js";
import { spaceLine } from "./spaceLine.js";
import { STARS, worldsRound } from "./stars.js";

const DAY = "2060-01-01", HIM = "Zed Smith", STAR = STARS.find(({ key }) => key !== "sun").key, FAR = worldsRound(STAR)[0].key, when = (date) => ({ date, round: 1 });
const colony = (n, place, people) => ({ id: `colony-${n}`, name: `Home ${n}`, place, site: "", spot: { lng: 0, lat: 0 }, since: "2050-01-01", base: "", run: "", calling: "", own: true, people, plots: ["farm", "power"].map((what, at) => ({ at, what, since: "2051-01-01", on: "2051-06-01" })), next: [], got: 1 });
const world = (more = {}, fortune = 1e12) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune } }, character: { settings: { fortuneStat: "fortune" } },
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { on: DAY, colonies: [colony(1, "mars", 6e4), colony(2, FAR, 9000)], signs: Object.fromEntries(["relic", "signal", "ship", "visit"].map((key, n) => [key, { on: `205${6 + (n > 1)}-0${1 + n}-01`, ...(key === "ship" ? { did: "wait" } : {}) }])), goods: { sun: { people: 1e4, building: 1e4, ships: 1e4 }, [STAR]: { people: 1e5, building: 1e5, ships: 1e5, short: { building: 40 } } }, ...more } },
});
const met = (more, fortune) => withKnown(world(more, fortune), "liss", "met", DAY), REGION = { regions: { 1: { begun: "2055-01-01" } } };
const START = ruleNumber({}, "o-liss-start"), DIALS = { least: 20, more: 1.5, every: 12, everyTreaty: 6, trade: [3, 60], gift: [10, 60], treaty: 5, ended: [-25, 240], present: 5e8 };
const mood = (now, date) => lissOn(now, date).mood, run = (from, start, days, step = days) => { let next = from, at = start; for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = JSON.parse(JSON.stringify(settleSpace(next, HIM, at, to).world)); at = to; } return next; };

test("before they have met there is nothing to do with them", () => {
  const now = world(); assert.equal(lissOn(now, DAY), null); assert.deepEqual(lissTold(now), []);
  for (const done of [withLissTrade(now, HIM, { want: "people", give: "ships" }, when(DAY)), withLissPresent(now, HIM, when(DAY)), withLissTreaty(now, when(DAY)), withoutLissTreaty(now, when(DAY))]) { assert.ok(done.problem); assert.equal(done.world, now); }
});

test("a trade: what he picks comes to his star that is shortest of it, for less of what he gives, and once a year", () => {
  const now = met(), trade = tradeOf(now, "building", "people", DAY); assert.equal(trade.to, STAR); assert.ok(trade.gets >= DIALS.least); assert.equal(trade.gives, Math.ceil(trade.gets / DIALS.more)); assert.equal(trade.price, 0);
  const done = withLissTrade(now, HIM, { want: "building", give: "people" }, when(DAY)); assert.ok(!done.problem, done.problem);
  assert.equal(storeAt(done.world, STAR, DAY).building, 1e5 + trade.gets); assert.equal(storeAt(done.world, "sun", DAY).people, 1e4 - trade.gives); assert.equal(fortuneOf(done.world, HIM), 1e12);
  assert.equal(mood(done.world, DAY), START + DIALS.trade[0]); assert.ok(withLissTrade(done.world, HIM, { want: "building", give: "people" }, when("2060-12-31")).problem);
  assert.ok(!withLissTrade(done.world, HIM, { want: "ships", give: "people" }, when(monthsOn(DAY, DIALS.every))).problem); assert.equal(mood(done.world, monthsOn(DAY, DIALS.trade[1])), START);
  for (const odd of [{ want: "building", give: "building" }, { want: "energy", give: "people" }, {}]) assert.ok(withLissTrade(now, HIM, odd, when(DAY)).problem);
});

test("the page begins with the trade that costs him nothing, for what he is shortest of", () => {
  const some = met({ goods: { sun: { ships: 1e5 }, [STAR]: { people: 1e5, building: 0, ships: 1e5, short: { building: 40 } } } }); assert.deepEqual(cheapestTrade(some, DAY), { want: "building", give: "ships" }); assert.equal(tradeOf(some, "building", "ships", DAY).price, 0);
});

test("what isn't in store comes from the Earth for its price, and with no money there is no trade", () => {
  const goods = { goods: { sun: {}, [STAR]: {} } }, trade = tradeOf(met(goods), "building", "people", DAY); assert.equal(trade.has, 0); assert.ok(trade.price > 0);
  assert.equal(fortuneOf(withLissTrade(met(goods), HIM, { want: "building", give: "people" }, when(DAY)).world, HIM), 1e12 - trade.price); assert.ok(withLissTrade(met(goods, 5), HIM, { want: "building", give: "people" }, when(DAY)).problem);
});

test("a present: its price goes by the regions he holds, once a year, and they remember it for its months", () => {
  assert.equal(lissPresent(met()), DIALS.present); assert.equal(lissPresent(met(REGION)), DIALS.present * 2);
  const done = withLissPresent(met(), HIM, when(DAY)).world; assert.equal(fortuneOf(done, HIM), 1e12 - DIALS.present); assert.equal(mood(done, DAY), START + DIALS.gift[0]); assert.ok(withLissPresent(done, HIM, when("2060-06-01")).problem);
  assert.equal(mood(withLissPresent(done, HIM, when("2061-01-01")).world, "2061-01-01"), START + 2 * DIALS.gift[0]); assert.ok(withLissPresent(met({}, 5), HIM, when(DAY)).problem);
});

test("a treaty takes a region and a friendly mood, doubles the trades, and only he ends it", () => {
  assert.deepEqual(treatyTakes(met(), DAY), { regions: false, mood: false }); assert.ok(withLissTreaty(met(REGION), when(DAY)).problem);
  const friend = withLissPresent(met(REGION), HIM, when(DAY)).world, signed = withLissTreaty(friend, when(DAY)); assert.ok(!signed.problem, signed.problem); assert.equal(mood(signed.world, DAY), START + DIALS.gift[0] + DIALS.treaty); assert.ok(withLissTreaty(signed.world, when(DAY)).problem);
  const traded = withLissTrade(signed.world, HIM, { want: "building", give: "people" }, when(DAY)).world; assert.equal(lissOn(traded, DAY).tradeFrom, monthsOn(DAY, DIALS.everyTreaty));
  const later = run(signed.world, DAY, 4000); assert.equal(lissOn(later, ageOf(later).on).treaty, DAY);
  const ended = withoutLissTreaty(signed.world, when("2060-05-01")).world; assert.equal(lissOn(ended, "2060-05-01").treaty, ""); assert.equal(mood(ended, "2060-05-01"), START + DIALS.gift[0] + DIALS.ended[0]); assert.ok(withoutLissTreaty(ended, when("2060-05-01")).problem);
});

test("they tell him one thing a year, each once, and a skip is the same however it is cut", () => {
  const now = run(met(), DAY, 400); assert.equal(lissTold(now).length, 2); assert.equal(ageOf(now).told.filter(({ what }) => what === "liss").length, 2); assert.equal(lissTold(now)[0].says, LISS_TELL[1]);
  const all = run(met(), DAY, 366 * 12); assert.equal(lissTold(all).length, LISS_TELL.length); assert.equal(run(all, ageOf(all).on, 800).hisSpace.age.others.liss.news.length, LISS_TELL.length);
  const busy = withLissTrade(withLissPresent(met(REGION), HIM, when(DAY)).world, HIM, { want: "building", give: "people" }, when(DAY)).world; assert.deepEqual(run(busy, DAY, 500, 1).hisSpace, run(busy, DAY, 500).hisSpace);
});

test("every number is his on the Rules & AI page: changed, or gone", () => {
  const his = (rules, more) => ({ ...met(more), builtInRules: JSON.stringify(Object.fromEntries(Object.entries(rules).map(([id, said]) => [`o-liss-${id}`, said]))) }), swap = { want: "building", give: "people" };
  const free = his({ "trade-for": "", trade: "", "trade-years": "" }), done = withLissTrade(free, HIM, swap, when(DAY)); assert.equal(tradeOf(free, "building", "people", DAY).gives, 0); assert.equal(mood(done.world, DAY), START); assert.ok(!withLissTrade(done.world, HIM, swap, when(DAY)).problem, "they always will");
  const gift = his({ gift: "2", "gift-region": "3", "gift-mood": "30" }, REGION); assert.equal(lissPresent(gift), 5e6); assert.equal(mood(withLissPresent(gift, HIM, when(DAY)).world, DAY), START + 30); assert.equal(fortuneOf(withLissPresent(his({ gift: "" }), HIM, when(DAY)).world, HIM), 1e12);
  assert.ok(!withLissTreaty(his({ "treaty-regions": "", "treaty-from": "" }), when(DAY)).problem); assert.match(withLissTreaty(his({ "treaty-regions": "3" }, REGION), when(DAY)).problem, /3 regions/);
  assert.equal(lissTold(run(his({ news: "" }), DAY, 900)).length, 0); assert.equal(lissTold(run(his({ "news-every": "" }), DAY, 900)).length, 1); assert.equal(lissTold(run(his({ news: "2", "news-every": "3" }), DAY, 366)).length, 4);
});

test("said to the Advisor or pressed, it comes to the same", () => {
  const name = (key) => goodsOfTrade(met(), DAY).find((one) => one.key === key).name, told = withOrders(met(), HIM, `[SPACE] liss | do: trade | want: ${name("building")} | give: ${name("people")}`, when(DAY)); assert.equal(told.answers[0].done, true, told.answers[0].says);
  assert.deepEqual(told.world.hisSpace, withLissTrade(met(), HIM, { want: "building", give: "people" }, when(DAY)).world.hisSpace);
  assert.equal(withOrders(met(), HIM, "[SPACE] liss | do: present", when(DAY)).answers[0].done, true); assert.equal(withOrders(met(), HIM, "[SPACE] liss | do: sing", when(DAY)).answers[0].done, false); assert.equal(withOrders(world(), HIM, "[SPACE] liss | do: present", when(DAY)).answers[0].done, false);
});

test("switched off, no AI is told a word of them; switched on, only what is so, and never too much", () => {
  const now = run(withLissTrade(withLissPresent(met(REGION), HIM, when(DAY)).world, HIM, { want: "building", give: "people" }, when(DAY)).world, DAY, 60), date = ageOf(now).on; assert.equal(TOLD.liss, false);
  assert.equal(lissCount(now, date), ""); assert.equal(lissPrompt(now, HIM, date), ""); for (const said of [galaxyPrompt(now, HIM, date), spaceLine(now, HIM, { from: DAY, date })]) assert.doesNotMatch(said, /liss/i);
  const count = lissCount(now, date, { on: true }), prompt = lissPrompt(now, HIM, date, { on: true }); assert.ok(count.length <= COUNT_MOST, `${count.length}`); assert.ok(prompt.length <= PROMPT_MOST, `${prompt.length}`); assert.match(prompt, new RegExp(HIM)); assert.match(prompt, new RegExp(`${mood(now, date)} of 100`)); assert.equal(lissPrompt(world(), HIM, DAY, { on: true }), "");
  assert.deepEqual(lissSaid([{ role: "advisor", text: "a" }, { role: "user", text: "b" }, { role: "error", text: "c" }], "d").map(({ role }) => role), ["user", "user"]);
});
