import test from "node:test";
import assert from "node:assert/strict";
import { asksTonight, detailOfBeat, keptTonight, ledgerText, practicesFor } from "./sceneLedger.js";
import { normalizeBedroom } from "./bedroom.js";
import { beatFromAnswer, newScene, nightByLabel, sceneNightReport, withSceneBeat } from "./scene.js";
import { normalizeForms } from "./threeFormsRecords.js";

const bedroom = normalizeBedroom({ labels: "Sex, Oral (him)", practices: [{ name: "Doggy", label: "Sex" }, { name: "Blowjob", label: "Oral (him)" }, { name: "On her back", finish: true }] });

test("positions by how many women are there: their own first, else the usual ones", () => {
  assert.deepEqual(practicesFor(bedroom, 1).map((one) => one.name), ["Doggy", "Blowjob", "On her back"]);
  const two = practicesFor(bedroom, 2).map((one) => one.name);
  assert.ok(two.includes("The Women Together") && two.includes("Stacked") && !two.includes("Daisy Chain"));
  assert.ok(practicesFor(bedroom, 3).some((one) => one.name === "Daisy Chain"));
  const own = normalizeBedroom({ practices: [{ name: "Doggy" }, { name: "His own", women: 2 }] });
  assert.deepEqual(practicesFor(own, 1).map((one) => one.name), ["Doggy"]);
  assert.deepEqual(practicesFor(own, 3).map((one) => one.name), ["Doggy", "His own"]);
});

test("a group position counts under its label, for each of them", () => {
  let scene = newScene({ with: ["Daisy Holt", "Ida Lane"], date: "2016-02-01" });
  scene = withSceneBeat(scene, beatFromAnswer(scene, { text: "x", him: 50, women: [], acts: ["Stacked"], came: ["Ida Lane"], choices: [] }));
  assert.deepEqual(nightByLabel(scene, { bedroom }), [{ label: "Sex", count: 1 }, { label: "Oral (him)", count: 0 }]);
  assert.match(sceneNightReport(scene, { bedroom }), /Ida Lane: lover[\s\S]*Acts: Sex 1, Oral \(him\) 0, orgasm 1/);
});

test("a piercing comes up only where it is felt, a new one as a moment, and never twice a night", () => {
  const forms = normalizeForms([{ id: "t", kind: "piercing", name: "Daisy Holt", what: "tongue", status: "done", date: "2016-01-20" }, { id: "c", kind: "photo", name: "Daisy Holt", what: "claim", status: "agreed" }, { id: "n", kind: "piercing", name: "Daisy Holt", what: "nipples", status: "asked" }]);
  let scene = newScene({ with: ["Daisy Holt"], date: "2016-02-01" });
  scene = withSceneBeat(scene, beatFromAnswer(scene, { text: "They kiss.", acts: ["Doggy"], choices: [] }));
  const last = { "Daisy Holt": "2016-01-10" };
  assert.equal(detailOfBeat(scene, forms, { asked: "Doggy", last }), null, "not felt there");
  const felt = detailOfBeat(scene, forms, { asked: "Blowjob", last });
  assert.equal(felt.id, "t");
  assert.match(felt.line, /stud.*has not seen it on her before tonight/);
  scene = withSceneBeat(scene, beatFromAnswer(scene, { text: "y", acts: ["Blowjob"], choices: [] }, { detail: felt.id }));
  const next = detailOfBeat(scene, forms, { asked: "go on", last, heat: 80 });
  assert.equal(next.id, "c", "the photo she agreed to, once he is close");
  assert.match(next.line, /take it now/);
  assert.equal(detailOfBeat(scene, forms, { asked: "Doggy", last }) && detailOfBeat(scene, forms, { asked: "Doggy", last }).id !== "t", true);
  assert.match(ledgerText(scene, forms, next), /^Something of hers.*\nNothing else she has on her/);
});

test("what the beats settled is kept once each, as the ledger's lines", () => {
  let scene = newScene({ with: ["Daisy Holt"], date: "2016-02-01" });
  const beat = (kept) => { scene = withSceneBeat(scene, beatFromAnswer(scene, { text: "x", choices: [], acts: ["Blowjob"], kept })); };
  beat(["training | name: Daisy Holt | skill: deep"]);
  beat(["[LEDGER] training | name: Daisy Holt | skill: deep | times: 4", "photo | name: Daisy Holt | shot: claim | status: taken | said: Happy now?", "she smiles"]);
  assert.deepEqual(keptTonight(scene), ["[LEDGER] training | name: Daisy Holt | skill: deep", "[LEDGER] photo | name: Daisy Holt | shot: claim | status: taken | said: Happy now?"]);
  const asks = asksTonight([], "Daisy Holt", scene).map((ask) => ask.key);
  assert.deepEqual(asks, ["nude", "during", "video", "deep", "control", "stamina"]);
});
