// Builds scenarios/Fate-London-Roboticist-6.7-Scenario.zip out of 6.6 (docs/integration/the-map/README.md, Claude A's column).
// node scripts/scenarios/roboticist-67.mjs [--words] [--to=<file>]
import fs from "node:fs";
import JSZip from "jszip";
import { samePerson } from "../../src/runtime/leadersChanged.js";
import { peopleAt, provinceAt, tableProvince } from "../../src/runtime/regions/provinces.js";
import { PRESET } from "../../src/SceneMaker/js/page/describe.js";
import { SYSTEMS } from "./systems-of-2016.mjs";
import { warsForWorld } from "./wars-of-2016.mjs";
import { withWords } from "./words-of-67.mjs";

const FROM = "scenarios/Fate-London-Roboticist-6.6-Scenario.zip", TO = process.argv.find((one) => one.startsWith("--to="))?.slice(5) || "scenarios/Fate-London-Roboticist-6.7-Scenario.zip";
const zip = await JSZip.loadAsync(fs.readFileSync(FROM));
const pack = JSON.parse(await zip.file("scenario.json").async("string"));
const regions = JSON.parse(await zip.file("assets/regions.geojson").async("string")).features;
// Its name and number, wherever 6.6 says its own.
const renumber = (value) => JSON.parse(JSON.stringify(value).replaceAll("Roboticist 6.6", "Roboticist 6.7").replaceAll("version 6.6", "version 6.7").replaceAll("roboticist-6-6", "roboticist-6-7"));
pack.scenario = renumber(pack.scenario);
const world = pack.data.world;

// The world's own wars, which 6.6 left to the calendar.
const { wars, damage } = warsForWorld(regions);
world.wars = wars;
// What those wars have already done, by province: as badly hit as its areas are, each by how many live there. (`on`: from the day
// before the first, as every game's own begin on it.)
const hurt = {};
for (const [area, hit] of Object.entries(damage)) (hurt[provinceAt(area)] ??= []).push([hit, peopleAt(area)]);
const kept = Object.fromEntries(Object.entries(hurt).map(([id, rows]) => {
  const all = tableProvince(id).areas.reduce((sum, area) => sum + peopleAt(area) + 1, 0);
  return [id, { damage: Math.max(5, Math.round(rows.reduce((sum, [hit, people]) => sum + hit * (people + 1), 0) / all)) }];
}));
world.regions = { on: "2016-01-01", kept };

// Each country's system by a name the game knows, so that who runs it is who runs it: 6.6 had 62 it does not know ("republic",
// "parliamentary_democracy"), and Norway's card said its King runs the government.
const actors = world.politicalActors.byPolity;
for (const [type, countries] of Object.entries(SYSTEMS)) for (const country of countries) {
  const actor = actors[country];
  if (!actor) throw new Error(`No such country: ${country}`);
  actor.politicalSystem = { ...actor.politicalSystem, type };
}
// (One man under two spellings, "King Salman" and "Salman", is written once.)
for (const actor of Object.values(actors)) {
  const state = actor.government?.headOfState, name = (one) => (typeof one === "string" ? one : one?.name || "");
  if (name(state) && name(actor.leader) && name(state) !== name(actor.leader) && samePerson(name(state), name(actor.leader))) actor.leader = state;
}
for (const country of ["Norway", "New Zealand", "Grenada"]) actors[country].leader = actors[country].government.headOfGovernment;

// Two elections of 2016 that 6.6 gives only the weeks they had to fall in: the day each really was on.
for (const [country, day] of [["Ireland", "2016-02-26"], ["Japan", "2016-07-10"]]) {
  const next = actors[country].government.nextElection;
  if (!(next.earliestDate <= day && day <= next.latestDate)) throw new Error(`${country}: ${day} is outside its weeks`);
  next.earliestDate = next.latestDate = day;
}

// The rules that no longer fit what the game does: only once he has said yes to each (words-of-67.mjs).
if (process.argv.includes("--words")) {
  const direction = pack.scenario.features.worldDirection, said = withWords({ top: direction.priorityRules, world: world.simulationRules, chat: world.chatRules });
  direction.priorityRules = said.top; world.simulationRules = said.world; world.chatRules = said.chat;
}

// His rules, written where he can read, change and delete them (Rules & AI; HazePURPLEx, 2026-12-25: "add the written rules into the senario").
world.makerRules = `${PRESET}\nCan not use real people`;
world.intimacyRules = "Nobody drunk or high\nNo real politicians, or anybody else real";

zip.file("scenario.json", JSON.stringify(pack));
// (Dated by the game's first day, so that the same parts make the same file.)
const date = new Date("2016-01-01T00:00:00Z");
zip.forEach((_, file) => { file.date = date; });
fs.writeFileSync(TO, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 9 } }));
console.log(TO, fs.statSync(TO).size, `${wars.length} wars, ${Object.keys(kept).length} provinces hit`);
