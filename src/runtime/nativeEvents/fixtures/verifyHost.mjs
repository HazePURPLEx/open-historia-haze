// Integration-only smoke check. Exercise the host's public entry points, not a
// second planner, a hand-built registry or a preloaded pending card.
import assert from "node:assert/strict";
import { normalizeWorldState } from "../../gameState.js";
import { ROBOTICIST_PACK } from "../packs/roboticist/index.js";
import { activateNativeEvents, chooseNativeEvent, landNativeEvents, nativeEventCards,
  nativeEventRegistry } from "../host/session.js";

const registry = nativeEventRegistry();
for (const authored of ROBOTICIST_PACK.definitions) {
  const actual = registry.get(authored.id);
  for (const key of ["trigger", "subject", "requires", "choices", "chanceModifiers", "milestones"]) {
    assert.deepEqual(actual[key], authored[key], authored.id + "." + key);
  }
  if (authored.parent) assert.ok(registry.get(authored.parent).followUps.includes(authored.id));
}

const game = { country: "P1", gameDate: "2016-06-15" };
const options = { campaignId: "host-check", activeId: "host-check" };
const initial = { character: { powers: [{ name: "Absolute Mind" }, { name: "The Talent Eye" }] } };
const active = activateNativeEvents(initial, game, options);
const next = { ...game, gameDate: "2016-06-16" };
const landed = landNativeEvents(active, next, game.gameDate, options);
assert.equal(landed.refused, undefined);
const reload = world => normalizeWorldState(JSON.parse(JSON.stringify(world)));
const saved = reload(landed.world);
const [card] = nativeEventCards(saved, next, options).cards;
assert.equal(card.definitionId, "roboticist.dateRemembered");
assert.ok(card.options.find(c => c.id === "diary")?.enabled);
const click = { occurrenceId: card.occurrenceId, optionId: "diary" };
assert.equal(chooseNativeEvent(saved, next, { ...click, optionId: "Put it in your diary" }, options).ok, false);
const done = chooseNativeEvent(saved, next, click, options);
assert.ok(done.ok, done.reason);
const reopened = reload(done.world);
assert.equal(chooseNativeEvent(reopened, next, click, options).ok, false);
assert.deepEqual(nativeEventCards(reopened, next, options).reminders.map(r => r.remindOn), ["2016-06-23"]);
assert.equal(reopened.nativeEvents.pending.length, 0);
console.log("Host preserved the authored pack. One private diary reminder survived reload and replay.");
