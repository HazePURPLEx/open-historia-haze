// The politics stage of the engine rework (HazePURPLEx, 2026-12-20: "the political system is trash"): records that
// follow the story, and fewer "not recorded" blocks. From the owner's logs of that day: his Fate game's skips guessed
// the political operations' shapes (the guide was cut from life skips) and every guess was refused, where his nation
// game's skips, told the shapes, wrote every one right.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import JSZip from "jszip";
import { normalizeWorldState } from "./gameState.js";
import { peopleInPower } from "./inPower/known.js";
import { officeChangeOps, recordOfficeChange, withOfficeChanges } from "./officeChanges.js";
import { applyPoliticalActorOperation } from "./politicalActorOps.js";
import { settleGeneratedPoliticalEvent, movesSeats } from "../Game/AI/politicalClaimRepair.js";

const world65 = async () => {
  const zip = await JSZip.loadAsync(await readFile(new URL("../../scenarios/Fate-London-Roboticist-6.5-Scenario.zip", import.meta.url)));
  return normalizeWorldState(JSON.parse(await zip.file("scenario.json").async("string")).data.world);
};
const uk = (world) => world.politicalActors.byPolity["United Kingdom"];
const pack = (op, polityKey, args) => ({ op, polityKey, argsJson: JSON.stringify(args) });

test("1. typed office changes become the record's own operations, and May is recorded where the guess was refused", async () => {
  const world = await world65();
  const conservatives = uk(world).parties.find((party) => /Conservative/.test(party.name));
  // What the skip wrote on 4 January: refused, and May never recorded.
  const guessed = { id: "may", date: "2016-01-04", title: "May's Caretaker Ministry Is Sworn In",
    impacts: { politicalActorOps: [pack("set-government", "United Kingdom", { patch: { government: "Caretaker Conservative ministry led by Theresa May", primeMinister: "Theresa May" } })] } };
  assert.match(JSON.stringify(uk(settleGeneratedPoliticalEvent(world, guessed).world).government.headOfGovernment), /Cameron/);
  // The same, typed.
  const typed = { ...guessed, impacts: { officeChanges: [
    { polityKey: "United Kingdom", office: "headOfGovernment", name: "Theresa May" },
    { polityKey: "United Kingdom", office: "partyLeader", name: "Theresa May", party: conservatives.name },
  ] } };
  assert.deepEqual(withOfficeChanges(world, [typed]), []);
  // The answer's compact form, one line an office.
  const lines = { title: "lines", impacts: { officeChanges: `United Kingdom~headOfGovernment~Theresa May\nUnited Kingdom~partyLeader~Theresa May~${conservatives.name}` } };
  assert.deepEqual(withOfficeChanges(world, [lines]), []);
  assert.deepEqual(lines.impacts.politicalActorOps.map((op) => op.op), ["replace-leader", "set-party-leader"]);
  assert.equal(typed.impacts.officeChanges, undefined);
  const settled = settleGeneratedPoliticalEvent(world, typed);
  assert.deepEqual(settled.refused, []);
  const after = uk(settled.world);
  assert.match(JSON.stringify(after.government.headOfGovernment), /Theresa May/);
  assert.match(JSON.stringify(after.parties.find((party) => party.id === conservatives.id).leader), /Theresa May/);
  // Nothing guessed: a party the record has no name for, or an office outside the three, is left out and said.
  const { ops, unresolved } = officeChangeOps(world, [{ polityKey: "United Kingdom", office: "partyLeader", name: "X", party: "The Imaginary Party" },
    { polityKey: "United Kingdom", office: "Prime Minister", name: "X" }]);
  assert.deepEqual([ops.length, unresolved.length], [0, 2]);
});

