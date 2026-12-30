import test from "node:test";
import assert from "node:assert/strict";
import {
  advisorHouseholdBlock, applyOps, birthsDue, dueSoon, emptyHousehold, fileReply, isPrivateChannelChat, keeperBlock,
  keeperRole, normalizeHousehold, parseLooseDate, readHouseholdLines, readReports, recordText, statCounts, tierAt,
  totalTimes, withHouseholdStats, withoutHouseholdLines,
} from "./household.js";

test("loose dates read the way reports write them", () => {
  assert.equal(parseLooseDate("2016-03-03"), "2016-03-03");
  assert.equal(parseLooseDate("Friday 1 January 2016"), "2016-01-01");
  assert.equal(parseLooseDate("March 3, 2016"), "2016-03-03");
  assert.equal(parseLooseDate("due 3 Mar", "2016-01-10"), "2016-03-03");
  assert.equal(parseLooseDate("5 Jan", "2016-02-01"), "2017-01-05");
  assert.equal(parseLooseDate("soon"), "");
});

test("[HOUSEHOLD] lines are read, filed and taken out of the reply", () => {
  const reply = [
    "Done, darling. She's on the list.",
    "[HOUSEHOLD] bride add | name: Mia Torres | age: 24 | job: surgeon | rank: Bud",
    "[HOUSEHOLD] chronicle add | date: 2016-02-14 | text: Promised Mia dinner in Paris",
    "[HOUSEHOLD] pregnancy add | mother: Ava | conceived: 2016-01-05 | due: 2016-02-05",
  ].join("\n");
  assert.equal(readHouseholdLines(reply).length, 3);
  const done = fileReply(emptyHousehold(), reply, { date: "2016-01-10" });
  assert.equal(done.changed, 3);
  assert.equal(done.reply, "Done, darling. She's on the list.");
  assert.equal(done.household.brides[0].name, "Mia Torres");
  assert.equal(done.household.brides[0].since, "2016-01-10");
  assert.equal(done.household.pregnancies[0].due, "2016-02-05");
  // The same lines again change nothing new but the chronicle, which is not doubled.
  const again = fileReply(done.household, reply, { date: "2016-01-10" });
  assert.equal(again.household.chronicle.length, 1);
  assert.equal(withoutHouseholdLines("a\n[HOUSEHOLD] x\nb"), "a\nb");
});

test("a newborn is named, a bride removed, a lover updated", () => {
  let h = applyOps(emptyHousehold(), [
    { kind: "lover", op: "add", fields: { name: "Sara", cheatingOn: "Tom (husband)" } },
    { kind: "pregnancy", op: "add", fields: { mother: "Sara", due: "2016-02-01" } },
  ], { date: "2016-01-01" }).household;
  assert.equal(h.pregnancies[0].kind, "secret");
  assert.equal(h.pregnancies[0].raisedBy, "Tom");
  const born = birthsDue(h, "2016-02-03");
  assert.equal(born.births.length, 1);
  assert.equal(born.household.children[0].secret, true);
  assert.equal(born.household.children[0].name, "");
  assert.equal(born.household.pregnancies.length, 0);
  assert.match(born.household.chronicle.at(-1).text, /Birth: a child to Sara, raised by Tom \(secret\)/);
  h = fileReply(born.household, "[HOUSEHOLD] child update | mother: Sara | name: Leo", { date: "2016-02-04" }).household;
  assert.equal(h.children[0].name, "Leo");
  h = fileReply(h, "[HOUSEHOLD] suspicion set | child: Leo | level: 40 | note: Tom's mother noticed the eyes", { date: "2016-02-04" }).household;
  assert.equal(h.children[0].suspicion, 40);
  for (const said of ["40/100", "40%"]) assert.equal(fileReply(h, `[HOUSEHOLD] suspicion set | child: Leo | level: ${said}`, { date: "2016-02-04" }).household.children[0].suspicion, 40, said);
  assert.equal(fileReply(h, "[HOUSEHOLD] suspicion set | child: Leo | level: growing", { date: "2016-02-04" }).household.children[0].suspicion, 40, "no number leaves it");
  assert.deepEqual(statCounts(h), { brides: 0, children: 0, partners: 1 });
  assert.match(recordText(h, "ledger"), /Leo, born 2016-02-01, mother Sara, secret \(raised by Tom\), suspicion 40\/100/);
});

test("night reports are filed into the log, the lovers, the bloodline and the chronicle, once", () => {
  const report = [
    "Some story first.",
    "[EVENT SUMMARY]",
    "Night with Sara",
    "About forty words.",
    "[FOR SCARLET]",
    "Saturday 9 January 2016 | The Ivy, Los Angeles",
    "Sara Lin: lover | cheating on Tom Reed, her husband | first night",
    "Acts: kisses 3, dances 2",
    "[FOR VELVET]",
    "9 January 2016 | Sara Lin",
    "Pregnant: yes, due 9 February 2016",
    "Chronicle: wants to see him again Friday",
  ].join("\n");
  const ops = readReports(report, { date: "2016-01-09" });
  assert.ok(ops.some((op) => op.kind === "night"));
  let h = fileReply(emptyHousehold(), report, { date: "2016-01-10", reports: true }).household;
  assert.equal(h.lovers[0].name, "Sara Lin");
  assert.equal(h.lovers[0].cheatingOn, "Tom Reed (husband)");
  assert.equal(h.lovers[0].firstNight, "2016-01-09");
  assert.deepEqual(h.log.columns, ["kisses", "dances"]);
  assert.deepEqual(h.log.rows[0], { name: "Sara Lin", times: 1, counts: { kisses: 3, dances: 2 }, lastNight: "2016-01-09" });
  assert.equal(h.pregnancies[0].due, "2016-02-09");
  assert.equal(h.pregnancies[0].kind, "secret");
  assert.match(h.chronicle[0].text, /Sara Lin: wants to see him again Friday/);
  // Pasted again: the same woman on the same day is filed once.
  h = fileReply(h, report, { date: "2016-01-10", reports: true }).household;
  assert.equal(totalTimes(h), 1);

  const nightReport = [
    "[NIGHT REPORT] 12 January 2016 | Rosehaven",
    "Sara Lin: lover, not her first night",
    "Cheating: on Tom Reed, her husband",
    "Night: what happened.",
    "Acts: kisses 1, hugs 4",
    "Pregnant: no",
    "Chronicle: none",
  ].join("\n");
  h = fileReply(h, nightReport, { date: "2016-01-12", reports: true }).household;
  assert.equal(h.log.rows[0].times, 2);
  assert.equal(h.lovers[0].firstNight, "2016-01-09");
  assert.deepEqual(h.log.rows[0].counts, { kisses: 4, dances: 2, hugs: 4 });
  assert.equal(h.chronicle.length, 1);
  h = { ...h, settings: { ...h.settings, tiers: "Eager 0, Confident 2" } };
  assert.equal(tierAt(h.settings, totalTimes(h)), "Confident");
  assert.match(recordText(h, "log"), /^BEDROOM LOG\nHim: 2 times \(Confident\)\nSara Lin: times 2 \| kisses 4 \| dances 2 \| hugs 4 \| cheating on: Tom Reed \(husband\)$/);
});

test("what is due soon, the private channels, the keepers and the stats", () => {
  let h = applyOps(emptyHousehold(), [
    { kind: "bride", op: "add", fields: { name: "Mia" } },
    { kind: "pregnancy", op: "add", fields: { mother: "Mia", due: "2016-01-12" } },
    { kind: "chronicle", op: "add", fields: { date: "2016-01-14", text: "Dinner with Mia" } },
    { kind: "chronicle", op: "add", fields: { date: "2016-03-01", text: "Far off" } },
  ], { date: "2016-01-10" }).household;
  assert.deepEqual(dueSoon(h, "2016-01-10").map((item) => item.text), ["Mia's baby is due", "Dinner with Mia"]);
  assert.equal(keeperRole("velvet", h), "records");
  assert.equal(keeperRole("Scarlet", h), "log");
  assert.equal(keeperRole("Jax", h), "");
  assert.ok(isPrivateChannelChat({ countries: [{ name: "Velvet" }] }, h));
  assert.ok(isPrivateChannelChat({ countries: [{ name: "Velvet" }, { name: "Scarlet" }] }, h));
  assert.ok(!isPrivateChannelChat({ countries: [{ name: "Velvet" }, { name: "Jax" }] }, h));
  assert.ok(!isPrivateChannelChat({ countries: [] }, h));
  const block = keeperBlock(h, "Velvet", { date: "2016-01-10" });
  assert.match(block, /HOUSEHOLD ROSTER\nBrides \(1\): Mia/);
  assert.match(block, /Due within 7 days/);
  assert.match(block, /\[HOUSEHOLD\] <record> <add\|update\|remove>/);
  assert.doesNotMatch(block, /BEDROOM LOG/);
  assert.match(keeperBlock(h, "Scarlet"), /BEDROOM LOG/);
  assert.equal(keeperBlock(h, "Jax"), "");
  assert.match(advisorHouseholdBlock(h), /Brides: Mia \| Lovers: none \| Pregnant: Mia, due 2016-01-12/);

  const world = { household: h, countryStats: { "New Republica": { customStats: { brides: 0, children: 3, fortune: 9 } } } };
  const synced = withHouseholdStats(world, "New Republica");
  assert.deepEqual(synced.countryStats["New Republica"].customStats, { brides: 1, children: 0, fortune: 9 });
  assert.equal(withHouseholdStats(synced, "New Republica"), synced);
  assert.equal(withHouseholdStats({ household: h, countryStats: {} }, "New Republica").countryStats["New Republica"], undefined);
});

test("bad records are dropped and settings take their defaults", () => {
  const h = normalizeHousehold({ brides: [{}, { name: "A" }, { name: "B", id: "x" }, { name: "C", id: "x" }], log: { columns: ["ok", "ok", "{bad}"], rows: [{ name: "A", times: 2, counts: { ok: 1, nope: 5 } }] }, settings: { reminderDays: 999 } });
  assert.equal(h.brides.length, 3);
  assert.equal(new Set(h.brides.map((b) => b.id)).size, 3);
  assert.deepEqual(h.log.columns, ["ok"]);
  assert.deepEqual(h.log.rows[0].counts, { ok: 1 });
  assert.equal(h.settings.reminderDays, 60);
  assert.equal(h.settings.recordsKeeper, "Velvet");
});

