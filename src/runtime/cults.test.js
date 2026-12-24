// Run the tests: node --test src/runtime/cults.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  advisorHouseholdBlock, applyOps, arrangementPeople, cultRanks, fileReply, herRecordBlock, isPrivateChannel, isPrivateChannelChat, keeperBlock,
  normalizeHousehold, readHouseholdLines, skipCultsBlock, withCult, withCultMember, withoutCult, withoutCultMember,
} from "./household.js";
import { withRecordChange } from "./recordChanges.js";

// "an ability to add multiple cults with their own rules you can set up … free to change and the option for it to be
// hidden, and sex duties cult rules which can be edited" (HazePURPLEx, 2026-12-10).
const CULTS = [
  { name: "The Order of the Rose", head: "Velvet", ranks: "Bud, Bloom, Rose", secret: true, rules: "ROSE RULES", duties: "ROSE DUTIES",
    members: [{ name: "Mia", rank: "Rose" }, { name: "Ana", rank: "Bud" }] },
  { name: "The Sun Choir", head: "Jax", ranks: "", secret: false, rules: "SUN RULES", duties: "SUN DUTIES", members: [{ name: "Tom" }, { name: "Ana" }] },
];
const H = () => normalizeHousehold({ cults: CULTS, brides: [{ name: "Mia", age: "24" }], lovers: [{ name: "Ana" }] });

test("a household from before the cults has its one order as the first, hidden; one without an order has none", () => {
  const old = normalizeHousehold({ order: [{ name: "Mia", rank: "Bloom", bloomed: "2016-01-02" }], settings: { orderName: "The Order of the Rose", orderHead: "Velvet" } });
  assert.deepEqual(old.cults.map((cult) => [cult.name, cult.head, cult.ranks, cult.secret]), [["The Order of the Rose", "Velvet", "Bud, Bloom, Rose", true]]);
  assert.deepEqual(old.cults[0].members.map((m) => [m.name, m.rank, m.joined]), [["Mia", "Bloom", "2016-01-02"]]);
  assert.deepEqual(normalizeHousehold({}).cults, [], "the default order's name alone founds nothing");
  assert.deepEqual(normalizeHousehold({ settings: { orderName: "The Order of the Rose" } }).cults, []);
  const h = H();
  assert.deepEqual(normalizeHousehold(h), h, "the same every read");
  assert.deepEqual(cultRanks(h.cults[1]), []);
});

test("lines found a cult, change it, and add, promote and remove members in the one they name", () => {
  let h = H();
  h = applyOps(h, readHouseholdLines([
    "[HOUSEHOLD] cult add | name: The Night Court | head: Sable | ranks: Shade, Blade | secret: yes | rules: NIGHT RULES | duties: NIGHT DUTIES",
    "[HOUSEHOLD] member add | cult: The Night Court | name: Lia",
    "[HOUSEHOLD] member update | cult: The Order of the Rose | name: Ana | rank: Bloom",
    "[HOUSEHOLD] sister add | name: Kim | rank: Rose",
    "[HOUSEHOLD] member remove | cult: The Sun Choir | name: Tom",
    "[HOUSEHOLD] cult update | name: The Sun Choir | secret: yes",
  ].join("\n")), { date: "2016-03-01" }).household;
  const cult = (name) => h.cults.find((entry) => entry.name === name);
  assert.deepEqual(cult("The Night Court").members.map((m) => [m.name, m.rank, m.joined]), [["Lia", "Shade", "2016-03-01"]]);
  assert.equal(cult("The Night Court").secret, true);
  assert.equal(cult("The Order of the Rose").members.find((m) => m.name === "Ana").rank, "Bloom");
  assert.equal(cult("The Order of the Rose").members.find((m) => m.name === "Kim").rank, "Rose", "a rank finds its cult");
  assert.deepEqual(cult("The Sun Choir").members.map((m) => m.name), ["Ana"]);
  assert.equal(cult("The Sun Choir").secret, true);
  h = applyOps(h, readHouseholdLines("[HOUSEHOLD] cult remove | name: The Night Court"), {}).household;
  assert.equal(cult("The Night Court"), undefined);
  // A cult's own channel files its own members.
  const filed = fileReply(H(), "Welcome, sister.\n[HOUSEHOLD] member add | name: Zoe", { cult: "The Sun Choir", kinds: ["sister", "member"] });
  assert.deepEqual(filed.household.cults[1].members.map((m) => m.name), ["Tom", "Ana", "Zoe"]);
  assert.equal(filed.reply, "Welcome, sister.");
});

