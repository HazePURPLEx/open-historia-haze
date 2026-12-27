/*! Open Historia — his grip on a country: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/grip.test.js
// (docs/integration/politics-rework/plan.md, "Your grip"; HazePURPLEx said yes on 2026-12-22.)
import test from "node:test";
import assert from "node:assert/strict";
import { GRIP_MOST, gripOf, gripsWorth, listens, STEPS } from "./grip.js";
import { withRecord } from "./household.js";
import { withSeat } from "./theHouse.js";
import { putOnWeb } from "./theWeb.js";
import { powerView } from "../Game/GameUI/power/model.js";

const UK = "United Kingdom";
const world = ({ fame = 0, circle = [], ventures = [], character = {}, leader = "David Cameron", ...more } = {}) => ({
  person: { name: "Rowan Marsh", home: UK, stats: [{ key: "publicProfile", label: "Public profile" }], values: { publicProfile: fame } },
  character: { identities: [], turf: [], gifts: [], movements: [], ...character }, circle: { people: circle }, ventures: { ventures },
  politicalActors: { byPolity: { [UK]: { government: { headOfGovernment: leader, headOfState: "Queen Elizabeth II", approval: 42, stability: 80 }, leader: { name: leader, title: "Prime Minister" }, parties: [{ id: "lab", name: "Labour Party", shortName: "Labour", color: "#dc241f", support: { percent: 30 } }] } } }, ...more,
});
const at = { date: "2016-03-01", player: "Rowan Marsh" };
const got = (grip, key) => grip.rows.find((row) => row.key === key).got;
const card = (name, more) => ({ id: name, name, group: "circle", status: "active", ...more });

test("nobody has heard of him, and nothing he has not done counts", () => {
  const grip = gripOf(world(), UK, at);
  assert.deepEqual([grip.value, grip.title, grip.foothold, grip.leads], [0, "Nobody yet", false, false]);
  assert.deepEqual(grip.rows.map((row) => row.most), Object.values(GRIP_MOST));
});

test("fame is worth its full at home and half abroad, and by itself makes a known face, not somebody people listen to", () => {
  const known = world({ fame: 100 }), home = gripOf(known, UK, at), abroad = gripOf(known, "France", at);
  assert.deepEqual([got(home, "known"), got(abroad, "known")], [15, 8]);
  assert.deepEqual([home.title, home.famous, home.foothold], ["A known face", true, false]);
});

test("his people in power count by how high they sit, and one who owes him counts as something he holds over them", () => {
  const his = gripOf(world({ circle: [card("Denise Okafor")] }), UK, at), owes = gripOf(world({ circle: [card("Denise Okafor", { group: "friends", owes: "The youth centre" })] }), UK, at);
  assert.ok(got(his, "people") > 0 && got(his, "hold") === 0 && his.foothold);
  assert.ok(got(owes, "people") === 0 && got(owes, "hold") > 0 && owes.foothold);
  assert.ok(gripOf(world({ circle: [card("Philippa Crane")] }), UK, at).value > his.value, "a minister is worth more than a councillor");
});

test("no row goes past its most, and the sum never reaches the top without the job", () => {
  const all = world({ fame: 100, circle: ["Denise Okafor", "Martin Hale", "Philippa Crane", "Gethin Pryce", "Marcus Ashdown-Reid", "Dame Honor Whitcombe", "Bev Sutcliffe"].map((name) => card(name)), ventures: [{ name: "Works", staff: 900000, stage: "open" }],
    character: { turf: Array.from({ length: 9 }, (_, n) => ({ id: `t${n}`, name: `Street ${n}`, where: "Hackney", status: "held" })), gifts: Array.from({ length: 9 }, (_, n) => ({ id: `g${n}`, name: `Cure ${n}`, adoptedBy: [UK] })), movements: [{ id: "m", name: "New Dawn", countries: [{ name: UK, strength: "in government" }] }] } });
  const grip = gripOf(all, UK, at);
  for (const row of grip.rows) assert.ok(row.got <= row.most, row.key);
  assert.ok(grip.value < 100 && !grip.leads);
});

test("whoever leads the country has all of it, whatever else he has", () => {
  const grip = gripOf(world({ leader: "Rowan Marsh" }), UK, at);
  assert.deepEqual([grip.value, grip.title, grip.leads, grip.step], [100, "In charge", true, STEPS.length - 1]);
});

test("they do what he asks if they are his, owe him, or he is far enough up", () => {
  assert.deepEqual([listens({ his: true }, { value: 0 }), listens({ owes: "one" }, { value: 0 }), listens({}, { value: 60 }), listens({}, { value: 59 })], [true, true, true, false]);
});

test("the screen has whoever runs the country marked, those he can reach, and nothing in it touches the world", () => {
  const now = world({ fame: 20 }), before = JSON.stringify(now), view = powerView(now, UK, at);
  assert.equal(view.people.find((one) => one.leads).name, "David Cameron");
  assert.ok(view.people.some((one) => !one.real && one.asks.some((ask) => !ask.open)) && view.elsewhere.length >= 6 && view.own);
  assert.equal(JSON.stringify(now), before);
  assert.equal(powerView(now, "France", at).own, false);
});

test("a name nobody knows is his makes no face of him, and one they have found out does", () => {
  const as = (status) => gripOf(world({ fame: 12, character: { identities: [{ name: "The Emperor", fame: 95, status }] } }), UK, at), hidden = as("active").rows[0];
  assert.equal(as("active").title, "Nobody yet");
  assert.equal(hidden.got, 2);
  assert.deepEqual(hidden.why, ["Everybody knows The Emperor. Nobody knows it's you"]);
  assert.equal(as("burned").title, "A known face");
});

// (B-186: sixteen women of his in Congress, or one as Chancellor, and Power said "Nobody yet".)
test("women of his who hold an office count as his people in power, by their post, and an open door as nothing he holds", () => {
  const D = "2016-01-05", must = (done) => { assert.equal(done.problem, ""); return done.world; };
  const herIn = (from, name, place, more = {}) => {
    const known = { ...from, circle: { people: [...from.circle.people, { id: name.toLowerCase().replace(/ /g, "-"), name, group: "people", born: "1980-02-02" }] } }, on = must(putOnWeb(known, name, { class: "politics", level: 3, place, ...more }, { date: D }));
    return { ...on, household: withRecord(on.household, "lovers", { name, status: "ongoing", firstNight: "2015-01-01" }) };
  };
  const about = { date: D, player: "Rowan Marsh" }, start = { ...world({ character: { born: "1990-01-01" } }), household: {} }, people = (from, country) => gripOf(from, country, about).rows.find((row) => row.key === "people");
  const two = ["Ada Holt", "Bea Lund"].reduce((from, name) => herIn(from, name, "United States"), start), US = "United States";
  assert.equal(people(two, US).got, 0, "his, and in no office");
  const sit = must(withSeat(must(withSeat(two, "Ada Holt", { house: "Senate" }, { date: D })), "Bea Lund", { house: "House of Representatives" }, { date: D })), grip = gripOf(sit, US, about);
  assert.deepEqual([people(sit, US).got, people(sit, US).why], [15, ["Ada Holt", "Bea Lund"]]);
  assert.deepEqual([grip.step, grip.value, grip.title, grip.says], [0, 15, "Well connected", "You have somebody on the inside. The rest of the country hardly knows you."]);
  assert.deepEqual([grip.foothold, got(grip, "hold"), gripsWorth(sit, [US, "Germany"], about)], [true, 0, [US]]);
  const over = { ...sit, household: { lovers: sit.household.lovers.map((one) => ({ ...one, status: "ended" })) } };
  assert.equal(people(over, US).got, 0, "nobody of his any more");

  // As Chancellor, whether or not she sits in the Bundestag besides: one person, once.
  const chancellor = (from) => ({ ...from, politicalActors: { byPolity: { ...from.politicalActors.byPolity, Germany: { government: { headOfGovernment: { name: "Cara Voss", title: "Chancellor" }, headOfState: "Joachim Gauck" }, leader: { name: "Cara Voss", title: "Chancellor" }, parties: [] } } } });
  const leads = chancellor(herIn(start, "Cara Voss", "Germany")), both = must(withSeat(leads, "Cara Voss", { house: "Bundestag" }, { date: D }));
  for (const one of [leads, both]) assert.deepEqual([people(one, "Germany").got, people(one, "Germany").why], [20, ["Cara Voss"]]);
  assert.equal(gripOf(leads, "Germany", about).title, "Known locally");
  assert.deepEqual(gripsWorth(leads, [US, "Germany"], about), ["Germany"]);
  const seen = powerView(leads, "Germany", about); assert.deepEqual([seen.mine, seen.people.find((one) => one.leads).stands, seen.grip.value], [["Cara Voss"], "Yours", 20]);
  // One of his circle there, on no web, the same.
  assert.equal(people(chancellor({ ...start, circle: { people: [card("Cara Voss")] } }), "Germany").got, 20);
  // Where nobody votes, by how near the top she stands.
  const ringed = must(withSeat(herIn(start, "Dana Wren", "China"), "Dana Wren", { ring: "top" }, { date: D })); assert.equal(people(ringed, "China").got, 13);
});