test("the panel's edits, and the wiring of the keepers, the Advisor, the time skip and the dock", async () => {
  const { withRecord, withoutRecord, withLogRow, withLogColumns, withHouseholdSettings, keepsHousehold } = await import("./household.js");
  let h = withRecord(emptyHousehold(), "brides", { name: "Mia", rank: "Bud" });
  const id = h.brides[0].id;
  h = withRecord(h, "brides", { id, rank: "Rose" });
  assert.equal(h.brides.length, 1);
  assert.equal(h.brides[0].rank, "Rose");
  assert.equal(withoutRecord(h, "brides", id).brides.length, 0);
  h = withLogRow(withLogColumns(h, ["kisses"]), { name: "Mia", times: 3, counts: { kisses: 2 } });
  assert.deepEqual(h.log.rows[0], { name: "Mia", times: 3, counts: { kisses: 2 }, lastNight: "" });
  assert.equal(withLogRow(h, { name: "Mia", times: 0, counts: {} }).log.rows.length, 0);
  assert.equal(withHouseholdSettings(h, { recordsKeeper: "Ivy" }).settings.recordsKeeper, "Ivy");
  assert.ok(keepsHousehold({ household: h }));
  assert.ok(keepsHousehold({ polityOverrides: { Velvet: {} } }));
  assert.ok(!keepsHousehold({ polityOverrides: { France: {} } }));

  const { readFileSync } = await import("node:fs");
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  const main = read("../Game/AI/main.jsx");
  assert.match(main, /keeperBlock\(worldData\?\.household, participantName\(speaker\)/);
  // (Filed only into the campaign it was asked in, and not while a turn runs: review, 2026-12-10.)
  assert.match(main, /const reply = mayFileReply\(filingCampaign, written, speakingAs\) \? await fileHouseholdReply\(written, \{ speaker: speakingAs \}\) : written;/);
  assert.match(main, /parsed\.reply = await fileHouseholdReply\(parsed\.reply, \{ speaker: speakingAs \}\)/);
  // The completed chat path is exercised in Game/AI/advisorRoute.test.js.
  assert.match(main, /advisorHouseholdBlock\(worldData\?\.household/);
  const context = read("../Game/AI/promptContext.js");
  assert.match(context, /privateReader \|\| !isPrivateChannelChat\(entry, bundle\.world\?\.household\)/);
  const gameplay = read("../Game/AI/gameplay.js");
  assert.match(gameplay, /settleExpecting\(worldWithImpacts, normalizeString\(baseGame\.gameDate\), normalizeString\(nextGame\.gameDate\)\)/);
  assert.match(gameplay, /\.\.\.normalizeArray\(result\.outreach\), \.\.\.householdLetters/);
  assert.equal((gameplay.match(/withoutPrivateChats\(bundle/g) || []).length, 5);
  assert.match(read("../multiplayer/host/projection.js"), /"household",/);
  assert.match(read("./gameState.js"), /household: normalizeHousehold\(nextWorld\.household\)/);
  assert.match(read("../Game/GameUI/hudDock.js"), /"laws", "government", "you", "people", "business", "power", "plan", "science", "notifications"/);
});

test("the order keeps its own list, seeded from the ranks the records carried, and its lines and reports change it", async () => {
  const { normalizeHousehold, applyOps, readHouseholdLines, readReports, recordText, keeperBlock } = await import("./household.js");
  const seeded = normalizeHousehold({ brides: [{ name: "Mia", rank: "Bloom" }], lovers: [{ name: "Ana", rank: "Bud" }, { name: "Zoe" }] });
  assert.deepEqual(seeded.order.map((sister) => [sister.name, sister.rank]), [["Mia", "Bloom"], ["Ana", "Bud"]]);
  // Once written, the list is the order's own: an empty one stays empty.
  assert.deepEqual(normalizeHousehold({ brides: [{ name: "Mia", rank: "Bloom" }], order: [] }).order, []);
  let h = applyOps(seeded, readHouseholdLines("[HOUSEHOLD] sister update | name: Ana | rank: Rose\n[HOUSEHOLD] sister add | name: Lia | bloomed: 2016-02-01"), { date: "2016-02-02" }).household;
  assert.deepEqual(h.order.map((sister) => [sister.name, sister.rank, sister.bloomed]), [["Mia", "Bloom", ""], ["Ana", "Rose", ""], ["Lia", "Bud", "2016-02-01"]]);
  // A report's rank adds a woman the list lacks, and never changes one it has.
  h = applyOps(h, readReports("[NIGHT REPORT] 2016-02-03, Rosehaven\nAna: lover, Bud | single | not her first night\nKim: lover, Bloom | single | first night\nActs: oral 1", { date: "2016-02-03" }), { date: "2016-02-03" }).household;
  assert.equal(h.order.find((sister) => sister.name === "Ana").rank, "Rose");
  assert.equal(h.order.find((sister) => sister.name === "Kim").rank, "Bloom");
  assert.match(recordText(h, "order"), /Rose \(1\): Ana[\s\S]*Bloom \(2\): Mia, Bride \| Kim|Bloom \(2\): Mia/);
  assert.match(keeperBlock(h, "The Order of the Rose"), /Members, Rules and Duties[\s\S]*Rose \(1\): Ana/);
  assert.match(keeperBlock(h, "Velvet"), /THE ORDER OF THE ROSE/);
});

test("contacts: a person he writes to is noted with his number, the black card by a line, and the roster shows who is not yet a lover", async () => {
  const { normalizeHousehold, withContactSpoken, applyOps, readHouseholdLines, talkingTo } = await import("./household.js");
  let h = withContactSpoken(normalizeHousehold({ lovers: [{ name: "Zoe" }] }), "Grace Park", "2016-03-01");
  h = withContactSpoken(h, "Grace Park", "2016-03-04");
  h = withContactSpoken(h, "Velvet", "2016-03-04");
  h = withContactSpoken(h, "Zoe", "2016-03-04");
  assert.deepEqual(h.contacts.map((contact) => [contact.name, contact.since, contact.lastSpoke, contact.number]), [["Grace Park", "2016-03-01", "2016-03-04", true], ["Zoe", "2016-03-04", "2016-03-04", true]]);
  h = applyOps(h, readHouseholdLines("[HOUSEHOLD] contact update | name: Grace Park | card: yes | met: the gala"), { date: "2016-03-05" }).household;
  assert.equal(h.contacts[0].card, true);
  assert.equal(h.contacts[0].met, "the gala");
  assert.deepEqual(talkingTo(h).map((contact) => contact.name), ["Grace Park"]);
});

test("a standing arrangement logs its nights at each skip, by weekday, interval or the order's rank", async () => {
  const { normalizeHousehold, applyOps, readHouseholdLines, settleArrangements, scheduleOf, occasionsOf, totalTimes } = await import("./household.js");
  assert.deepEqual(scheduleOf("daily"), { interval: 1 });
  assert.deepEqual(scheduleOf("every 3 days"), { interval: 3 });
  assert.deepEqual(scheduleOf("Tuesday"), { weekdays: [1] });
  assert.deepEqual(scheduleOf("Mon, Thu"), { weekdays: [0, 3] });
  assert.deepEqual(scheduleOf("weekends"), { weekdays: [5, 6] });
  assert.deepEqual(scheduleOf("monthly"), { interval: 30 });
  // 2016-03-01 was a Tuesday.
  assert.deepEqual(occasionsOf({ every: "Tuesday" }, "2016-02-29", "2016-03-15"), ["2016-03-01", "2016-03-08", "2016-03-15"]);
  let h = normalizeHousehold({ order: [{ name: "Ana", rank: "Bud" }, { name: "Lia", rank: "Bud" }, { name: "Velvet", rank: "Rose" }, { name: "Mia", rank: "Bloom" }] });
  h = applyOps(h, readHouseholdLines("[HOUSEHOLD] arrangement add | with: Mia | every: Tuesday | acts: oral 1, anal 1\n[HOUSEHOLD] arrangement add | with: the Buds | every: daily | acts: oral 1"), { date: "2016-03-01" }).household;
  const week = settleArrangements(h, "2016-03-01", "2016-03-08");
  assert.equal(week.nights.filter((night) => night.name === "Mia").length, 1);
  assert.equal(week.nights.filter((night) => night.name === "Ana").length, 7);
  assert.equal(totalTimes(week.household), 15);
  assert.equal(week.household.log.rows.find((row) => row.name === "Mia").counts.anal, 1);
  // Settled again over the same days, nothing is logged twice; paused, nothing at all.
  assert.equal(settleArrangements(week.household, "2016-03-01", "2016-03-08").nights.length, 0);
  const paused = applyOps(h, readHouseholdLines("[HOUSEHOLD] arrangement update | with: the Buds | active: no"), { date: "2016-03-01" }).household;
  assert.equal(settleArrangements(paused, "2016-03-01", "2016-03-08").nights.length, 1);
});

test("review: arrangements come round in short skips, read more schedules, tell a woman named Rose from the Roses, keep the latest night", async () => {
  const { normalizeHousehold, applyOps, readHouseholdLines, settleArrangements, scheduleOf, occasionsOf, arrangementPeople } = await import("./household.js");
  assert.deepEqual(scheduleOf("every other day"), { interval: 2 });
  assert.deepEqual(scheduleOf("twice a week"), { weekdays: [0, 3] });
  assert.deepEqual(scheduleOf("3 times a week"), { weekdays: [0, 2, 4] });
  // A weekly arrangement with no first day, over three-day skips: it still comes round once a week (Mondays).
  const weekly = { every: "weekly" };
  const days = ["2016-03-01", "2016-03-04", "2016-03-07", "2016-03-10", "2016-03-13", "2016-03-16"]
    .slice(1).flatMap((to, index, all) => occasionsOf(weekly, index ? all[index - 1] : "2016-03-01", to));
  assert.deepEqual(days, ["2016-03-07", "2016-03-14"]);
  const h = normalizeHousehold({ order: [{ name: "Rose", rank: "Bud" }, { name: "Ana", rank: "Rose" }, { name: "Lia", rank: "Rose" }] });
  assert.deepEqual(arrangementPeople(h, { with: "Rose" }), ["Rose"]);
  assert.deepEqual(arrangementPeople(h, { with: "the Roses" }), ["Ana", "Lia"]);
  // Nights filed out of order leave her last night the latest.
  let log = applyOps(h, readHouseholdLines("[HOUSEHOLD] night add | name: Ana | date: 2016-03-09\n[HOUSEHOLD] night add | name: Ana | date: 2016-03-02"), { date: "2016-03-10" }).household;
  assert.equal(log.log.rows.find((row) => row.name === "Ana").lastNight, "2016-03-09");
  log = settleArrangements(applyOps(log, readHouseholdLines("[HOUSEHOLD] arrangement add | with: Ana | every: Tuesday | from: 2016-03-01"), { date: "2016-03-01" }).household, "2016-03-01", "2016-03-08").household;
  assert.equal(log.log.rows.find((row) => row.name === "Ana").lastNight, "2016-03-09");
});

test("line-by-line review: a rank is read from what she is, acts on a night line count, schedules per week, long records printed to their latest", async () => {
  const { normalizeHousehold, applyOps, readReports, readHouseholdLines, scheduleOf, recordText, fileReply, keeperBlock } = await import("./household.js");
  // "cheating on Ben Rose" is no rank.
  const ops = readReports("[NIGHT REPORT] 2016-02-03 | Rosehaven\nKim: lover | cheating on Ben Rose, her husband | first night\nActs: oral 1\nLia: Bride, Bloom | single | not her first night\nActs: oral 1", { date: "2016-02-03" });
  assert.deepEqual(ops.filter((op) => op.kind === "sister").map((op) => [op.fields.name, op.fields.rank]), [["Lia", "Bloom"]]);
  // A scenario's own ranks are read.
  assert.equal(readReports("[NIGHT REPORT] 2016-02-03 | X\nKim: lover, Thorn | single\nActs: oral 1", { date: "2016-02-03", ranks: ["Seed", "Thorn"] }).find((op) => op.kind === "sister")?.fields.rank, "Thorn");
  // acts: on a night line.
  const night = applyOps({}, readHouseholdLines("[HOUSEHOLD] night add | name: Ana | date: 2016-02-04 | acts: oral 2, anal 1"), { date: "2016-02-04" }).household;
  assert.deepEqual(night.log.rows[0].counts, { oral: 2, anal: 1 });
  assert.deepEqual(night.log.columns, ["oral", "anal"]);
  assert.deepEqual(scheduleOf("3 nights a week"), { weekdays: [0, 2, 4] });
  assert.deepEqual(scheduleOf("four times per week"), { weekdays: [0, 1, 3, 5] });
  assert.deepEqual(scheduleOf("once a week"), { weekdays: [0] });
  assert.deepEqual(scheduleOf("every weekday"), { weekdays: [0, 1, 2, 3, 4] });
  assert.deepEqual(scheduleOf("2 nights"), { interval: 2 });
  // The chronicle printed to its latest 80.
  const long = normalizeHousehold({ chronicle: Array.from({ length: 120 }, (_, index) => ({ date: `2016-01-${String((index % 28) + 1).padStart(2, "0")}`, text: `line ${index}` })) });
  const printed = recordText(long, "chronicle");
  assert.match(printed, /the latest 80 of 120/);
  assert.doesNotMatch(printed, /line 39\b/);
  assert.match(printed, /line 119/);
  // The order's channel files its sisters, and nothing else.
  const filed = fileReply(normalizeHousehold({ order: [{ name: "Ana", rank: "Bud" }] }), "Velvet: Ana rises.\n[HOUSEHOLD] sister update | name: Ana | rank: Bloom\n[HOUSEHOLD] bride add | name: Ana", { date: "2016-02-05", kinds: ["sister"] });
  assert.equal(filed.household.order[0].rank, "Bloom");
  assert.equal(filed.household.brides.length, 0);
  assert.match(keeperBlock(filed.household, "The Order of the Rose"), /\[HOUSEHOLD\] member <add\|update\|remove>/);
});

test("her own record in her chat, and nobody else's; her profile from a line; a power with a household name is not her", async () => {
  const { normalizeHousehold, applyOps, readHouseholdLines, herRecordBlock, householdNameFor, personOf, keeperBlock } = await import("./household.js");
  let h = normalizeHousehold({
    brides: [{ name: "Mia", since: "2016-01-02", job: "surgeon" }],
    order: [{ name: "Mia", rank: "Bloom", bloomed: "2016-01-10" }, { name: "Ana", rank: "Bud" }],
    lovers: [{ name: "Ana", cheatingOn: "Tom (husband)", firstNight: "2016-01-20" }, { name: "Angela" }],
    log: { columns: ["oral"], rows: [{ name: "Mia", times: 4, counts: { oral: 2 }, lastNight: "2016-02-01" }, { name: "Ana", times: 9 }] },
    children: [{ name: "Leo", mother: "Mia", born: "2016-03-01" }, { name: "Kai", mother: "Ana", secret: true, raisedBy: "Tom", suspicion: 20 }],
    chronicle: [{ date: "2016-01-05", text: "Promised Mia dinner in Paris" }, { date: "2016-01-06", text: "Ana's anniversary gift" }, { date: "2016-01-07", text: "Mia walked in on him with Ana" }],
    contacts: [{ name: "Mia", card: true, number: true }],
  });
  h = applyOps(h, readHouseholdLines("[HOUSEHOLD] profile update | name: Mia | personality: fierce, funny | likes: jazz"), { date: "2016-03-02" }).household;
  assert.equal(h.profiles[0].likes, "jazz");
  const mia = herRecordBlock(h, "Mia Torres", { date: "2016-03-05", leader: "Zandar", loose: true });
  assert.match(mia, /^\[Mia's Own Record with Zandar/);
  assert.match(mia, /Bride since 2016-01-02 \(surgeon\)/);
  assert.match(mia, /Bloom, since 2016-01-10/);
  assert.match(mia, /Nights with him: 4 \(oral 2\)/);
  assert.match(mia, /Child by him: Leo/);
  assert.match(mia, /holds his black card/);
  assert.match(mia, /Who she is: fierce, funny/);
  assert.match(mia, /Promised Mia dinner/);
  assert.doesNotMatch(mia, /Ana|Kai|Tom/);
  // An entry naming another woman is hers too: never in this chat.
  assert.doesNotMatch(mia, /walked in/);
  assert.doesNotMatch(herRecordBlock(h, "Ana", {}), /walked in|Mia/);
  // Ana's secret child is hers to know.
  assert.match(herRecordBlock(h, "Ana", {}), /Kai.*secret \(raised by Tom, who believes it his; suspicion 20\/100\)/);
  // A power whose name begins as a household name's does is not her, unless she is a person he writes to.
  assert.equal(householdNameFor(h, "Angela Merkel", { loose: false }), "");
  assert.equal(herRecordBlock(h, "Angela Merkel", { loose: false }), "");
  assert.equal(householdNameFor(h, "Angela Lane", { loose: true }), "Angela");
  // Keepers and the order have their own blocks.
  assert.equal(herRecordBlock(h, "Velvet", {}), "");
  assert.equal(herRecordBlock(h, "The Order of the Rose", {}), "");
  assert.equal(personOf(h, "Mia").children.length, 1);
  assert.match(keeperBlock(h, "Velvet"), /WHO THEY ARE\nMia: fierce, funny, likes: jazz/);
});

test("her own record reaches her chat and the table", async () => {
  const { readFileSync } = await import("node:fs");
  const main = readFileSync(new URL("../Game/AI/main.jsx", import.meta.url), "utf8");
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(main, /herRecordBlock\(worldData\?\.household, participantName\(speaker\)/);
  assert.match(gameplay, /herRecordBlock\(bundle\.world\.household, name,/);
  assert.match(gameplay, /Only \$\{name\} knows this/);
});

test("a report's scene menu and voices never become lovers: only a woman with her Acts line is filed", async () => {
  const { readReports, fileReply, normalizeHousehold } = await import("./household.js");
  const reply = [
    "[FOR SCARLET]",
    "9 January 2016 | Rosehaven",
    "Sara Lin: lover | single | first night",
    "Acts: vaginal 1, she came 2",
    "[FOR VELVET]",
    "9 January 2016 | Sara Lin",
    "Chronicle: she asked to stay the weekend",
    "",
    "1. Lefty: ask what he makes of her",
    "2. Again",
    "3. Dick: let him do the talking",
    "Dick: best night of the week, and it is only Saturday",
  ].join("\n");
  const ops = readReports(reply, { date: "2016-01-09" });
  assert.deepEqual(ops.filter((op) => op.kind === "lover").map((op) => op.fields.name), ["Sara Lin"]);
  assert.deepEqual(ops.filter((op) => op.kind === "night").map((op) => op.fields.name), ["Sara Lin"]);
  const h = fileReply(normalizeHousehold({}), reply, { date: "2016-01-09", reports: true }).household;
  assert.deepEqual(h.lovers.map((lover) => lover.name), ["Sara Lin"]);
  assert.deepEqual(h.log.rows.map((row) => row.name), ["Sara Lin"]);
});

test("a second night with her the same day is counted, the same report pasted again is not", async () => {
  const { fileReply, normalizeHousehold } = await import("./household.js");
  const night = (acts) => `[FOR SCARLET]\n9 January 2016 | Rosehaven\nSara Lin: lover | single | not her first night\nActs: ${acts}`;
  let h = fileReply(normalizeHousehold({}), night("vaginal 1, she came 2"), { date: "2016-01-09", reports: true }).household;
  h = fileReply(h, night("vaginal 1, anal 1, she came 3"), { date: "2016-01-09", reports: true }).household;
  assert.equal(h.log.rows[0].times, 2);
  assert.equal(h.log.rows[0].counts["she came"], 5);
  h = fileReply(h, night("vaginal 1, anal 1, she came 3"), { date: "2016-01-09", reports: true }).household;
  assert.equal(h.log.rows[0].times, 2, "the same report again is filed once");
  // Kept through a save and a load.
  assert.equal(normalizeHousehold(h).log.nights.filter((entry) => entry.report).length, 2);
});

test("an arrangement picked from the form logs a night for each woman in it, with its counts", async () => {
  const { arrangementActs, arrangementCounts, knownWomen, normalizeHousehold, settleArrangements, withRecord } = await import("./household.js");
  let h = normalizeHousehold({ lovers: [{ name: "Valentina Vega" }, { name: "Emma Watson" }] });
  assert.deepEqual(knownWomen(h), ["Emma Watson", "Valentina Vega"]);
  assert.equal(arrangementActs({ blowjob: 1, swallowed: 1, anal: 0 }), "blowjob 1, swallowed 1");
  assert.deepEqual(arrangementCounts("came inside 2, she came 3"), { "came inside": 2, "she came": 3 });
  assert.deepEqual(arrangementCounts("morning blowjob"), {}, "words with no number count nothing");
  h = withRecord(h, "arrangements", { with: "Valentina Vega, Emma Watson", what: "morning blowjob", every: "daily", acts: "blowjob 1, swallowed 1", from: "2016-01-08", active: true });
  assert.equal(h.arrangements[0].what, "morning blowjob");
  const settled = settleArrangements(h, "2016-01-08", "2016-01-11").household;
  for (const row of settled.log.rows) assert.deepEqual([row.times, row.counts.blowjob, row.counts.swallowed], [3, 3, 3]);
});

test("a daily arrangement never keeps her reported nights out of the log, nor they it", async () => {
  const { fileReply, normalizeHousehold, settleArrangements, withRecord } = await import("./household.js");
  let h = withRecord(normalizeHousehold({ lovers: [{ name: "Valentina Vega" }] }), "arrangements", { with: "Valentina Vega", every: "daily", acts: "blowjob 1, swallowed 1", from: "2016-01-08", active: true });
  h = settleArrangements(h, "2016-01-08", "2016-01-15").household;
  assert.equal(h.log.rows[0].times, 7);
  h = fileReply(h, "[FOR SCARLET]\n2016-01-15 | Rosehaven\nValentina Vega: lover | cheating on her husband Alonso | second night\nActs: vaginal 1, came inside 1, she came 3", { date: "2016-01-15", reports: true }).household;
  assert.equal(h.log.rows[0].times, 8, "the reported night is counted beside the arrangement's");
  assert.deepEqual([h.log.rows[0].counts.vaginal, h.log.rows[0].counts["came inside"], h.log.rows[0].counts["she came"]], [1, 1, 3]);
  // The skip after: the arrangement's days before are not logged again, and its next day is.
  h = settleArrangements(h, "2016-01-08", "2016-01-16").household;
  assert.equal(h.log.rows[0].times, 9);
  assert.equal(normalizeHousehold(h).log.nights.filter((night) => night.arrangement).length, 8);
});

test("a chronicle entry keeps a whole meeting, up to 2,400 characters (a group night tells every woman's part)", async () => {
  const { CHRONICLE_CHARS, fileReply, normalizeHousehold } = await import("./household.js");
  const long = "They met at the gala and talked for an hour before he took her upstairs. ".repeat(12).trim();
  const h = fileReply(normalizeHousehold({}), `[FOR VELVET]\n2016-01-15 | Sara Lin\nChronicle: ${long}`, { date: "2016-01-15", reports: true }).household;
  assert.equal(CHRONICLE_CHARS, 2400);
  assert.ok(h.chronicle[0].text.length > 400 && h.chronicle[0].text.length <= CHRONICLE_CHARS);
});

test("one line for several women files each of them, and a black card keeps her on the talking-to list", async () => {
  const { applyOps, blackCardHolders, normalizeHousehold, readHouseholdLines, talkingTo } = await import("./household.js");
  let h = applyOps(normalizeHousehold({}), readHouseholdLines("[HOUSEHOLD] contact add | name: Ana Ruiz; Kim Lee, Mia Torres | card: yes\n[HOUSEHOLD] bride add | name: Lia Park, Zoe Chan | since: 2016-01-10"), { date: "2016-01-10" }).household;
  assert.deepEqual(h.contacts.map((c) => [c.name, c.card]), [["Ana Ruiz", true], ["Kim Lee", true], ["Mia Torres", true]]);
  assert.deepEqual(h.brides.map((b) => b.name), ["Lia Park", "Zoe Chan"]);
  h = applyOps(h, readHouseholdLines("[HOUSEHOLD] lover add | name: Ana Ruiz | met: Malibu"), { date: "2016-01-11" }).household;
  assert.ok(talkingTo(h).some((c) => c.name === "Ana Ruiz"), "a lover with his card stays on it");
  assert.deepEqual(blackCardHolders(h).map((c) => c.name), ["Ana Ruiz", "Kim Lee", "Mia Torres"]);
});

// HazePURPLEx, 2026-12-09: the Advisor was given names alone (it guessed "how many nights with Mia?"), was never told
// it could write a profile, and a group chat's advisors' lines were never filed.
test("the Advisor sees each woman in a line, may write her profile, and a group discussion is read-only", async () => {
  const { normalizeHousehold, advisorHouseholdBlock, advisorPeopleLines } = await import("./household.js");
  const h = normalizeHousehold({
    brides: [{ name: "Mia", since: "2016-01-02" }],
    order: [{ name: "Mia", rank: "Bloom" }, { name: "Ana", rank: "Bud" }],
    lovers: [{ name: "Ana", cheatingOn: "Tom" }],
    log: { rows: [{ name: "Mia", times: 4, lastNight: "2016-02-01" }, { name: "Ana", times: 9, lastNight: "2016-02-03" }] },
    children: [{ name: "Leo", mother: "Mia" }],
    profiles: [{ name: "Mia", personality: "fierce, funny", likes: "jazz" }],
    chronicle: [{ date: "2016-01-05", text: "Promised Mia dinner in Paris" }],
    contacts: [{ name: "Jess", card: true }],
    arrangements: [{ with: "Ana", every: "Tuesday" }],
  });
  const block = advisorHouseholdBlock(h, { date: "2016-03-01" });
  assert.match(block, /- Mia: Bride, The Order of the Rose: Bloom \| 4 nights, last 2016-02-01 \| children: Leo \| fierce, funny; likes jazz \| last: 2016-01-05 Promised Mia dinner in Paris/);
  assert.match(block, /- Ana: The Order of the Rose: Bud, lover \(taken: Tom\) \| 9 nights, last 2016-02-03 \| arranged Tuesday/);
  assert.match(block, /- Jess: talking to, black card/);
  assert.match(block, /profile \(name, personality, life, likes, won't: what she will not do, notes/);
  // Brides first, then the women he sleeps with, the latest first; bounded.
  assert.deepEqual(advisorPeopleLines(h).map((line) => line.split(":")[0]), ["- Mia", "- Ana", "- Jess"]);
  const many = normalizeHousehold({ contacts: Array.from({ length: 60 }, (_, i) => ({ name: `Woman ${i}` })) });
  assert.equal(advisorPeopleLines(many).length, 40);
  assert.match(advisorHouseholdBlock(many), /Each of them \(the 40 he sees most of 60\):/);
  assert.match(advisorHouseholdBlock(normalizeHousehold({})), /Nobody is on the records yet\./);

  const { readFileSync } = await import("node:fs");
  const main = readFileSync(new URL("../Game/AI/main.jsx", import.meta.url), "utf8");
  // (Filed once the speakers are found still invited, into the campaign they were asked in: review, 2026-12-10.)
  // A group chat records what it changes, each reply under its speaker (back on the owner's word, 2026-12-20), and
  // an order written in a meeting is never carried out.
  assert.match(main, /const rows = parseAdvisorGroupBatch\(raw, batch\);\n\s*await assertStillInvited\(batch\);\n\s*const parsed = await fileGroupReplies\(rows, nameOf, campaign\);/);
  assert.match(main, /await assertStillInvited\(\[speakerId\]\);\n\s*\[record\] = await fileGroupReplies\(\[record\], nameOf, campaign\);\n\s*const completed = await onSpeakerComplete\(record\);/);
  assert.match(main, /const text = record\.text\.split\("\\n"\)\.filter\(\(line\) => !\/\^\\s\*\\\[ORDER\\\]\/i\.test\(line\)\)\.join\("\\n"\);/);
});

// "in the other tab with brides can you also add girlfriends" (HazePURPLEx, 2026-12-10).
test("girlfriends: on the roster beside the Brides, filed by line, known everywhere a woman is, and gone the day she is his Bride", async () => {
  const { normalizeHousehold, applyOps, readHouseholdLines, recordText, advisorHouseholdBlock, herRecordBlock, talkingTo, knownWomen, withRecord } = await import("./household.js");
  const { withRecordChange } = await import("./recordChanges.js");
  let h = applyOps(normalizeHousehold({ contacts: [{ name: "Mia" }] }), readHouseholdLines("[HOUSEHOLD] girlfriend add | name: Mia | age: 25 | job: pilot\n[HOUSEHOLD] girlfriend add | name: Ana"), { date: "2016-02-01" }).household;
  assert.deepEqual(h.girlfriends.map((g) => [g.name, g.age, g.since]), [["Mia", "25", "2016-02-01"], ["Ana", "", "2016-02-01"]]);
  assert.match(recordText(h, "roster"), /Girlfriends \(2\): Mia, 25, pilot, since 2016-02-01 \| Ana/);
  assert.match(advisorHouseholdBlock(h), /Girlfriends: Mia, Ana/);
  assert.match(advisorHouseholdBlock(h), /- Mia: girlfriend/);
  assert.match(herRecordBlock(h, "Mia"), /His girlfriend since 2016-02-01 \(age 25, pilot\)/);
  assert.deepEqual(talkingTo(h), [], "a girlfriend is not someone he is only talking to");
  assert.ok(knownWomen(h).includes("Ana"));
  const married = applyOps(h, readHouseholdLines("[HOUSEHOLD] bride add | name: Mia"), { date: "2016-03-01" });
  assert.deepEqual(married.household.girlfriends.map((g) => g.name), ["Ana"]);
  assert.ok(married.notes.includes("Mia: girlfriend to Bride"));
  assert.deepEqual(applyOps(married.household, readHouseholdLines("[HOUSEHOLD] girlfriend add | name: Mia"), {}).household.girlfriends.map((g) => g.name), ["Ana"], "a Bride is not made a girlfriend");
  assert.equal(withRecord(h, "girlfriends", { name: "Zoe" }).girlfriends.length, 3);
  const world = { household: normalizeHousehold({}) };
  const notes = withRecordChange(world, { household: h }, { id: "x", source: "Advisor" }).recordChanges.at(-1).notes;
  assert.ok(notes.some((note) => /Girlfriend/.test(note) && /Mia/.test(note)), notes.join("; "));
});

// "Can you update chronicles to now include group sex scenes … instead of 3 separate? … something to [the] lovers tab
// to see he had group sex scene with the following" (HazePURPLEx, 2026-12-10).
test("a group night: one chronicle entry for it, each woman's night with who else was there, and the group in the log", async () => {
  const { readReports, fileReply, groupNights, keeperRecords } = await import("./household.js");
  const reply = [
    "[NIGHT LOG]", "2016-02-01 | Rosehaven",
    "Mia: Bride | single | not first night", "Acts: vaginal 2, she came 3",
    "Ava: lover | cheating on Tom, her husband | first night", "Acts: vaginal 1, she came 2",
    "[FOR VELVET]", "2016-02-01 | Mia", "Pregnant: no", "Chronicle: Mia brought a friend to dinner.",
    "[FOR VELVET]", "2016-02-01 | Ava", "Pregnant: due 2016-03-01", "Chronicle: Ava came as her guest.",
    "[FOR VELVET]", "2016-02-02 | Lena", "Pregnant: no", "Chronicle: Dinner with Lena, no night.",
  ].join("\n");
  const filed = fileReply({}, reply, { date: "2016-02-01", reports: true }).household;
  assert.deepEqual(filed.chronicle.map((entry) => entry.text), [
    "Lena: Dinner with Lena, no night.",
    "With Mia and Ava at Rosehaven: Mia: Mia brought a friend to dinner. Ava: Ava came as her guest.",
  ]);
  assert.deepEqual(filed.log.nights.map((night) => [night.name, night.with]), [["Mia", ["Ava"]], ["Ava", ["Mia"]]]);
  assert.equal(filed.log.rows.length, 2);
  assert.deepEqual(filed.pregnancies.map((p) => p.mother), ["Ava"]);
  assert.deepEqual(groupNights(filed), [{ date: "2016-02-01", names: ["Mia", "Ava"], where: "Rosehaven" }]);
  // One [FOR VELVET] for them all: one entry, and each woman's pregnancy by her name.
  const ops = readReports(["[FOR VELVET]", "2016-02-03 | Mia, Ava and Sofia", "Pregnant: Mia no; Ava due 2016-04-01; Sofia no", "Chronicle: All three at the gala."].join("\n"), { date: "2016-02-03" });
  assert.deepEqual(ops.filter((op) => op.kind !== "spoke").map((op) => [op.kind, op.fields.text || op.fields.mother]), [["pregnancy", "Ava"], ["chronicle", "With Mia, Ava and Sofia: All three at the gala."]]);
  // A night logged by hand may name the others too.
  const byHand = (await import("./household.js")).applyOps(filed, [{ kind: "night", op: "add", fields: { name: "Sofia", date: "2016-02-05", with: "Mia and Ava" } }], { date: "2016-02-05" }).household;
  assert.deepEqual(byHand.log.nights.filter((night) => night.date === "2016-02-05").map((night) => [night.name, night.with]), [["Sofia", ["Mia", "Ava"]], ["Mia", ["Sofia", "Ava"]], ["Ava", ["Sofia", "Mia"]]], "each of them has had the night");
});

// "Is it possible for advisors to update talking to stats automatically?" (HazePURPLEx, 2026-12-10).
test("a report's women on the Talking-to list have their last spoke dated, never back, and nobody is added by it", async () => {
  const { fileReply, normalizeHousehold, advisorHouseholdBlock } = await import("./household.js");
  const h = normalizeHousehold({ contacts: [{ name: "Sarah Davis", since: "2016-02-14", card: true }, { name: "Lena", lastSpoke: "2016-03-01" }] });
  const after = fileReply(h, ["[FOR VELVET]", "2016-02-20 | Sarah Davis, Lena and Kim", "Pregnant: no", "Chronicle: A long night."].join("\n"), { date: "2016-02-20", reports: true }).household;
  assert.equal(after.contacts.find((c) => c.name === "Sarah Davis").lastSpoke, "2016-02-20");
  assert.equal(after.contacts.find((c) => c.name === "Lena").lastSpoke, "2016-03-01");
  assert.equal(after.contacts.length, 2);
  assert.match(advisorHouseholdBlock(h), /Keep his Talking-to list current yourself, without being asked/);
});

// "why can't the advisor review details from the roster pages?" (HazePURPLEx, 2026-12-10).
test("whoever this turn names gets her full record in the Advisor's block, as her profile has it", async () => {
  const { advisorHouseholdBlock, normalizeHousehold, peopleNamedIn } = await import("./household.js");
  const h = normalizeHousehold({
    brides: [{ name: "Mia Torres", age: 24, job: "surgeon", looks: "dark curls", since: "2016-01-10", notes: "Loves jazz" }],
    contacts: [{ name: "Sarah Davis", met: "the gala, two hours working up to it", since: "2016-02-14", card: true, status: "Had sex", notes: "Had sex during a foursome with Johansson" }],
    profiles: [{ name: "Sarah Davis", personality: "Bold and funny" }],
  });
  assert.deepEqual(peopleNamedIn(h, "What do you know about Sarah?"), ["Sarah Davis"]);
  assert.deepEqual(peopleNamedIn(h, "the mia of it"), []);
  const block = advisorHouseholdBlock(h, { focus: "Tell me about Sarah Davis and mia torres" });
  assert.match(block, /Their full records \(named in this conversation\)/);
  assert.match(block, /Sarah Davis:\n- Met the gala, two hours working up to it; talking since 2016-02-14; she holds his black card; where things stand: Had sex/);
  assert.match(block, /Noted: Had sex during a foursome with Johansson/);
  assert.match(block, /Mia Torres:\n- Bride since 2016-01-10 \(age 24, surgeon, dark curls\)\./);
  assert.doesNotMatch(advisorHouseholdBlock(h, { focus: "How is the treasury doing?" }), /Their full records/);
});

// "do 1 and 3" (HazePURPLEx, 2026-12-10): the records are the game's, and Velvet brings the household's news.
test("[FOR THE RECORDS] files as [FOR VELVET] did, and a period's household news is said once as it is crossed", async () => {
  const { fileReply, householdNews, normalizeHousehold, FILING_CHECKLIST } = await import("./household.js");
  const filed = fileReply({}, ["[FOR THE RECORDS]", "2016-02-03 | Mia, Ava", "Pregnant: Ava due 2016-03-03", "Chronicle: Both at the gala."].join("\n"), { date: "2016-02-03", reports: true }).household;
  assert.deepEqual(filed.chronicle.map((entry) => entry.text), ["With Mia and Ava: Both at the gala."]);
  assert.deepEqual(filed.pregnancies.map((p) => p.mother), ["Ava"]);
  const before = normalizeHousehold({
    brides: [{ name: "Mia", since: "2015-02-10" }], girlfriends: [{ name: "Lena", since: "2016-01-05" }],
    contacts: [{ name: "Sarah Davis", lastSpoke: "2016-01-20" }, { name: "Kim", lastSpoke: "2016-02-01" }],
    children: [{ name: "Leo", mother: "Ava", secret: true, raisedBy: "Tom", suspicion: 30 }],
  });
  const after = normalizeHousehold({ ...before, children: [{ name: "Leo", mother: "Ava", secret: true, raisedBy: "Tom", suspicion: 60 }] });
  assert.deepEqual(householdNews(before, after, "2016-02-01", "2016-02-15").map((item) => item.text), [
    "a month with Lena",
    "nobody has heard from Sarah Davis since 2016-01-20",
    "1 year since Mia became his Bride",
    "Tom is close to guessing about Leo (suspicion 60/100)",
  ]);
  // Said once: the next period does not repeat it.
  assert.deepEqual(householdNews(after, after, "2016-02-15", "2016-02-20"), []);
  assert.match(FILING_CHECKLIST, /answer from the household's records above, never from memory/);
});

// Review, 2026-12-10: a written name is the one person the records know by it, whole, first, surname or accents aside.
test("review: a name written short or without its accents is the one person the records know by it", async () => {
  const { applyOps, fileReply, normalizeHousehold, readHouseholdLines } = await import("./household.js");
  let h = normalizeHousehold({ brides: [{ name: "Mia Torres" }], contacts: [{ name: "Sarah Davis" }, { name: "Zoë Laurent" }], log: { rows: [{ name: "Mia Torres", times: 2 }] } });
  h = fileReply(h, "[FOR SCARLET]\n2016-01-05 | Ritz\nMia: Bride | single\nActs: oral 1", { date: "2016-01-05", reports: true }).household;
  assert.deepEqual(h.log.rows.map((row) => [row.name, row.times]), [["Mia Torres", 3]]);
  assert.deepEqual(h.lovers.map((lover) => lover.name), ["Mia Torres"]);
  h = applyOps(h, readHouseholdLines("[HOUSEHOLD] contact update | name: Sarah | status: dating\n[HOUSEHOLD] contact update | name: Ms Davis | notes: likes jazz\n[HOUSEHOLD] contact update | name: Zoe Laurent | card: yes"), { date: "2016-01-06" }).household;
  assert.deepEqual(h.contacts.map((c) => [c.name, c.status, c.notes, c.card]), [["Sarah Davis", "dating", "likes jazz", false], ["Zoë Laurent", "", "", true]]);
  // Two who share a first name: "Sarah" alone is neither.
  const two = applyOps(normalizeHousehold({ contacts: [{ name: "Sarah Davis" }, { name: "Sarah Connor" }] }), readHouseholdLines("[HOUSEHOLD] contact add | name: Sarah"), {}).household;
  assert.equal(two.contacts.length, 3);
});

test("review: cheating lines that say nobody, a pronoun, and 'on' as a word", async () => {
  const { readReports } = await import("./household.js");
  const cheatingOf = (line) => readReports(`[FOR SCARLET]\n2016-01-05 | Ritz\nMia: lover\nCheating: ${line}\nActs: oral 1`, { date: "2016-01-05" }).find((op) => op.kind === "lover").fields.cheatingOn;
  for (const line of ["No, she's single", "No (single)", "Not cheating", "No. Single.", "on him"]) assert.equal(cheatingOf(line), undefined, line);
  assert.equal(cheatingOf("Jason Brown, her husband"), "Jason Brown (husband)");
  assert.equal(cheatingOf("yes, on Tom Reed, her husband"), "Tom Reed (husband)");
  assert.equal(cheatingOf("her husband Alonso"), "Alonso (husband)");
});

test("review: a report's other labels are no women, one Acts line is every woman's before it, and a dash works as a colon", async () => {
  const { readReports } = await import("./household.js");
  const ops = readReports(["[NIGHT REPORT]", "Date: Thursday 31 December", "Where: The Ritz", "Time: 21:00", "Mood: glowing", "Mia — Bride | single", "Ava: lover | single", "Acts: oral 2"].join("\n"), { date: "2016-01-02" });
  const nights = ops.filter((op) => op.kind === "night");
  assert.deepEqual(nights.map((op) => [op.fields.name, op.fields.date, op.fields.where, op.fields["count oral"]]), [["Mia", "2015-12-31", "The Ritz", "2"], ["Ava", "2015-12-31", "The Ritz", "2"]]);
  assert.ok(!ops.some((op) => ["Time", "Mood"].includes(op.fields.name)));
  // A bare date line with a time in it.
  const bare = readReports("[FOR SCARLET]\n2016-01-05 | 21:00 | Ritz\nMia: lover\nActs: oral 1", { date: "2016-01-09" }).find((op) => op.kind === "night");
  assert.deepEqual([bare.fields.date, bare.fields.where], ["2016-01-05", "Ritz"]);
});

test("review: a pregnancy is filed only on a yes or a due date; dates fall back for reports and ahead for due dates", async () => {
  const { readReports, parseLooseDate } = await import("./household.js");
  const pregnant = (line) => readReports(`[FOR VELVET]\n2016-01-05 | Mia\nPregnant: ${line}`, { date: "2016-01-05" }).filter((op) => op.kind === "pregnancy");
  for (const line of ["unknown", "not yet known", "too early to tell", "maybe", "?"]) assert.equal(pregnant(line).length, 0, line);
  assert.equal(pregnant("yes").length, 1);
  assert.equal(pregnant("expecting, due 1 Oct").at(0).fields.due, "2016-10-01");
  assert.equal(parseLooseDate("conceived 4 Jan, due 1 Oct", "2016-01-05"), "2016-10-01");
  assert.equal(parseLooseDate("Thursday 31 December", "2016-01-02", { direction: "past" }), "2015-12-31");
  assert.equal(parseLooseDate("Thursday 31 December", "2016-01-02"), "2016-12-31");
});

test("review: children by name and mother, a name chosen before the birth, suspicion by mother", async () => {
  const { applyOps, normalizeHousehold, readHouseholdLines } = await import("./household.js");
  let h = normalizeHousehold({ children: [{ name: "Leo", mother: "Ava", born: "2016-01-01" }, { name: "", mother: "Kim", born: "2016-01-02" }], pregnancies: [{ mother: "Zoe", due: "2016-05-01" }] });
  h = applyOps(h, readHouseholdLines("[HOUSEHOLD] child add | name: Leo | mother: Mia\n[HOUSEHOLD] child update | mother: Zoe | name: Max\n[HOUSEHOLD] suspicion set | mother: Kim | level: 55"), { date: "2016-02-01" }).household;
  assert.deepEqual(h.children.map((c) => [c.name, c.mother, c.suspicion]), [["Leo", "Ava", 0], ["", "Kim", 55], ["Leo", "Mia", 0]]);
  assert.equal(h.pregnancies.length, 1, "Zoe is still pregnant");
  assert.match(h.pregnancies[0].notes, /name chosen: Max/);
  h = applyOps(h, readHouseholdLines("[HOUSEHOLD] child update | mother: Zoe | name: Max | born: 2016-04-30"), { date: "2016-05-01" }).household;
  assert.equal(h.pregnancies.length, 0);
  assert.equal(h.children.at(-1).name, "Max");
});

test("review: [HOUSEHOLD] lines as the AI words them", async () => {
  const { applyOps, normalizeHousehold, readHouseholdLines } = await import("./household.js");
  const ops = readHouseholdLines("[HOUSEHOLD] add bride | name: **Ana Ruiz** | where they met: \"the gala\"\n[HOUSEHOLD] contacts end | name: Kim\n[HOUSEHOLD] pregnancy add | mother: Ana Ruiz | due date: 2016-09-01 | conceived on: 2016-01-01\n[HOUSEHOLD] night add | name: Mia, Ava | date: 2016-01-03");
  assert.deepEqual(ops.map((op) => [op.kind, op.op]), [["bride", "add"], ["contact", "remove"], ["pregnancy", "add"], ["night", "add"], ["night", "add"]]);
  assert.equal(ops[0].fields.name, "Ana Ruiz");
  assert.equal(ops[0].fields.met, "the gala");
  assert.deepEqual([ops[2].fields.due, ops[2].fields.conceived], ["2016-09-01", "2016-01-01"]);
  assert.deepEqual(ops.slice(3).map((op) => [op.fields.name, op.fields.with]), [["Mia", ["Ava"]], ["Ava", ["Mia"]]]);
  // A night line's words are never columns; its numbers are.
  const h = applyOps(normalizeHousehold({}), readHouseholdLines("[HOUSEHOLD] night add | name: Mia | position: missionary | mood: glowing | age: 25 | place: Ritz | oral: 2"), { date: "2016-01-03" }).household;
  assert.deepEqual(h.log.columns, ["oral"]);
});

test("review: a night is counted once, by report, by line and by a reply's two blocks; a hand-logged one always", async () => {
  const { applyOps, fileReply, normalizeHousehold, keeperBlock } = await import("./household.js");
  let h = fileReply(normalizeHousehold({}), "[NIGHT REPORT] 2016-01-05 | Ritz\nMia: lover\nActs: oral 1\n[FOR SCARLET]\n5 January 2016 | The Ritz, Paris\nMia: lover | single\nActs: oral 1, kisses 3", { date: "2016-01-05", reports: true }).household;
  assert.equal(h.log.rows[0].times, 1);
  h = fileReply(h, "[HOUSEHOLD] night add | name: Mia | date: 2016-01-05", { date: "2016-01-06" }).household;
  assert.equal(h.log.rows[0].times, 1, "a keeper's line for a reported night");
  h = applyOps(h, [{ kind: "night", op: "add", fields: { name: "Mia", date: "2016-01-07", __byHand: true } }, { kind: "night", op: "add", fields: { name: "Mia", date: "2016-01-07", __byHand: true } }], { date: "2016-01-07" }).household;
  assert.equal(h.log.rows[0].times, 3);
  assert.match(keeperBlock(normalizeHousehold({}), "Scarlet"), /A report he pastes to you again \(the same woman, day, place and counts\) is not added twice/);
});

test("review: schedules read as written", async () => {
  const { scheduleOf } = await import("./household.js");
  assert.deepEqual(scheduleOf("Mon-Fri"), { weekdays: [0, 1, 2, 3, 4] });
  assert.deepEqual(scheduleOf("Monday to Friday"), { weekdays: [0, 1, 2, 3, 4] });
  assert.deepEqual(scheduleOf("Fri through Sun"), { weekdays: [4, 5, 6] });
  assert.deepEqual(scheduleOf("every 3rd day"), { interval: 3 });
  assert.deepEqual(scheduleOf("3 times weekly"), { weekdays: [0, 2, 4] });
  assert.deepEqual(scheduleOf("after the wedding, weekly"), { interval: 7 });
  assert.deepEqual(scheduleOf("monthly"), { interval: 30 });
  assert.deepEqual(scheduleOf("Mon, Thu"), { weekdays: [0, 3] });
  const form = (await import("node:fs")).readFileSync(new URL("../Game/GameUI/household.jsx", import.meta.url), "utf8");
  assert.match(form, /\["written", "As written"\]/);
  assert.match((await import("node:fs")).readFileSync(new URL("../Game/GameUI/people/PeopleScreen.jsx", import.meta.url), "utf8"), /round: Number\(game\?\.round\) \|\| 0 \}\);/);
  assert.match(form, /<LogNumber label="Times"/);
  assert.match(form, /__byHand: true/);
});

test("review: new names and named people, the sentence a name came in", async () => {
  const { mentionOf, newPeopleIn, peopleNamedIn } = await import("./household.js");
  assert.equal(mentionOf("Nadia Reyes was at the bar. She waved!", "Nadia Reyes"), "Nadia Reyes was at the bar.");
  assert.equal(mentionOf("Wow! Then Ana smiled at him. Later Anaya left.", "Ana"), "Then Ana smiled at him.");
  const h = { contacts: [{ name: "Sarah Davis" }], brides: [{ name: "Lady Ava Vane" }] };
  assert.deepEqual(newPeopleIn(h, "He met Sarah Connor at noon; she laughed. Then Maeve O'Brien arrived and she sat. Lucia de la Cruz came; she sang. On Monday Prime Minister Kate Lowe spoke; she was firm.", { known: [] }), ["Sarah Connor", "Maeve O'Brien", "Lucia de la Cruz", "Kate Lowe"]);
  assert.deepEqual(peopleNamedIn(h, "How is Ava?"), ["Lady Ava Vane"]);
  assert.deepEqual(peopleNamedIn(h, "Ask Ms Davis to call"), ["Sarah Davis"]);
});

test("review: anniversaries by the calendar, the smaller fixes, and many people read fast", async () => {
  const { householdNews, normalizeHousehold, applyOps, readHouseholdLines, talkingTo, advisorHouseholdBlock } = await import("./household.js");
  const h = normalizeHousehold({ brides: [{ name: "Mia", since: "2016-01-31" }], girlfriends: [{ name: "Lena", since: "2016-02-29" }] });
  assert.deepEqual(householdNews(h, h, "2016-02-01", "2017-03-01").map((item) => [item.date, item.text]), [["2016-02-29", "a month since Mia became his Bride"], ["2016-03-29", "a month with Lena"], ["2017-01-31", "1 year since Mia became his Bride"], ["2017-02-28", "1 year with Lena"]]);
  let r = applyOps(normalizeHousehold({ brides: [{ name: "Mia" }], lovers: [{ name: "Mia" }], log: { rows: [{ name: "Mia", times: 2 }] } }), readHouseholdLines("[HOUSEHOLD] bride update | name: Mia | new name: Mia Torres\n[HOUSEHOLD] chronicle add | date: tonight | text: Dinner"), { date: "2016-03-01" }).household;
  assert.deepEqual([r.brides[0].name, r.lovers[0].name, r.log.rows[0].name, r.chronicle[0].date], ["Mia Torres", "Mia Torres", "Mia Torres", "2016-03-01"]);
  assert.equal(normalizeHousehold({ brides: [{ name: "A" }, { name: "a" }], lovers: [{ name: "B" }, { name: "B" }], pregnancies: [{ mother: "C" }, { mother: "C" }] }).brides.length, 1);
  r = normalizeHousehold({ girlfriends: [{ name: "Ana" }], contacts: [{ name: "Ana", card: true }] });
  assert.deepEqual(talkingTo(r).map((c) => c.name), ["Ana"], "a girlfriend with his black card");
  const many = normalizeHousehold({ contacts: Array.from({ length: 300 }, (_, i) => ({ name: `Woman ${i} Smith` })), chronicle: Array.from({ length: 300 }, (_, i) => ({ date: "2016-01-01", text: `Woman ${i} Smith` })) });
  const started = Date.now();
  advisorHouseholdBlock(many, { focus: "Woman 3 Smith" });
  assert.ok(Date.now() - started < 2000, `${Date.now() - started} ms`);
});

test("a group table shows each woman her record without the Bedroom's rules, and the rules once", async () => {
  const { herRecordBlock, herBedroomBlock, normalizeHousehold } = await import("./household.js");
  const h = normalizeHousehold({ brides: [{ name: "Mia Stone", age: 30 }], bedroom: { rules: "Consenting adults only." } });
  assert.match(herRecordBlock(h, "Mia Stone", { leader: "Zandar" }), /Consenting adults only/);
  assert.doesNotMatch(herRecordBlock(h, "Mia Stone", { leader: "Zandar", bedroom: false }), /Consenting adults only/);
  assert.match(herBedroomBlock(h, "Mia Stone", { leader: "Zandar" }), /Consenting adults only/);
  assert.equal(herBedroomBlock(h, "Nobody"), "");
  const { readFileSync } = await import("node:fs");
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /loose: isPersonContact\(bundle\.world, name\), bedroom: false, adult: !saidUnderAge\(bundle\.world, name, .*?\), wants: wantsLine\(/);
  assert.match(gameplay, /if \(!isSimulationBusy\(\)\) void noteHouseholdContact\(recipient\.name\);/);
  assert.match(gameplay, /if \(normalizeString\(playerMessage\) && !isSimulationBusy\(\)\) for \(const name of aiParticipants\) void noteHouseholdContact\(name\);/);
});

test("household counts go where each is kept: his own record for one, his polity's sheet for the other", async () => {
  const { withHouseholdStats } = await import("./household.js");
  const world = {
    household: { settings: { bridesStat: "brides", childrenStat: "children" }, brides: [{ name: "Mia Stone" }] },
    person: { stats: [{ key: "brides", label: "Brides", kind: "number" }], values: { brides: 0 } },
    countryStats: { Me: { customStats: { children: 3 } } },
  };
  const next = withHouseholdStats(world, "Me");
  assert.equal(next.person.values.brides, 1);
  assert.equal(next.countryStats.Me.customStats.children, 0);
});

test("Partners is counted by the game: every woman of the log and the lovers, once each", async () => {
  const { withHouseholdStats, fileReply, statCounts } = await import("./household.js");
  const report = "[NIGHT REPORT] 2016-01-03 | his flat\nAnna Marsh: lover | single | first night\nActs: times 1";
  const filed = fileReply({ settings: { partnersStat: "partners" } }, report, { date: "2016-01-03", reports: true });
  assert.equal(statCounts(filed.household).partners, 1);
  const again = fileReply(filed.household, "[NIGHT REPORT] 2016-01-05 | her flat\nAnna Marsh: lover\nActs: times 2\nMia Torres: lover | first night\nActs: times 1", { date: "2016-01-05", reports: true });
  assert.equal(statCounts(again.household).partners, 2);
  const world = { household: again.household, person: { stats: [{ key: "partners", label: "Partners", kind: "number" }], values: { partners: 0 } } };
  assert.equal(withHouseholdStats(world, "Me").person.values.partners, 2);
  assert.equal(withHouseholdStats({ household: { ...again.household, settings: {} }, person: world.person }, "Me").person.values.partners, 0, "no stat named, nothing counted into one");
});

test("her own chat is told to write a night report, and the report is taken out of what he sees", async () => {
  const { herRecordBlock, withoutReportBlocks, fileReply } = await import("./household.js");
  const h = { girlfriends: [{ name: "Mia Stone", age: 25 }], bedroom: { rules: "Adults only." } };
  assert.match(herRecordBlock(h, "Mia Stone", { leader: "Alex" }), /\[NIGHT REPORT\] <YYYY-MM-DD> \| <place>/);
  const reply = "Last night was something.\n\n[NIGHT REPORT] 2016-02-01 | my flat\nMia Stone: girlfriend | single\nActs: times 1\nChronicle: She invited him up.\n\nCall me tomorrow?";
  assert.equal(withoutReportBlocks(reply), "Last night was something.\n\nCall me tomorrow?");
  const filed = fileReply(h, reply, { date: "2016-02-01", reports: true, kinds: ["night", "lover", "chronicle", "spoke", "pregnancy"] });
  assert.equal(filed.household.log.nights.length, 1);
  assert.equal(filed.household.lovers[0].name, "Mia Stone");
});

// (Its check for missed records runs on the Advisor's replies again where his records are kept: 2026-12-20.)
test("the records checker keeps a night report whole, and runs on the Advisor's replies only where it is switched on", async () => {
  const src = (await import("node:fs")).readFileSync(new URL("../Game/AI/main.jsx", import.meta.url), "utf8");
  assert.match(src, /nightReportsIn\(answer\)/);
  assert.match(src, /if \(!about\.length \|\| !autoRecordCheckOn\(\)\) return/);
  assert.match(src, /if \(character \|\| !filesRecords \|\| !autoRecordCheckOn\(\)\) return;/);
  assert.match(src, /getActiveFeatures\(\)\?\.personalScreens\?\.autoRecordCheck === true/);
});

test("a PROFILE card is kept on that person's profile, and stays in the reply", async () => {
  const { fileReply, normalizeHousehold, personInHousehold } = await import("./household.js");
  const reply = [
    "Here is what you know.", "",
    "[PROFILE: Mia Stone]",
    "- Name: Mia Stone (\"Mi\")",
    "- Age and sex: 27, female",
    "- **Appearance:** 5'6\", slim, auburn hair, green eyes, freckles.",
    "- Relationship status: married, to Tom Stone",
    "- Job: nurse at St James's",
    "",
    "[PROFILE: Lily Ward]",
    "- Age and sex: 15, female",
    "- Appearance: short, brown hair",
    "- Job: at school",
  ].join("\n");
  const done = fileReply({}, reply, { date: "2016-01-08", reports: true });
  const h = normalizeHousehold(done.household);
  const mia = h.profiles.find((p) => p.name === "Mia Stone");
  assert.equal(mia.aka, "\"Mi\"".replace(/"/g, "\""));
  assert.equal(mia.age, "27, female");
  assert.match(mia.looks, /auburn hair/);
  assert.equal(mia.status, "married, to Tom Stone");
  assert.equal(mia.job, "nurse at St James's");
  const lily = h.profiles.find((p) => p.name === "Lily Ward");
  assert.equal(lily.looks, undefined);
  assert.match(done.reply, /\[PROFILE: Mia Stone\]/);
  // Not from a chat that files no reports.
  assert.equal(normalizeHousehold(fileReply({}, reply, { reports: false }).household).profiles.length, 0);
  void personInHousehold;
});

// The Bedroom upgrade (HazePURPLEx, 2026-12-11: "DO IT ALL"): stages by nights, the summary, her time with him, her
// limits, and the Advisor's lovers line held to the latest.
test("stamina stages go by nights when the scenario says so, and the summary and her card read the log", async () => {
  const { stageOf, stageText, bedroomSummary, togetherWith, normalizeHousehold, advisorHouseholdBlock, personLines, personOf, applyOps, readHouseholdLines, ADVISOR_LOVERS_MOST } = await import("./household.js");
  const log = {
    columns: ["missionary", "spooning"],
    rows: [{ name: "Sophie", times: 5, counts: { missionary: 3, spooning: 2 }, lastNight: "2016-04-19" }, { name: "Ava", times: 2, counts: { missionary: 1 }, lastNight: "2016-04-08" }],
    nights: [
      { name: "Sophie", date: "2016-03-02", report: "a" }, { name: "Sophie", date: "2016-03-25", report: "b" },
      { name: "Sophie", date: "2016-04-08", report: "c", with: ["Ava"] }, { name: "Ava", date: "2016-04-08", report: "c", with: ["Sophie"] },
      { name: "Sophie", date: "2016-04-19", report: "d" },
    ],
  };
  const h = normalizeHousehold({ settings: { tiers: "Virgin Phase 0, Awakening 3, Mastery 10, Apex 25", tiersBy: "nights" }, log, lovers: [{ name: "Sophie", firstNight: "2016-03-02" }, { name: "Ava" }], arrangements: [{ with: "Sophie", every: "Friday" }] });
  const stage = stageOf(h);
  assert.deepEqual([stage.by, stage.count, stage.tier, stage.next?.name, stage.next?.from], ["nights", 4, "Awakening", "Mastery", 10], "the group night is one night");
  assert.equal(stageText(h), "Nights: 4 (Awakening; Mastery after night 10)");
  assert.equal(stageOf(normalizeHousehold({ settings: { tiers: "Eager 0, Confident 5" }, log })).tier, "Confident", "by times as before: 7 times");
  assert.match(advisorHouseholdBlock(h), /^\[The Household, Kept by the Game\]\nNights: 4 \(Awakening; Mastery after night 10\) \| Brides/);
  const summary = bedroomSummary(h);
  assert.deepEqual([summary.nights, summary.partners, summary.stage.tier, summary.mostOften], [4, 2, "Awakening", { name: "missionary", count: 4 }]);
  const her = togetherWith(h, "Sophie");
  assert.deepEqual([her.nights, her.first, her.last, her.regular], [4, "2016-03-02", "2016-04-19", "Friday"]);
  assert.deepEqual(her.acts, [{ name: "missionary", count: 3 }, { name: "spooning", count: 2 }]);
  assert.deepEqual(her.recent.map((night) => [night.date, night.with]), [["2016-04-19", []], ["2016-04-08", ["Ava"]], ["2016-03-25", []], ["2016-03-02", []]]);
  assert.equal(togetherWith(h, "Nobody"), null);
  // What she won't do: written by the Advisor as "won't", kept on her profile, told to her chat.
  const filed = applyOps(h, readHouseholdLines("[HOUSEHOLD] profile add | name: Sophie | likes: slow mornings | won't: being rushed"), { date: "2016-04-20" }).household;
  assert.equal(filed.profiles[0].limits, "being rushed");
  assert.ok(personLines(filed, personOf(filed, "Sophie")).includes("What she won't do: being rushed"));
  // The Advisor's lovers line names the latest, and says how many more.
  const many = normalizeHousehold({ lovers: Array.from({ length: 50 }, (_, i) => ({ name: `Woman ${i + 1}`, firstNight: `2016-01-${String((i % 28) + 1).padStart(2, "0")}` })) });
  const line = advisorHouseholdBlock(many).split("\n")[1];
  assert.equal((line.match(/Woman \d+/g) || []).length, ADVISOR_LOVERS_MOST);
  assert.match(line, /, and 20 more before them \(on the Lovers & Log tab\)/);
});

// Review (2026-12-11): two nights with her on one day are two nights; "night" counts as nights.
test("two reported nights the same day are two, and the tiers may be set to count night", async () => {
  const { nightsCount, normalizeHousehold, stageOf } = await import("./household.js");
  const h = normalizeHousehold({ settings: { tiers: "A 0, B 2", tiersBy: "Night" }, log: { nights: [{ name: "Mia", date: "2016-01-02", report: "morning" }, { name: "Mia", date: "2016-01-02", report: "evening" }] } });
  assert.equal(nightsCount(h), 2);
  assert.deepEqual([stageOf(h).by, stageOf(h).tier], ["nights", "B"]);
});

// "count only played scenes" (HazePURPLEx, 2026-12-11): arranged nights logged at each skip do not move the stage.
test("the stages may count only played scenes, never an arrangement's nights", async () => {
  const { normalizeHousehold, stageOf, stageText } = await import("./household.js");
  const h = normalizeHousehold({ settings: { tiers: "Virgin Phase 0, Awakening 5", tiersBy: "scenes" }, log: { nights: [
    { name: "Sophie", date: "2016-01-01", report: "a" }, { name: "Sophie", date: "2016-01-08", arrangement: "Fridays" }, { name: "Sophie", date: "2016-01-15", arrangement: "Fridays" },
    { name: "Mia", date: "2016-01-16", report: "b", with: ["Ava"] }, { name: "Ava", date: "2016-01-16", report: "b", with: ["Mia"] },
  ] } });
  assert.deepEqual([stageOf(h).by, stageOf(h).count, stageOf(h).tier], ["scenes", 2, "Virgin Phase"]);
  assert.equal(stageText(h), "Played scenes: 2 (Virgin Phase; Awakening after played scene 5)");
  assert.equal(normalizeHousehold({ settings: { tiersBy: "Played" } }).settings.tiersBy, "scenes");
});

test("a time skip is told his household in short, without the bedroom", async () => {
  const { skipHouseholdBlock, SKIP_HOUSEHOLD_MOST } = await import("./household.js");
  const household = {
    brides: [{ name: "Anna Lee", since: "2016-01-03" }],
    girlfriends: [{ name: "Katya Voronova", since: "2016-01-05" }],
    lovers: [{ name: "Sophie", met: "at the gym", cheatingOn: "her husband Mark", notes: "BEDROOM DETAIL" }],
    pregnancies: [{ mother: "Sophie", kind: "lover", due: "2016-10-01", raisedBy: "Mark" }],
    children: [{ name: "Leo", mother: "Clara", born: "2015-06-01", secret: true, raisedBy: "Tom", suspicion: 40 }],
    contacts: [{ name: "Jess", since: "2016-01-01", lastSpoke: "2016-01-02" }, { name: "Mia", lastSpoke: "2016-02-01" }],
    log: [{ name: "Sophie", date: "2016-01-04", report: "BEDROOM REPORT" }],
  };
  const block = skipHouseholdBlock(household, { leader: "Zandar", date: "2016-02-10" });
  assert.match(block, /^\[Zandar's Household, Kept by the Game\]/);
  assert.match(block, /Sophie, due 2016-10-01, to be raised by Mark/);
  assert.match(block, /Leo, born 2015-06-01, mother Clara, SECRET, raised by Tom \(suspicion 40\/100\)/);
  assert.match(block, /Anna Lee, since 2016-01-03/);
  assert.match(block, /Katya Voronova/);
  // His lovers on the side are told as his affairs, beside it (runtime/affairs.js).
  const { affairsBlock } = await import("./affairs.js");
  assert.doesNotMatch(block, /Lovers on the side/);
  assert.match(affairsBlock(household, { date: "2016-02-10" }), /Sophie: ongoing; her partner her husband Mark/);
  assert.match(block, /Gone quiet[^\n]*Jess \(since 2016-01-02\)/);
  assert.doesNotMatch(block, /Mia \(/);
  assert.doesNotMatch(block, /BEDROOM/);
  assert.equal(skipHouseholdBlock({}, { date: "2016-02-10" }), "");
  const many = skipHouseholdBlock({ girlfriends: Array.from({ length: 80 }, (_, i) => ({ name: `Woman number ${i} with a long name`, job: "x".repeat(60) })) }, {});
  assert.ok(many.length <= SKIP_HOUSEHOLD_MOST);
  assert.match(many, /and 68 more/);
});

test("a time skip is told who keeps a secret only of a secret pregnancy", async () => {
  const { skipHouseholdBlock } = await import("./household.js");
  const block = skipHouseholdBlock({ pregnancies: [{ mother: "Anna", kind: "bride", raisedBy: "his parents" }, { mother: "Sophie", kind: "secret", raisedBy: "Mark" }] }, {});
  assert.match(block, /Anna, Bride, to be raised by his parents;/);
  assert.match(block, /Sophie, secret, to be raised by Mark, who must not know it is his/);
});

test("a text counts as hearing from a contact: their last word moves up, and they are not news as gone quiet", async () => {
  const { withContactsTexted, householdNews, normalizeHousehold } = await import("./household.js");
  const h = normalizeHousehold({ contacts: [{ name: "Callum Price", lastSpoke: "2015-12-31" }, { name: "Ryan Okoye", lastSpoke: "2015-12-31" }] });
  const threads = [{ author: "callum price", messages: [{ from: "them", date: "2016-01-15" }, { from: "player", date: "2016-01-10" }] }, { author: "Mum", messages: [{ date: "2016-01-20" }] }];
  const texted = withContactsTexted(h, threads);
  assert.equal(texted.contacts.find((c) => c.name === "Callum Price").lastSpoke, "2016-01-15");
  assert.equal(texted.contacts.find((c) => c.name === "Ryan Okoye").lastSpoke, "2015-12-31");
  assert.equal(texted.contacts.length, 2);
  assert.deepEqual(withContactsTexted(texted, threads), texted);
  const news = householdNews(texted, texted, "2016-01-15", "2016-01-22").map((n) => n.text).join(" ");
  assert.match(news, /Ryan Okoye/);
  assert.doesNotMatch(news, /Callum/);
});

test("the keeper's letters after a skip can be switched off", async () => {
  const { normalizeHousehold, withHouseholdSettings } = await import("./household.js");
  assert.equal(normalizeHousehold({}).settings.keeperLetters, "on");
  assert.equal(normalizeHousehold({ settings: { keeperLetters: "off" } }).settings.keeperLetters, "off");
  assert.equal(withHouseholdSettings({}, { keeperLetters: "off" }).settings.keeperLetters, "off");
});

test("what he gives a woman he is only getting to know is kept too (a play-through, 2026-12-17)", async () => {
  const { withGifts: give } = await import("./household.js");
  assert.deepEqual(give({}, [{ item: "Silk robe", to: "Daisy Holt" }], { date: "2016-01-01" }).skipped, ["Daisy Holt"]);
  const kept = give({}, [{ item: "Silk robe", to: "daisy holt" }], { date: "2016-01-01", people: ["Daisy Holt"] });
  assert.deepEqual(kept.household.profiles.map((profile) => [profile.name, profile.gifts[0].item]), [["Daisy Holt", "Silk robe"]]);
});

// The stock name "Zandar" was the only one never offered as a new person; now the player's own name is (2026-12-20).
test("the player's own first or last name alone is never offered as a new person, whatever it is", async () => {
  const { newPeopleIn } = await import("./household.js");
  const said = "Rowan walks into the bar, where Priya Shah is waiting. Marsh nods at her.";
  const names = newPeopleIn({}, said, { known: ["Rowan Marsh"], self: "Rowan Marsh" });
  assert.ok(!names.includes("Rowan") && !names.includes("Marsh"), JSON.stringify(names));
  assert.ok(names.includes("Priya Shah"), JSON.stringify(names));
  assert.ok(newPeopleIn({}, "Rowan walks into the bar, where Zandar Vale is waiting. Marsh nods at her.", { known: ["Rowan Marsh"], self: "Rowan Marsh" }).includes("Zandar Vale"), "Zandar is just another name");
});

test("a child told with an age or a year is that old, and never a newborn", async () => {
  const { fileReply } = await import("./household.js");
  const born = (line, from = {}) => fileReply(from, `[HOUSEHOLD] child ${line}`, { date: "2019-05-13" }).household.children[0].born;
  for (const [said, day] of [["age: 6", "2013-05-13"], ["age: six", "2013-05-13"], ["age: 6 months", "2018-11-13"], ["born: 6 years ago", "2013-05-13"], ["born: 3 weeks ago", "2019-04-22"], ["born: 2013", "2013-12-31"], ["born: June 2013", "2013-06-30"], ["born: 2019", "2019-05-13"], ["born: 12 March 2017", "2017-03-12"], ["born: unknown", "2019-05-13"], ["notes: a boy", "2019-05-13"]]) assert.equal(born(`add | name: Alfie | mother: Mia Stone | ${said}`), day, said);
  // One whose birthday is known keeps it.
  const kept = { children: [{ name: "Alfie", mother: "Mia Stone", born: "2013-02-01" }] };
  assert.deepEqual([born("update | name: Alfie | age: 7", kept), born("update | name: Alfie | born: 2012", kept), born("update | name: Alfie | born: 2012-02-01", kept)], ["2013-02-01", "2013-02-01", "2012-02-01"]);
});

test("how often something is done is read as it is written", async () => {
  const { scheduleOf, occasionsOf } = await import("./household.js");
  const daily = { interval: 1 }, many = [0, 1, 2, 3, 4];
  for (const [said, read] of [
    ["every morning", daily], ["every evening", daily], ["mornings", daily], ["twice a day", daily], ["every day after work", daily],
    ["every morning, Monday to Friday", { weekdays: many }], ["every night except Sunday", { weekdays: [0, 1, 2, 3, 4, 5] }], ["most days", { weekdays: many }],
    ["every Sunday morning", { weekdays: [6] }], ["every weekday morning", { weekdays: many }], ["a few times a week", { weekdays: [0, 2, 4] }], ["3x a week", { weekdays: [0, 2, 4] }],
    ["every other Sunday", { weekdays: [6], weeks: 2 }], ["every second Tuesday", { weekdays: [1], weeks: 2 }], ["fortnightly on Fridays", { weekdays: [4], weeks: 2 }], ["every other weekend", { weekdays: [5, 6], weeks: 2 }],
    ["every Monday and every other Friday", { weekdays: [0, 4] }],
    ["every two weeks", { interval: 14 }], ["every other week", { interval: 14 }], ["every six weeks", { interval: 42 }], ["every two days", { interval: 2 }], ["every third day", { interval: 3 }],
    ["first Sunday of the month", { weekdays: [6], nth: 1 }], ["last Friday of each month", { weekdays: [4], nth: -1 }], ["on the 1st of each month", { monthDay: 1 }], ["the 31st of every month", { monthDay: 31 }],
    ["twice a month", { interval: 15 }], ["every 3 months", { interval: 90 }], ["quarterly", { interval: 91 }], ["yearly", { interval: 365 }], ["once a week", { weekdays: [0] }],
  ]) assert.deepEqual(scheduleOf(said), read, said);
  const days = (every, from, to, begins = "") => occasionsOf({ every, from: begins }, from, to);
  assert.deepEqual(days("first Sunday of the month", "2019-05-01", "2019-06-30"), ["2019-05-05", "2019-06-02"]);
  assert.deepEqual(days("last Friday of the month", "2019-05-01", "2019-06-30"), ["2019-05-31", "2019-06-28"]);
  assert.deepEqual(days("the 31st of every month", "2019-05-01", "2019-06-30"), ["2019-05-31", "2019-06-30"]);
  // From its own first day on, the same in one long skip as in many short ones.
  assert.deepEqual(days("every other Sunday", "2019-05-01", "2019-06-05", "2019-05-08"), ["2019-05-12", "2019-05-26"]);
  assert.deepEqual([...days("every other Sunday", "2019-05-01", "2019-05-12", "2019-05-08"), ...days("every other Sunday", "2019-05-12", "2019-05-19", "2019-05-08"), ...days("every other Sunday", "2019-05-19", "2019-06-05", "2019-05-08")], ["2019-05-12", "2019-05-26"]);
});

test("a standing arrangement that begins next Sunday begins then", async () => {
  const { fileReply } = await import("./household.js");
  const [kept] = fileReply({}, "[HOUSEHOLD] arrangement add | with: Beth | every: weekly | from: next Sunday | until: 30 June", { date: "2019-05-13" }).household.arrangements;
  assert.deepEqual([kept.from, kept.until], ["2019-05-19", "2019-06-30"]);
});
