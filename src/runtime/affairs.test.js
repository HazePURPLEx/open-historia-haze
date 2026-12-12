import test from "node:test";
import assert from "node:assert/strict";
import { affairsBlock, affairsOf, allowancesFor, fileAffairSkipLines } from "./affairs.js";
import { applyOps, birthsDue, normalizeHousehold, readHouseholdLines, withAffairStatus, withRecord } from "./household.js";

const lines = (h, text, date = "2016-02-01") => applyOps(h, readHouseholdLines(text), { date }).household;

test("an affair keeps how it stands, both sides, where and how, and its voice", () => {
  let h = lines({ girlfriends: [{ name: "Sarah Lane" }] }, "[HOUSEHOLD] lover add | name: Mia Hale | first night: 2016-01-10 | partner: Tom Hale | partner role: barrister | voice: architect | deceiving: Sarah Lane | meets: her flat on Tuesdays | quiet: a burner phone");
  const [affair] = affairsOf(h);
  assert.equal(affair.lover.status, "ongoing");
  assert.equal(affair.lover.voice, "architect");
  assert.equal(affair.lover.cheatingOn, "Tom Hale");
  assert.equal(affair.lover.partnerRole, "barrister");
  assert.equal(affair.lover.partnerKnows, "nothing");
  assert.equal(affair.lover.deceiving, "Sarah Lane");
  assert.equal(affair.lover.meets, "her flat on Tuesdays");
  assert.equal(affair.lover.cover, "a burner phone");
  assert.deepEqual(affair.lover.stages.map((st) => st.status), ["ongoing"]);
  assert.equal(affairsOf({ ...h, lovers: [...h.lovers, { name: "Sarah Lane" }] }).length, 1, "his girlfriend is no affair");
});

test("every change of how it stands is dated with why, once", () => {
  let h = lines({}, "[HOUSEHOLD] lover add | name: Mia Hale | first night: 2016-01-10");
  h = lines(h, "[HOUSEHOLD] lover update | name: Mia Hale | status: on hold | why: her husband is home for a month", "2016-02-01");
  h = lines(h, "[HOUSEHOLD] lover update | name: Mia Hale | status: paused", "2016-02-05");
  h = lines(h, "[HOUSEHOLD] lover update | name: Mia Hale | status: caught | why: he read her texts | partner knows: knows", "2016-03-01");
  const lover = normalizeHousehold(h).lovers[0];
  assert.equal(lover.status, "found out");
  assert.equal(lover.partnerKnows, "knows");
  assert.deepEqual(lover.stages.map(({ date, status, why }) => [date, status, why]), [
    ["2016-01-10", "ongoing", ""], ["2016-02-01", "paused", "her husband is home for a month"], ["2016-03-01", "found out", "he read her texts"],
  ]);
  const again = withAffairStatus(h, lover.id, "ongoing", { date: "2016-04-01", why: "she came back" });
  assert.equal(again.lovers[0].stages.at(-1).why, "she came back");
});

test("a pregnancy by her is filed under her affair, and the child stays under it after birth, after it ends and after a rename", () => {
  let h = lines({}, "[HOUSEHOLD] lover add | name: Mia Hale | partner: Tom Hale");
  h = lines(h, "[HOUSEHOLD] pregnancy add | mother: Mia Hale | due: 2016-10-01");
  const id = normalizeHousehold(h).lovers[0].id;
  assert.equal(normalizeHousehold(h).pregnancies[0].affair, id);
  assert.equal(normalizeHousehold(h).pregnancies[0].kind, "secret");
  h = birthsDue(h, "2016-10-02").household;
  assert.equal(h.children[0].affair, id);
  assert.equal(h.children[0].raisedBy, "Tom Hale");
  h = lines(h, "[HOUSEHOLD] lover update | name: Mia Hale | status: ended", "2016-11-01");
  h = lines(h, "[HOUSEHOLD] lover update | name: Mia Hale | new name: Mia Grant", "2016-11-02");
  const [affair] = affairsOf(h);
  assert.equal(affair.lover.name, "Mia Grant");
  assert.equal(affair.children.length, 1, "the child is still under her affair");
});

test("records from before the link are matched to the affair by her name, once", () => {
  const h = normalizeHousehold({ lovers: [{ name: "Ava Price" }], children: [{ name: "Leo", mother: "Ava Price", born: "2015-05-01" }], brides: [{ name: "Zoe" }], pregnancies: [{ mother: "Zoe", kind: "Bride" }] });
  assert.equal(h.children[0].affair, h.lovers[0].id);
  assert.equal(h.pregnancies[0].affair, undefined, "a Bride's pregnancy is no affair's");
});

test("what she gives him is paid by the day while it is ongoing, into his Fortune or an identity, and stops when it ends", () => {
  let h = lines({}, "[HOUSEHOLD] lover add | name: Mia Hale\n[HOUSEHOLD] lover update | name: Mia Hale | gives: 3000 | per: month | into: Nightshade");
  const [paid] = allowancesFor(h, "2016-01-01", "2016-01-31");
  assert.equal(paid.name, "Mia Hale");
  assert.equal(paid.to, "Nightshade");
  assert.equal(paid.amount, Math.round(3000 * 30 / (365 / 12) * 100) / 100);
  h = lines(h, "[HOUSEHOLD] lover update | name: Mia Hale | status: paused");
  assert.deepEqual(allowancesFor(h, "2016-02-01", "2016-03-01"), []);
});

