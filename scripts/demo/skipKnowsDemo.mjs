// What a six-month time skip knows and does of a robotics company, an advanced AI and a world-class CEO, on the
// Roboticist 5.4.1 save, with no AI call: the record blocks a skip's request is built from (as AI/gameplay.js
// buildJumpLiveState calls them) and six months of the game's own settlement, with and without the CEO and the AI.
//   node scripts/demo/skipKnowsDemo.mjs [--quiet]
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { normalizeWorldState } from "../../src/runtime/gameState.js";
import { startBusiness } from "../../src/runtime/companyDesk.js";
import { enterpriseOf, firmsForecastText } from "../../src/runtime/enterprise.js";
import { engineRunOf } from "../../src/runtime/engineRun.js";
import { fileCharacterReply, settleCharacterPeriod } from "../../src/runtime/character.js";
import { withNewAi, withAi, aisOf } from "../../src/runtime/ais.js";
import { skipCharacterBlock, fortuneOf } from "../../src/runtime/character.js";
import { powersSkipText } from "../../src/runtime/powersInPlay.js";
import { skipVenturesBlock } from "../../src/runtime/ventures.js";
import { skipScienceBlock } from "../../src/runtime/science.js";
import { skipInvestorsBlock, settleInvestors } from "../../src/runtime/investors.js";
import { futureKnowledgeOf } from "../../src/runtime/foresight.js";
import { withPersonStat } from "../../src/runtime/person.js";
import { researchForecastText } from "../../src/runtime/skipForecast.js";
import { normalizeScience, settleResearch } from "../../src/runtime/science.js";

export const PLAYER = "P1";
export const FROM = "2016-01-01";
export const TO = "2016-07-01";
export const FIRM = "Northgate Robotics";

const data = JSON.parse(await (await JSZip.loadAsync(await readFile(new URL("../../scenarios/Fate-London-Roboticist-5.4.1-Scenario.zip", import.meta.url)))).file("scenario.json").async("string")).data;

// The playable example: his robotics company, an advanced AI working for it, a world-class CEO running it.
export const example = ({ ceo = true, ai = true } = {}) => {
  let world = normalizeWorldState(JSON.parse(JSON.stringify(data.world)));
  world.character = { ...world.character, born: "1997-03-19" };
  // Some months on: what he has made by then in his bank (the save starts him on £2,940 of tutoring savings).
  world = withPersonStat(world, "fortune", 5000000).world;
  world = startBusiness(world, PLAYER, FROM, { kind: "robotics", name: FIRM, startingCash: 2000000 }).world;
  if (ceo) {
    const firm = enterpriseOf(world).firms.find((f) => f.name === FIRM);
    firm.executives = [...(firm.executives || []), { id: "exec-ceo", role: "CEO", name: "Helena Brandt", rating: 5, salary: 120000, date: FROM }];
    firm.payday = "2016-01-31";
  }
  if (ai) {
    const made = withNewAi(world.character, { name: "ATLAS", good: "engineering" });
    const id = aisOf(made).at(-1).id;
    world.character = withAi(made, id, { tier: "advanced", job: { kind: "company", company: FIRM, what: "designs and runs the robot lines" } });
  }
  return world;
};

// The record blocks a skip's request carries about him (gameplay.js buildJumpLiveState), joined.
export const skipKnows = (world) => {
  const leader = "Zandar";
  return [
    skipCharacterBlock(world.character, { engineRun: engineRunOf(world), fortune: fortuneOf(world, PLAYER), player: leader, date: FROM, to: TO }),
    firmsForecastText(world, { origin: FROM, to: TO }),
    powersSkipText(world.character, { player: leader, date: FROM }),
    skipVenturesBlock(world.ventures, { player: leader, days: 182 }),
    skipInvestorsBlock(world, { player: leader, from: FROM, since: FROM, to: TO, leader }),
    skipScienceBlock(world.science, { player: PLAYER, round: 1, world }),
  ].filter(Boolean).join("\n\n");
};