test("1. life skips are told the exact shape of every political operation, and the typed office line", () => {
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  const lifeBranches = gameplay.match(/if \(life && orders\) \{[\s\S]*?\n {2}if \(calm\)/)[0];
  assert.equal((lifeBranches.match(/POLITICAL_ACTOR_GENERATED_ARG_GUIDANCE/g) || []).length, 2);
  assert.match(gameplay, /const LIFE_LEVER_LINES = Object\.freeze\(\[.*"• officeChanges"/);
  assert.match(gameplay, /"• officeChanges \\"<country's current full name>~<headOfState\|headOfGovernment\|partyLeader>~<who now holds it>~<the party, partyLeader only>~<died, if whoever held it before has died>\\"/);
  const schemas = readFileSync(new URL("../Game/AI/gameplaySchemas.js", import.meta.url), "utf8");
  assert.match(schemas, /officeChanges: \{ type: "string" \}/);
});

test("3. a bad seat count no longer takes the event's leader change with it", async () => {
  const world = await world65();
  // A chamber that adds up: 650 seats, two parties, no vacancies.
  const record = uk(world);
  const [first, second] = record.parties;
  record.government = { ...record.government, legislatureSeats: 650, legislatureVacancies: 0 };
  record.parties = record.parties.map((party) => ({ ...party, seats: party.id === first.id ? 331 : party.id === second.id ? 319 : 0 }));
  const event = { id: "bad-seats", date: "2016-01-04", title: "May sworn in; a miscounted reshuffle",
    impacts: { politicalActorOps: [
      pack("replace-leader", "United Kingdom", { office: "headOfGovernment", leader: { name: "Theresa May" } }),
      // 331 + 400 > 650: the chamber no longer adds up.
      pack("update-party", "United Kingdom", { partyId: second.id, patch: { seats: 400 } }),
    ] } };
  const settled = settleGeneratedPoliticalEvent(world, event);
  assert.match(JSON.stringify(uk(settled.world).government.headOfGovernment), /Theresa May/, "the leader change stands");
  assert.deepEqual(settled.refused.map((row) => row.op), ["update-party"]);
  assert.match(settled.refused[0].reason, /exceed legislature capacity/);
  assert.equal(uk(settled.world).parties.find((party) => party.id === second.id).seats, 319, "the seats are untouched");
  assert.ok(movesSeats(event.impacts.politicalActorOps[1]) && !movesSeats(event.impacts.politicalActorOps[0]));
});

test("2. what a report told and the record missed can be recorded by hand, nothing guessed", async () => {
  const world = await world65();
  const out = recordOfficeChange(world, { polityKey: "United Kingdom", office: "headOfGovernment", name: "Theresa May" });
  assert.equal(out.error, "");
  assert.match(JSON.stringify(uk(out.world).government.headOfGovernment), /Theresa May/);
  assert.match(JSON.stringify(uk(world).government.headOfGovernment), /Cameron/, "the world given is untouched");
  assert.match(recordOfficeChange(world, { polityKey: "United Kingdom", office: "partyLeader", name: "X", party: "Nobody's Party" }).error, /no party "Nobody's Party"/);
  const time = readFileSync(new URL("../Game/GameUI/time.jsx", import.meta.url), "utf8");
  assert.match(time, /event\.politicalOutcomeIncomplete === true && <RecordOfficeChange countries=\{Array\.isArray\(event\.concerns\) \? event\.concerns : \[\]\} date=\{event\.date\} \/>/);
});

test("a change of office can say that whoever held it before has died, and the record keeps it", () => {
  const world = () => ({ politicalActors: { byPolity: { "United Kingdom": { polityKey: "United Kingdom", politicalSystem: { type: "constitutional_monarchy" }, leader: "David Cameron", government: { headOfState: "Queen Elizabeth II", headOfGovernment: "David Cameron" }, parties: [] } } } });
  for (const line of ["United Kingdom~headOfGovernment~Theresa May~~died", "United Kingdom~headOfGovernment~Theresa May~died"]) {
    const before = world(), { ops, unresolved } = officeChangeOps(before, line);
    assert.deepEqual(unresolved, []);
    for (const packed of ops) assert.ok(applyPoliticalActorOperation(before, { ...JSON.parse(packed.argsJson), op: packed.op, polityKey: packed.polityKey }).applied);
    const actor = before.politicalActors.byPolity["United Kingdom"];
    assert.equal(actor.government.headOfGovernment.name, "Theresa May");
    assert.deepEqual(actor.died, ["David Cameron"], line);
    assert.ok(!peopleInPower(before, "United Kingdom", { date: "2016-08-01" }).some((one) => one.name === "David Cameron"), "and Power has nobody dead in it");
  }
  // (One who only stepped down is still about.)
  const after = recordOfficeChange(world(), { polityKey: "United Kingdom", office: "headOfGovernment", name: "Theresa May" }).world;
  assert.equal(after.politicalActors.byPolity["United Kingdom"].died, undefined);
  assert.equal(peopleInPower(after, "United Kingdom", { date: "2016-08-01" }).find((one) => one.name === "David Cameron").role, "Was Prime Minister");
});
