// The event-intelligence rework (rework-event-intelligence), first change: a time skip recognises his robotics firm,
// the CEO and the AI that run it, lets them act for him, tells the story what the engine settles, and never lets the
// story invent the firm's opening or income. On the Roboticist 5.4.1 save; no AI is called.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { normalizeWorldState } from "./gameState.js";
import { startBusiness } from "./companyDesk.js";
import { enterpriseOf, firmsForecastText, runnerOf } from "./enterprise.js";
import { aisOf, withAi, withNewAi } from "./ais.js";
import { fileCharacterReply, settleCharacterPeriod, skipCharacterBlock } from "./character.js";
import { settleInvestors } from "./investors.js";
import { withPersonStat } from "./person.js";
import { engineRunOf, isEngineRun } from "./engineRun.js";

const FROM = "2016-01-01", TO = "2016-07-01", FIRM = "Northgate Robotics", P = "P1";
let saved = null;
const roboticist = async () => {
  if (!saved) saved = JSON.parse(await (await JSZip.loadAsync(await readFile(new URL("../../scenarios/Fate-London-Roboticist-5.4.1-Scenario.zip", import.meta.url)))).file("scenario.json").async("string")).data;
  return normalizeWorldState(JSON.parse(JSON.stringify(saved.world)));
};
// The playable example: his robotics company, a world-class CEO running it, an advanced AI working for it.
const example = async ({ ceo = true, ai = true } = {}) => {
  let world = await roboticist();
  world = withPersonStat(world, "fortune", 5000000).world;
  world = startBusiness(world, P, FROM, { kind: "robotics", name: FIRM, startingCash: 2000000 }).world;
  if (ceo) {
    const firm = enterpriseOf(world).firms[0];
    firm.executives = [{ id: "exec-ceo", role: "CEO", name: "Helena Brandt", rating: 5, salary: 120000, date: FROM }];
    firm.payday = "2016-01-31";
  }
  if (ai) {
    const made = withNewAi(world.character, { name: "ATLAS", good: "engineering" });
    world.character = withAi(made, aisOf(made).at(-1).id, { tier: "advanced", job: { kind: "company", company: FIRM, what: "designs and runs the robot lines" } });
  }
  return world;
};
const firm = (world) => enterpriseOf(world).firms.find((f) => f.name === FIRM);
const account = (world) => world.character.businesses.find((b) => b.name === FIRM);
const sixMonths = (world) => settleInvestors(world, FROM, TO, { leader: "Zandar" }).world;

test("six months: his CEO and AI launch the firm, sign distribution and produce; with nobody it waits for him", async () => {
  const run = sixMonths(await example());
  assert.equal(firm(run).stage, "launched");
  assert.equal(firm(run).contract, true);
  assert.equal(firm(run).cycles, 5);
  assert.ok(account(run).bank > 9000000, String(account(run).bank));
  assert.equal(account(run).status, "running");
  assert.equal(firm(run).run.operator, "ATLAS");
  const alone = sixMonths(await example({ ceo: false, ai: false }));
  assert.equal(firm(alone).stage, "pilot");
  assert.equal(account(alone).bank, 2000000);
  assert.ok(firm(alone).events.some((ev) => /Launch needs your approval/.test(ev.text)));
  assert.equal(runnerOf(await example({ ceo: false }), firm(await example({ ceo: false }))).name, "ATLAS");
});

test("the skip is told the firm's people and what the game settles, on their dates, and it matches the settlement", async () => {
  const world = await example();
  const told = firmsForecastText(world, { origin: FROM, to: TO });
  assert.match(told, /Helena Brandt \(CEO\)/);
  assert.match(told, /ATLAS \(advanced AI\)/);
  assert.match(told, /2016-01-15: Helena Brandt \(CEO\) approved the launch/);
  // (A tenth more than the 1,900 of a man who has discovered nothing: techAtWork.js.)
  assert.match(told, /5 production runs, 2,090 units delivered/);
  assert.match(told, /never write business update lines for these firms/);
  // What it was told is what then happens: the same account at the end, to the penny.
  const settled = sixMonths(world);
  const closing = Math.round(account(settled).bank).toLocaleString("en-GB");
  assert.match(told, new RegExp(`→ £${closing}`));
  // Nothing was kept by telling it.
  assert.equal(firm(world).stage, "building");
  // Nobody running it: told it waits for him, and nothing launches.
  assert.match(firmsForecastText(await example({ ceo: false, ai: false }), { origin: FROM, to: TO }), /waiting for HIS approval to launch[\s\S]*Nobody runs it for him/);
  // A later segment of a long skip is told its own days only.
  const second = firmsForecastText(world, { origin: FROM, from: "2016-04-01", to: TO });
  assert.doesNotMatch(second, /approved the launch/);
  assert.match(second, /3 production runs, 1,254 units delivered/);
});

