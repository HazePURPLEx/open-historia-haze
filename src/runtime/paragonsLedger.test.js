import { test } from "node:test";
import assert from "node:assert/strict";

import { normalizeCharacter, readCharacterLines } from "./character.js";
import { fileLedgerReply } from "./warlordsLedger.js";
import { fileParagonReply, fileParagonSkipLines, giftRoyaltiesFor, paragonsLedgerBlock, partyStanding, royaltiesMonthly, speakerParagonBlock } from "./paragonsLedger.js";

const world = (extra = {}) => ({ character: normalizeCharacter({ identities: [{ name: "Nightshade" }] }), ...extra });
const politics = { politicalActors: { byPolity: { France: { name: "France", parties: [{ name: "Lumière", support: { percent: 14 }, seats: 41, role: "opposition" }, { name: "Renaissance", support: { percent: 30 } }],
  government: { rulingParties: ["Renaissance"] } } } } };

test("the Advisor's lines file gifts and movements, dated, and leave the Warlord's lines to the Warlord", () => {
  const reply = [
    "It's out.",
    "[LEDGER] gift add | name: Halcyon cell | kind: invention | does: a battery that holds a week | credit: Ingrid Lind | release: patented | royalty: £20,000 a month | tier: 6 | status: released | adopted by: Japan",
    "[LEDGER] movement add | name: Lumière | creed: no one goes hungry; disputes by assembly | face: Sophie Sterling | status: growing | in: France (rising), Belgium",
    "[LEDGER] rival add | name: Ray Doyle | status: at war",
  ].join("\n");
  const war = fileLedgerReply(world(), reply, { date: "2016-04-01" });
  const done = fileParagonReply(war.world, war.reply, { date: "2016-04-01" });
  assert.equal(done.reply, "It's out.");
  const c = done.world.character;
  assert.equal(c.rivals.length, 1);
  assert.equal(c.gifts[0].royalty, 20000);
  assert.equal(c.gifts[0].per, "month");
  assert.equal(c.gifts[0].release, "patented");
  assert.equal(c.gifts[0].tier, 6);
  assert.deepEqual(c.gifts[0].adoptedBy, ["Japan"]);
  assert.deepEqual(c.gifts[0].stages, [{ date: "2016-04-01", status: "released", why: "" }]);
  assert.deepEqual(c.movements[0].creed, ["no one goes hungry", "disputes by assembly"]);
  assert.deepEqual(c.movements[0].countries, [{ name: "France", strength: "rising" }, { name: "Belgium", strength: "seeded" }]);
  assert.deepEqual(readCharacterLines(reply.split("\n").slice(1, 3).join("\n")), []);
});

test("a time skip spreads what is on the ledger, and never adds one or changes what it pays", () => {
  let w = fileParagonReply(world(), "[LEDGER] gift add | name: Halcyon cell | release: patented | royalty: 100 | status: released\n[LEDGER] movement add | name: Lumière | in: France", { date: "2016-01-01" }).world;
  w = fileParagonSkipLines(w, [
    "gift update | name: Halcyon cell | status: spreading | adopted by: Germany, Japan | royalty: 999 | why: carmakers",
    "movement update | name: Lumière | status: party | in: France (party), Spain (seeded) | why: the spring vote",
    "gift add | name: Something New | status: released",
  ], { date: "2016-06-01" }).world;
  const c = w.character;
  assert.equal(c.gifts.length, 1);
  assert.equal(c.gifts[0].status, "spreading");
  assert.deepEqual(c.gifts[0].adoptedBy, ["Germany", "Japan"]);
  assert.equal(c.gifts[0].royalty, 100);
  assert.equal(c.movements[0].status, "party");
  assert.deepEqual(c.movements[0].countries, [{ name: "France", strength: "party" }, { name: "Spain", strength: "seeded" }]);
  assert.equal(c.movements[0].stages.at(-1).date, "2016-06-01");
});

test("royalties come from a patent or licence out in the world, into the identity credited", () => {
  const c = normalizeCharacter({ identities: [{ name: "Nightshade" }], gifts: [
    { name: "A", release: "patented", royalty: 3650, per: "year", status: "spreading", credit: "Nightshade" },
    { name: "B", release: "free", royalty: 500, status: "spreading" },
    { name: "C", release: "licensed", royalty: 700, per: "week", status: "released", credit: "Ingrid Lind" },
    { name: "D", release: "patented", royalty: 900, status: "buried" },
  ] });
  assert.deepEqual(giftRoyaltiesFor(c, "2016-01-01", "2016-01-11"), [{ name: "A", amount: 100, days: 10, to: "Nightshade" }, { name: "C", amount: 1000, days: 10, to: "" }]);
  assert.ok(royaltiesMonthly(c) > 3000);
});

test("a movement's party is read live from the country's politics", () => {
  const movement = { name: "Lumière", party: "" };
  assert.deepEqual(partyStanding(politics, "France", movement), { found: true, name: "Lumière", support: 14, seats: 41, role: "opposition", governing: false });
  assert.equal(partyStanding(politics, "Spain", movement).found, false);
  const c = normalizeCharacter({ movements: [{ name: "Lumière", status: "party", countries: [{ name: "France", strength: "party" }] }] });
  assert.match(paragonsLedgerBlock(c, politics), /France \(party: party Lumière, 14% support, 41 seats, opposition\)/);
  assert.match(paragonsLedgerBlock(c, politics, { skip: true }), /found that party in the country's politics as any new party, by the exact name "Lumière"/);
});

test("a skip never ties what an identity brings to him; the people fronting it are told their part", () => {
  const c = normalizeCharacter({ identities: [{ name: "Nightshade" }], gifts: [
    { name: "Halcyon cell", credit: "Nightshade", release: "patented", royalty: 100, status: "released" },
    { name: "The Lind Paper", kind: "paper", credit: "Ingrid Lind", status: "released" },
  ], movements: [{ name: "Lumière", face: "Sophie Sterling", leader: "Livia Moretti", status: "growing", creed: ["no one goes hungry"] }] });
  const skip = paragonsLedgerBlock(c, null, { skip: true });
  assert.doesNotMatch(skip, /one of his identities|paying 100/);
  assert.match(skip, /other people the game keeps[\s\S]*Halcyon cell[\s\S]*by Nightshade/);
  assert.match(paragonsLedgerBlock(c), /credited to Nightshade \(one of his identities\)/);
  assert.match(speakerParagonBlock(c, "Ingrid Lind", null, { leader: "Zandar" }), /Your name is on The Lind Paper \(paper\), which you front for Zandar/);
  assert.match(speakerParagonBlock(c, "Livia Moretti", null, { leader: "Zandar" }), /You are the leader of Lumière/);
  assert.equal(speakerParagonBlock(c, "Nightshade"), "");
  assert.equal(speakerParagonBlock(c, "Ray Doyle"), "");
  assert.equal(paragonsLedgerBlock({}), "");
});
