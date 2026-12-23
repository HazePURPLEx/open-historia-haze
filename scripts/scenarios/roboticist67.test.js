// The scenario Fate: London, Roboticist 6.7, as roboticist-67.mjs makes it out of 6.6.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import JSZip from "jszip";
import { leaderOf, samePerson } from "../../src/runtime/leadersChanged.js";
import { politicalSystemTypeOf } from "../../src/runtime/politicalActors.js";
import { countryView2, mapLayers, provinceView } from "../../src/runtime/regions/index.js";
import { liveWars } from "../../src/runtime/wars.js";
import { skipWarsBlock } from "../../src/runtime/warsTold.js";

const read = async (version) => { const zip = await JSZip.loadAsync(fs.readFileSync(`scenarios/Fate-London-Roboticist-${version}-Scenario.zip`)); return { zip, pack: JSON.parse(await zip.file("scenario.json").async("string")) }; };
const { zip, pack } = await read("6.7"), old = await read("6.6"), { world } = pack.data;

test("it says 6.7 and nothing of it says 6.6", async () => {
  assert.match(JSON.stringify(pack.scenario), /Roboticist 6\.7/);
  assert.doesNotMatch(JSON.stringify(pack.scenario), /6\.6|6-6/);
  for (const name of Object.keys(old.zip.files)) assert.ok(zip.file(name) || zip.files[name], name);
});
test("every country's system is one the game knows, and who runs it is who runs it", () => {
  const actors = world.politicalActors.byPolity, unknown = Object.keys(actors).filter((name) => name !== "JAX" && !politicalSystemTypeOf(actors[name].politicalSystem));
  assert.deepEqual(unknown, []);
  const runs = (name) => leaderOf(world, name).name;
  assert.deepEqual(["Norway", "New Zealand", "Grenada", "Sweden", "United Kingdom", "France", "Germany", "South Africa", "Russia", "China"].map(runs), ["Erna Solberg", "John Key", "Keith Mitchell", "Stefan Löfven", "David Cameron", "François Hollande", "Angela Merkel", "Jacob Zuma", "Vladimir Putin", "Xi Jinping"]);
  // (And nobody else's changed by it, but for how a name is spelt.)
  const was = old.pack.data.world, changed = Object.keys(actors).filter((name) => !samePerson(leaderOf(was, name).name, runs(name)));
  assert.deepEqual(changed.sort(), ["Grenada", "New Zealand", "Norway"]);
});
test("Ireland and Japan vote on the days they really did", () => {
  const next = (country) => world.politicalActors.byPolity[country].government.nextElection, days = (country) => [next(country).earliestDate, next(country).latestDate, next(country).kind];
  assert.deepEqual([days("Ireland"), days("Japan")], [["2016-02-26", "2016-02-26", "legislative"], ["2016-07-10", "2016-07-10", "legislative"]]);
});
test("the wars of January 2016 are on, each with its ground", () => {
  const wars = liveWars(world), areas = new Set(Object.keys(world.regionOwnershipOverrides));
  assert.equal(wars.length, 9);
  for (const war of wars) { assert.ok(war.zones.length, war.title); for (const id of war.zones) assert.ok(areas.has(String(id)), `${war.title}: ${id}`); }
});
test("the map shows those wars, and what they have already done", () => {
  const at = { date: "2016-01-01" }, layer = mapLayers(world, at).find((one) => one.key === "wars"), on = Object.keys(world.regions.kept);
  assert.ok(on.length >= 20, String(on.length));
  for (const id of on) { const seen = provinceView(world, id, at); assert.ok(seen.damage?.value >= 5, id); assert.ok(seen.war, `${id} is a warzone`); assert.ok(layer.value(id), id); }
  assert.match(countryView2(world, "Saudi Arabia", at).war.how, /^Since 26 March 2015\./);
  assert.match(countryView2(world, "Ukraine", at).war.how, /ceasefire/);
  const worst = on.sort((a, b) => world.regions.kept[b].damage - world.regions.kept[a].damage)[0];
  assert.match(worst, /^Syria\|/);
  assert.equal(provinceView(world, "United Kingdom|Yorkshire", at).damage, null);
});
test("a skip is told of the widest of those wars", () => {
  const told = skipWarsBlock(world, world, { from: "2016-01-01", to: "2016-01-08", home: "United Kingdom" });
  for (const title of ["The Syrian civil war", "The war in Yemen"]) assert.ok(told.includes(title), title);
  assert.equal(told.split("\n").filter((line) => line.includes("stands as the story has it")).length, 3);
});

test("each of the words 6.7 would change stands in 6.6 once, and is gone with what says it now in its place", async () => {
  const { WORDS, withWords } = await import("./words-of-67.mjs"), six = JSON.parse(await (await JSZip.loadAsync(fs.readFileSync("scenarios/Fate-London-Roboticist-6.6-Scenario.zip"))).file("scenario.json").async("string"));
  const old = { top: six.scenario.features.worldDirection.priorityRules, world: six.data.world.simulationRules, chat: six.data.world.chatRules }, now = withWords(old);
  for (const { where, now: was, instead } of WORDS) { assert.ok(!now[where].includes(was)); assert.ok(now[where].includes(instead)); }
  assert.ok(now.top.length + now.world.length + now.chat.length < old.top.length + old.world.length + old.chat.length);
});
