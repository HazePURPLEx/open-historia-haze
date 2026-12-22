// Open Historia — offline timeline and Advisor integration. See LICENSE.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import JSZip from "jszip";
import { normalizeEvents, normalizeWorldState } from "./gameState.js";
import { dedupeEventLog } from "./eventDedup.js";
import { lifeMixBlock, lifeMixTargets } from "./lifeEvents.js";
import { executeAdvisorCommand } from "./advisorCommands.js";
import { fileParagonReply } from "./paragonsLedger.js";
import { CHANGE_BUDGET, currentChanges, worldChangesBlock } from "./worldChanges.js";
import { prepareJumpAnswer } from "../Game/AI/jumpAnswerPipeline.js";
import { lightLifePrompt } from "../Game/AI/lifeSkipText.js";
import {
  validateGameplayPayload, getGameplayToolForStatIndices, withoutCountryGame, withoutPolityStats, withLifeKinds,
} from "../Game/AI/gameplaySchemas.js";

const home = "United Kingdom";
const date = "2016-03-01";
const publicNews = {
  date: "2016-01-02", title: "London rail opens a new orbital line",
  description: "The first train ran on Saturday.", life: "country",
  concerns: [home], changeSubject: "London rail", impacts: {},
};
const brief = (events, extra = {}) => worldChangesBlock({ countries: [home], date, events, ...extra });
const ask = (world, events, text = "World changes") => executeAdvisorCommand(world, text,
  { events, date, player: "P1", id: "read-1", chief: true, round: 3 });
const reload = events => normalizeEvents(JSON.parse(JSON.stringify(events)));

for (const task of ["jumpForward", "autoJumpForward"]) {
  test(task + " carries public changes through the life-only schema, reload and next brief", () => {
    const tool = getGameplayToolForStatIndices(task, [], {});
    const fields = t => t.schema.properties.events.items.properties;
    const live = withoutCountryGame(withoutPolityStats(withLifeKinds(tool, true)), { calm: true });
    assert.ok(fields(live).changeSubject);
    assert.ok(!fields(withLifeKinds(live, false)).changeSubject);
    assert.ok(!fields(live).impacts.properties.regionTransfers);
    const { payload } = prepareJumpAnswer(task, {
      events: [publicNews], stopDate: "2016-01-03", clearActions: false, summary: "Trains start.",
    });
    assert.equal(validateGameplayPayload(task, payload).valid, true);
    const accepted = reload(normalizeEvents(payload.events));
    const mix = lifeMixTargets({ min: 12, max: 12, spanDays: 30 });
    assert.deepEqual(mix, { life: 7, country: 3, world: 2, total: 12 });
    const prompt = lightLifePrompt(lifeMixBlock(mix, { country: home }) + "\n" + brief(accepted));
    assert.match(prompt, /London rail opens/);
    assert.equal(brief([]), "");
  });
}

test("5.4.1 home and local chief query use the accepted timeline, including old reports", async () => {
  const zip = await JSZip.loadAsync(await readFile(new URL("../../scenarios/Fate-London-Roboticist-5.4.1-Scenario.zip", import.meta.url)));
  const world = normalizeWorldState(JSON.parse(await zip.file("scenario.json").async("string")).data.world);
  assert.equal(world.person.home, home);
  const events = reload([publicNews, ...Array.from({ length: 70 }, (_, i) => ({
    ...publicNews, title: "Bridge " + i + " opened", changeSubject: "Bridge " + i,
  }))]);
  const reply = ask(world, events);
  assert.equal(reply.world, world);
  assert.match(reply.text, /London rail opens/);
  assert.match(reply.text, /And 31 earlier\.$/, "the forty newest, and how many more there are");
  assert.equal(ask(world, events, "World changes > rail"), null, "no search by word");
  assert.equal(ask(world, events, "What if the world changes?"), null);
  assert.ok(brief(events).length <= CHANGE_BUDGET);
  assert.ok(brief(events).length > 500);
});

