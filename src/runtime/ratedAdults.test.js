// Nobody under 18 is asked about, rated or given his black card, by any way in: the three gaps of 27 December 2026 (docs/integration/ages-and-marks/report.md).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { prepareHouseholdFiling } from "../Game/AI/householdFiling.js";
import { fileCircleReply } from "./circle.js";
import { advisorHouseholdBlock, fileReply, herRecordBlock, normalizeHousehold, withGifts, withRecord, withBand } from "./household.js";
import { refusedByHand } from "./notHis.js";
import { settleAges } from "./people.js";
import { withMatch } from "./phoneLife.js";
import { saidUnderAge, underAges } from "./sceneGate.js";

const DATE = "2016-05-05";
// The four ways a record says it: a mark, a birth date, words on the card, an age on his own records.
const CHILDREN = {
  mark: { card: { grown: "child" } }, born: { card: { born: "2005-03-01" } }, words: { card: { born: "1990-01-01", title: "15-year-old neighbour" } }, record: { card: {}, profile: { age: "14" } },
};
const worldOf = ({ card = {}, profile = null } = {}, household = {}) => ({
  character: { born: "1986-01-01" },
  circle: { people: [{ id: "p1", name: "Kit Reed", group: "people", stage: "met", ...card }, { id: "p2", name: "Ann Lee", group: "people", stage: "met", born: "1988-02-02" }] },
  household: normalizeHousehold({ settings: { recordsKeeper: "Velvet" }, bedroom: { bands: "Virgin\nTight\nLoose" }, contacts: [{ name: "Kit Reed" }, { name: "Ann Lee" }], ...(profile ? { profiles: [{ name: "Kit Reed", ...profile }] } : {}), ...household }),
});
const asked = (world) => advisorHouseholdBlock(world.household, { date: DATE, circle: world.circle, under: underAges(world, DATE), focus: "Kit Reed and Ann Lee" });
const has = (world, name) => ({ ...world.household.profiles.find((one) => one.name === name), card: world.household.contacts.find((one) => one.name === name)?.card || false });

