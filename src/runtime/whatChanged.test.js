// What a time skip changed, in a few lines (whatChanged.js), how a country is told (countryTold.js) and what waits for him
// (waiting.js). Run with: node --test src/runtime/whatChanged.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { statPushOf, sumsOf, sumsOnNewLeader, withStatPushes, withSumsAt, withSumsBegun, withSumsYours } from "./countrySums.js";
import { advisorCountryBlock, countryChanged, countryView, skipCountryBlock } from "./countryTold.js";
import { recordOfficeChange } from "./officeChanges.js";
import { readPowerLine } from "./powerLines.js";
import { roomToAsk, waitingFor } from "./waiting.js";
import { whatChangedOn, withWhatChanged } from "./whatChanged.js";

const UK = "United Kingdom", HE = "Rowan Marsh";
const world = () => withSumsBegun({
  person: { name: HE, home: UK }, groups: { [HE]: { kind: "person" } }, laws: [],
  politicalActors: { schemaVersion: 1, byPolity: { [UK]: { politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, leader: { name: "David Cameron", title: "Prime Minister" },
    government: { approval: 42, stability: 80, headOfState: "Queen Elizabeth II", headOfGovernment: "David Cameron", rulingPartyIds: [] }, parties: [] } } },
}, UK, "2016-02-20");
const hit = (w, pushes, to = "2016-03-20") => withSumsAt(w, UK, to, pushes.map((push) => ({ date: "2016-03-01", ...push })));
const span = { from: "2016-02-20", to: "2016-03-20", round: 3, player: HE };

test("a quiet skip has nothing to say, and says nothing", () => {
  const w = world(), after = withWhatChanged(w, withSumsAt(w, UK, "2016-03-20"), span);
  assert.deepEqual(after.whatChanged.parts, []);
  assert.deepEqual(whatChangedOn(after, "2016-03-20"), []);
  const bare = { person: { name: HE } };
  assert.equal(withWhatChanged(bare, bare, span), bare);
});

test("a country: the headlines that moved, by the most, each with why, and a crisis first", () => {
  const w = world();
  const lines = countryChanged(w, hit(w, [{ stat: "jobs", way: "down", size: "huge", kind: "heals", what: "the steelworks shut" }, { stat: "leader", to: 9, what: "your Action" }]), span);
  assert.match(lines[0], /^The leader: a crisis\. Their own side is turning on them\.$/);
  assert.match(lines[1], /^Support down \d+ to \d+: your Action$/);
  assert.match(lines[2], /^Economy down \d+ to \d+: the steelworks shut$/);
  assert.match(countryChanged(w, hit(w, [{ stat: "jobs", way: "down", size: "huge", kind: "lasts", what: "x" }], "2016-06-20"), span).find((line) => line.startsWith("Living")), /^Living down \d+ to \d+, as jobs fell$/);
});

test("prices that hold steadier lift a life, and are never said to have risen", () => {
  const w = world(), of = (way) => countryChanged(w, hit(w, [{ stat: "prices", way, size: "huge", kind: "lasts", what: "x" }], "2016-06-20"), span).find((line) => line.startsWith("Living"));
  assert.match(of("up"), /^Living up \d+ to \d+, as prices grew steadier$/); assert.match(of("down"), /^Living down \d+ to \d+, as prices grew less steady$/);
});

test("the people who work for him are told of when they start to count", () => {
  const w = world(), firm = { ...w, ventures: { ventures: [{ name: "Zed", stage: "growing", staff: 100000 }] } };
  assert.deepEqual(countryChanged(w, withSumsYours(firm, UK), span), ["The people who work for you will lift jobs by 11 in time."]);
  assert.match(countryChanged(withSumsYours(firm, UK), withSumsYours({ ...withSumsYours(firm, UK), ventures: { ventures: [] } }, UK), span)[0], /^Nobody works for you/);
});

test("politics: an office of his first, who leads his country, and a law made there; three lines at most", () => {
  const w = world();
  const mine = { ...recordOfficeChange(w, { polityKey: UK, office: "headOfGovernment", name: HE }).world, laws: ["A", "B", "C"].map((title) => ({ id: title, country: UK, title, text: "x", status: "in force", enacted: "2016-03-02" })) };
  const page = whatChangedOn(withWhatChanged(w, mine, span), "2016-03-20");
  assert.deepEqual(page, [{ system: "politics", title: "Politics", lines: ["You are Prime Minister of the United Kingdom.", "New law: A.", "New law: B."] }]);
  assert.deepEqual(whatChangedOn(withWhatChanged(mine, w, span), "2016-03-20")[0].lines, ["You are no longer Prime Minister of the United Kingdom.", "David Cameron now leads the United Kingdom."]);
  assert.deepEqual(whatChangedOn(withWhatChanged(w, mine, span), "2016-02-20"), [], "only under the turn that did it");
});

test("the country's page: words, five headlines, fifteen parts, and what moved each since the last skip", () => {
  const w = world(), after = withWhatChanged(w, hit(w, [{ stat: "leader", way: "down", size: "large", what: "a scandal", date: "2016-03-19" }]), span);
  const view = countryView(after, UK, { before: { now: after.whatChanged.was[UK] } });
  assert.deepEqual(view.said, ["The economy is steady", "People live well enough", "Support for the government is shaky", "The country is calm"]);
  assert.equal(view.heads.flatMap((head) => head.parts).length, 15);
  const leader = view.heads.find((head) => head.key === "support").parts[0];
  assert.deepEqual([leader.change, leader.log[0].what], [-10, "a scandal"]);
  assert.equal(view.heads[0].parts[1].figure, "5.3% out of work");
  assert.equal(countryView(w, "France"), null);
});