test("who is told what: the Advisor all, a cult's channel its own, a member her cults, a time skip the public ones without duties", () => {
  const h = H();
  const advisor = advisorHouseholdBlock(h);
  for (const text of ["The Order of the Rose (secret): Rose: Mia; Bud: Ana", "The Sun Choir: Tom, Ana", "ROSE RULES", "ROSE DUTIES", "SUN RULES", "member (cult, name, rank"]) assert.ok(advisor.includes(text), text);
  const channel = keeperBlock(h, "The Sun Choir");
  assert.ok(channel.includes("SUN RULES") && channel.includes("SUN DUTIES") && !channel.includes("ROSE"), channel);
  assert.equal(isPrivateChannel("The Sun Choir", h), true);
  assert.equal(isPrivateChannelChat({ countries: ["The Sun Choir"] }, h), true);
  const ana = herRecordBlock(h, "Ana", { leader: "Zandar" });
  assert.ok(ana.includes("The Order of the Rose (secret): Bud") && ana.includes("ROSE DUTIES") && ana.includes("SUN DUTIES"), ana);
  assert.equal(herRecordBlock(h, "The Order of the Rose"), "", "a cult is not a woman");
  const skip = skipCultsBlock(h, { leader: "Zandar" });
  assert.ok(skip.includes("The Sun Choir") && skip.includes("SUN RULES") && !skip.includes("SUN DUTIES") && !skip.includes("Rose"), skip);
  assert.equal(skipCultsBlock(normalizeHousehold({ cults: [CULTS[0]] })), "");
  // A rank of any cult names its members in an arrangement, its head left out.
  const order = normalizeHousehold({ cults: [{ ...CULTS[0], members: [...CULTS[0].members, { name: "Velvet", rank: "Bud" }] }] });
  assert.deepEqual(arrangementPeople(order, { with: "the Buds" }), ["Ana"]);
});

test("a member under 18 by her record is never sent a cult's duties", () => {
  const h = normalizeHousehold({ cults: CULTS, brides: [{ name: "Ana", age: "17" }] });
  assert.doesNotMatch(herRecordBlock(h, "Ana"), /DUTIES/);
  assert.match(herRecordBlock(h, "Ana"), /ROSE RULES/);
});

test("the tab's edits, and the history of changes", () => {
  let h = withCult({}, { name: "The Night Court", secret: true, ranks: "Shade, Blade" });
  const id = h.cults[0].id;
  h = withCult(h, { id, name: "The Night Court", secret: false, rules: "R" });
  assert.equal(h.cults.length, 1);
  assert.equal(h.cults[0].secret, false);
  h = withCultMember(h, id, { name: "Lia", rank: "Blade" });
  const lia = h.cults[0].members[0].id;
  h = withCultMember(h, id, { id: lia, name: "Lia", rank: "Shade" });
  assert.deepEqual(h.cults[0].members.map((m) => [m.name, m.rank]), [["Lia", "Shade"]]);
  assert.equal(withoutCultMember(h, id, lia).cults[0].members.length, 0);
  assert.equal(withoutCult(h, id).cults.length, 0);
  const world = { household: H() };
  const changed = withRecordChange(world, { ...world, household: applyOps(world.household, readHouseholdLines("[HOUSEHOLD] member update | cult: The Order of the Rose | name: Ana | rank: Rose\n[HOUSEHOLD] cult update | name: The Sun Choir | duties: NEW"), {}).household }, { id: "x", source: "Advisor" });
  const notes = changed.recordChanges.at(-1).notes;
  assert.ok(notes.includes("The Order of the Rose: Ana Bud → Rose") && notes.includes("The Sun Choir: duties changed"), notes.join("; "));
});

test("wired in: the Household's Cults tab, a cult's channel files its members, a time skip is told the public ones", () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  assert.match(read("../Game/GameUI/people/PeopleScreen.jsx"), /tab === "followers" \? <div><CultsTab /);
  assert.match(read("../Game/AI/householdFiling.js"), /cult: !advisor && ownCult \? ownCult\.name : ""/);
  assert.match(read("../Game/AI/gameplay.js"), /skipCultsBlock\(world\.household/);
});

test("the records' keeper is told every cult's rules and duties, as she may lead one", () => {
  const h = normalizeHousehold({ cults: CULTS, settings: { recordsKeeper: "Velvet", logKeeper: "Velvet" } });
  const block = keeperBlock(h, "Velvet");
  assert.ok(block.includes("ROSE RULES") && block.includes("ROSE DUTIES") && block.includes("SUN RULES"), block);
});

// Review, 2026-12-10: a cult or a rank as the AI writes it.
test("review: a cult found without its 'The', in any case or plural, a rank's plural, and the cult by rank", () => {
  let h = applyOps(H(), readHouseholdLines([
    "[HOUSEHOLD] member add | cult: Order of the Rose | name: Kim | rank: Blooms",
    "[HOUSEHOLD] member add | cult: the sun choirs | name: Lia",
    "[HOUSEHOLD] member add | cult: Rose Order | name: Zoe | rank: bud",
  ].join("\n")), { date: "2016-03-01" }).household;
  const rose = h.cults.find((cult) => cult.name === "The Order of the Rose");
  assert.deepEqual(rose.members.filter((m) => ["Kim", "Zoe"].includes(m.name)).map((m) => [m.name, m.rank]), [["Kim", "Bloom"], ["Zoe", "Bud"]]);
  assert.ok(h.cults[1].members.some((m) => m.name === "Lia"));
  h = applyOps(h, readHouseholdLines("[HOUSEHOLD] cult update | name: order of the rose | rules: NEW"), {}).household;
  assert.equal(h.cults.length, 2);
  assert.equal(h.cults[0].rules, "NEW");
  assert.match(readFileSync(new URL("../Game/GameUI/cults.jsx", import.meta.url), "utf8"), /rankAt\(entry\.rank\) === ranks\.indexOf\(rank\)/);
});
