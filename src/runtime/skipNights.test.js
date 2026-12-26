// Nights a time skip's story has him spend with a woman of his are logged (skipNights.js). Invented people only.
import test from "node:test";
import assert from "node:assert/strict";
import { moodOf, boastsOf } from "./dicksBook.js";
import { applyOps, normalizeHousehold, readHouseholdLines, stageOf } from "./household.js";
import { nightsMayBeWith, skipNightsBlock, withSkipNights } from "./skipNights.js";

const world = (household = {}, people = []) => ({
  character: { born: "1990-01-01" },
  circle: { people: [
    { id: "p1", name: "Ada Example", group: "people", stage: "girlfriend", status: "active", born: "1992-04-01" },
    { id: "p2", name: "Bea Example", group: "people", stage: "met", status: "active", born: "1991-04-01" },
    { id: "p3", name: "Cat Example", group: "people", stage: "talking", status: "active", born: "1993-04-01" },
    { id: "p7", name: "Gia Example", group: "people", stage: "girlfriend", status: "active", born: "1992-04-01" },
    { id: "p4", name: "Dee Example", group: "people", stage: "girlfriend", status: "active" },
    ...people,
  ] },
  household: { girlfriends: [{ name: "Ada Example", since: "2015-12-01" }], settings: { tiersBy: "scenes" }, log: { rows: ["Ada Example", "Cat Example"].map((name) => ({ name, times: 1, counts: {}, lastNight: name === "Ada Example" ? "2015-12-21" : "2015-12-20" })), nights: [{ name: "Cat Example", date: "2015-12-20" }, { name: "Ada Example", date: "2015-12-21" }] }, ...household },
});
const period = { from: "2016-01-01", to: "2016-02-01" };
const rowOf = (w, name) => normalizeHousehold(w.household).log.rows.find((row) => row.name === name);

test("a girlfriend's nights in a skip count, each day once, and his mood and his regular follow", () => {
  const before = world();
  assert.equal(moodOf(before.household, "2016-02-01").word, "In mourning");
  const { world: after, nights } = withSkipNights(before, ["night | with: Ada Example | dates: 2016-01-09, 2016-01-16, 2016-01-16, 2016-01-30"], period);
  assert.deepEqual(nights.map((night) => night.date), ["2016-01-09", "2016-01-16", "2016-01-30"]);
  assert.equal(rowOf(after, "Ada Example").times, 4);
  assert.equal(rowOf(after, "Ada Example").lastNight, "2016-01-30");
  assert.equal(moodOf(after.household, "2016-02-01").word, "Ready");
  assert.deepEqual(boastsOf(after.household).regular, { name: "Ada Example", nights: 4 });
  assert.equal(stageOf(before.household).count, 2);
  assert.equal(stageOf(after.household).count, 2, "his stage goes by the scenes he played, never by a skip");
  assert.equal(withSkipNights(after, ["night | with: Ada Example | dates: 2016-01-09"], period).nights.length, 0, "the same night again is no second one");
});

test("a first night counts like any other; an age nobody knows, under 18, his family or somebody dead never does", () => {
  assert.deepEqual(nightsMayBeWith(world(), { date: "2016-02-01" }), ["Ada Example", "Cat Example", "Bea Example", "Gia Example"]);
  const more = world({ log: { rows: ["Dee Example", "Eve Example", "Fay Example"].map((name) => ({ name, times: 1, counts: {}, lastNight: "2015-12-20" })) } }, [
    { id: "p5", name: "Eve Example", group: "people", stage: "girlfriend", status: "active", born: "2000-01-01" }, { id: "p6", name: "Fay Example", group: "people", stage: "wife", status: "dead", born: "1990-01-01" }]);
  for (const name of ["Dee Example", "Eve Example", "Fay Example"]) assert.ok(!nightsMayBeWith(more, { date: "2016-02-01" }).includes(name), "no age known, under 18, or dead");
  assert.ok(!nightsMayBeWith(world({}, [{ id: "p8", name: "Ivy Example", group: "people", stage: "family", status: "active", born: "1990-01-01" }]), { date: "2016-02-01" }).includes("Ivy Example"), "family");
  const first = withSkipNights(world(), ["night | with: Gia Example | dates: 2016-01-09"], period); assert.equal(first.nights.length, 1); assert.deepEqual([rowOf(first.world, "Gia Example").times, rowOf(first.world, "Gia Example").lastNight], [1, "2016-01-09"]);
  for (const name of ["Dee Example", "Nobody Example"]) assert.equal(withSkipNights(world(), [`night | with: ${name} | dates: 2016-01-09`], period).nights.length, 0, name);
});

test("only days of the period, the one it lands on too; a line with no date logs nothing", () => {
  const { nights } = withSkipNights(world(), ["night | with: Ada Example | dates: 2015-12-30, 2016-01-20, 2016-02-01, 2016-03-01", "night | with: Ada Example"], period);
  assert.deepEqual(nights.map((night) => night.date), ["2016-01-20", "2016-02-01"]);
  const day = { from: "2016-01-09", to: "2016-01-10" }, once = withSkipNights(world(), ["night | with: Ada Example | dates: 2016-01-10"], day);
  assert.equal(once.nights.length, 1, "a day's skip");
  assert.equal(withSkipNights(once.world, ["night | with: Ada Example | dates: 2016-01-10"], { from: "2016-01-10", to: "2016-01-11" }).nights.length, 0, "said again by the next: once");
});

