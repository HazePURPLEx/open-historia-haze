import test from "node:test";
import assert from "node:assert/strict";
import { buildScriptedEventsInstruction, takePreventedBeats } from "./worldDirection.js";

const due = [{ id: "cal-2016-03-22-bombings-in-brussels", date: "2016-03-22", title: "Bombings in Brussels", text: "Bombs." }, { id: "cal-2016-04-03-the-panama-papers", date: "2016-04-03", title: "The Panama Papers", text: "Papers." }];
const answer = (characterUpdates, events = []) => ({ characterUpdates, events });

test("a real event something of his has stopped is taken by its id and a reason, and its line is no record of his", () => {
  for (const lines of [["item add | name: Kettle", "prevented | event: [cal-2016-03-22-bombings-in-brussels] | why: He had them arrested"], "item add | name: Kettle\nprevented | event: cal-2016-03-22-bombings-in-brussels | why: He had them arrested"]) {
    const one = answer(lines);
    assert.deepEqual(takePreventedBeats(one, due).map(({ beat, reason }) => [beat.id, reason]), [["cal-2016-03-22-bombings-in-brussels", "He had them arrested"]]);
    assert.equal([one.characterUpdates].flat().join("\n"), "item add | name: Kettle");
  }
});
test("not without a reason, not one that isn't due, and not one the answer tells", () => {
  const line = "prevented | event: cal-2016-03-22-bombings-in-brussels | why: He had them arrested";
  assert.deepEqual(takePreventedBeats(answer(["prevented | event: cal-2016-03-22-bombings-in-brussels", "prevented | event: cal-2015-x | why: no"]), due), []);
  assert.deepEqual(takePreventedBeats(answer([line], [{ scriptedBeat: due[0].id }]), due), []);
  assert.equal(takePreventedBeats(answer([line, line]), due).length, 1);
});
test("only a life is told of it", () => {
  assert.ok(buildScriptedEventsInstruction(due, { life: true }).includes("prevented | event: <id> | why:"));
  assert.ok(!buildScriptedEventsInstruction(due).includes("prevented |"));
});
