import test from "node:test";
import assert from "node:assert/strict";
import { SETTING_UP, unfinishedBlock, unfinishedIn } from "./settingUp.js";
import { applyVentureOps, fileVentureReply, readVentureLines, settleVentures } from "./ventures.js";

const date = "2016-02-12";

test("an app set up with no launch day gets one, says so, and launches by itself", () => {
  const filed = fileVentureReply({}, "Done.\n[VENTURE] add | name: Z-Tutor | kind: app | stage: building", { date });
  const app = filed.world.ventures.ventures[0];
  assert.deepEqual(app.releases.map(({ what, date: day, status }) => [what, day, status]), [["Launch", "2016-03-13", "planned"]]);
  assert.ok(filed.notes.some((note) => /launch set for 2016-03-13, as no day was given/.test(note)));
  const out = settleVentures(filed.world.ventures, "2016-03-10", "2016-03-20").ventures.ventures[0];
  assert.equal(out.stage, "launched");
  // One given its day keeps it; an idea, and one from before, get none.
  const given = fileVentureReply({}, "[VENTURE] add | name: A | kind: cafe | stage: building\n[VENTURE] release | name: A | what: Opening night | date: 2016-02-20", { date });
  assert.deepEqual(given.world.ventures.ventures[0].releases.map((rel) => rel.date), ["2016-02-20"]);
  assert.equal(fileVentureReply({}, "[VENTURE] add | name: B | kind: app | stage: idea", { date }).world.ventures.ventures[0].releases.length, 0);
  const old = { ventures: applyVentureOps({}, readVentureLines("[VENTURE] add | name: C | kind: app | stage: building"), { date }).ventures };
  assert.equal(fileVentureReply(old, "[VENTURE] update | name: C | quality: 60", { date }).world.ventures.ventures[0].releases.length, 0);
});

test("what stands half set up is named, with the line that fixes it; nothing set up whole is", () => {
  const world = {
    ventures: { ventures: [{ name: "C", kind: "app", stage: "building" }, { name: "D", kind: "app", stage: "idea" }, { name: "E", kind: "app", stage: "closed" }] },
    character: { businesses: [{ name: "Zandarian Corpo", kind: "Holding company" }, { name: "Old Ltd", status: "closed" }], jobs: [{ name: "Tesco", status: "working", started: "2016-02-01" }, { name: "Charity", status: "working", started: "2015-01-01" }] },
    circle: { people: [{ name: "Mo", group: "secret" }, { name: "Ida", group: "people", stage: "dating" }, { name: "Passer-by", group: "people" }] },
    household: { cults: [{ name: "The Roses", ranks: "Bud, Rose" }] },
  };
  const said = unfinishedIn(world, { date }).map(({ name, what }) => `${name}: ${what}`);
  assert.equal(said.length, 7, said.join("\n"));
  assert.match(said[0], /^C: being built with no launch day/);
  assert.match(said.find((line) => line.startsWith("Zandarian")), /location, on a \[CHARACTER\]/);
  assert.match(said.find((line) => line.startsWith("The Roses")), /no rules, duties/);
  assert.ok(!said.some((line) => /^(D|E|Old Ltd|Charity|Passer-by)/.test(line)));
  assert.match(unfinishedBlock(world, { date }), /^\[Half Set Up: Finish These in This Reply\]/);
  assert.equal(unfinishedBlock({}, { date }), "");
  for (const tag of ["venture add", "venture release", "business add", "job add", "item add", "circle add", "cult add", "identity add", "plan add", "turf add"]) assert.ok(SETTING_UP.includes(tag), tag);
});