const firmOf = (world) => enterpriseOf(world).firms.find((f) => f.name === FIRM);
export const sixMonths = (world) => settleInvestors(world, FROM, TO, { leader: "Zandar" }).world;

if (import.meta.url === `file://${process.argv[1]}`) {
  const quiet = process.argv.includes("--quiet");
  const full = example();
  const told = skipKnows(full);
  const mentions = (word) => (told.includes(word) ? "yes" : "NO");
  console.log("== What the skip's request is told (record blocks)");
  console.log(`  ${told.length} characters; names the firm: ${mentions(FIRM)}; its CEO: ${mentions("Helena Brandt")}; the AI: ${mentions("ATLAS")}; future knowledge known: ${futureKnowledgeOf(full).known ? "yes" : "no"}`);
  if (!quiet) console.log(told.split("\n").filter((line) => /Northgate|Helena|ATLAS|AI|robot|future/i.test(line)).map((line) => `  | ${line.slice(0, 200)}`).join("\n"));
  console.log(`  invites the story to open or pay the firm: ${/Setting up, not open yet[^\n]*Northgate|No income set yet[^\n]*Northgate/.test(told) ? "YES" : "no"}`);
  console.log("\n== A story line that invents the firm's opening and income");
  const line = "business update | name: Northgate Robotics | status: open | income: 5000000";
  const filed = fileCharacterReply(full, [line], { player: PLAYER, date: FROM, public: true });
  const paid = settleCharacterPeriod(filed.world, PLAYER, FROM, TO).world;
  const account = (w) => w.character.businesses.find((b) => b.name === FIRM);
  console.log(`  "${line}"`);
  console.log(`  filed: ${filed.notes.join("; ")}`);
  console.log(`  six months of his sheet: status ${account(paid).status}, income ${account(paid).income}, account £${account(full).bank.toLocaleString()} → £${account(paid).bank.toLocaleString()}`);
  console.log("\n== Six months settled by the game (no model)");
  for (const [label, world] of [["CEO and AI", example()], ["neither", example({ ceo: false, ai: false })]]) {
    const before = firmOf(world);
    const after = firmOf(sixMonths(world));
    void before;
    const settled = sixMonths(world);
    const bank = (w) => Math.round(w.character.businesses.find((b) => b.name === FIRM).bank).toLocaleString();
    console.log(`  ${label}: stage ${before.stage} → ${after.stage}; production runs ${after.cycles || 0}; account £${bank(world)} → £${bank(settled)}`);
    console.log(`    ${(after.events || []).filter((ev) => /approved|contract|Launch needs/.test(ev.text)).map((ev) => `${ev.date} ${ev.text}`).join(" / ")}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log("\n== What the skip is told of his firm (the game's forecast of the period)");
  console.log(firmsForecastText(example(), { origin: FROM, to: TO }).split("\n").slice(2).map((line) => `  ${line}`).join("\n"));
  console.log("\n== His research over the six months, auto-research on (a player setting)");
  const base = example({ ceo: false, ai: false });
  const auto = { ...base, science: { ...base.science, settings: { ...normalizeScience(base.science).settings, auto: true } } };
  const made = withNewAi(auto.character, { name: "MINERVA", good: "research" });
  const driven = { ...auto, character: withAi(made, aisOf(made).at(-1).id, { tier: "core", job: { kind: "research" } }) };
  for (const [label, world] of [["without an AI", auto], ["MINERVA, a Core AI, on research", driven]]) {
    const found = settleResearch(structuredClone(world), PLAYER, FROM, TO, { round: 1 }).discovered;
    console.log(`  ${label}: ${found.length} breakthroughs; the last on ${found.at(-1)?.date} (${found.at(-1)?.name})`);
  }
  console.log("  what the skip is told:");
  console.log(researchForecastText(driven, PLAYER, { origin: FROM, to: TO, round: 1 }).split("\n").slice(2, 8).map((line) => `    ${line}`).join("\n"));
}
