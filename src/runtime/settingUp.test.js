import test from "node:test";
import assert from "node:assert/strict";
import { SETTING_UP, unfinishedBlock, agelessIn, unfinishedIn } from "./settingUp.js";
import { fileVentureReply, settleVentures } from "./ventures.js";

const date = "2016-02-12";

// "Why is the lunch set for 12/03 ffs didnt she want to see it before we launch it" (HazePURPLEx, 2026-12-17): the game
// had picked a day for him.
test("no launch day is ever picked for him: one set up without one is told so, and waits", () => {
  const filed = fileVentureReply({}, "Done.\n[VENTURE] add | name: Z-Tutor | kind: app | stage: building", { date });
  const app = filed.world.ventures.ventures[0];
  assert.deepEqual([app.stage, app.launch, app.releases], ["building", "", []]);
  assert.equal(settleVentures(filed.world.ventures, "2016-03-10", "2016-09-20").ventures.ventures[0].stage, "building");
  assert.match(SETTING_UP, /WHEN IT LAUNCHES IS THE ONE THING YOU NEVER FILL IN/);
});

test("what stands half set up is named, with the line that fixes it; nothing set up whole is", () => {
  const world = {
    ventures: { ventures: [{ name: "C", kind: "app", stage: "building" }, { name: "D", kind: "app", stage: "idea" }, { name: "E", kind: "app", stage: "closed" }] },
    character: { businesses: [{ name: "Zandarian Corpo", kind: "Holding company" }, { name: "Old Ltd", status: "closed" }], jobs: [{ name: "Tesco", status: "working", started: "2016-02-01" }, { name: "Charity", status: "working", started: "2015-01-01" }] },
    circle: { people: [{ name: "Mo", group: "secret" }, { name: "Ida", group: "people", stage: "dating" }, { name: "Passer-by", group: "people" }] },
    household: { cults: [{ name: "The Roses", ranks: "Bud, Rose" }] },
  };
  const said = unfinishedIn(world, { date }).map(({ name, what }) => `${name}: ${what}`);
  assert.equal(said.length, 5, said.join("\n"));
  assert.match(said[0], /^C: nothing says what it is/);
  assert.match(said.find((line) => line.startsWith("Zandarian")), /location, on a \[CHARACTER\]/);
  assert.match(said.find((line) => line.startsWith("The Roses")), /no rules, duties/);
  assert.ok(!said.some((line) => /^(D|E|Old Ltd|Charity|Passer-by)/.test(line)));
  assert.match(unfinishedBlock(world, { date }), /^\[Half Set Up: Finish These in This Reply\]/);
  // Everybody with no age, those he is with first and then the newest: told apart, for an age is never a sensible figure.
  assert.deepEqual(agelessIn(world), ["Ida", "Passer-by", "Mo"]);
  assert.match(unfinishedBlock(world, { date }), /\n\n\[No Age on Their Card\]\nIda, Passer-by, Mo\. Where the story has said or plainly shown/);
  assert.match(unfinishedBlock({ circle: { people: [{ name: "Ida" }] } }, { date }), /^\[No Age on Their Card\]/);
  assert.deepEqual(agelessIn({ circle: { people: [{ name: "Ida", born: "1990" }, { name: "Mo", status: "dead" }, { name: "Jo" }] }, household: { profiles: [{ name: "Jo", age: "31" }] } }), []);
  assert.equal(unfinishedBlock({}, { date }), "");
  for (const tag of ["venture add", "venture release", "business add", "job add", "item add", "circle add", "cult add", "identity add", "plan add", "turf add"]) assert.ok(SETTING_UP.includes(tag), tag);
});