test("a night a scene or an arrangement already logged is not counted twice", () => {
  const had = world({ log: { rows: [{ name: "Ada Example", times: 1, counts: {}, lastNight: "2016-01-09" }], nights: [{ name: "Ada Example", date: "2016-01-09", arrangement: "arr-1" }] } });
  assert.equal(withSkipNights(had, ["night | with: Ada Example | date: 2016-01-09"], period).nights.length, 0);
});

test("the skip is told the line only where there is someone it could be for", () => {
  assert.match(skipNightsBlock(world(), { player: "Test Player", date: "2016-01-01" }), /with somebody known to be 18 or over, a first night too, add one characterUpdates line for her: night \| with:.*never his family, never a real person, never a robot/);
  assert.match(skipNightsBlock(world(), { date: "2016-01-01" }), /Her name and the days only, no detail/);
  assert.equal(skipNightsBlock({ character: { born: "1990-01-01" }, circle: { people: [] }, household: { contacts: [{ name: "Bea Example" }] } }, { date: "2016-01-01" }), "", "nobody: not a character more is sent");
});

test("her age is asked on the day of the night, never on the day the skip ends", () => {
  const born = (day) => { const w = world(); w.circle.people = w.circle.people.map((one) => (one.name === "Ada Example" ? { ...one, born: day } : one)); return w; };
  const lines = ["night | with: Ada Example | dates: 2016-01-09, 2016-01-19, 2016-01-20, 2016-01-25"];
  assert.deepEqual(withSkipNights(born("1998-01-20"), lines, period).nights.map((night) => night.date), ["2016-01-20", "2016-01-25"], "nothing before her 18th birthday");
  assert.doesNotMatch(skipNightsBlock(born("1998-01-20"), { date: "2016-01-01" }), /Ada Example/, "nor is the skip told of her before it");
  const him = { ...world(), character: { born: "1998-01-20" } };
  assert.deepEqual(withSkipNights(him, lines, period).nights.map((night) => night.date), ["2016-01-20", "2016-01-25"], "nor before his");
});

test("told of again more fully, a skip's night gives way: it is one night, and two reports are two", () => {
  const after = withSkipNights(world(), ["night | with: Ada Example | dates: 2016-01-09, 2016-01-16"], period).world.household;
  const add = (h, more) => applyOps(h, [{ kind: "night", op: "add", resolved: true, fields: { name: "Ada Example", date: "2016-01-09", ...more } }], { date: "2016-02-01" }).household;
  const times = (h) => h.log.rows.find((row) => row.name === "Ada Example").times;
  for (const more of [{}, { __report: "the kitchen" }, { __sceneId: "s-1" }]) {
    const told = add(after, more);
    assert.equal(times(told), 3, JSON.stringify(more));
    assert.deepEqual(told.log.nights.filter((night) => night.date === "2016-01-09").map((night) => night.arrangement), [undefined]);
    assert.equal(told.log.rows.find((row) => row.name === "Ada Example").lastNight, "2016-01-16");
  }
  assert.equal(times(add(add(after, { __report: "the kitchen" }), { __report: "the sea" })), 4);
  assert.equal(times(add(after, { __arrangement: "arr-1" })), 3, "a standing arrangement's too");
});

test("a night is taken out by her name and its day, with the counts it brought (B-25)", () => {
  const line = (text) => (h) => applyOps(h, readHouseholdLines(text), { date: "2016-02-01" }).household;
  const rowIn = (h, name) => h.log.rows.find((row) => row.name === name);
  const skipped = withSkipNights(world(), ["night | with: Ada Example | dates: 2016-01-09, 2016-01-16"], period).world.household;
  const one = line("[HOUSEHOLD] night remove | name: Ada Example | date: 2016-01-16")(skipped);
  assert.deepEqual([rowIn(one, "Ada Example").times, rowIn(one, "Ada Example").lastNight, one.log.nights.length], [2, "2016-01-09", 3], "one a skip logged too");
  for (const text of ["[HOUSEHOLD] night remove | name: Ada Example | date: 2016-01-20", "[HOUSEHOLD] night remove | name: Ada Example", "[HOUSEHOLD] night remove | name: Nobody Example | date: 2016-01-09"]) assert.deepEqual(line(text)(skipped).log, skipped.log, `nothing changes: ${text}`);
  // One report's night: its counts go with it, and the other of a group's night no longer had her there.
  const report = applyOps(normalizeHousehold({}), [
    { kind: "night", op: "add", resolved: true, fields: { name: "Ada Example", date: "2016-01-09", with: ["Cat Example"], acts: "kiss 2", __report: "the flat | count kiss 2" } },
    { kind: "night", op: "add", resolved: true, fields: { name: "Cat Example", date: "2016-01-09", with: ["Ada Example"], acts: "kiss 1", __report: "the flat | count kiss 1" } },
    { kind: "night", op: "add", resolved: true, fields: { name: "Ada Example", date: "2016-01-12", acts: "kiss 3" } },
  ], { date: "2016-02-01" }).household;
  assert.equal(rowIn(report, "Ada Example").counts.kiss, 5);
  const less = line("[HOUSEHOLD] night remove | name: Ada Example | date: 2016-01-09")(report);
  assert.deepEqual([rowIn(less, "Ada Example").times, rowIn(less, "Ada Example").counts.kiss, less.log.nights.find((night) => night.name === "Cat Example").with?.length || 0], [1, 3, 0]);
  const none = line("[HOUSEHOLD] night remove | name: Cat Example | date: 2016-01-09")(less);
  assert.equal(rowIn(none, "Cat Example"), undefined, "her only night: she is off the log, and off his lovers with it");
  assert.equal(none.lovers.some((lover) => lover.name === "Cat Example"), false);
});
