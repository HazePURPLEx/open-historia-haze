// The scenario Fate: Rise to Power, as rise-to-power.mjs makes it out of 6.7.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import JSZip from "jszip";
import { fileCharacterReply, normalizeCharacter, powerIsOff } from "../../src/runtime/character.js";
import { formIssues, normalizeStartForm, startFormLines, startFormMessage, startFormProblems, startFormValues, withPlayerName } from "../../src/runtime/startForm.js";
import { findIssuer, isListedOn, withRegistry } from "../../src/runtime/marketRegistry.js";
import { ensureMarket, enterpriseOf, quoteOf } from "../../src/runtime/enterprise.js";
import { rulesForTurn } from "../../src/runtime/ruleSections.js";
import { openVotes } from "../../src/runtime/votes.js";

const read = async (name) => { const zip = await JSZip.loadAsync(fs.readFileSync(`scenarios/${name}`)); return { zip, pack: JSON.parse(await zip.file("scenario.json").async("string")) }; };
const { pack } = await read("Fate-Rise-to-Power-1.2-Scenario.zip"), old = await read("Fate-London-Roboticist-6.7-Scenario.zip"), { world } = pack.data;
const form = withPlayerName(normalizeStartForm(world.startForm), "Zed Smith"), START = "2016-01-01";
const begun = (strength) => fileCharacterReply(structuredClone(world), startFormLines(form, { ...startFormValues(form), strength }).join("\n"), { date: START, player: "Zed Smith" }).world;
const awake = (w) => normalizeCharacter(w.character).powers.filter((power) => !powerIsOff(power)).map((power) => power.name);

