// "Known": someone he knows who is not in touch with him, between met and talking (circle.js STAGES). Invented people.
import test from "node:test";
import assert from "node:assert/strict";
import { STAGES, fileCircleReply, fileCircleSkipLines, findPerson, normalizeCircle, stageNamed } from "./circle.js";
import { syncPeople } from "./people.js";

test("known stands between met and talking, and is no romance", async () => {
  assert.deepEqual(STAGES.slice(0, 3), ["met", "known", "talking"]);
  const { ROMANTIC_STAGES } = await import("./circle.js");
  assert.equal(ROMANTIC_STAGES.includes("known"), false);
  assert.equal(stageNamed("known"), "known");
});

test("the Advisor or a skip can file someone as known, and the card keeps it", () => {
  const filed = fileCircleReply({ circle: { people: [] } }, "[CIRCLE] add | name: Imogen Hale | group: people | role: neighbour | stage: known", { date: "2016-03-01" });
  const card = findPerson(filed.world.circle, "Imogen Hale");
  assert.equal(card.stage, "known");
  assert.deepEqual(card.stages, [{ stage: "known", date: "2016-03-01" }]);
  const skipped = fileCircleSkipLines(filed.world, ["circle update | name: Imogen Hale | stage: met"], { date: "2016-03-09" });
  assert.equal(findPerson(skipped.world.circle, "Imogen Hale").stage, "met", "a skip moves it like any stage");
});

test("someone known who starts texting him moves on to talking, once", () => {
  const world = {
    circle: { people: [{ id: "p1", name: "Imogen Hale", group: "people", stage: "known", status: "active", stages: [{ stage: "known", date: "2016-03-01" }] }] },
    phone: { threads: [{ author: "Imogen Hale", messages: [{ from: "player", text: "Hi", date: "2016-03-05" }, { from: "them", text: "Hello", date: "2016-03-05" }] }] },
  };
  const card = normalizeCircle(syncPeople(world, { date: "2016-03-05" }).circle).people[0];
  assert.equal(card.stage, "talking");
  const quiet = { circle: world.circle };
  assert.equal(normalizeCircle(syncPeople(quiet, { date: "2016-03-05" }).circle).people[0].stage, "known", "no texts: still known");
});