for (const [how, child] of Object.entries(CHILDREN)) {
  test(`a child by ${how}: the AI is never asked for a band or an attraction, and an adult beside them still is`, () => {
    const world = worldOf(child), text = asked(world), line = text.split("\n").find((one) => one.startsWith("Still without them")) || "";
    assert.ok(saidUnderAge(world, "Kit Reed", DATE));
    assert.match(line, /Ann Lee/);
    assert.doesNotMatch(line, /Kit Reed/);
    assert.doesNotMatch(text.split("Still blank:")[1] || "", /Kit Reed/);
  });
  test(`a child by ${how}: a line that rates them or gives them his black card keeps none of it, and the reply says so`, async () => {
    const world = worldOf(child), before = world.household;
    const reply = "Done.\n[HOUSEHOLD] profile update | name: Kit Reed | attraction: 8 | band: Tight | likes: football\n[HOUSEHOLD] contact update | name: Kit Reed | card: yes | notes: Lives next door\n[HOUSEHOLD] girlfriend add | name: Kit Reed\n[HOUSEHOLD] profile update | name: Ann Lee | attraction: 7 | band: Tight\n[HOUSEHOLD] contact update | name: Ann Lee | card: yes";
    const out = (await prepareHouseholdFiling(reply, { advisor: true }, { gameDate: DATE, country: "Me", round: 1 }))(world);
    const kit = has(out.world, "Kit Reed"), ann = has(out.world, "Ann Lee");
    assert.deepEqual([kit.attraction, kit.band, kit.card], [undefined, undefined, false]);
    assert.equal(kit.likes, "football");
    assert.deepEqual([ann.attraction, ann.band, ann.card], [7, "Tight", true]);
    assert.equal(out.world.household.girlfriends.length, 0);
    assert.ok(out.unsaved.some((said) => /Kit Reed is under 18, so they can't have your black card/.test(said)), out.unsaved.join(" · "));
    assert.ok(out.unsaved.some((said) => /attractive/.test(said)));
    assert.ok(!out.notes.some((said) => out.unsaved.includes(said)));
    assert.equal(before.contacts.find((one) => one.name === "Kit Reed").card, false);
  });
  test(`a child by ${how}: neither a black card nor a band by his own hand, and what is there can be taken off`, () => {
    const world = worldOf(child), h = world.household, contact = h.contacts.find((one) => one.name === "Kit Reed");
    assert.match(refusedByHand(world, h, withRecord(h, "contacts", { ...contact, card: true }), DATE), /Kit Reed is under 18/);
    assert.match(refusedByHand(world, h, withBand(h, "Kit Reed", "Tight"), DATE), /Kit Reed is under 18/);
    const ann = h.contacts.find((one) => one.name === "Ann Lee");
    assert.equal(refusedByHand(world, h, withRecord(h, "contacts", { ...ann, card: true }), DATE), "");
    const held = withRecord(h, "contacts", { ...contact, card: true });
    assert.equal(refusedByHand(world, held, withRecord(held, "contacts", { ...held.contacts.find((one) => one.name === "Kit Reed"), card: false }), DATE), "");
  });
  test(`a child by ${how}: what is on their records already is told to nobody`, () => {
    const plain = { name: "Kit Reed", likes: "football", ...(child.profile || {}) }, contacts = (card) => [{ name: "Kit Reed", card }, { name: "Ann Lee", card: true }];
    const without = worldOf(child, { contacts: contacts(false), profiles: [plain] }), given = worldOf(child, { contacts: contacts(true), girlfriends: [{ name: "Kit Reed" }], lovers: [{ name: "Kit Reed" }], profiles: [{ ...plain, band: "Tight", attraction: 8, experience: "some", size: "loves", limits: "nothing rough" }] });
    // (Word for word what is told where there is none of it.)
    assert.equal(asked(given), asked(without));
    assert.match(asked(given), /Talking to: Ann Lee \(black card\)/);
    const own = (world) => herRecordBlock(world.household, "Kit Reed", { date: DATE, adult: false });
    assert.equal(own(given), own(without));
  });
  test(`a child by ${how}: his black card sent as a present is not kept as one held`, () => {
    const world = worldOf(child), gift = (to) => withGifts(world.household, [{ item: "Black card", to }], { date: DATE, under: underAges(world, DATE) }).household.contacts.find((one) => one.name === to).card;
    assert.equal(gift("Kit Reed"), false);
    assert.equal(gift("Ann Lee"), true);
  });
}

test("a band, a number and a black card a child has already come off their records, and nothing else does", () => {
  for (const how of ["mark", "born", "record"]) {
    const world = worldOf(CHILDREN[how], { contacts: [{ name: "Kit Reed", card: true, met: "Next door" }, { name: "Ann Lee", card: true }], profiles: [{ ...(CHILDREN[how].profile || {}), name: "Kit Reed", band: "Tight", attraction: 8, likes: "football" }, { name: "Ann Lee", band: "Tight", attraction: 7 }] });
    const after = settleAges(world, DATE), kit = has(after, "Kit Reed"), ann = has(after, "Ann Lee");
    assert.deepEqual([kit.band, kit.attraction, kit.card, kit.likes], [undefined, undefined, false, "football"], how);
    assert.deepEqual([ann.band, ann.attraction, ann.card], ["Tight", 7, true], how);
    assert.equal(settleAges(after, DATE).household, after.household);
  }
});

test("where an adult's birth date stands beside the words, nothing is lost: it is his to settle, and told to nobody meanwhile", () => {
  const world = worldOf(CHILDREN.words, { profiles: [{ name: "Kit Reed", band: "Tight", attraction: 8 }] }), after = settleAges(world, DATE);
  assert.equal(has(after, "Kit Reed").attraction, 8);
  assert.equal(asked(after), asked(settleAges(worldOf(CHILDREN.words, { profiles: [{ name: "Kit Reed" }] }), DATE)));
});

test("a line that gives an age under 18 itself keeps no rating, whoever they are", () => {
  const out = fileReply({}, "[HOUSEHOLD] profile add | name: Zoe Fox | age: 12 | attraction: 9 | band: Tight | likes: horses", { date: DATE }).household.profiles[0];
  assert.deepEqual([out.age, out.attraction, out.band, out.likes], ["12", undefined, undefined, "horses"]);
});

test("a match on the dating app never writes over somebody of that name who is under 18", () => {
  const entry = { id: "d1", name: "Kit Reed", age: 24, job: "baker", looks: "Red hair", likes: true };
  const world = { ...worldOf(CHILDREN.mark), phone: { threads: [], dating: { profiles: [entry] } } }, after = withMatch(world, entry, { date: DATE, round: 1 });
  assert.equal(after.household, world.household);
  assert.equal(after.phone.dating.profiles[0].seen, "passed");
});

test("an age a line gives a marked child is left out, and the reply says so", async () => {
  const world = worldOf(CHILDREN.mark), line = "[CIRCLE] update | name: Kit Reed | age: 25";
  assert.equal(fileCircleReply(world, line, { date: DATE }).refused.length, 1);
  const out = (await prepareHouseholdFiling(line, { advisor: true }, { gameDate: DATE, country: "Me", round: 1 }))(world);
  assert.deepEqual(out.unsaved, ["Kit Reed has been under 18 since their record began, so their age stays as it is until their 18th birthday"]);
});

test("a child's page shows no band, and its form for a nickname has no box for one", () => {
  const page = readFileSync(new URL("../Game/GameUI/people/PersonPage.jsx", import.meta.url), "utf8");
  assert.match(page, /\{!young && <Row label="Band">/);
  assert.match(page, /<RecordForm collection="profiles" without=\{young \? \["band"\] : \[\]\}/);
});