test("the first skip a country is counted in: its page says the change the card says", () => {
  const w = world(), { countrySums: _none, ...bare } = w;
  const after = withWhatChanged(bare, hit(w, [{ stat: "services", way: "up", size: "large", kind: "lasts", what: "a law" }], "2016-03-01"), span);
  assert.match(countryChanged(bare, after, span)[0], /^Living up 3 /);
  assert.equal(countryView(after, UK, { before: { now: after.whatChanged.was[UK] } }).heads.find((head) => head.key === "living").change, 3);
});

test("the AI is told the country in few words, by a line the reader reads, and only of one whose numbers are kept", () => {
  const w = hit(world(), [{ stat: "leader", way: "down", size: "large", what: "a scandal at Number 10 that went on for weeks" }, { stat: "order", way: "down", size: "medium", what: "a rail strike" }]);
  const skip = skipCountryBlock(w, UK, { date: "2016-03-20" });
  assert.match(skip, /^\[Country\] United Kingdom \(led by David Cameron\): economy steady \(66\)/, "who leads his own country is told nowhere else");
  const nobody = { ...w, politicalActors: { schemaVersion: 1, byPolity: {} } };
  assert.match(skipCountryBlock(nobody, UK, { date: "2016-03-20" }), /^\[Country\] United Kingdom: economy steady \(66\)/);
  assert.match(skip, /Lately: leader down \(a scandal/);
  assert.ok(skip.length < 830 && skipCountryBlock(w, UK, { orders: true }).length < 960 && advisorCountryBlock(w, UK).length < 720, `${skip.length} ${skipCountryBlock(w, UK, { orders: true }).length} ${advisorCountryBlock(w, UK).length}`);
  assert.equal(skipCountryBlock(w, "France"), "");
  assert.deepEqual(readPowerLine("country | part: name | way: up | size: small | lasts: heals | on: 2016-03-02 | why: a good film"), { kind: "country", part: "name", way: "up", size: "small", lasts: "heals", on: "2016-03-02", why: "a good film" });
});

// BUGS.md B-56 (his own game, 2026-12-23): the Prime Minister was shot in the chat and the next card was empty.
test("what he does in a chat between two skips is on the next card, once, and a new leader is a line of its own", () => {
  const first = withWhatChanged(world(), hit(world(), [{ stat: "safety", way: "down", size: "small", what: "a murder" }], "2016-03-01"), span);
  const told = (w, rows) => rows.reduce((next, [part, size, why]) => withStatPushes(next, [statPushOf({ part, way: "down", size, why }, { places: [UK], home: UK, date: "2016-03-20", chat: true }).push], "2016-03-20"), w);
  const shot = told(first, [["leader", "huge", "the Prime Minister is shot"], ["order", "huge", "the Prime Minister is shot"]]);
  const later = { from: "2016-03-20", to: "2016-04-10", round: 3 };
  const card = (before, after, more = later) => withWhatChanged(before, after, more).whatChanged.parts.find((part) => part.system === "country")?.lines || [];
  assert.deepEqual(first.whatChanged.end.map((entry) => entry.country), [UK]);
  const lines = card(shot, withSumsAt(shot, UK, "2016-04-10"));
  assert.match(lines[0], /^The leader: a crisis\./);
  assert.match(lines.join("\n"), /Support down 1\d to \d+: the Prime Minister is shot/);
  assert.match(lines.join("\n"), /Stability down \d+ to \d+: the Prime Minister is shot/);
  // The next one: nothing of it again, and then somebody new.
  const second = withWhatChanged(shot, withSumsAt(shot, UK, "2016-04-10"), later), after = { from: "2016-04-10", to: "2016-04-11", round: 4 };
  assert.deepEqual(card(second, withSumsAt(second, UK, "2016-04-11"), after), [], "told once");
  const led = sumsOnNewLeader(withSumsAt(second, UK, "2016-04-11"), { country: UK, date: "2016-04-11" });
  const now = card(second, led, after);
  assert.equal(now[0], "A new leader: Support starts again at 42.");
  assert.ok(!now.some((line) => /Support up|crisis is over/.test(line)), now.join(" / "));
  assert.equal(countryView(led, UK, { before: { now: withWhatChanged(second, led, after).whatChanged.was[UK] } }).heads.find((head) => head.key === "support").change, 0, "and its page says the same");
  // Counted for the first time in a chat: from where it began.
  const { countrySums: _none, ...bare } = world();
  assert.match(card(told(bare, [["order", "huge", "a riot"]]), withSumsAt(told(bare, [["order", "huge", "a riot"]]), UK, "2016-04-10")).join(), /Stability down \d+ to \d+: a riot/);
});

test("at most two things wait for his answer, and a crisis is one of them, whatever it is made of", () => {
  assert.equal(roomToAsk(world()), 2);
  const bad = hit(world(), [{ stat: "leader", to: 5, what: "x" }, { stat: "jobs", to: 5, what: "x" }]);
  assert.equal(waitingFor(bad).length, 1);
  assert.equal(roomToAsk(bad), 1);
  assert.ok(sumsOf(bad, UK));
});
