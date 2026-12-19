/*! Open Historia — a venture's launch is his decision: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/ventureLaunch.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { advisorVenturesBlock, fileVentureReply, launchText, normalizeVentures, settleVentures, skipVenturesReminder, withLaunch, withPlannedRelease } from "./ventures.js";

const T = "2016-02-11";
const file = (record, reply, date = T) => { const done = fileVentureReply({ ventures: record }, reply, { date }); return { record: done.world.ventures, notes: done.notes, it: done.world.ventures.ventures[0] }; };
const skip = (record, from, to, lines = [], more = {}) => { const done = settleVentures(record, from, to, { lines, ...more }); return { record: done.ventures, notes: done.notes, it: done.ventures.ventures[0] }; };
const owners = { him: ["Zandar Zandarian", "Z Corpo"] };

// "WHY THE FUCK IS IT RELEASED THEN JAX" (HazePURPLEx's save, 2026-12-17): his own lines, as they were filed.
test("a test build sent to one person launches nothing, whatever the skip writes of it", () => {
  let { record, it } = file({}, "[VENTURE] add | name: Z-Booking | kind: app | stage: building | owner: Z Corpo | about: For Booking.com | launch: hold until Gillian Tans approves");
  assert.deepEqual([it.launch, it.launchHold], ["hold", "Gillian Tans approves"]);
  ({ record } = file(record, "[VENTURE] release | name: Z-Booking | what: Test build delivered to Booking.com with the one-page Booking journey | date: 2016-02-18"));
  const told = skipVenturesReminder(record, { player: "Zandar", owners, days: 11, to: "2016-02-22" });
  assert.match(told, /Z-Booking: NOT OUT, the whole period; its launch is ON HOLD until Gillian Tans approves/);
  assert.match(told, /that is not a launch/);
  const after = skip(record, T, "2016-02-22", ["venture update | name: Z-Booking | stage: launched | audience: 415 | release: Test build delivered to Booking.com, 2016-02-18 | result: passed around"], { owners });
  assert.deepEqual([after.it.stage, after.it.audience, after.it.launch], ["building", 0, "hold"]);
  assert.deepEqual(after.it.releases.map((rel) => [rel.status, Boolean(rel.did)]), [["out", false]], "handed over, and it did nothing to the public");
  assert.ok(!after.notes.some((note) => /launched/.test(note)));
});

test("a fix or a feature of one still being built is built into it, and does not launch it", () => {
  let { record } = file({}, "[VENTURE] add | name: A | kind: app | stage: building | launch: 2016-03-01\n[VENTURE] release | name: A | what: Four bug fixes | size: fix | date: 2016-02-13");
  let after = skip(record, T, "2016-02-18");
  assert.deepEqual([after.it.stage, after.it.audience, after.it.quality], ["building", 0, 51]);
  after = skip(after.record, "2016-02-18", "2016-03-05");
  assert.equal(after.it.stage, "launched");
  assert.ok(after.it.audience > 0 && after.notes.includes("A: launched"));
  assert.deepEqual(after.it.releases.map((rel) => [rel.what, rel.status, rel.date]), [["Four bug fixes", "out", "2016-02-13"], ["Launch", "out", "2016-03-01"]]);
  const later = skip(after.record, "2016-03-05", "2016-03-20");
  assert.equal(later.it.releases.filter((rel) => rel.what === "Launch").length, 1, "launched once");
});

test("launch now, today, on a day, moved, held and let go; held, only launch: now puts it out", () => {
  const made = (more) => file({}, `[VENTURE] add | name: A | kind: app | stage: building${more}`);
  for (const said of ["now", "today", T, "2016-02-01"]) assert.equal(made(` | launch: ${said}`).it.stage, "launched", said);
  assert.equal(made("\n[VENTURE] release | name: A | what: Launch | date: 2016-02-20").it.launch, "2016-02-20", "a release called Launch is its launch day");
  const day = made(" | launch: 2016-02-20");
  const moved = file(day.record, "[VENTURE] update | name: A | launch: 2016-04-01");
  assert.deepEqual([moved.it.launch, moved.it.releases.length], ["2016-04-01", 0], "moved, not a second one");
  assert.equal(file(moved.record, "[VENTURE] update | name: A | launch: none").it.launch, "");
  const held = file(moved.record, "[VENTURE] update | name: A | launch: on hold | hold: the licence");
  assert.equal(launchText(held.it), "its launch is ON HOLD until the licence");
  const slip = file(held.record, "[VENTURE] update | name: A | stage: launched");
  assert.equal(slip.it.stage, "building");
  assert.ok(slip.notes.some((note) => /not launched\. It is on hold/.test(note)));
  assert.equal(file(held.record, "[VENTURE] update | name: A | launch: now").it.stage, "launched");
  // Out, then taken back off the market: it stays off.
  const back = file(file(held.record, "[VENTURE] update | name: A | launch: now").record, "[VENTURE] update | name: A | stage: building");
  assert.equal(skip(back.record, T, "2016-06-01").it.stage, "building");
  // The same from its card.
  assert.equal(withLaunch(held.record, held.it.id, "now", { date: T }).ventures[0].stage, "launched");
  assert.equal(withLaunch(held.record, held.it.id, "2016-05-01", { date: T }).ventures[0].launch, "2016-05-01");
});

test("launched today, it grows from today, and a feature shipped today is out today with its effect told by the next skip", () => {
  const now = file({}, "[VENTURE] add | name: A | kind: app | stage: building | quality: 90 | launch: now");
  const after = skip(now.record, T, "2016-02-18");
  assert.ok(after.it.audience > 0 && after.it.releases[0].did && !after.it.releases[0].due);
  const live = normalizeVentures({ ventures: [{ name: "A", kind: "app", stage: "launched", audience: 5000, quality: 90 }] });
  const shipped = file(live, "[VENTURE] release | name: A | what: Dark mode | size: update | date: today");
  assert.deepEqual([shipped.it.releases[0].status, shipped.it.releases[0].date], ["out", T]);
  assert.ok(skip(shipped.record, T, "2016-02-18").it.releases[0].did);
  assert.equal(withPlannedRelease(live, live.ventures[0].id, { what: "Later", date: "2016-03-01" }, { date: T }).ventures[0].releases[0].status, "planned");
  // A test build of one already out brings it nobody.
  const tested = file(live, "[VENTURE] release | name: A | what: Beta build | test: yes | date: 2016-02-12");
  const plain = skip(live, T, "2016-02-18").it.audience;
  assert.equal(skip(tested.record, T, "2016-02-18").it.audience, plain);
});

test("a save from before: its planned Launch is its launch day, and any other release is not", () => {
  const old = (what) => normalizeVentures({ ventures: [{ name: "A", kind: "app", stage: "building", releases: [{ id: "r1", what, date: "2016-03-01", status: "planned" }] }] }).ventures[0];
  assert.deepEqual([old("Launch").launch, old("Launch").releases.length], ["2016-03-01", 0]);
  assert.deepEqual([old("Test build").launch, old("Test build").releases.length], ["", 1]);
});

test("the Advisor keeps every feature built into it, and may say anew what it is when he changes it", () => {
  const features = ["Offline mode", "Group conversations", "Camera translation", "Accent coach", "Pre-trip mode"];
  const live = { ventures: [{ name: "Z-Trip", kind: "app", stage: "launched", audience: 500, about: "An app for Booking.com", releases: features.map((what, index) => ({ id: `r${index}`, what, date: `2016-01-0${index + 1}`, status: "out", size: "update" })) }] };
  const told = advisorVenturesBlock(live, { player: "Zandar", date: T });
  for (const what of features) assert.ok(told.includes(what), what);
  assert.match(told, /BUILT INTO IT ALREADY, never offered or made again as new/);
  assert.equal(file(live, "[VENTURE] update | name: Z-Trip | about: His own travel app").it.about, "An app for Booking.com");
  assert.equal(file(live, "[VENTURE] update | name: Z-Trip | new about: His own travel app, with nobody's name on it").it.about, "His own travel app, with nobody's name on it");
  const long = `All of it ${"word ".repeat(80)}`;
  assert.match(file(live, `[VENTURE] release | name: Z-Trip | what: ${long} | date: 2016-03-01`).it.releases.at(-1).what, / word…$/, "cut at a word");
});

// "Can we confirm it will neewr launch manually?" (HazePURPLEx, 2026-12-17): every way there is but his own word.
test("nothing but his own launch puts one out", () => {
  for (const launch of ["", " | launch: hold", " | launch: 2016-04-01"]) {
    const { record } = file({}, `[VENTURE] add | name: A | kind: app | stage: building${launch}`);
    const still = (after, why) => assert.equal(normalizeVentures(after).ventures[0].stage, "building", `${why}${launch}`);
    still(skip(record, T, launch.includes("04") ? "2016-03-31" : "2018-02-11").record, "time");
    for (const line of ["stage: launched | audience: 500", "stage: big", "launch: now", "launch: 2016-02-12"]) still(skip(record, T, "2016-02-18", [`venture update | name: A | ${line}`]).record, `a skip's ${line}`);
    for (const line of ["[VENTURE] release | name: A | what: Version 1.0 | size: big | date: today", "[VENTURE] update | name: A | auto: yes", "[VENTURE] update | name: A | stage: launched", "[VENTURE] update | name: A | stage: growing", "[VENTURE] add | name: A | kind: app | stage: launched"]) still(skip(file(record, line).record, T, "2016-02-18").record, line);
    for (const line of ["launch: now", "launch: 2016-02-12", "stage: launched"]) still(skip(fileVentureReply({ ventures: record }, `[VENTURE] update | name: A | ${line}`, { date: T, mayLaunch: false }).world.ventures, T, "2016-02-18").record, `the records' check, ${line}`);
    assert.equal(file(record, "[VENTURE] update | name: A | launch: now").it.stage, "launched", "his word, through the Advisor");
  }
  const read = fileVentureReply({}, "[VENTURE] add | name: B | kind: app | stage: launched", { date: T, mayLaunch: false });
  assert.equal(read.world.ventures.ventures[0].stage, "building");
});
test("both background checks file without the right to launch", async () => {
  const { readFileSync } = await import("node:fs");
  const main = readFileSync(new URL("../Game/AI/main.jsx", import.meta.url), "utf8");
  const checks = main.split("\n").filter(line => line.includes("await fileRecordLines({ lines,"));
  assert.equal(checks.length, 2);
  for (const call of checks) assert.match(call, /mayLaunch: false, (?:fromSkip: true, )?guard: recordCheckGuard\(/);
});