test("nothing of it is left from the bridge, the storm or 6.6", () => {
  const { politicalActors: _p, institutions: _i, regionOwnershipOverrides: _r, ...rest } = world, said = JSON.stringify([rest, pack.scenario, pack.data.prompts]);
  for (const gone of [/Waterloo/i, /THE EMPEROR HAS ARRIVED/, /Roboticist [56]\./, /(version|Roboticist|In) 6\.\d/, /\bto jump\b/, /end his life/, /Person, then Group/, /he has no government/]) assert.ok(!gone.test(said), String(gone));
  assert.doesNotMatch(said, /\{\{/);
});
test("the rules are within what he was told, and say nothing twice over the size agreed", () => {
  assert.ok(world.simulationRules.length < 10000, String(world.simulationRules.length));
  assert.ok(world.chatRules.length < 35000, String(world.chatRules.length));
  const plain = rulesForTurn(world.chatRules, { started: true, about: "" }), was = rulesForTurn(old.pack.data.world.chatRules, { started: true, about: "" });
  assert.ok(plain.length < was.length / 1.8, `${plain.length} of ${was.length}`);
  assert.doesNotMatch(plain, /The heating's off/);
  assert.match(rulesForTurn(world.chatRules, { started: false, about: "" }), /The heating's off/);
  // His own words for the women, whole, when one comes up.
  const met = rulesForTurn(world.chatRules, { started: true, about: "Ring Sophie" });
  for (const one of ["SERAPHINA GASKELL", "VALERIA THORNE", "SOPHIE STERLING", "KATYA VORONOVA", "INGRID LINDQVIST", "LIVIA MARCHETTI", "MIRA DRAGOVIĆ"]) assert.ok(met.includes(one), one);
});
test("three strengths, and each wakes what it says", () => {
  assert.deepEqual(formIssues(world.startForm), []);
  const all = normalizeCharacter(world.character).powers.length, ring = awake(begun("ring")), genius = awake(begun("genius")), full = awake(begun("full"));
  // (Three of the bedroom's start off in every one, as in 6.7: he turns them on there.)
  assert.equal(full.length, all - 3);
  assert.equal(ring.length, all - 3 - 7);
  assert.equal(genius.length, all - 3 - 15);
  for (const name of ["Shield", "Lightning", "X-ray Vision", "Null-Gravity Aura", "Past Lives"]) assert.ok(ring.includes(name), name);
  for (const name of ["Absolute Mind", "Gemini Engine", "Master Roboticist", "The Talent Eye", "Magnetism"]) assert.ok(genius.includes(name), name);
  for (const name of ["Shield", "Teleportation", "Lightning"]) assert.ok(!genius.includes(name), name);
});
test("no home country is asked: its story is written for London, and the others ask as they did", () => {
  assert.equal(form.homeSet, true); assert.equal(world.person.home, "United Kingdom");
  assert.equal(normalizeStartForm(old.pack.data.world.startForm).homeSet, undefined);
});
test("the start's own lines: his age, home, money, parents and what they went through", () => {
  const lines = startFormLines(form, { ...startFormValues(form), strength: "full" });
  // His date of birth is asked, filled in as the story has it, for him to change; never under 18 (B-126).
  assert.deepEqual(startFormValues(form), { born: "1997-03-19" });
  assert.equal(lines.filter((line) => /born set/.test(line)).length, 1);
  assert.equal(normalizeCharacter(begun("ring").character).born, "1997-03-19");
  const older = fileCharacterReply(structuredClone(world), startFormLines(form, { strength: "ring", born: "1990-06-02" }).join("\n"), { date: START, player: "Zed Smith" }).world;
  assert.equal(normalizeCharacter(older.character).born, "1990-06-02");
  assert.ok(startFormProblems(form, { strength: "ring", born: "1998-01-02" }).born && !startFormProblems(form, { strength: "ring", born: "1998-01-01" }).born);
  assert.ok(lines.some((line) => /Lorraine Smith/.test(line)) && lines.some((line) => /Martin Smith/.test(line)));
  assert.match(startFormMessage(form, { strength: "ring" }), /^\[NEW LIFE\]/);
});
test("the firm is on the market whatever name he plays under, once, and its boss is his first enemy", () => {
  for (const player of ["Zed Smith", "Ada Holt"]) {
    const open = ensureMarket(structuredClone(world), player, START), enterprise = enterpriseOf(open), firm = findIssuer(enterprise, "Haverstock Pryce");
    assert.equal(enterprise.player, player);
    assert.ok(firm && isListedOn(firm, START));
    const quote = quoteOf(open, "Haverstock Pryce", START);
    assert.ok(quote.tradable && quote.price > 0, JSON.stringify(quote));
    // Gone from the market once somebody has it: never listed again.
    firm.delisted = "2016-03-01";
    withRegistry(enterprise, { date: "2016-04-01", world });
    assert.equal(enterprise.registry.issuers.filter((one) => one.name === "Haverstock Pryce").length, 1);
  }
  const [enemy] = normalizeCharacter(world.character).rivals;
  assert.deepEqual([enemy.name, enemy.status], ["Sir Julian Marchbank", "crossed"]);
  assert.ok(world.circle.people.some((one) => one.name === "Sir Julian Marchbank"));
});
test("what he has at home is there before the AI writes a word", () => {
  const his = normalizeCharacter(world.character).possessions;
  for (const name of ["Passport", "Bank card", "Mobile phone", "Laptop", "Dad's watch", "Half a robot", "Grey jumper"]) assert.ok(his.some((one) => one.name === name), name);
  assert.equal(his.filter((one) => one.wearing && one.category === "Wardrobe").length, 3);
});
test("the game still counts London's Mayor, the referendum and America's president", () => {
  const beats = pack.scenario.features.worldDirection.scriptedEvents, ids = openVotes(world, { date: START, beats }).map((vote) => vote.id);
  for (const id of ["london-mayor-2016", "eu-referendum-2016", "us-president-2016"]) assert.ok(ids.includes(id), id);
});
test("the world, the women and the bedroom are 6.7's", () => {
  const was = old.pack.data.world;
  for (const part of ["politicalActors", "institutions", "powerStatus", "regionOwnershipOverrides", "wars", "regions"]) assert.deepEqual(world[part], was[part], part);
  // (What raised his Scientific reputation raises Trust, which took its place.)
  assert.deepEqual(world.science, JSON.parse(JSON.stringify(was.science).replaceAll("\"scientificReputation\"", "\"reputation\"")));
  // (But for one husband's age, which only held on the first day.)
  assert.deepEqual(world.household.mirrors, JSON.parse(JSON.stringify(was.household.mirrors).replace("\"62, shipping", "\"shipping")));
  assert.deepEqual(world.household.bedroom.practices, was.household.bedroom.practices);
});
test("what the AI is told holds in any year: no husband with a fixed age, no technology of 2016, and he grows older", () => {
  const told = [world.simulationRules, world.chatRules, JSON.stringify(world.circle.people.map((one) => one.partner)), JSON.stringify(world.household.mirrors), JSON.stringify(world.character.powers)].join("\n");
  for (const gone of ["Marchbank, 54", "Harcastle, 62", "2016's technology", "Technology is 2016's", "made in 2016", "holds in 2016", "is 18 and one"]) assert.ok(!told.includes(gone), gone);
  assert.match(world.simulationRules, /is 18 when it begins, and grows older with the years as his records say\. He is one private person, however high he climbs:/);
  assert.match(world.simulationRules, /Technology is the current year's for everyone else, as history brought it\./);
});
test("his things have their places, and nobody he meets is told of the ring", async () => {
  const { presenceCharacterBlock, normalizeCharacter } = await import("../../src/runtime/character.js"), JSZip = (await import("jszip")).default, { readFileSync } = await import("node:fs");
  const zip = await JSZip.loadAsync(readFileSync(new URL("../../scenarios/Fate-Rise-to-Power-1.2-Scenario.zip", import.meta.url))), him = normalizeCharacter(JSON.parse(await zip.file("scenario.json").async("string")).data.world.character);
  const ring = him.possessions.find((item) => item.category === "Artifacts"); assert.equal(ring.place, "fingers"); assert.equal(ring.secret, true);
  const told = presenceCharacterBlock(him, { player: "Tester", date: "2016-01-01" }); assert.match(told, /Wearing: Grey jumper, Dark jeans, Leather boots/); assert.ok(!told.includes(ring.name));
});
test("his bars: ten, his three lives and his Power control, and what the game counts; nothing left that goes by one of the old", async () => {
  const { BARS, hasYourStats, LIVES, POWER_CONTROL, statsAtWork, withYourStatsBegun, counted, barValue } = await import("../../src/runtime/yourStats.js"), { normalizePerson, readPersonLines, advisorPersonBlock, skipPersonBlock } = await import("../../src/runtime/person.js");
  const bars = [...BARS, ...LIVES, POWER_CONTROL], keys = bars.map((bar) => bar.key), person = normalizePerson(world.person);
  assert.deepEqual(person.stats.map((stat) => stat.key), ["fortune", "partners", "wives", "children", ...keys]);
  assert.deepEqual([person.drift, person.values.reputation, person.leads.length], [{}, 50, 20]);
  for (const strength of ["ring", "genius", "full"]) {
    const lines = startFormLines(form, { ...startFormValues(form), strength }).join("\n"), now = withYourStatsBegun(readPersonLines(begun(strength), lines, { date: START, player: "Zed Smith" }).world);
    assert.ok(hasYourStats(now) && statsAtWork(now).on, strength);
    assert.deepEqual(Object.fromEntries(keys.map((key) => [key, now.person.yours.began[key]])), { fitness: 25, intellect: 85, charm: 25, publicProfile: 20, connections: 5, reputation: 50, business: 20, leadership: 10, politicalInfluence: 0, underworld: 0, warlord: 20, architect: 20, paragon: 20, ringControl: 10 }, strength);
    // (Kinetic Engine has his training do twice as much, where it is awake.)
    assert.equal(barValue(counted(now, { what: "training", date: START }).world, "fitness"), strength === "genius" ? 26.3 : 27.67, strength);
  }
  const said = (one, block) => block(one, { player: "Zed Smith" }).length;
  for (const block of [advisorPersonBlock, skipPersonBlock]) assert.ok(said(world, block) < said(old.pack.data.world, block) - 6000, `${said(world, block)} of ${said(old.pack.data.world, block)}`);
});
test("everybody in it is as they are described: a rating of their own, no Looks for a child, none for the player or his parents", async () => {
  const { natureOf } = await import("../../src/runtime/nature/index.js"), { FAMILY, IN_POWER, MAIN } = await import("./rise-to-power/ratings.mjs"), { castOf, COUNTRIES_WITH_A_CAST } = await import("../../src/runtime/inPower/index.js");
  const { start } = world.nature, GENES = ["mind", "looks", "body", "health", "reflexes"], game = { ...world, nature: { ...world.nature, seed: "one" } };
  for (const [name, numbers, life] of [...MAIN, ...FAMILY, ...IN_POWER]) { const one = natureOf(game, name, START); assert.deepEqual(GENES.filter((gene) => one.genes[gene]).map((gene) => one.genes[gene].n), numbers.filter((_, at) => one.genes[GENES[at]]), name); assert.deepEqual([...one.life].sort(), [...life].sort(), name); }
  for (const [name] of [...MAIN, ...FAMILY].filter(([name]) => name !== "Mira Dragović")) assert.ok(natureOf(game, name, START).genes.looks, name);
  for (const name of ["Beatrix Marchbank", "Rufus Marchbank"]) { assert.equal(start[name], undefined); assert.ok(!natureOf(game, name, START).genes.looks, name); }
  // Real people: nothing of their Looks or Health is written, and nothing that says ill of them.
  for (const one of COUNTRIES_WITH_A_CAST.flatMap((country) => castOf(country)).filter((one) => one.real)) { const row = start[one.name]; assert.ok(row && !row.looks && !row.health && row.mind >= 6 && row.life.every((key) => ["ambitious", "brave", "loyal"].includes(key)), one.name); }
  for (const actor of Object.values(world.politicalActors.byPolity)) { const name = actor.leader?.name; if (name && name !== "JAX") assert.ok(start[name]?.life, name); }
  assert.ok(!Object.keys(start).some((name) => /surname|^you$/i.test(name)));
  assert.deepEqual(natureOf({ ...game, nature: { seed: "one" } }, "you", START), natureOf(game, "you", START), "the player's own are as they were");
});
