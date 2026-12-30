/*! Open Historia — what the galaxy Advisor is told, and that nobody else is told of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { askGalaxyAdvisor } from "../../../Game/AI/galaxyAdvisor.js";
import { buildAdvisorHistoryText } from "../../../Game/AI/promptContext.js";
import { CHIEF_ADVISOR_THREAD, GALAXY_THREAD, advisorMessagesFor, replaceAdvisorThread } from "../../advisorThreads.js";
import { buildCampaignLore } from "../../campaignLore.js";
import { withDifficultyPriority } from "../../difficulty.js";
import { withGenerationLimits } from "../../generationLimits.js";
import { latestSceneText } from "../../phoneTexts.js";
import { withSceneRules } from "../../sceneRules.js";
import { spaceTechNamed } from "../places.js";
import { ABOUT_MOST, SAID_MOST, SHEET_MOST, aboutNamed, advisorNamed, galaxyPrompt, rulesFor, saidSent, sheetOf } from "./galaxyAdvisor.js";
import { galaxyOpen } from "./galaxy.js";
import { goodsCount } from "./goodsTold.js";
import { ORDER_NAMES, readOrders } from "./orders.js";
import { STARS, worldsRound } from "./stars.js";
import { TREE } from "./techs.js";

const GOODS = ["sow", "crystals", "chart", "relic", "make", "feast", "fuel"], HIM = "Zed Smith", DAY = "2034-03-02";
const his = (level, age = {}, money = 9e12) => {
  const found = TREE.filter((one) => one.level <= level).map(({ name }) => name);
  return {
    person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" } },
    science: { discoveries: found.filter(spaceTechNamed).map((name) => ({ name, date: "2020-01-01" })) }, circle: { people: [{ id: "person-1", name: "Amara Cole", born: "1996-04-01" }, { id: "person-2", name: "Mia Reed", born: "1995-04-01" }] },
    hisSpace: { on: "2020-01-01", site: { name: "Hackney Pad", lng: -0.05, lat: 51.55, own: true }, bases: [], age: { credits: money / 1000, tree: { found: found.filter((name) => !spaceTechNamed(name)).map((name) => ({ name, on: "2030-01-01" })) }, ...age } },
  };
};
const small = () => his(6, { colonies: [{ id: "c1", name: "Ares", place: "mars", since: "2028-01-01", people: 60000, calling: "factory", plots: [] }, { id: "c2", name: "Haven", place: "p:tau-ceti:3", since: "2033-01-01", people: 900, plots: [] }], fleets: [{ id: "fleet-1", name: "Red Sails", ships: { freighter: 12 }, at: "earth" }], worlds: { mars: { bars: [50, 60, 50, 10] } }, posts: { mars: { run: "person-2", since: "2030-01-01" } } });
const PLACES = ["mars", "moon", "venus", "mercury", "titan", "europa", ...STARS.filter((star) => !star.hidden).flatMap((star) => worldsRound(star.key).map((one) => one.key))].slice(0, 60);
const huge = () => his(10, {
  colonies: PLACES.map((place, n) => ({ id: `c${n}`, name: `A Long Named Colony ${n}`, place, since: "2040-01-01", people: 9e8 / (n + 1), calling: "factory", plots: [{ at: 0, what: "shipyard", since: "2041-01-01", on: "2042-01-01" }] })),
  fleets: Array.from({ length: 24 }, (_, n) => ({ id: `fleet-${n + 1}`, name: `Grand Fleet of the Line ${n + 1}`, ships: { cruiser: 200 + n, scout: 12, freighter: 40, ark: 5 }, at: "earth", lead: "person-1" })),
  regions: Object.fromEntries(Array.from({ length: 300 }, (_, n) => [n + 1, { begun: "2100-01-01" }])),
  posts: Object.fromEntries(PLACES.map((place, n) => [place, { run: n % 2 ? "person-1" : "robots", since: "2101-01-01" }])),
}, 9e15);

test("its rules are short, are for the orders the game knows, and name nobody of themselves", () => {
  const rules = rulesFor("Ida");
  assert.ok(rules.length < 2800, String(rules.length));
  assert.match(rules, /^You are Ida, his Advisor,/); assert.match(rulesFor(), /^You are his Advisor,/);
  assert.doesNotMatch(rules, /JAX|Nova Prime|Vault/);
  // (The factions' order, and that for the Liss, are told of only where they are: dials.js TOLD.)
  assert.deepEqual(readOrders(rules).map((one) => one.order).sort(), ORDER_NAMES.filter((one) => !["faction", "liss"].includes(one) && !GOODS.includes(one)).sort()); assert.deepEqual(readOrders(rulesFor("Ida", { factions: true, goods: true, liss: true })).map((one) => one.order).sort(), [...ORDER_NAMES].sort());
});
test("the count is the game's, and no longer for a very big space age than it has to be", () => {
  const sheet = sheetOf(small(), HIM, DAY);
  assert.match(sheet, /^\[The game's count, 2 March 2034\] He is on the Earth\./); assert.match(sheet, /Ares \(Mars\)/); assert.match(sheet, /Mia Reed/); assert.match(sheet, /Red Sails, 12 Freighters, nothing to do, at the Earth/);
  assert.ok(sheet.length < 900, String(sheet.length));
  const big = sheetOf(huge(), HIM, "2134-03-02");
  assert.ok(big.length <= SHEET_MOST, String(big.length)); assert.match(big, /300 of \d+ regions/); assert.match(big, /A Long Named Colony 0/);
  assert.doesNotMatch(big, /undefined|NaN|null|Infinity|\[object/); assert.doesNotMatch(sheet, /undefined|NaN|null|Infinity|\[object/);
  assert.match(sheetOf({}, HIM, DAY), /Fleets: none\./);
});
test("the tree and the stars aren't sent, only what he names by its name", () => {
  const world = small(), plain = galaxyPrompt(world, HIM, DAY, "How are we doing?", "Ida");
  assert.equal(plain, `${rulesFor("Ida", { goods: true })}\n\n${sheetOf(world, HIM, DAY)}\n${goodsCount(world, DAY)}`);
  const about = aboutNamed(world, HIM, DAY, "When do we get Star Gates, and what's round Proxima Centauri?");
  assert.match(about, /Star Gates: needs /); assert.match(about, /Proxima Centauri: 4\.25 light years/); assert.ok(about.length <= ABOUT_MOST + 30);
  assert.ok(aboutNamed(world, HIM, DAY, [...TREE, ...STARS].map((one) => one.name).join(", ")).length <= ABOUT_MOST + 30);
});
test("nothing hints at the hidden star before the Vault", () => {
  for (const world of [small(), huge()]) { assert.equal(aboutNamed(world, HIM, DAY, "Take me to Nova Prime"), ""); assert.doesNotMatch(galaxyPrompt(world, HIM, DAY, "Nova Prime"), /Nova Prime/); }
});
test("whoever keeps his records speaks, where the game knows them; else his Advisor, by its name", () => {
  const kept = (name, people = []) => ({ household: { settings: { recordsKeeper: name } }, circle: { people: people.map((one) => ({ name: one })) } });
  assert.equal(advisorNamed(kept("Ida", ["Ida"]), "Inner self"), "Ida"); assert.equal(advisorNamed(kept("Velvet"), "Inner self"), "Inner self"); assert.equal(advisorNamed({}, ""), "");
});
test("nothing is put in front of what it is told", () => {
  const world = { ...small(), intimacyRules: "His rules.", canGenerate: "Anything.", cannotGenerate: "Rain." }, taskKey = "galaxyAdvisor", systemPrompt = "Go.";
  assert.equal(withDifficultyPriority({ systemPrompt, taskKey, difficulty: "hard" }).systemPrompt, "Go."); assert.equal(withGenerationLimits({ systemPrompt, taskKey, world }).systemPrompt, "Go."); assert.equal(withSceneRules({ systemPrompt, taskKey, world }).systemPrompt, "Go.");
});
test("one message is one request: its rules, the count, and what the two have said, with what the game made of it", async () => {
  const calls = [], messages = [{ role: "user", text: "Build homes in Haven." }, { role: "advisor", text: "Two homes for Haven.", orders: [{ line: "build | what: homes | where: Haven", done: true, says: "Haven: homes begun." }, { line: "build | what: homes | where: Ares", done: false, says: "There is no room." }], undone: true }];
  const reply = await askGalaxyAdvisor({ world: small(), player: HIM, date: DAY, text: "And now?", messages, name: "Ida", call: async (...args) => { calls.push(args); args[2].__metricsSink.stoppedAtOutputLimit = true; return "All well.\n[SPACE] build | what: ho"; } });
  assert.equal(reply, "All well.", "an order cut off in the middle is none"); assert.equal(calls.length, 1);
  assert.deepEqual(calls[0][1].map((one) => one.role), ["user", "model", "user"]);
  assert.equal(calls[0][1][1].parts[0].text, "Two homes for Haven.\n[SPACE] build | what: homes | where: Haven\n[SPACE] build | what: homes | where: Ares");
  assert.equal(calls[0][1][2].parts[0].text, "(The game, on what he had you do: Haven: homes begun. NOT done: There is no room. He has undone it since.)\nAnd now?");
});
test("a long talk is sent as its last part, and what was done before it", () => {
  const long = Array.from({ length: 30 }, (_, n) => [{ role: "user", text: `Ask ${n}` }, { role: "advisor", text: `Answer ${n}`, orders: [{ line: "x", done: true, says: `Done ${n}.` }] }]).flat(), sent = saidSent(long, "Now?");
  assert.ok(sent.length <= SAID_MOST + 1); assert.equal(sent[0].role, "user"); assert.match(sent[0].parts[0].text, /^\(Done for him earlier: .*Done 21\.\)\nAsk 22$/s); assert.match(sent.at(-1).parts[0].text, /Done 29\.\)\nNow\?$/);
});
test("the Advisor he has, a skip, his phone and the chronicle are told nothing of this chat", () => {
  const chief = [{ id: "a1", role: "user", text: "Morning." }, { id: "a2", role: "advisor", text: "Good morning." }], talk = [{ id: "g1", role: "user", text: "Send the fleet." }, { id: "g2", role: "advisor", text: "It leaves now.", orders: [{ line: "x", done: true, says: "Gone." }], changeId: "change-1" }];
  const all = replaceAdvisorThread(chief, GALAXY_THREAD, talk);
  assert.deepEqual(advisorMessagesFor(all, CHIEF_ADVISOR_THREAD), chief); assert.deepEqual(advisorMessagesFor(all, GALAXY_THREAD), talk.map((one) => ({ ...one, threadId: GALAXY_THREAD })));
  assert.equal(buildAdvisorHistoryText(all), buildAdvisorHistoryText(chief)); assert.equal(latestSceneText(all), latestSceneText(chief));
  const lore = (advisor) => JSON.stringify(buildCampaignLore({ game: { country: "France", gameDate: DAY }, world: {}, events: [], actions: [], chats: [], advisor }, { conversations: true }).advisor ?? null);
  assert.equal(lore(all), lore(chief));
  assert.deepEqual(replaceAdvisorThread(all, GALAXY_THREAD, []), chief);
});
test("it isn't there before his galaxy is open", () => { assert.equal(galaxyOpen({}), false); assert.equal(galaxyOpen(his(6, { colonies: [{ id: "c1", name: "Ares", place: "mars", since: "2028-01-01", people: 60000, plots: [] }] })), false); assert.equal(galaxyOpen(small()), true); });

test("what a fleet brought home of the pirates' loot is not told to it", () => {
  const brought = ". They brought home 3,400 cr for their goods and a rare rail gun", row = { on: "2034-02-20", what: "pirates", id: "sirius", says: `Your fleet took the pirates' base at Sirius. The roads are safe${brought}`, brought };
  const text = sheetOf(his(6, { told: [row] }), HIM, DAY); assert.match(text, /took the pirates' base at Sirius\. The roads are safe/); assert.doesNotMatch(text, /brought home|rail gun/);
});