test("the Advisor and the skip are told each affair, its partner, its secret children and the money", () => {
  let h = lines({}, "[HOUSEHOLD] lover add | name: Mia Hale | partner: Tom Hale | partner role: barrister | voice: paragon | gives: 500 | per: week");
  h = lines(h, "[HOUSEHOLD] pregnancy add | mother: Mia Hale | due: 2016-09-01");
  const block = affairsBlock(h, { date: "2016-02-01", leader: "Zed" });
  assert.match(block, /\[Zed's Affairs, Kept by the Game\]/);
  assert.match(block, /Mia Hale: ongoing \(Paragon\); her partner Tom Hale, barrister, who knows nothing/);
  assert.match(block, /she gives him 500 a week \(paid by the game\)/);
  assert.match(block, /PREGNANT by him, due 2016-09-01, to be raised by Tom Hale as his own/);
});

test("a time skip may end or expose an affair it knows, never make one", () => {
  const h = lines({}, "[HOUSEHOLD] lover add | name: Mia Hale");
  const done = fileAffairSkipLines({ household: h }, ["affair update | name: Mia Hale | status: found out | why: a friend saw them | partner knows: knows | gives: 9999", "affair update | name: Nobody New | status: ongoing"], { date: "2016-03-01" });
  const lovers = normalizeHousehold(done.world.household).lovers;
  assert.equal(lovers.length, 1);
  assert.equal(lovers[0].status, "found out");
  assert.equal(lovers[0].partnerKnows, "knows");
  assert.equal(lovers[0].allowance, undefined);
  assert.equal(lovers[0].stages.at(-1).why, "a friend saw them");
});

test("the panel's own edit keeps the affair's fields", () => {
  const h = lines({}, "[HOUSEHOLD] lover add | name: Mia Hale");
  const id = normalizeHousehold(h).lovers[0].id;
  const edited = withRecord(h, "lovers", { id, voice: "warlord", meets: "a hotel", allowance: "250", allowanceEvery: "week" });
  assert.equal(edited.lovers[0].voice, "warlord");
  assert.equal(edited.lovers[0].allowance, 250);
});

test("the Shadow Ledger holds the Architect's families, the children seeded there, what they reach and the money", async () => {
  const { shadowLedgerOf, shadowLedgerBlock } = await import("./affairs.js");
  let h = lines({}, "[HOUSEHOLD] lover add | name: Mia Hale | partner: Tom Hale | partner role: Treasury minister | voice: architect | reach: politics, money | standing: rising | gives: 2000 | per: month\n[HOUSEHOLD] lover add | name: Ava Price | voice: warlord");
  h = lines(h, "[HOUSEHOLD] child add | name: Leo | mother: Mia Hale | born: 2010-03-01 | secret: yes | raised by: Tom Hale | path: heir to the Hale bank");
  const ledger = shadowLedgerOf(h, { date: "2016-03-02" });
  assert.equal(ledger.families.length, 1);
  assert.equal(ledger.families[0].seeded[0].age, 6);
  assert.deepEqual(ledger.reach, { politics: 1, money: 1 });
  assert.equal(ledger.monthly, 2000);
  const block = shadowLedgerBlock(h, { date: "2016-03-02" });
  assert.match(block, /Mia Hale, in the family of Tom Hale \(Treasury minister\): ongoing; the family stands: rising; reaches politics, money; his children there: Leo \(6\), heading for heir to the Hale bank, suspicion 0\/100/);
  assert.match(block, /The Architect keeps this ledger/);
  assert.doesNotMatch(block, /Ava Price/);
  assert.match(shadowLedgerBlock(h, { skip: true }), /affair update \| name: <her> \| standing:/);
  const moved = fileAffairSkipLines({ household: h }, ["affair update | name: Mia Hale | standing: Tom made Chancellor"], { date: "2016-04-01" });
  assert.equal(normalizeHousehold(moved.world.household).lovers[0].standing, "Tom made Chancellor");
});

test("her own chat is told how her affair stands, and a skip never sees what she pays into an identity", async () => {
  const { herRecordBlock, normalizeHousehold } = await import("./household.js");
  const { affairsBlock } = await import("./affairs.js");
  const h = normalizeHousehold({ lovers: [{ name: "Mia Hale", cheatingOn: "Tom Hale", partnerKnows: "suspects", status: "paused", stages: [{ date: "2016-03-01", status: "paused", why: "Tom asked questions" }], meets: "a flat in Pimlico", cover: "pilates", allowance: 2000, allowanceTo: "Nightshade", voice: "architect", deceiving: "Seraphina" }] });
  const hers = herRecordBlock(h, "Mia Hale", { leader: "Zandar", bedroom: false });
  assert.match(hers, /Now: the affair is paused: they are not seeing each other for now \(since 2016-03-01: Tom asked questions\)/);
  assert.match(hers, /Tom Hale suspects something/);
  assert.match(hers, /They meet: a flat in Pimlico/);
  assert.match(hers, /She gives Zandar 2000 a month \(stopped while it is not going on\)/);
  assert.doesNotMatch(hers, /Seraphina|architect|Nightshade/i);
  assert.match(affairsBlock(h), /into Nightshade's account/);
  assert.doesNotMatch(affairsBlock(h, { skip: true }), /Nightshade|gives him/);
});
