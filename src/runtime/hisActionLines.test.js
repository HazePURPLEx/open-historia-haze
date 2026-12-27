/*! Open Historia © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His own Actions reach his records (BUGS.md B-11 to B-15, 2026-12-21): a skip's line that names one of them by its id
// is filed as his Advisor's; the story's own lines keep every limit they had. The whole skip: repro/actions on the
// agents/board branch, and NE_VARIANT=ordered scripts/demo/nativeEvents.sh.
import test from "node:test";
import assert from "node:assert/strict";
import { applyCharacterOps, readCharacterLines } from "./character.js";
import { fileCircleReply, fileCircleSkipLines, normalizeCircle } from "./circle.js";
import { fileDealReply, normalizeDeals } from "./deals.js";
import { actionsLeft, asAdvisorLine, hisRecordsBlock, isHisOrder, laterPartRule, markOf, splitHisLines, sumIn } from "./hisActionLines.js";
import { applyVentureOps, readVentureLines } from "./ventures.js";

const orders = ["a-1", "a-2"];
const events = [{ date: "2016-01-03", impacts: { actionIds: ["a-1"] } }];
const split = (lines, options = {}) => splitHisLines(lines, { orders, events, date: "2016-01-08", isFortune: (name) => name.toLowerCase() === "fortune", ...options });

test("a line is his only by the exact id of an Action he queued, never by its words", () => {
  for (const said of ["a-1", "[a-1]", " a-1 `"]) assert.ok(isHisOrder(said, orders), said);
  for (const said of ["", "a-9", "yes", "his Action", "A-1", undefined]) assert.ok(!isHisOrder(said, orders), String(said));
  assert.ok(!isHisOrder("a-1", []));
  assert.deepEqual(markOf("circle update | name: Ann | action: a-1 | stage: wife", orders), { id: "a-1", line: "circle update | name: Ann | stage: wife" });
  const { his, rest } = split(["circle update | name: Ann | stage: wife | action: a-9", "circle update | name: Ann | stage: girlfriend, by his Action"]);
  assert.deepEqual(his, []);
  assert.deepEqual(rest, ["circle update | name: Ann | stage: wife", "circle update | name: Ann | stage: girlfriend, by his Action"], "the story's own, with a mark of nobody's taken off");
});

test("each kind of line goes to the record his Advisor files it in, on the day its event gives", () => {
  assert.equal(asAdvisorLine("circle add | name: Ann"), "[CIRCLE] add | name: Ann");
  assert.equal(asAdvisorLine("- child add | name: Ivy"), "[HOUSEHOLD] child add | name: Ivy");
  assert.equal(asAdvisorLine("rival add | name: Crane"), "[LEDGER] rival add | name: Crane");
  assert.equal(asAdvisorLine("[HOUSEHOLD] cult add | name: Flame"), "[HOUSEHOLD] cult add | name: Flame");
  assert.equal(asAdvisorLine("power add | name: Flight"), "[CHARACTER] power add | name: Flight");
  assert.equal(asAdvisorLine("rival add | country: France | name: Fusion", "SCIENCE"), "[SCIENCE] rival add | country: France | name: Fusion");
  const { his, rest } = split(["circle add | name: Ann | action: a-1", "deal update | with: Acme | status: accepted | action: a-2", "stat | Charm | +5 | a haircut | action: a-1", "venture update | name: Zed | staff: +20 | action: a-1", "home | Japan | action: a-1", "text | from: Mum | hi"]);
  assert.deepEqual(his.map((entry) => [entry.date, entry.line]), [["2016-01-03", "[CIRCLE] add | name: Ann"], ["2016-01-08", "[DEAL] update | with: Acme | status: accepted"]]);
  assert.deepEqual(rest, ["stat | Charm | +5 | a haircut", "venture update | name: Zed | staff: +20 | action: a-1", "home | Japan", "text | from: Mum | hi"], "a venture's keeps its mark for the settlement; the rest are filed in full by a skip already");
});

test("money he wins reaches his Fortune, and what he bought, sold or signed for is never counted twice (B-13)", () => {
  assert.deepEqual(split(["stat | Fortune | +5000000 | the lottery | action: a-1"]).his, [{ id: "a-1", date: "2016-01-03", fortune: "+5000000", why: "the lottery" }]);
  assert.deepEqual(split(["stat | Fortune | +5000000 | the lottery"]).rest, ["stat | Fortune | +5000000 | the lottery"], "the story's own stays with the reader that refuses it");
  const lines = (...said) => split(said).his.map((entry) => entry.line ?? "fortune");
  assert.deepEqual(lines("item add | name: House | price: 2000000 | action: a-1", "spend | amount: 2,000,000 | on: House | action: a-1", "stat | Fortune | -2000000 | the house | action: a-1"), ["[CHARACTER] item add | name: House | price: 2000000"]);
  assert.deepEqual(lines("deal offer | with: Acme | from: them | once: 5000 | action: a-1", "earn | amount: 5000 | from: Acme | action: a-1"), ["[DEAL] offer | with: Acme | from: them | once: 5000"]);
  // (Claude C's check: `repro/actions/money.json`.) The other way is another payment: a gift, and the car it bought.
  assert.equal(lines("earn | amount: 20000 | from: my uncle | action: a-1", "item add | name: Mini | price: 20000 | action: a-1").length, 2);
  assert.equal(lines("earn | amount: 5000 | from: the races | action: a-1", "business money | name: Nova | amount: 5000 | from: him | action: a-1").length, 2);
  assert.equal(lines("spend | amount: £5k | on: Nova | action: a-1", "business money | name: Nova | amount: 5000 | from: him | action: a-1").length, 1);
  assert.equal(lines("earn | amount: 10000 | from: the trust | action: a-1", "regular add | name: Trust | kind: income | amount: 10000 | every: month | action: a-1").length, 2);
  // A deal pays its own sum, and only that; one of his offers' as it stood before the skip too.
  const dealSums = (party) => (party === "Fenwick Labs" ? [{ sum: 5000, out: false }] : []);
  const signed = (...said) => split(["deal update | with: Fenwick Labs | status: accepted | action: a-1", ...said], { dealSums }).his.length - 1;
  assert.deepEqual([signed("earn | amount: 5000 | from: Fenwick | action: a-1"), signed("earn | amount: 900 | from: a bet | action: a-1"), signed("spend | amount: 5000 | on: a party | action: a-1")], [0, 1, 1]);
  // One win told two ways, or with where it left him.
  assert.equal(lines("earn | amount: 1234 | from: a scratchcard | action: a-1", "stat | Fortune | +1,234 | a scratchcard | action: a-1").length, 1);
  assert.equal(lines("earn | amount: 1234 | from: a scratchcard | action: a-1", "stat | Fortune | 9,999 | now | action: a-1").length, 1);
  assert.equal(lines("stat | Fortune | 9,999 | he sets it | action: a-1").length, 1);
  assert.deepEqual([sumIn("£1.2 million"), sumIn("-900"), sumIn("5k"), sumIn("20,000 pounds"), sumIn("none")], [1200000, -900, 5000, 20000, 0]);
  // Another sum, or another Action's, is its own.
  assert.equal(lines("business sell | name: Nova | price: 500 | action: a-1", "earn | amount: 900 | from: a bet | action: a-1").length, 2);
  assert.equal(lines("business sell | name: Nova | price: 500 | action: a-1", "earn | amount: 500 | from: a bet | action: a-2").length, 2);
});

test("girlfriend and wife by his Action, any number hired and a new role; never for someone under age (B-11, B-14)", () => {
  const world = { circle: normalizeCircle({ people: [{ id: "c", name: "Clemency Ashworth", group: "people", role: "junior writer", born: "1995-01-01" }, { id: "y", name: "Young One", group: "people", born: "2001-01-01" }] }) };
  const file = (lines) => fileCircleReply(world, split(lines).his.map((entry) => entry.line).join("\n"), { date: "2016-01-03" }).world.circle;
  const said = file(["circle update | name: Clemency Ashworth | stage: wife | role: editor in chief | action: a-1", "circle update | name: Young One | stage: girlfriend | action: a-1",
    ...["Ann", "Bea", "Cat", "Dee", "Eve"].map((name) => `circle add | name: ${name} Hale | group: circle | role: engineer | action: a-2`)]);
  const of = (name) => said.people.find((person) => person.name === name);
  assert.deepEqual([of("Clemency Ashworth").stage, of("Clemency Ashworth").role], ["wife", "editor in chief"]);
  assert.ok(!of("Young One").stage, "the adults-only rule holds for his Actions too");
  assert.equal(said.people.length, 7);
  // The story's own still does none of it.
  const told = fileCircleSkipLines(world, split(["circle update | name: Clemency Ashworth | stage: wife", ...["Ann", "Bea", "Cat", "Dee", "Eve"].map((name) => `circle add | name: ${name} Hale`)]).rest, { date: "2016-01-08" }).world.circle;
  assert.ok(!told.people.find((person) => person.name === "Clemency Ashworth").stage);
  assert.equal(told.people.length, 7, "everybody new has a card, as many as there are");
});

test("a deal his Action signs is signed (B-12)", () => {
  const world = { deals: { deals: [{ id: "d", with: "Fenwick Labs", status: "talking", turn: "him", terms: [], offers: { theirs: { once: 5000 } }, history: [], started: "2016-01-01" }] } };
  const [{ line, date }] = split(["deal update | with: Fenwick Labs | status: accepted | terms: theirs | action: a-1"]).his;
  const [deal] = normalizeDeals(fileDealReply(world, line, { date, player: "P" }).world.deals).deals;
  assert.deepEqual([deal.status, deal.signed, deal.pay.once], ["accepted", "2016-01-03", 5000]);
});

test("a venture his Action starts, prices or pays for is kept as he wrote it (B-15)", () => {
  const apply = (line, record = { ventures: [] }) => applyVentureOps(record, readVentureLines(line, { tagged: false }), { date: "2016-01-08", skip: true, orders }).ventures.ventures;
  const [made] = apply("venture add | name: Pingle | kind: app | stage: launched | audience: 40000 | action: a-1");
  assert.deepEqual([made.name, made.stage, made.audience], ["Pingle", "launched", 40000]);
  assert.equal(apply("venture add | name: Pingle | kind: app | stage: launched | audience: 40000").length, 0, "the story starts none of his");
  const shop = { ventures: [{ id: "s", name: "Shop", kind: "business", stage: "growing", audience: 100, orders: 1, price: 20, staff: 3, wage: 20000 }] };
  const [now] = apply("venture update | name: Shop | price: 30 | wage: 25000 | action: a-1", shop);
  assert.deepEqual([now.price, now.wage, now.staff], [30, 25000, 3]);
  assert.equal(apply("venture update | name: Shop | price: 30", shop)[0].price, 20);
});

test("a robot his Action finishes is finished, once and paid for once (B-15)", () => {
  const ready = (character, line) => applyCharacterOps(character, readCharacterLines(line), { date: "2016-01-06" });
  const made = ready({}, "[CHARACTER] build add | name: Bolt | does: walks | size: robot | ready: yes");
  assert.equal(made.character.builds[0].status, "ready");
  assert.ok(made.delta < 0);
  const begun = applyCharacterOps({}, readCharacterLines("[CHARACTER] build add | name: Bolt | size: robot"), { date: "2016-01-05" }).character;
  const done = ready(begun, "[CHARACTER] build add | name: Bolt | ready: yes");
  assert.deepEqual([done.character.builds[0].status, done.delta], ["ready", 0]);
});

test("the story is told of the mark only where he queued an Action", () => {
  assert.equal(hisRecordsBlock([]), "");
  assert.equal(hisRecordsBlock([{ status: "planned", kind: "chat" }, { status: "resolved", kind: "action" }]), "");
  const told = hisRecordsBlock([{ status: "planned", kind: "action" }], { ventures: true });
  assert.match(told, /end each record line one of his Actions makes with \| action: <its id>/i);
  assert.match(told, /cult add \| name \| head/, "the field the Household reads");
  // (Eighty more from 23 December, for a firm he buys: within what the business plan may add to a skip. And
  // seventy for units of his own: units/plan.md, 150 a skip with what those he has are.)
  assert.ok(told.length < 945, `${told.length}`);
});

test("an Action no event carried out keeps its lines for the skip that does, and one line written twice is one change (B-23)", () => {
  const line = "earn | amount: 500 | from: the lottery | action: a-1";
  const { his, rest, held } = splitHisLines([line, line, "venture update | name: Zed | staff: +20 | action: a-1", "venture update | name: Zed | staff: +20 | action: a-1", "earn | amount: 9 | from: a bet | action: a-2", "venture update | name: Zed | staff: +5 | action: a-2"], { orders: ["a-1"], waiting: ["a-2"], date: "2016-01-08" });
  assert.deepEqual(his.map((entry) => entry.line), ["[CHARACTER] earn | amount: 500 | from: the lottery"]);
  assert.deepEqual(rest, ["venture update | name: Zed | staff: +20 | action: a-1"]);
  assert.equal(held.length, 2, "neither filed now nor taken for the story's own");
});

test("a law is his Action's to pass, and never the story's (B-17)", () => {
  const { his, rest } = split(["law pass | country: United Kingdom | title: Robot Rights Act | area: Justice | summary: Robots gain rights. | action: a-1", "law repeal | title: Old Act | action: a-2", "law pass | title: Story Act | summary: nobody ordered it"]);
  assert.deepEqual(his.map(({ date, law }) => [date, law.op, law.country, law.title, law.text]), [["2016-01-03", "pass", "United Kingdom", "Robot Rights Act", "Robots gain rights."], ["2016-01-08", "repeal", "", "Old Act", ""]]);
  assert.deepEqual(rest, ["law pass | title: Story Act | summary: nobody ordered it"], "which no reader of a skip's lines files");
});

test("a long skip in parts: what is left to tell, and what a later part is told to leave (B-16)", async () => {
  const actions = [{ id: "a-1", status: "planned" }, { id: "a-2", status: "planned" }, { id: "a-3", status: "resolved" }];
  assert.deepEqual(actionsLeft(actions).map((action) => action.id), ["a-1", "a-2"]);
  assert.deepEqual(actionsLeft(actions, events).map((action) => action.id), ["a-2"]);
  assert.match(laterPartRule("2016-03-24"), /on or after 2016-03-24 belongs to a later part/);
  const { mergeSegmentPayloads } = await import("../Game/AI/jumpSegments.js");
  const win = (from, id = "a-1") => `earn | amount: 1000 | from: ${from} | action: ${id}`;
  const merged = mergeSegmentPayloads([{ events: [], characterUpdates: [win("the lottery"), win("a bet"), "stat | Charm | +1 | x"] }, { events: [], characterUpdates: [win("the lottery win"), win("a race", "a-2"), "stat | Charm | +1 | y"] }]);
  assert.deepEqual(merged.characterUpdates, [win("the lottery"), win("a bet"), "stat | Charm | +1 | x", win("a race", "a-2"), "stat | Charm | +1 | y"], "one Action's lines are one part's; the story's own go on");
});

test("a price by another name is still a price, and a first month beside regular money is paid", () => {
  const kept = (...lines) => split(lines.map((line) => `${line} | action: a-1`)).his.map((entry) => entry.line);
  assert.deepEqual(kept("item add | name: Jaguar | cost: £20,000", "spend | amount: 20k | on: car"), ["[CHARACTER] item add | name: Jaguar | cost: £20,000"]);
  assert.equal(kept("regular add | name: Office | price: 1500 | every: month", "spend | amount: 1500 | on: first month").length, 2);
});