test("the skip is never asked to open or pay a business an engine runs, and a story line cannot", async () => {
  const world = await example();
  const run = engineRunOf(world);
  assert.ok(isEngineRun(run, account(world)));
  const sheet = skipCharacterBlock(world.character, { engineRun: run, player: "Zandar", date: FROM, to: TO });
  assert.doesNotMatch(sheet, /Setting up, not open yet[^\n]*Northgate/);
  assert.doesNotMatch(sheet, /No income set yet[^\n]*Northgate/);
  // A business of his own the story may still open.
  const cafe = { ...world, character: { ...world.character, businesses: [...world.character.businesses, { id: "c", name: "Bean There", kind: "Cafe", status: "setting up", income: 0, stake: 100 }] } };
  assert.match(skipCharacterBlock(cafe.character, { engineRun: engineRunOf(cafe), player: "Zandar", date: FROM, to: TO }), /Setting up, not open yet[^\n]*Bean There/);
  // The invented line is refused, said why, and six months pay it nothing.
  const filed = fileCharacterReply(world, ["business update | name: Northgate Robotics | status: open | income: 5000000"], { player: P, date: FROM, public: true });
  assert.equal(account(filed.world).status, "setting up");
  assert.equal(account(filed.world).income, 0);
  assert.ok(filed.notes.some((note) => /its income is set by its production engine/.test(note)));
  assert.equal(account(settleCharacterPeriod(filed.world, P, FROM, TO).world).bank, 2000000);
  // The player's own edit keeps his authority.
  const his = fileCharacterReply(world, ["business update | name: Northgate Robotics | income: 100"], { player: P, date: FROM });
  assert.equal(account(his.world).income, 100);
  // Even an income set before this change is never paid to an engine-run firm.
  const old = { ...world, character: { ...world.character, businesses: world.character.businesses.map((b) => (b.name === FIRM ? { ...b, status: "running", income: 5000000 } : b)) } };
  assert.equal(account(settleCharacterPeriod(old, P, FROM, TO).world).bank, 2000000);
});

test("the live skip carries both: the firms' forecast among the records and the engine-run set on his sheet", async () => {
  const game = await readFile(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  const live = game.slice(game.indexOf("const buildJumpLiveState = async"), game.indexOf("const jumpToolSent = async"));
  assert.match(live, /skipCharacterBlock\(world\.character, \{ fortune: [^\n]*, engineRun: engineRunOf\(world\) \}\);/);
  assert.match(live, /const firms = firmsForecastText\(forecastRecruitment\(world, origin, to\), \{ origin, from, to \}\);\n\s+if \(firms\) blocks\.push\(firms\);/);
});

test("the skip is told this period's research as the game settles it, with the AI that drives it, and nothing is kept", async () => {
  const { researchForecastText } = await import("./skipForecast.js");
  const { settleResearch, normalizeScience } = await import("./science.js");
  const base = await example({ ceo: false, ai: false });
  // No research running: nothing to tell.
  assert.equal(researchForecastText(base, P, { origin: FROM, to: TO }), "");
  const auto = { ...base, science: { ...base.science, settings: { ...normalizeScience(base.science).settings, auto: true } } };
  const made = withNewAi(auto.character, { name: "MINERVA", good: "research" });
  const driven = { ...auto, character: withAi(made, aisOf(made).at(-1).id, { tier: "core", job: { kind: "research" } }) };
  const told = researchForecastText(driven, P, { origin: FROM, to: TO, round: 1 });
  assert.match(told, /MINERVA \(core AI\) works on it/);
  assert.match(told, /never invent other breakthroughs/);
  // Every dated line is a breakthrough the settlement then makes, on that date.
  const settled = settleResearch(structuredClone(driven), P, FROM, TO, { round: 1 }).discovered;
  const lines = [...told.matchAll(/^- (\d{4}-\d{2}-\d{2}): ([^(\n]+?) \(/gm)].map(([, date, name]) => `${date} ${name}`);
  assert.ok(lines.length >= 10);
  for (const line of lines) assert.ok(settled.some((entry) => `${entry.date} ${entry.name}` === line), line);
  assert.match(told, new RegExp(`and ${settled.length - lines.length} more`));
  // The AI is what makes the difference: without it, fewer by the same day.
  const without = settleResearch(structuredClone(auto), P, FROM, TO, { round: 1 }).discovered;
  assert.ok(settled.length > without.length);
  // Telling it kept nothing.
  assert.equal(normalizeScience(driven.science).research.length, 0);
  // Wired into the skip's records beside its science.
  const game = await readFile(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(game, /const research = researchForecastText\(world, playerName, \{ origin, from, to, round: Number\(game\?\.round\) \|\| 0 \}\);\n\s+if \(research\) blocks\.push\(research\);/);
});
