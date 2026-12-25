/*! Open Historia — his own bars in the game's sums: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/yourStatsCount.test.js
// Each sum in a game without the new bars, with a bar at 0 and with it at 100: at 0 nothing is less than it was.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fileCharacterReply, normalizeCharacter, settleCharacterPeriod } from "./character.js";
import { fileCircleSkipLines } from "./circle.js";
import { runDays } from "./countryDays.js";
import { askMore, offersComing } from "./investors.js";
import { backersOf, movementsOf, withMovementIn } from "./movements.js";
import { datingLikesLine } from "./phoneTexts.js";
import { powerEffectsOf } from "./powerEffects.js";
import { pressOdds } from "./press.js";
import { boostOf, growthOf, monthlyIncome, normalizeVentures, venturesOwners } from "./ventures.js";
import { weighed, withPush } from "./votes.js";
import { skipWantsText } from "./wants.js";
import { provinceTable } from "./regions/provinces.js";
import { settleNetwork } from "./rostraNetwork.js";
import { daysLeft, settleResearch } from "./science.js";
import { BLACK_MARKET, buyFrom, goodsPrice, SHOP } from "./shop.js";
import { techAtWork, techDoes, techTold } from "./techAtWork.js";
import { buyGround, costOf, fightPlan, hisMen, joinWith } from "./turf/ground.js";
import { hireDealer, tradeMonth } from "./turf/trade.js";
import { landOf } from "./warLand.js";
import { strengthOf } from "./wars.js";
import { atWorkshop, BARS, counted, formOf, LIVES, onForm, POWER_CONTROL, statsAtWork, withYourStatsBegun, yourStatRows } from "./yourStats.js";

const KEYS = [...BARS, ...LIVES, POWER_CONTROL].map((one) => one.key), DAY = "2016-01-01", player = "Me";
const person = (values) => ({ home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", prefix: "£" }, ...yourStatRows()], values: { fortune: 100000, ...Object.fromEntries(KEYS.map((key) => [key, 0])), ...values } });
// The same game three times: without the new bars, with these at 0, and at 100 (or as said).
const old = (more = {}) => ({ character: { settings: { fortuneStat: "fortune" } }, ...more, person: person({}) });
const at = (key, value, more = {}) => withYourStatsBegun({ ...old(more), person: person({ [key]: value }) });
const three = (key, more, sum) => [old(more), at(key, 0, more), at(key, 100, more)].map(sum);
const near = (a, b, why) => assert.ok(Math.abs(a - b) < 0.02 * Math.max(1, Math.abs(b)), `${why || ""} ${a} for ${b}`);

const app = { id: "v1", name: "Pocket", kind: "app", stage: "growing", audience: 5000, staff: 3, quality: 60, price: 2, paying: 10, costs: 400, momentum: "steady", started: "2015-01-01", releases: [], history: [] };
const shop = { ventures: { ventures: [app] } };
const normalizeVenture = (one) => normalizeVentures({ ventures: [one] }).ventures[0];
const boost = (world) => boostOf(normalizeVenture(app), venturesOwners(world, player));

test("Business: his companies grow up to a fifth faster; Leadership: his staff do up to a quarter more; the Architect: a tenth less to run", () => {
  const [was, none, top] = three("business", shop, (world) => growthOf(normalizeVenture(app), 30, { boost: boost(world) }).monthly);
  assert.equal(none, was); assert.ok(top > was * 1.1, `${top} for ${was}`);
  near(boost(at("business", 100, shop)).growth / boost(old(shop)).growth, 1.2);
  near(boost(at("leadership", 100, shop)).capacity / (boost(old(shop)).capacity || 1), 1.25);
  near(boost(at("architect", 100, shop)).costs / boost(old(shop)).costs, 0.9);
  assert.ok(monthlyIncome(normalizeVenture(app), boost(at("architect", 100, shop))) >= monthlyIncome(normalizeVenture(app), boost(old(shop))));
  assert.deepEqual(boost(at("architect", 0, shop)), boost(old(shop)));
  const theirs = normalizeVenture({ ...app, owner: "Somebody Else" });
  assert.deepEqual(boostOf(theirs, venturesOwners(at("business", 100, shop), player)), boostOf(theirs, venturesOwners(old(shop), player)), "only what is his");
});

const firm = { character: { settings: { fortuneStat: "fortune" }, businesses: [{ name: "Pocket Ltd", value: 2000000, stake: 100, account: true, bank: 50000 }] }, deals: { seeking: ["Pocket Ltd"] } };
// (The first month somebody comes: the day and who are the same in all of them.)
const from = Array.from({ length: 24 }, (_, n) => `${2016 + Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, "0")}-01`).find((day) => offersComing(old(firm), day, "2019-01-01").length && offersComing(old(firm), day, "2019-01-01")[0]);
const offer = (world) => offersComing(world, from, "2019-01-01")[0];
test("those who come offer up to twice the money for who he knows, and a quarter more for his head for business", () => {
  const [was, none, top] = three("connections", firm, (world) => offer(world).money);
  assert.equal(none, was); assert.ok(Math.abs(top / was - 2) < 0.08, `${top} for ${was}`); // (a round figure)
  const mid = at("business", 60, firm); assert.ok(Math.abs(offer(mid).money / was - 1.15) < 0.05);
  const best = offer(at("business", 100, firm));
  assert.equal(best.opened, true); assert.ok(best.money > was * 1.25 * 1.07, "they open with the most they had in mind");
  assert.equal(offer(at("connections", 100, firm)).id, offer(old(firm)).id, "never one more of them");
});
test("asked for more, they go up to twice as far for one they trust", () => {
  const open = (world) => { const one = offer(old(firm)); return { ...world, deals: { offers: [one] } }; };
  const most = (world) => { let best = 0; const one = world.deals.offers[0]; for (let by = 1; by < 2.2; by += 0.005) { const now = askMore(world, one.id, one.money * by).deals.offers[0]; if (now.money > one.money) best = by; } return best; };
  const [was, none, top] = three("reputation", firm, (world) => most(open(world)));
  assert.equal(none, was); assert.ok(was > 1.07); near(top - 1, (was - 1) * 2);
  const opened = at("business", 100, firm), all = { ...opened, deals: { offers: [offer(opened)] } };
  assert.equal(most(all), 0, "one who opened with it all has no more");
});
test("a mortgage costs up to a quarter less in interest, and half at level 5; its payment stays", () => {
  const house = { character: { settings: { fortuneStat: "fortune" }, possessions: [{ id: "h", name: "Flat", category: "Properties", value: 300000, owed: 200000, rate: 5, years: 25 }] } };
  const month = (world) => { const done = settleCharacterPeriod(world, player, DAY, "2016-01-31"), [flat] = done.world.character.possessions; return { paid: done.mortgages, interest: flat.owed + done.mortgages - 200000 }; };
  const [was, none, top] = three("reputation", house, month), good = month(at("reputation", 60, house));
  assert.deepEqual(none, was); assert.equal(top.paid, was.paid);
  near(top.interest / was.interest, 0.5); near(good.interest / was.interest, 0.85);
});
test("whoever runs a company for him takes nothing for it at level 5, and anybody else is paid", () => {
  const run = { character: { settings: { fortuneStat: "fortune" }, businesses: [{ name: "Pocket Ltd", value: 1, stake: 100, account: true, bank: 50000, directors: [{ name: "Ann Lee", role: "CEO", salary: 36500 }, { name: "Bo Tate", role: "CFO", salary: 3650 }] }] } };
  const paid = (world) => 50000 - settleCharacterPeriod(world, player, DAY, "2016-01-11").world.character.businesses[0].bank;
  const [was, none, top] = three("leadership", run, paid);
  assert.equal(was, 1100); assert.equal(none, was); assert.equal(top, 100);
});
test("the papers say yes sooner to one who knows people, and one of those who ask him is somebody powerful", () => {
  const [was, none, top] = three("connections", {}, (world) => pressOdds(world, "online"));
  assert.equal(none, was); assert.ok(top > was, `${top} for ${was}`);
  assert.doesNotMatch(skipWantsText({ told: 2, room: 2 }).join(" "), /powerful/); assert.match(skipWantsText({ told: 2, room: 2, powerful: true }).join(" "), /At most 2 may ask .*one of them is somebody powerful/);
});

// --- On the streets and in wars ----------------------------------------------------------------------------------------------
const streets = { character: { cash: 1e9, turf: [], rivals: [], settings: { fortuneStat: "fortune" } } };
test("Fitness: he counts for 5 men up to 15, and a fight is over within a day at level 5", () => {
  assert.deepEqual(three("fitness", streets, (world) => hisMen(world)), [5, 5, 15]);
  assert.deepEqual(three("fitness", streets, (world) => fightPlan(world, { gang: "elmgrove", date: DAY }).days).map((days, at) => (at === 2 ? days : days > 1)), [true, true, 1]);
  assert.ok(fightPlan(at("fitness", 79, streets), { gang: "elmgrove", date: DAY }).days < fightPlan(at("fitness", 0, streets), { gang: "elmgrove", date: DAY }).days);
});
test("Leadership: the men with him count for up to a fifth more", () => {
  const [was, none, top] = three("leadership", streets, (world) => hisMen(joinWith(world, "elmgrove", DAY).world) - 5);
  assert.equal(none, was); near(top / was, 1.2);
});
test("Street name: boroughs, gangs and the black market cost less, dealers sell more, and gangs offer", () => {
  const paid = (target) => (world) => 1e9 - buyGround(world, player, { ...target, date: DAY }).world.character.cash;
  for (const target of [{ gang: "hill-family", area: "sutton" }, { gang: "elmgrove" }]) { const [was, none, top] = three("underworld", streets, paid(target)); assert.equal(none, was); near(top / was, 0.7); }
  assert.deepEqual(three("underworld", streets, (world) => costOf(world, 1000)), [12000, 12000, 8400]);
  const dealer = (world) => { const held = buyGround(world, player, { gang: "hill-family", area: "sutton", date: DAY }).world; return tradeMonth(hireDealer(held, player, { id: "d", area: "sutton", drug: "weed", date: DAY }).world, "sutton"); };
  const [was, none, top] = three("underworld", streets, dealer); assert.equal(none, was); near(top / was, 1.5);
  const [one] = BLACK_MARKET, bought = (goods) => (world) => buyFrom({ ...world, person: { ...world.person, values: { ...world.person.values, fortune: 1e6 } } }, player, { id: goods.id, date: DAY }).paid;
  const [a, b, c] = three("underworld", streets, bought(one)); assert.equal(b, a); near(c / a, 0.75);
  assert.equal(new Set(three("underworld", streets, bought(SHOP[0]))).size, 1, "the shop's prices are the shop's");
  assert.deepEqual(three("underworld", {}, (world) => statsAtWork(world).gangsOffer), [false, false, true]);
});
const square = (x, y, owner) => ({ properties: { id: `${x}-${y}`, name: `${owner} ${x}-${y}`, owner }, geometry: { type: "Polygon", coordinates: [[[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1], [x, y]]] } });
const squares = [0, 1, 2, 3].flatMap((x) => [0, 1].map((y) => square(x, y, x < 2 ? "Big" : "Small"))), land = landOf({ features: squares }, [{ name: "Smallton", lng: 2.5, lat: 0.5, population: 1000, capital: true }, { name: "Bigton", lng: 0.5, lat: 0.5, population: 1000, capital: true }]);
const army = (size) => ({ size, quality: 50, reach: 50, condition: 100, called: 0 });
test("his soldiers fight up to 15% better for the Warlord, and a fifth for how he leads; robots for the first alone", () => {
  const war = (kind) => ({ regionOwnershipOverrides: Object.fromEntries(squares.map(({ properties }) => [properties.id, properties.owner])), forces: { Big: army(100), Small: army(40) },
    wars: [{ id: "w", own: true, title: "The War", sideA: ["My army"], sideB: ["Small"], status: "active", startedDate: DAY, fight: { on: DAY, aims: [{ do: "attack", size: "large" }, { do: "hold", size: "large" }], help: [{ side: 0, by: player, what: "My men", from: "2015-12-01", thousands: 10, condition: 100, his: true, force: { kind, id: "f", name: "My men", count: 10000 } }] } }] });
  const go = (kind) => (world) => strengthOf(world, land, world.wars[0], DAY)[0].go;
  for (const [key, kind, by] of [["warlord", "units", 1.15], ["warlord", "robots", 1.15], ["leadership", "units", 1.2], ["leadership", "robots", 1]]) {
    const [was, none, top] = three(key, war(kind), go(kind));
    assert.ok(was > 0); assert.equal(none, was); near(top / was, by, `${key} ${kind}`);
  }
});

// --- In politics and with people ---------------------------------------------------------------------------------------------
test("Influence: what he does in a vote counts up to half as much again, and a side he backs starts five points up at level 5", () => {
  const vote = { votes: [{ id: "h", race: { kind: "council", country: "United Kingdom", date: "2016-05-05", begun: DAY, title: "Hackney", who: "Me", him: true, sides: [{ name: "Me", start: 50 }, { name: "Other", start: 50 }] }, pushes: [] }] };
  const open = [{ ...vote.votes[0], name: "Hackney", sides: vote.votes[0].race.sides }], row = { vote: "Hackney", side: "Me", size: "medium", what: "A speech" };
  const push = (world, said = {}) => withPush(world, { ...row, ...said }, { date: DAY, open }).world.votes[0].pushes.at(-1).points;
  const [was, none, top] = three("politicalInfluence", vote, (world) => push(world));
  assert.ok(was > 0); assert.equal(none, was); near(top - 5, was * 1.5);
  const strong = at("politicalInfluence", 100, vote), once = withPush(strong, row, { date: DAY, open }).world;
  near(withPush(once, { ...row, what: "A march" }, { date: DAY, open: [{ ...open[0], pushes: once.votes[0].pushes }] }).world.votes[0].pushes.at(-1).points, was * 1.5, "once for each vote");
  const [told] = weighed(strong, [row]); near(push(at("politicalInfluence", 0, vote), told), was * 1.5 + 5, "a skip's own is counted by how he stood as it began");
});
test("his movements grow faster by his Charm and by the Paragon he is", () => {
  const month = (values) => { const world = begunIn({ person: { ...person(values) } }), more = runDays(world, { from: DAY, to: "2016-02-02", beats: [] }).world; return backersOf(movementsOf(more)[0]) - backersOf(movementsOf(world)[0]); };
  const begunIn = (more) => withMovementIn(withYourStatsBegun({ regionOwnershipOverrides: Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from]))), politicalActors: { byPolity: { "United Kingdom": { politicalSystem: { type: "parliamentary_republic" }, parties: [], government: { approval: 38, stability: 79 } } } }, character: { settings: { fortuneStat: "fortune" } }, ...more }), { name: "New Dawn", creed: "Work for everyone", place: "Leeds" }, { date: DAY }).world;
  const plain = month({}); assert.ok(plain > 0);
  near(month({ charm: 100 }) / plain, 1.5); near(month({ paragon: 100 }) / plain, 1.25);
});
test("Charm: up to two in three on the dating app would like him back, and everybody new starts out friendly at level 5", () => {
  assert.match(datingLikesLine(at("charm", 0)), /about 33 in 100 would/); assert.match(datingLikesLine(at("charm", 100)), /about 67 in 100 would/);
  assert.match(datingLikesLine(old()), /about one in three/); assert.match(datingLikesLine(at("charm", 100, { character: { looks: 9 } })), /9 out of 10: about 67 in 100/);
  const met = (line) => (world) => fileCircleSkipLines(world, [line], { date: DAY }).world.circle.people[0].standing || "";
  assert.deepEqual(three("charm", {}, met("circle add | name: Ann Lee | group: people | role: a baker")), ["", "", "warm"]);
  assert.deepEqual(three("charm", {}, met("circle add | name: Bo Tate | group: people | role: a rival | standing: hostile")), ["hostile", "hostile", "hostile"]);
});
test("Fame at level 5: a post that was liked goes round", () => {
  const settle = (carries, how) => settleNetwork({ feed: [{ id: "p1", kind: "player", text: "Hello", round: 1 }], accounts: [{ key: "", name: "Me", followers: 1000, fans: [], fame: 50 }], reactions: [{ post: "p1", how }], round: 2, carries }).rostra.marks.map((one) => one.kind).filter((kind) => kind !== "gain");
  assert.deepEqual([settle(false, "liked"), settle(true, "liked"), settle(true, "quiet")], [[], ["big"], []]);
});

// --- In science and with powers ----------------------------------------------------------------------------------------------
const powers = (effects) => ({ character: { settings: { fortuneStat: "fortune" }, powers: [{ name: "Mend", effects }] } });
test("Intellect: the Workshop is up to 40% faster, and a technology found starts the next in its field a quarter done", () => {
  const [was, none, top] = three("intellect", {}, (world) => atWorkshop(world).workshop); assert.equal(none, was); near(top / was, 1.4);
  const science = { settings: { fields: [{ name: "Body" }, { name: "Mind" }], baseDays: [100] }, tree: [{ name: "One", field: "Body", tier: 1 }, { name: "Two", field: "Body", tier: 1 }, { name: "Three", field: "Mind", tier: 1 }], discoveries: [{ name: "One", field: "Body", tier: 1, date: "2015-12-01" }],
    research: [{ tech: "Two", progress: 0, started: DAY }, { tech: "Three", progress: 0, started: DAY }] };
  const after = (world, to = "2016-01-02") => settleResearch(world, player, DAY, to).world.science.research.map((one) => Math.floor(one.progress / 25));
  assert.deepEqual(three("intellect", { science }, (world) => after(world)), [[0, 0], [0, 0], [1, 0]]);
  const strong = at("intellect", 100, { science }), one = settleResearch(strong, player, DAY, "2016-01-11").world, days = Array.from({ length: 10 }, (_, n) => `2016-01-${String(n + 1).padStart(2, "0")}`);
  const cut = days.reduce((world, day, n) => settleResearch(world, player, day, days[n + 1] || "2016-01-11").world, strong);
  near(cut.science.research[0].progress, one.science.research[0].progress, "once, however the days are cut");
  assert.ok(daysLeft(science, science.research[0], { world: strong, player }) < daysLeft(science, science.research[0], { world: at("intellect", 79, { science }), player }));
});
test("Fitness: his injuries heal up to twice as fast", () => {
  const heals = (world) => normalizeCharacter(fileCharacterReply(world, "[CHARACTER] injury add | what: a broken rib | heals: 2016-02-10", { player, date: DAY }).world.character).health.injuries[0].heals;
  assert.deepEqual(three("fitness", {}, heals), ["2016-02-10", "2016-02-10", "2016-01-21"]);
});
test("Power control: what his powers do is up to half as strong again, and only for a man with powers", () => {
  const does = (world) => powerEffectsOf(world.character, { stronger: statsAtWork(world).powers });
  assert.deepEqual(three("ringControl", powers("learning ×2; stress rises ×0.5"), (world) => does(world).learning), [2, 2, 2.5]);
  near(does(at("ringControl", 100, powers("fitness rises ×0.5"))).rises.fitness, 0.4);
  const trained = (world) => counted(world, { what: "training", date: DAY }).moved[0].after;
  assert.equal(trained(at("ringControl", 0, powers("fitness rises ×2"))), 2.6); assert.equal(trained(at("ringControl", 100, powers("fitness rises ×2"))), 3.25);
  assert.equal(counted(at("fitness", 0, powers("public profile rises ×2")), { stat: "publicProfile", by: 2, date: DAY }).moved[0].after, 4, "by its old name too");
  assert.equal(formOf(onForm(at("ringControl", 0, powers("stress rises ×0.5")), { by: 10, date: DAY }), DAY), 20, "one that eased his Stress");
});
test("what hid him makes his name on the streets, and the black market cheaper", () => {
  const found = { science: { settings: { fields: [{ name: "Shadow", stat: "suspicion" }] }, tree: [{ name: "Digital Ghost", field: "Shadow", tier: 5 }], discoveries: [{ name: "Digital Ghost", field: "Shadow", tier: 5, date: "2015-01-01" }] } }, by = techAtWork(at("underworld", 0, found)).hidden;
  assert.ok(by > 1.4); assert.equal(counted(at("underworld", 0, found), { what: "dealer", date: DAY }).moved[0].after, Math.round(200 * by) / 100);
  const [one] = BLACK_MARKET; assert.equal(goodsPrice(old(found), one), one.price); near(goodsPrice(at("underworld", 0, found), one), one.price / by);
  assert.match(techTold(at("underworld", 0, found)).map((row) => row.words).join("; "), /Street name rises 45% faster, and the black market costs 31% less/);
  assert.match(techTold(old(found)).map((row) => row.words).join("; "), /Suspicion falls/);
  assert.match(techDoes(found.science, found.science.tree[0], { yours: true }).own.join(), /Street name/); assert.match(techDoes(found.science, found.science.tree[0]).own.join(), /suspicion/);
});
