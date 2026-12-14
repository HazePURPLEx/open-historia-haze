import { test } from "node:test";
import assert from "node:assert/strict";

import { normalizeCharacter } from "./character.js";
import { fileLedgerReply, fileLedgerSkipLines, turfMonthly, turfPaymentsFor, warlordsLedgerBlock } from "./warlordsLedger.js";

const world = (character = {}) => ({ character: normalizeCharacter({ identities: [{ name: "Nightshade" }], ...character }) });

test("the Advisor's lines put an enemy on the Blood Roll and turf on the ledger, dated, and leave the reply", () => {
  const reply = [
    "Doyle won't forget that.",
    "[LEDGER] rival add | name: Ray Doyle | who: a Hackney gang boss | wronged: torched the Velvet Club | status: at war | why: the fire | allies: the Kurdish crews",
    "**[LEDGER]** turf add | name: Hackney Wick estates | kind: streets | run by: Nightshade | pays: £4,000 a month | status: held",
  ].join("\n");
  const done = fileLedgerReply(world(), reply, { date: "2016-03-01" });
  assert.equal(done.reply, "Doyle won't forget that.");
  const c = done.world.character;
  assert.equal(c.rivals[0].name, "Ray Doyle");
  assert.equal(c.rivals[0].status, "at war");
  assert.equal(c.rivals[0].voice, "warlord");
  assert.deepEqual(c.rivals[0].stages, [{ date: "2016-03-01", status: "at war", why: "the fire" }]);
  assert.equal(c.turf[0].pays, 4000);
  assert.equal(c.turf[0].per, "month");
  assert.equal(c.turf[0].runBy, "Nightshade");
  assert.ok(done.notes.some((note) => /Blood Roll: \+ Ray Doyle/.test(note)));
});

test("a status change dates a new stage, and the same status does not", () => {
  let w = fileLedgerReply(world(), "[LEDGER] rival add | name: Ray Doyle | status: crossed", { date: "2016-03-01" }).world;
  w = fileLedgerReply(w, "[LEDGER] rival update | name: ray doyle | status: war | why: he hit the club", { date: "2016-04-01" }).world;
  w = fileLedgerReply(w, "[LEDGER] rival update | name: Ray Doyle | status: at war | taken: two of his pubs", { date: "2016-05-01" }).world;
  const rival = w.character.rivals[0];
  assert.deepEqual(rival.stages.map((stage) => [stage.date, stage.status]), [["2016-03-01", "crossed"], ["2016-04-01", "at war"]]);
  assert.equal(rival.taken, "two of his pubs");
  w = fileLedgerReply(w, "[LEDGER] rival update | name: Ray Doyle | status: defeated", { date: "2016-06-01" }).world;
  assert.equal(w.character.rivals[0].status, "broken");
});

test("turf pays by the day while held or contested, into the identity that runs it, and nothing once lost", () => {
  const c = normalizeCharacter({ identities: [{ name: "Nightshade" }], turf: [
    { name: "The Wick", pays: 3650, per: "year", runBy: "Nightshade", status: "held" },
    { name: "Dock Gate", pays: 700, per: "week", runBy: "Katya", status: "contested" },
    { name: "Old Club", pays: 9000, per: "month", status: "lost" },
  ] });
  const paid = turfPaymentsFor(c, "2016-01-01", "2016-01-11");
  assert.deepEqual(paid, [{ name: "The Wick", amount: 100, days: 10, to: "Nightshade" }, { name: "Dock Gate", amount: 1000, days: 10, to: "" }]);
  assert.equal(turfPaymentsFor(c, "2016-01-01", "2016-01-01").length, 0);
  assert.ok(turfMonthly(c) > 3000);
});

test("a time skip moves only what is already on the ledger, and never its pay", () => {
  const w = fileLedgerReply(world(), "[LEDGER] turf add | name: Dock Gate | pays: 500 | per: week | status: held\n[LEDGER] rival add | name: Ray Doyle", { date: "2016-01-01" }).world;
  const done = fileLedgerSkipLines(w, [
    "turf update | name: Dock Gate | status: contested | contested by: Ray Doyle | pays: 99999 | why: his men at the gate",
    "rival update | name: Ray Doyle | status: at war | why: the dock fight",
    "rival add | name: Somebody New | status: at war",
    "- [LEDGER] turf update | name: Nowhere | status: lost",
  ], { date: "2016-02-01" });
  const c = done.world.character;
  assert.equal(c.turf[0].status, "contested");
  assert.equal(c.turf[0].contestedBy, "Ray Doyle");
  assert.equal(c.turf[0].pays, 500);
  assert.equal(c.turf[0].stages.at(-1).why, "his men at the gate");
  assert.equal(c.rivals.length, 1);
  assert.equal(c.rivals[0].status, "at war");
});

