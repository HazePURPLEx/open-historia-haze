/*! Open Historia — breaking into a country's systems: the sums, the presses and a skip's days © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { projectWorld } from "../../multiplayer/host/projection.js";
import { addGameDays, diffGameDays } from "../gameDates.js";
import { recordChangeFor, undoRecordChange, withRecordChange } from "../recordChanges.js";
import { backTo, withMoment } from "../rewind.js";
import { normalizeNet } from "./kept.js";
import { CAUGHT, DATA_CENTRE, NOTICE, STRENGTH, SYSTEMS } from "./numbers.js";
import { daysFor, defenceOf, netStop, noticeFor, ordinaryDays, seesFromAbove, serversOf, settleNet, siphonsAdd, strengthOf, withAisOnNet, withAnswer, withBreakIn, withSite, withUse } from "./program.js";
import { netView } from "./view.js";

const HIM = "Zed Smith", DAY = "2017-07-15", when = { date: DAY };
const LONDON = { name: "Dockside", town: "London", country: "United Kingdom", lng: -0.12, lat: 51.5 };
const AI = { core: { id: "c", name: "Atlas", tier: "core", count: 1 }, advanced: { id: "a", name: "Wren", tier: "advanced", count: 1 }, medium: { id: "m", name: "Finch", tier: "medium", count: 1 }, minor: { id: "n", name: "Swarm", tier: "minor", count: 1 } };
const bare = (ais = [AI.core], more = {}) => ({ person: { home: "United Kingdom" }, character: { ais }, ...more });
const ok = (done) => { assert.equal(done.problem, undefined, done.problem); return done.world; };
// One data centre and every AI of his on the Net.
const ready = (ais, more, centres = 1) => { let next = ok(withAisOnNet(bare(ais, more), ["c", "a", "m", "n"], when)); for (let n = 0; n < centres; n += 1) next = ok(withSite(next, LONDON, when)); return next; };
const skip = (world, from, days) => settleNet(world, HIM, from, addGameDays(from, days)).world;
const run = (world, cuts, from = DAY) => { let at = from, next = world; for (const days of cuts) { next = JSON.parse(JSON.stringify(skip(next, at, days))); at = addGameDays(at, days); } return next; };
const france = (world, name = "France") => normalizeNet(world.net).countries.find((one) => one.name === name);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-4, `${a} is not ${b}`);

test("the shape: a data centre, the AIs on it, and nothing held to begin with", () => {
  const world = ready();
  assert.deepEqual(serversOf(world), { has: 53, busy: 0, free: 53 }); assert.equal(strengthOf(world), 1000);
  const view = netView(world, DAY);
  assert.deepEqual(view.servers, [{ id: "site-1", at: [-0.12, 51.5], town: "London", country: "United Kingdom", holds: DATA_CENTRE.runs }]);
  assert.deepEqual(view.home, [-0.12, 51.5]); assert.equal(view.countries.size, 0);
  assert.deepEqual(SYSTEMS, ["cameras", "phones", "banks", "power", "news", "military"]);
});

test("his AIs run three systems by themselves, with no data centre, and none once they are off the Net", () => {
  const world = ok(withAisOnNet(bare(), ["c"], when)); assert.deepEqual(serversOf(world), { has: 3, busy: 0, free: 3 }); assert.equal(serversOf(bare()).has, 0);
  const full = ok(withBreakIn(world, { country: "France", systems: ["banks", "phones", "news"] }, when)); assert.equal(serversOf(full).free, 0);
  assert.match(withBreakIn(full, { country: "Spain", systems: ["banks"] }, when).problem, /more servers/);
  assert.deepEqual(Object.keys(france(skip(full, DAY, 3)).held), ["phones", "banks", "news"]);
  assert.equal(serversOf(ok(withAisOnNet(full, [], when))).has, 0); assert.equal(serversOf(ok(withSite(full, LONDON, when))).free, 50);
});

test("strength is what the AIs on the Net add up to: a paused one, and one not on it, add nothing", () => {
  assert.equal(strengthOf(ready([AI.core, AI.advanced])), 1100);
  assert.equal(strengthOf(ready([{ ...AI.core, paused: true }, AI.advanced])), 100);
  assert.equal(strengthOf(ok(withAisOnNet(ready([AI.core, AI.advanced]), ["a"], when))), 100);
  assert.equal(strengthOf(bare()), 0);
});

test("the days, as the plan has them: 60, 30, 10, 3 and 1, times defence over 40, rounded up, and half beside a country that is all his", () => {
  const days = (ais, more, neighbours) => daysFor(ready(ais, more), "France", neighbours);
  const tier = (key, count = 1) => [{ ...AI[key], count }];
  assert.deepEqual([days([AI.minor, AI.advanced].map((ai) => (ai.tier === "minor" ? ai : { ...ai, paused: true }))), days([AI.medium, AI.advanced].map((ai) => (ai.tier === "medium" ? ai : { ...ai, paused: true })))], [null, 30], "a Minor with nobody above it does nothing");
  assert.equal(days([AI.minor, AI.medium, { ...AI.advanced, paused: true }]), 30);
  assert.deepEqual([days(tier("advanced")), days(tier("core")), days(tier("core", 10))], [10, 3, 1]);
  assert.equal(days(tier("advanced"), { intelligence: { France: 80 } }), 20); assert.equal(days(tier("advanced"), { intelligence: { France: 42 } }), 11); assert.equal(days(tier("core", 10), { intelligence: { France: 0 } }), 1);
  assert.equal(defenceOf(bare(), "France"), 40);
  let world = ok(withBreakIn(ready(tier("core")), { country: "Spain", systems: SYSTEMS }, when));
  assert.equal(daysFor(world, "France", ["Spain"]), 3, "not his yet");
  world = skip(world, DAY, 3);
  assert.equal(daysFor(world, "France", ["Spain", "Italy"]), 2); assert.equal(daysFor(world, "France", ["Italy"]), 3); assert.equal(daysFor(world, "Spain", ["Spain"]), 3);
  assert.equal(STRENGTH.at(-1).days, 60);
});

test("a break-in is on its way till its day, then his, and keeps a server all along", () => {
  const { world, days, done } = withBreakIn(ready(), { country: "France", systems: ["banks", "phones"] }, when);
  assert.deepEqual([days, done], [3, "2017-07-18"]); assert.equal(serversOf(world).busy, 2);
  const view = netView(world, "2017-07-16").countries.get("France");
  assert.deepEqual(view.coming.map(({ system, from, done: on, share }) => [system, from, on, Math.round(share * 100)]), [["phones", DAY, "2017-07-18", 33], ["banks", DAY, "2017-07-18", 33]]); assert.deepEqual(view.held, {});
  const after = settleNet(world, HIM, DAY, "2017-07-20");
  assert.deepEqual(after.happened, [{ date: "2017-07-18", country: "France", what: "in", system: "phones" }, { date: "2017-07-18", country: "France", what: "in", system: "banks" }]);
  assert.deepEqual(netView(after.world, "2017-07-20").countries.get("France").held, { phones: "", banks: "" }); assert.equal(serversOf(after.world).busy, 2);
  // The day was fixed when he pressed: an AI taken off since doesn't put it back.
  assert.equal(france(skip(ok(withAisOnNet(world, [], when)), DAY, 3)).held.banks, "");
});

test("what can't be pressed says why, and changes nothing", () => {
  const world = ready(), no = (done, says) => assert.match(done.problem, says);
  no(withBreakIn(ok(withSite(bare([]), LONDON, when)), { country: "France", systems: ["banks"] }, when), /one of your AIs/);
  no(withBreakIn(ok(withAisOnNet(bare(), ["c"], when)), { country: "France", systems: SYSTEMS }, when), /more servers/);
  no(withBreakIn(world, { country: "Nowhere at all", systems: ["banks"] }, when), /Choose a country/);
  no(withBreakIn(world, { country: "France", systems: ["trams"] }, when), /yours/);
  no(withUse(world, { country: "France", systems: ["banks"], use: "siphon" }, when), /don't hold/);
  no(withAnswer(world, { country: "France", answer: "hold" }, when), /aren't after you/);
  no(withSite(world, { town: "London" }, when), /where it stands/);
  for (const press of [withBreakIn(world, { country: "Nowhere", systems: ["banks"] }, when), withSite(world, {}, when)]) assert.equal(press.world, world);
});

test("Notice: 5, 10 and 40 the day he does it, by defence and by the network; a siphon's 10 and the fall of 30 go by the day", () => {
  const adds = (ais, more) => ["breakIn", "control", "siphon", "chaos"].map((what) => noticeFor(ready(ais, more), "France", what));
  assert.deepEqual(adds([AI.core]), [5, 10, 10, 40]); assert.deepEqual(adds([AI.advanced]), [7.5, 15, 15, 60]); assert.deepEqual(adds([AI.core], { intelligence: { France: 80 } }), [10, 20, 20, 80]);
  assert.deepEqual(adds([AI.medium, { ...AI.advanced, paused: true }]), [10, 20, 20, 80]); assert.deepEqual(adds([]), [15, 30, 30, 120]);
  assert.equal(noticeFor(ready(), "France", "breakIn", 6), 30); assert.equal(france(ok(withBreakIn(ready(), { country: "France", systems: SYSTEMS }, when))).notice, 30);
  let world = ok(withBreakIn(ready(), { country: "France", systems: ["power"] }, when)); assert.equal(france(world).notice, 5);
  world = skip(world, DAY, 3); near(france(world).notice, 5 - (3 * 30) / (365 / 12));
  const on = { date: addGameDays(DAY, 3) }, chaos = ok(withUse(world, { country: "France", systems: ["power"], use: "chaos" }, on));
  near(france(chaos).notice, france(world).notice + 40); assert.equal(withUse(chaos, { country: "France", systems: ["power"], use: "chaos" }, on).world, chaos, "once, not each time it is pressed");
  assert.equal(france(ok(withUse(chaos, { country: "France", systems: ["power"], use: "" }, on))).notice, france(chaos).notice);
  // Under a siphon it falls 20 a month and not 30.
  const siphon = ok(withUse(chaos, { country: "France", systems: ["power"], use: "siphon" }, on)); near(france(skip(siphon, on.date, 30)).notice, france(siphon).notice - (30 * 20) / (365 / 12));
  assert.equal(france(skip(world, on.date, 60)).notice, 0);
});

test("chaos in all six is a great risk and does not have him caught at once, in one press or in six", () => {
  const start = skip(ok(withBreakIn(ready(), { country: "France", systems: SYSTEMS }, when)), DAY, 3), on = { date: addGameDays(DAY, 3) };
  assert.equal(noticeFor(start, "France", "chaos", 6), 60);
  const all = ok(withUse(start, { country: "France", systems: SYSTEMS, use: "chaos" }, on)); near(france(all).notice, france(start).notice + 60); assert.ok(france(all).notice > 80); assert.equal(france(all).caught, null);
  let one = start; for (const system of SYSTEMS) { const says = noticeFor(one, "France", "chaos"), was = france(one).notice; one = ok(withUse(one, { country: "France", systems: [system], use: "chaos" }, on)); near(france(one).notice, was + says); }
  near(france(one).notice, france(all).notice); assert.equal(noticeFor(one, "Spain", "chaos"), 40, "another country has seen none of it");
  // He leaves it running: Notice falls, and nobody catches him.
  assert.deepEqual(settleNet(all, HIM, on.date, addGameDays(on.date, 90)).happened, []);
});

// All of France his on the fifth day, and put to these the same day, which has him caught.
const TAKEN = addGameDays(DAY, 5);
const caught = (uses = { banks: "chaos", power: "chaos", phones: "siphon", news: "control" }, centres = 1) => {
  let world = skip(ok(withBreakIn(ready([AI.core], { intelligence: { France: 60 } }, centres), { country: "France", systems: SYSTEMS }, when)), DAY, 5);
  for (const [system, use] of Object.entries(uses)) world = ok(withUse(world, { country: "France", systems: [system], use }, { date: TAKEN }));
  return world;
};
// Every server but `free` of them busy elsewhere.
const pressed = (world, free) => ({ ...world, net: { ...world.net, countries: [...world.net.countries, ...["Spain", "Italy", "Poland", "Greece", "Norway", "Sweden", "Austria", "Hungary"].map((name) => ({ name, held: Object.fromEntries(SYSTEMS.map((system) => [system, ""])), coming: [], notice: 0, caught: null }))].slice(0, 1 + Math.floor((44 - free) / 6)) } });

test("at 100 they catch him: fourteen days, chaos first, then siphon, then control, then what is not in use", () => {
  const world = caught(); assert.equal(france(world).notice, NOTICE.most);
  assert.deepEqual(france(world).caught, { system: "banks", since: TAKEN, on: addGameDays(TAKEN, CAUGHT.days), how: "" });
  assert.deepEqual(netView(world, TAKEN).countries.get("France").caught, { system: "banks", on: "2017-08-03", how: "" });
  const goes = (held) => { const { net } = caught(); const row = net.countries[0], fresh = { ...world, net: { ...net, countries: [{ ...row, held: { ...held, military: "" }, caught: null, notice: 90 }] } }; return france(ok(withUse(fresh, { country: "France", systems: ["military"], use: held.military || "chaos" }, { date: TAKEN }))).caught.system; };
  assert.equal(goes({ banks: "siphon", power: "control" }), "military"); assert.equal(goes({ banks: "siphon", cameras: "control", military: "control" }), "banks"); assert.equal(goes({ cameras: "", military: "control" }), "military");
});

test("he does nothing: held where ten servers are free on the day, and that one system lost where they aren't", () => {
  const rows = (world) => settleNet(world, HIM, TAKEN, addGameDays(TAKEN, 20)).happened.filter((one) => one.country === "France").map(({ date, what, system }) => [date, what, system]);
  assert.deepEqual(rows(caught()), [["2017-08-03", "held", "banks"]]);
  const short = pressed(caught(), 2); assert.ok(serversOf(short).free < 10);
  assert.deepEqual(rows(short), [["2017-08-03", "taken", "banks"]]);
  const after = france(skip(short, TAKEN, 14)); assert.equal(after.caught, null); assert.equal(after.notice, CAUGHT.after); assert.equal(after.held.banks, undefined); assert.equal(after.held.power, "chaos");
  assert.equal(france(skip(short, TAKEN, 13)).held.banks, "chaos", "nothing goes before its day");
});

test("hold it, go quiet, let it go: and they lose him below 50", () => {
  const world = caught(), day = { date: TAKEN }, answer = (as, from = world) => ok(withAnswer(from, { country: "France", answer: as }, day));
  const hold = answer("hold"); assert.equal(serversOf(hold).busy, 16); assert.equal(france(hold).caught.how, "hold");
  assert.match(withAnswer(pressed(world, 2), { country: "France", answer: "hold" }, day).problem, /10 servers/);
  const quiet = answer("quiet"); assert.deepEqual(france(quiet).held, Object.fromEntries(SYSTEMS.map((system) => [system, ""])));
  const left = settleNet(quiet, HIM, TAKEN, addGameDays(TAKEN, 90)); assert.deepEqual(left.happened.map(({ what }) => what), ["lost him"]); assert.equal(Object.keys(france(left.world).held).length, 6);
  const rest = france(answer("let go")); assert.deepEqual([rest.caught, rest.held.banks, rest.held.power, rest.notice], [null, undefined, "chaos", 49]);
  // At it again while they are still looking: after him again, with fourteen days from then.
  const later = { date: addGameDays(TAKEN, 10) }, again = france(ok(withUse(skip(quiet, TAKEN, 10), { country: "France", systems: ["news"], use: "control" }, later)));
  assert.deepEqual(again.caught, { system: "news", since: later.date, on: addGameDays(later.date, 14), how: "" });
  // Held off, and siphoning on: they lose him all the same, only later.
  const lost = settleNet(hold, HIM, TAKEN, addGameDays(TAKEN, 200)).happened; assert.deepEqual(lost.map(({ what }) => what), ["lost him"]);
});

test("caught with nothing his there yet: they stop the break-in that would be done first", () => {
  const world = ready([AI.medium, { ...AI.advanced, paused: true }], { intelligence: { France: 100 } }), into = ok(withBreakIn(world, { country: "France", systems: SYSTEMS }, when));
  assert.equal(france(into).notice, NOTICE.most); assert.equal(france(into).caught.system, "cameras");
  const after = france(skip(pressed(into, 2), DAY, 14)); assert.equal(after.coming.length, 5); assert.ok(!after.coming.some((one) => one.system === "cameras"));
});

test("ninety days at once and ninety of one day come to the same, and so does a skip cut anywhere", () => {
  const busy = (free) => { const world = pressed(caught(), free); return ok(withUse(ok(withBreakIn({ ...world, net: { ...world.net, sites: [...world.net.sites, ...world.net.sites.map((one) => ({ ...one, id: "site-9" }))].slice(0, free < 10 ? 1 : 2) } }, { country: "Brazil", systems: ["cameras"] }, { date: TAKEN })), { country: "Spain", systems: ["banks", "news"], use: "siphon" }, { date: TAKEN })); };
  for (const start of [busy(3), busy(20), caught({ banks: "siphon", phones: "siphon", news: "siphon", cameras: "chaos", power: "chaos" }), ok(withAnswer(caught(), { country: "France", answer: "quiet" }, { date: TAKEN }))]) {
    const whole = run(start, [90], TAKEN);
    assert.deepEqual(run(start, Array(90).fill(1), TAKEN), whole);
    for (let cut = 1; cut < 90; cut += 1) assert.deepEqual(run(start, [cut, 90 - cut], TAKEN), whole, `cut on day ${cut}`);
    assert.deepEqual(run(start, [13, 1, 1, 30, 45], TAKEN), whole);
    // And what is told of it is the same, however it is cut.
    const told = (cuts) => { let at = TAKEN, next = start; return cuts.flatMap((days) => { const done = settleNet(next, HIM, at, addGameDays(at, days)); next = done.world; at = addGameDays(at, days); return done.happened; }); };
    assert.deepEqual(told(Array(90).fill(1)), told([90]));
    assert.deepEqual(netView(start, addGameDays(TAKEN, 90)), netView(whole, addGameDays(TAKEN, 90)));
  }
});

test("caught in the middle of a skip, by a siphon that outruns the fall", () => {
  const base = skip(ok(withBreakIn(ready([AI.core], { intelligence: { France: 80 } }), { country: "France", systems: SYSTEMS }, when)), DAY, 6);
  const world = ok(withUse(base, { country: "France", systems: ["cameras", "phones", "banks", "power", "news"], use: "siphon" }, { date: addGameDays(DAY, 6) }));
  const from = addGameDays(DAY, 6), { happened } = settleNet(world, HIM, from, addGameDays(from, 90)), row = happened.find((one) => one.what === "caught"), at = diffGameDays(from, row.date);
  assert.equal(row.system, "cameras"); assert.ok(at > 1 && at < 60); assert.equal(happened.find((one) => one.what === "held").date, addGameDays(row.date, 14));
  for (const cuts of [[at, 90 - at], [at - 1, 1, 90 - at], [at, 14, 76 - at]]) assert.deepEqual(run(world, cuts, from), run(world, [90], from));
});

test("an old save opens unchanged, and a skip writes nothing till he has done something", () => {
  const old = bare(), text = JSON.stringify(old);
  assert.equal(settleNet(old, HIM, DAY, "2017-10-15").world, old); assert.equal(JSON.stringify(old), text); assert.equal("net" in old, false);
  assert.deepEqual([netView(old, DAY).servers, netView(old, DAY).countries.size], [[], 0]); assert.deepEqual(netView({}, DAY), { servers: [], home: null, countries: new Map() });
  for (const junk of [null, [], "x", { sites: [{}, null], countries: [{ name: "" }, { name: "France", held: { trams: "chaos" } }], ais: [null] }]) assert.equal(netView({ net: junk }, DAY).countries.size, 0);
});

test("a country by the name it goes by now, and one that is no more", () => {
  const world = skip(ok(withBreakIn(ready(), { country: "France", systems: ["banks"] }, when)), DAY, 3);
  const renamed = { ...world, polityOverrides: { "New Gaul": { name: "New Gaul", status: "active", formerNames: ["France"], mapRefs: { gadm0: ["FRA"] } } } };
  assert.deepEqual([...netView(renamed, TAKEN).countries.keys()], ["New Gaul"]); assert.match(withBreakIn(renamed, { country: "New Gaul", systems: ["banks"] }, { date: TAKEN }).problem, /yours/);
  const more = ok(withBreakIn(renamed, { country: "New Gaul", systems: ["news"] }, { date: TAKEN })); assert.equal(more.net.countries.length, 1);
  const gone = { ...world, polityOverrides: { France: { name: "France", status: "dissolved" } } };
  assert.equal(netView(gone, TAKEN).countries.size, 0); assert.equal(serversOf(gone).busy, 0);
  const back = { ...skip(gone, TAKEN, 30), polityOverrides: undefined }; assert.equal(netView(back, addGameDays(TAKEN, 30)).countries.get("France").held.banks, "");
});

test("Undo puts it back, all of it where he had nothing, and catches up with the days gone since", () => {
  const press = (before, after, id) => withRecordChange(before, after, { id, source: "You", date: DAY, player: HIM });
  const none = bare(), first = press(none, ok(withSite(none, LONDON, when)), "one"), undone = undoRecordChange(first, "one").world;
  assert.equal(undone.net, undefined); assert.deepEqual(recordChangeFor(first, { id: "one" }).notes, ["Dockside: built"]);
  const world = ready(), into = press(world, ok(withBreakIn(world, { country: "France", systems: ["banks"] }, when)), "two");
  assert.deepEqual(recordChangeFor(into, { id: "two" }).notes, ["France: breaking into banks, done on 18 July 2017"]);
  assert.deepEqual(undoRecordChange(into, "two").world.net, normalizeNet(world.net));
  // Said once a country, however many of its systems it is.
  const six = press(world, ok(withBreakIn(world, { country: "France", systems: SYSTEMS }, when)), "six"), { notes } = recordChangeFor(six, { id: "six" });
  assert.equal(notes.length, 1); assert.match(notes[0], /^France: breaking into all six, done on /);
  // A skip that moved nothing but the day is no change to his records, and an undo after it still works.
  const idle = withRecordChange(world, skip(world, DAY, 30), { source: "Time skip", undoable: false, date: "2017-08-14", player: HIM }); assert.equal(idle.recordChanges, undefined);
  const chaos = caught({}), put = press(chaos, ok(withUse(chaos, { country: "France", systems: ["banks"], use: "chaos" }, { date: TAKEN })), "three");
  assert.equal(france(undoRecordChange(put, "three").world).held.banks, ""); assert.equal(france(put).held.banks, "chaos");
});

test("going back to a moment of today puts it as it stood", () => {
  const world = { ...ready(), character: { ais: [AI.core], powers: [{ name: "Rewind", act: "back" }] } }, kept = withMoment(world, { id: "said", text: "Take France", date: DAY });
  const back = backTo(ok(withBreakIn(kept, { country: "France", systems: ["banks"] }, when)), "said").world; assert.deepEqual(back.net, world.net);
  const none = withMoment({ ...bare(), character: world.character }, { id: "said", text: "Build one", date: DAY }); assert.equal("net" in backTo(ok(withSite(none, LONDON, when)), "said").world, false);
});

test("nobody else in a shared game is sent it", () => {
  const seen = projectWorld({ ...ready() }, "France"); assert.equal(JSON.stringify(seen).includes("Dockside"), false);
});

test("the skip runs it once, no chance is in it, and nothing of it asks an AI", () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  assert.equal(read("../../Game/AI/gameplay.js").match(/settleNet\(/g).length, 1);
  for (const file of ["numbers.js", "kept.js", "program.js", "view.js"]) assert.doesNotMatch(read(file), /Math\.random|\bdraw\(|fetch\(|Game\/AI/);
});

test("the big spy countries are better guarded from the start, by whatever name, until the story rates their service", () => {
  const world = ready(), all = (country) => noticeFor(world, country, "breakIn", 6);
  assert.deepEqual(["United States", "Russia", "China", "United Kingdom", "Israel", "France", "Peru"].map((name) => defenceOf(world, name)), [85, 80, 80, 80, 80, 40, 40]);
  assert.deepEqual([daysFor(world, "France"), daysFor(world, "Russia"), daysFor(world, "United States")], [3, 6, 7]);
  assert.ok(all("United States") < NOTICE.most, "all six at once doesn't have him caught by itself, on a strong network");
  assert.equal(defenceOf({ ...world, intelligence: { Russia: 30 } }, "Russia"), 30);
});

test("a satellite of his, whatever it is for, halves the days of every break-in, and nothing else of one", () => {
  const world = ready(), up = (over = {}) => ({ ...world, hisSpace: { craft: [{ id: "craft-1", name: "One", kind: "satellites", job: "weather", count: 1, to: "orbit", engine: "rocket", left: "2015-01-01", due: "2015-01-01", ...over }] } }), sees = up();
  assert.equal(seesFromAbove(world), false); assert.equal(seesFromAbove(sees), true);
  assert.deepEqual(["United States", "Russia", "France"].map((name) => daysFor(sees, name)), [4, 3, 2]);
  assert.deepEqual([daysFor(world, "United States", [], true), daysFor(sees, "United States", [], false), ordinaryDays(sees)], [4, 7, 2]);
  assert.equal(noticeFor(sees, "United States", "breakIn", 6), noticeFor(world, "United States", "breakIn", 6));
  const into = (from) => ok(withBreakIn(from, { country: "United States", systems: ["cameras"] }, { date: DAY, player: HIM })).net.countries[0].coming[0].done;
  assert.equal(diffGameDays(into(sees), into(world)), 3);
});

test("a country he leads never catches him, and one that had stops looking; once somebody else leads it, it can again", () => {
  const led = (name) => ({ politicalActors: { byPolity: { France: { government: { headOfGovernment: { name } }, leader: { name, office: "headOfGovernment" } } } } });
  const held = Object.fromEntries(SYSTEMS.map((system) => [system, ""])), his = { ...ready([AI.core], led(HIM)) }, as = { date: DAY, player: HIM };
  const start = { ...his, net: { ...his.net, countries: [{ name: "France", held, coming: [], notice: 90, caught: null }] } }, chaos = ok(withUse(start, { country: "France", systems: SYSTEMS, use: "chaos" }, as));
  assert.equal(france(chaos).caught, null); assert.equal(france(chaos).notice, 100);
  assert.equal(france(settleNet(chaos, HIM, DAY, addGameDays(DAY, 5)).world).caught, null);
  const other = { ...start, ...led("Ann Other") }, caught = ok(withUse(other, { country: "France", systems: SYSTEMS, use: "chaos" }, as));
  assert.equal(france(caught).caught.how, "");
  assert.equal(france(settleNet({ ...caught, ...led(HIM) }, HIM, DAY, addGameDays(DAY, 1)).world).caught, null, "he leads it now");
});

test("a siphon of the banks is noticed by what it pays: easy in a small country, and in the biggest, never stopped, caught in a few months", () => {
  const months = (country) => { const start = { ...ready(), net: { ...ready().net, countries: [{ name: country, held: { banks: "siphon" }, coming: [], notice: 5, caught: null }] } }, stop = netStop(start, { from: DAY }); return stop && diffGameDays(DAY, stop.date) / (365 / 12); };
  for (const big of ["United States", "China", "Japan", "Germany", "United Kingdom"]) assert.ok(months(big) > 2.5 && months(big) < 6, big);
  for (const small of ["Spain", "Portugal", "Egypt", "Iceland"]) assert.equal(months(small), null, small);
  // (Its button says what the days then do, and its other systems are siphoned as before.)
  assert.equal(Math.round(siphonsAdd(ready(), "Germany", ["banks"])), 50); assert.equal(siphonsAdd(ready(), "Germany", ["power", "news"]), 20);
});