test("the same thing under two subjects: both are told, newest first, and the newer date wins", () => {
  const block = brief(reload([publicNews, {
    ...publicNews, date: "2016-02-01", title: "Orbital line closes for good", changeSubject: "Orbital line",
  }]));
  assert.match(block, /Where two disagree, the newer date is how things stand now\./);
  assert.ok(block.indexOf("Orbital line closes") > 0);
  assert.ok(block.indexOf("Orbital line closes") < block.indexOf("London rail opens"));
  assert.match(block, /"date":"2016-02-01"/);
});

test("a replacement, a stopped skip, rollback and replay show one current result", () => {
  const first = reload([publicNews]);
  const closure = { ...publicNews, date: "2016-02-01", title: "London rail closes its orbital line permanently" };
  const later = reload([...first, closure]);
  assert.match(brief(later, { date: "2016-01-15" }), /opens/);
  assert.match(brief(later), /closes/);
  assert.doesNotMatch(brief(later), /opens/);
  assert.equal(brief(later.toReversed()), brief(later));
  assert.match(brief(reload(first)), /opens/);
  assert.equal(brief(dedupeEventLog(reload([...first, closure, closure]))), brief(later));
  assert.equal(currentChanges(later, [home], date).length, 1);
});

test("privacy, ambiguous geography, made-up tags and world roundups fail closed", () => {
  for (const patch of [
    { life: "life", knownBy: ["Jo"] }, { public: false }, { audience: ["P1"] },
    { life: "world" }, { life: undefined }, { concerns: [] }, { concerns: ["Japan", home] },
    { changeSubject: "private meaning" }, { changeSubject: null }, { changeSubject: {} },
  ]) assert.equal(brief(reload([{ ...publicNews, ...patch }])), "", JSON.stringify(patch));
  const launch = reload([{ ...publicNews, life: "life", public: true, description: "Behind the scenes" }]);
  assert.match(brief(launch), /London rail/);
  assert.doesNotMatch(brief(launch), /Behind the scenes/);
  assert.equal(brief(launch, { countries: ["Japan"] }), "");
  assert.equal(brief(launch, { countries: [] }), "");
});

test("legacy adoption uses the existing record, independent of public event tags", () => {
  const world = fileParagonReply({ person: { home }, character: {} },
    "[LEDGER] gift add | name: Orchard | kind: invention | credit: Secret Name | release: free | status: released | adopted by: United Kingdom",
    { date }).world;
  const gifts = world.character.gifts;
  assert.match(brief([], { gifts }), /adopted Orchard/);
  assert.match(ask(world, []).text, /adopted Orchard/);
  assert.doesNotMatch(brief([], { gifts }), /Secret Name/);
  for (const patch of [{ status: "made" }, { release: "government" }, { status: "failed" }, { adoptedBy: ["Japan"] }]) {
    assert.equal(brief([], { gifts: [{ ...gifts[0], ...patch }] }), "");
  }
});

test("6.6, the campaign played now: its home, the chief query and its life-sim skips' brief", async () => {
  const zip = await JSZip.loadAsync(await readFile(new URL("../../scenarios/Fate-London-Roboticist-6.6-Scenario.zip", import.meta.url)));
  const world = normalizeWorldState(JSON.parse(await zip.file("scenario.json").async("string")).data.world);
  assert.equal(world.person.home, home);
  const events = reload([publicNews]);
  assert.match(ask(world, events).text, /London rail opens/);
  assert.match(brief(events), /^\[Established public changes\]/);
  assert.equal(ask(world, [], "Show world changes").text, "No public changes recorded in United Kingdom.");
});

test("a kind written with a capital is the same kind when the event is saved", () => {
  const [saved] = reload([{ ...publicNews, life: "Country" }]);
  assert.equal(saved.life, "country");
  assert.equal(saved.changeSubject, "London rail");
  assert.match(brief([saved]), /London rail opens/);
});