test("the Advisor and the skip are told of the ledger, and nothing where it is empty", () => {
  assert.equal(warlordsLedgerBlock({}), "");
  const c = normalizeCharacter({ identities: [{ name: "Nightshade" }], rivals: [{ name: "Ray Doyle", status: "at war", wronged: "the fire" }, { name: "Old Foe", status: "ended" }],
    turf: [{ name: "The Wick", pays: 4000, per: "month", runBy: "Nightshade" }] });
  const told = warlordsLedgerBlock(c);
  assert.match(told, /Ray Doyle: at war; crossed him by: the fire/);
  assert.match(told, /Feuds ended: Old Foe/);
  assert.match(told, /run for him by Nightshade \(one of his identities\)/);
  assert.match(told, /The Warlord keeps this ledger/);
  assert.match(warlordsLedgerBlock(c, { skip: true }), /rival update \| name:/);
});

test("removing strikes one off; the sheet counts as kept with only a ledger", async () => {
  const { keepsCharacter } = await import("./character.js");
  let w = fileLedgerReply(world({ identities: [] }), "[LEDGER] rival add | name: Ray Doyle", { date: "2016-01-01" }).world;
  assert.ok(keepsCharacter(w));
  w = fileLedgerReply(w, "[LEDGER] rival remove | name: Ray Doyle", { date: "2016-01-02" }).world;
  assert.equal(w.character.rivals.length, 0);
});

test("a time skip sees an identity's turf as that man's own, never tied to him", async () => {
  const { speakerLedgerBlock } = await import("./warlordsLedger.js");
  const c = normalizeCharacter({ identities: [{ name: "Nightshade" }], turf: [
    { name: "The Wick", kind: "streets", pays: 4000, runBy: "Nightshade", status: "held" },
    { name: "Blue Anchor", pays: 1200, status: "held" },
  ] });
  const skip = warlordsLedgerBlock(c, { skip: true });
  assert.match(skip, /The Wick \(streets\), held by Nightshade: held/);
  assert.doesNotMatch(skip, /identities|run for him by Nightshade|Nightshade's account/);
  assert.match(skip, /His turf:\n- Blue Anchor/);
  assert.match(warlordsLedgerBlock(c), /run for him by Nightshade \(one of his identities\)/);
  assert.equal(speakerLedgerBlock(c, "Nightshade"), "");
});

test("someone on the ledger is told their own side of it, and nobody else is", async () => {
  const { speakerLedgerBlock } = await import("./warlordsLedger.js");
  const c = normalizeCharacter({
    rivals: [{ name: "Ray Doyle", status: "at war", wronged: "torched the club", taken: "two pubs", voice: "architect", stages: [{ date: "2016-03-20", status: "at war", why: "the docks" }] }],
    turf: [{ name: "Dock Gate 4", where: "Tilbury", runBy: "Katya Volkova", contestedBy: "Ray Doyle", status: "contested", pays: 700 }],
  });
  const ray = speakerLedgerBlock(c, "Ray Doyle", { leader: "Zandar" });
  assert.match(ray, /you are at war with Zandar \(since 2016-03-20: the docks\)/);
  assert.match(ray, /What he has taken from you: two pubs/);
  assert.match(ray, /You are pressing Zandar for Dock Gate 4/);
  assert.doesNotMatch(ray, /architect|700/i);
  assert.match(speakerLedgerBlock(c, "Katya Volkova", { leader: "Zandar" }), /You run Dock Gate 4 \(Tilbury\) for Zandar: it is contested, contested by Ray Doyle/);
  assert.equal(speakerLedgerBlock(c, "Mia Hale"), "");
});

test("turf's take goes into the pocket of whoever runs it, in cash, never into a bank", async () => {
  const { withMoneyIn } = await import("./character.js");
  let world = { character: { fortune: 1000, identities: [{ name: "Nightshade", fortune: 200 }], turf: [
    { name: "The Wick", pays: 3650, per: "year", runBy: "Nightshade", status: "held" },
    { name: "Dock Gate", pays: 700, per: "week", status: "held" },
  ] } };
  // As the time skip pays it (AI/gameplay.js).
  for (const entry of turfPaymentsFor(normalizeCharacter(world.character), "2016-01-01", "2016-01-11")) {
    world = withMoneyIn(world, "Zandar", { amount: entry.amount, text: `Turf: ${entry.name}`, date: "2016-01-11", to: entry.to, cash: true }).world;
  }
  const c = normalizeCharacter(world.character);
  assert.deepEqual([c.cash, c.identities[0].cash, c.identities[0].fortune], [1000, 100, 200]);
  assert.ok(c.ledger.every((line) => line.amount === 0), "nothing through a bank");
});
