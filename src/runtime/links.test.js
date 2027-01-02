/*! Open Historia — what he does in one part and what it does in another: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/links.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { elsewhereOf } from "./elsewhere.js";
import { castOf } from "./inPower/index.js";
import { fromSpaceSaid } from "./space/age/aloft.js";
import { grown } from "./growing.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { provinceTable, provincesOf } from "./regions/provinces.js";
import { peopleOf, sharesIn, withReligion } from "./religions/religions.js";
import { LINKS } from "./rules/numbers.js";
import { behindHim, behindText } from "./takeover.js";
import { CITIES } from "./turf/areas.js";
import { runDays } from "./countryDays.js";
import { asksFor, movesOn } from "./space/age/economy.js";
import { priceOf } from "./space/program.js";
import { leaving } from "./links/leaving.js";
import { openVotes, splitVoteLines, streetsBehind, weighed, withPush } from "./votes.js";
import { withStand } from "./races.js";
import { BARS, barValue, LIVES, POWER_CONTROL, waysTo, withYourStatsBegun, yourStatRows } from "./yourStats.js";

const player = "Rowan Marsh", GB = "United Kingdom", KSA = "Saudi Arabia", DAY = "2016-05-05", LATER = "2016-06-05", at = { date: DAY, player, beats: [] };
const KEYS = [...BARS, ...LIVES, POWER_CONTROL].map((one) => one.key), LONDON = CITIES.find((city) => city.country === GB);
const regionOwnershipOverrides = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const ruled = (rules) => ({ builtInRules: JSON.stringify(rules) });
const game = (more = {}, character = {}) => withYourStatsBegun({
  regionOwnershipOverrides, person: { home: GB, at: GB, name: player, stats: yourStatRows(), values: { ...Object.fromEntries(KEYS.map((key) => [key, 0])), publicProfile: 20 } },
  schedule: { settings: { home: "Hackney, London" } }, character: { cash: 0, turf: [], rivals: [], identities: [], ...character },
  politicalActors: { byPolity: {
    [GB]: { politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, parties: [], leader: { name: "David Cameron", title: "Prime Minister" }, government: { approval: 38, stability: 60, headOfGovernment: "David Cameron" } },
    [KSA]: { politicalSystem: { type: "absolute_monarchy", representation: "elite_factions" }, parties: [], government: { headOfState: "King Salman", headOfGovernment: "King Salman", stability: 60 }, leader: { name: "King Salman", title: "King" } },
  } }, ...more,
});
const fame = (world) => barValue(world, "publicProfile"), then = (before, change, more = {}) => grown(before, { ...before, ...change }, { to: LATER, player, ...more });
const firm = (audience, more = {}) => ({ ventures: { ventures: [{ id: "v1", name: "Pocket", kind: "app", stage: "big", audience, staff: 0, started: "2015-06-01", releases: [], history: [], ...more }] } });
const streets = (n) => LONDON.areas.slice(0, n).map((area) => ({ id: area.id, area: area.id, name: area.name, status: "held", stages: [{ date: "2016-01-01", why: "bought" }] }));
// A religion of his with `n` followers in Britain, spread by who lives where.
const faith = (n, world = game()) => {
  const next = withReligion(world, { name: "New Dawn", colour: "#ffc04a", teaches: "Be kind", place: "London" }, { date: DAY }).world, { people } = sharesIn(next, GB, DAY), one = next.religions.founded[0];
  const here = provincesOf(next).filter((each) => each.country === GB);
  return { ...next, religions: { ...next.religions, founded: [{ ...one, by: Object.fromEntries(here.map(({ id }) => [id, (n * peopleOf(next, id, DAY)) / people])) }] } };
};
const row = (world, key, more = {}) => behindHim(world, GB, { date: DAY, player, ...more }).rows.find((one) => one.key === key);

test("a million customers, ten, a hundred and a billion each make him known, once", () => {
  const start = game(firm(900000)), one = then(start, firm(1200000)).world;
  assert.equal(fame(one), 25); assert.equal(fame(then(one, firm(500000)).world), 25); assert.equal(fame(then(then(one, firm(500000)).world, firm(2000000)).world), 25, "not again");
  assert.equal(fame(then(start, firm(3e9)).world), 40, "all four at a leap"); assert.equal(fame(then(start, firm(3e9, { stage: "closed" })).world), 20);
  assert.equal(fame(then(game(firm(5e7)), firm(6e7)).world), 20, "what he had as it began is no news");
});
test("a religion begun, and its first million", () => {
  const start = game(), begun = then(start, { religions: faith(1000).religions }); assert.equal(fame(begun.world), 25); assert.deepEqual(begun.grew.map((one) => one.why), ["New Dawn, founded"]);
  assert.equal(fame(then(begun.world, { religions: faith(1500000).religions }).world), 30);
});
test("ten years in one skip and in ten come to the same Fame", () => {
  const start = then(game(), { religions: faith(900000).religions }).world, skip = (world, from, to) => grown(world, runDays(world, { from, to, beats: [], given: {} }).world, { from, to, player }).world;
  const once = skip(start, DAY, "2026-05-05"), cut = Array.from({ length: 10 }, (_, n) => 2016 + n).reduce((world, year) => skip(world, `${year}-05-05`, `${year + 1}-05-05`), start);
  assert.ok(fame(once) > fame(start)); assert.equal(fame(cut), fame(once));
});
test("a big find by its tier, a small one or a known one not", () => {
  const start = game(), found = (tier, more) => ({ science: { discoveries: [{ name: "Fusion", tier, date: DAY, ...more }] } });
  assert.deepEqual([3, 4, 10].map((tier) => fame(then(start, found(tier)).world)), [20, 24, 30]); assert.equal(fame(then(start, found(9, { known: true })).world), 20);
});
test("a country he takes makes him known; under a name nobody knows is his, that name; and from behind, nobody", () => {
  const take = (more, identity) => { const start = game({}, { identities: identity ? [identity] : [] }), ran = runDays(start, { from: DAY, to: LATER, beats: [], given: { stands: [{ for: "rule", country: KSA, size: "wins", player, date: "2016-05-20", ...more }] } }); return grown(start, ran.world, { from: DAY, to: LATER, player }).world; };
  assert.equal(fame(take({})), 40);
  const ghost = { id: "i1", name: "The Emperor", fame: 50, status: "active" }, masked = take({ as: "The Emperor" }, ghost);
  assert.equal(fame(masked), 20); assert.equal(masked.character.identities[0].fame, 70);
  const found = take({ as: "The Emperor" }, { ...ghost, status: "burned" }); assert.equal(fame(found), 40); assert.equal(found.character.identities[0].fame, 50);
});
test("an Undo takes back what a name of his gained, and no more", () => {
  const ghost = { id: "i1", name: "The Emperor", fame: 95, status: "active" }, war = (more) => ({ wars: [{ id: "w", name: "The Island War", sideA: ["The Emperor"], sideB: ["Borduria"], own: true, status: "active", ...more }] }), start = game(war(), { identities: [ghost] });
  const won = withRecordChange(start, { ...start, ...war({ status: "ended", endedDate: DAY, outcome: { lost: ["Borduria"] } }), gangs: { dealers: [{ id: "x", name: "Ray", area: "sutton", drug: "weed", since: DAY }] } }, { id: "a", date: DAY, player });
  assert.equal(won.character.identities[0].fame, 100); assert.equal(fame(won), 20);
  const back = undoRecordChange(won, "a").world; assert.equal(back.character.identities[0].fame, 95); assert.equal(fame(back), 20); assert.ok(!back.gangs?.dealers?.length);
});
test("his name keeps while a million buy from him or follow him, or he leads a country, and fades as it did where the rule is deleted", () => {
  const up = (more) => { const world = game(more); return { ...world, person: { ...world.person, values: { ...world.person.values, publicProfile: 60 }, yours: { ...world.person.yours, last: { publicProfile: "2016-01-01" } } } }; };
  const year = (more) => { const world = up(more); return fame(grown(world, world, { from: "2016-01-01", to: "2017-01-01", player }).world); };
  assert.ok(year({}) < 60); assert.equal(year(firm(1e6)), 60); assert.ok(year(firm(999999)) < 60); assert.equal(year({ religions: faith(1.1e6).religions }), 60);
  assert.ok(year({ ...firm(1e6), ...ruled({ "l-stays": "" }) }) < 60);
});
test("followers and the men of his streets stand behind a demand, a quarter and ten times over, and by his rules", () => {
  const world = faith(3e6, game({}, { turf: streets(33) })), bare = game();
  assert.equal(row(bare, "people").got, 0); assert.ok(row(world, "people").got > 9); assert.match(row(world, "people").why.join(), /New Dawn, 7\d\d,\d{3}|New Dawn, 0\.75 million|New Dawn, 75\d,\d{3}/);
  assert.ok(row(world, "guns").got > row(bare, "guns").got); assert.match(row(world, "guns").why.join(), /Men of your boroughs ×\d+/);
  const off = { ...world, ...ruled({ "l-streets": "", "l-men": "" }) }; assert.equal(row(off, "people").got, 0); assert.equal(row(off, "guns").got, row(bare, "guns").got);
  assert.ok(row({ ...world, ...ruled({ "l-streets": "1" }) }, "people").got > row(world, "people").got);
  assert.equal(row({ ...world, ...ruled({ "l-streets": "0" }) }, "people").got, 0, "1 in 0 is nobody"); assert.deepEqual(row({ ...world, ...ruled({ "l-streets": "0.5" }) }, "people"), row({ ...world, ...ruled({ "l-streets": "1" }) }, "people"), "never more than there are");
  assert.equal(behindHim(world, KSA, { date: DAY, player }).rows.find((one) => one.key === "guns").got, behindHim(bare, KSA, { date: DAY, player }).rows.find((one) => one.key === "guns").got, "his men in London are nowhere else");
});
test("what he does in a vote counts 1% more a borough, and half again in a race for a seat in one, the same at once and in a skip", () => {
  const ten = game({}, { turf: streets(10) }), here = LONDON.areas[0].name, away = LONDON.areas[20].name, race = (town) => ({ country: GB, race: { kind: "council", town } });
  assert.equal(streetsBehind(game(), race(here)), 1); assert.equal(streetsBehind(ten, { country: GB }), 1.1); assert.equal(streetsBehind(ten, race(here)), 1.6); assert.equal(streetsBehind(ten, race(away)), 1.1); assert.equal(streetsBehind(ten, { country: KSA }), 1);
  const asked = withStand(ten, { for: "rule", country: GB }, at).world, open = openVotes(asked, at), vote = open.find((one) => one.race?.kind === "rule");
  const line = { vote: vote.name, side: player, size: "large", what: "a march" }, once = withPush(asked, line, { date: DAY, open }).world.votes.flatMap((one) => one.pushes || []).at(-1).points;
  const split = splitVoteLines(asked, [`[PUSH] vote: ${vote.name} | side: ${player} | size: large | what: a march | action: a1`], { from: DAY, to: "2016-05-20", beats: [], orders: ["a1"], events: [{ date: DAY, impacts: { actionIds: ["a1"] } }], player });
  assert.equal(split.pushes.length, 1, JSON.stringify(split.refused)); assert.equal(weighed(asked, split.pushes)[0].points, once);
  const plain = withPush({ ...asked, ...ruled({ "l-borough": "" }) }, line, { date: DAY, open }).world.votes.flatMap((one) => one.pushes || []).at(-1).points; assert.ok(Math.abs(once / plain - 1.1) < 0.01, `${once} ${plain}`);
});
test("each page's list has the figures of the sums themselves, and is empty where he has nothing", () => {
  const about = { date: DAY, player }; for (const part of ["companies", "streets", "religions"]) assert.deepEqual(elsewhereOf(game(), part, about), []);
  const world = faith(3e6, game(firm(2e6), { turf: streets(33) })), without = { ...world, religions: undefined }, behind = (one) => behindHim(one, GB, about).sum;
  assert.ok(elsewhereOf(world, "religions", about).some((one) => one.does === `${behind(world) - behind(without)} points behind you`)); assert.ok(elsewhereOf(world, "streets", about).some((one) => one.does === "What you do counts 33% more"));
  assert.deepEqual(elsewhereOf(world, "religions", { ...about, country: KSA }), [], "on another country's card, nothing of Britain");
  assert.equal(elsewhereOf(world, "fame", about).length >= 2, true); assert.ok(elsewhereOf(world, "companies", about).some((one) => one.name === "Your Fame"));
});
test("space, his people and his money say what they do on Earth, by the sums themselves, and nothing where he has none", () => {
  const about = { date: DAY, player }; for (const part of ["space", "people"]) assert.deepEqual(elsewhereOf(game(), part, about), [], part);
  const space = { hisSpace: { on: DAY, age: { on: DAY, tree: { found: ["Orbital Dock", "Sun Power"].map((name) => ({ name, on: "2016-01-01" })) }, sells: [{ id: "sale-1", country: GB, what: "power", many: 4, since: "2016-01-01", on: "2016-01-01" }] } } }, up = game(space), said = fromSpaceSaid(up, GB, DAY);
  assert.ok(said); const rows = elsewhereOf(up, "space", about); assert.equal(rows[0].name, GB); assert.match(rows[0].does, /^Power: growth \+\d/); assert.deepEqual(rows[0].to, { screen: "power", place: GB, tab: "country" });
  assert.equal(rows[1]?.does, `${behindHim(up, GB, about).sum - behindHim(game(), GB, about).sum} points behind you`);
  const one = castOf(GB, DAY)[0], his = game({ circle: { people: [{ id: "p1", name: one.name, group: "circle", status: "active" }] } }), theirs = elsewhereOf(his, "people", about); assert.ok(theirs.some((each) => each.does === `${row(his, "inside").got} points behind you`), JSON.stringify(theirs));
});
test("superweapons that are finished and 1 in 100 colonists stand behind a demand, by his rules, and none of it is told", () => {
  const aloft = (people, weapons = []) => ({ hisSpace: { on: DAY, age: { on: DAY, colonies: [{ id: "colony-1", name: "Ares", place: "mars", site: "", spot: { lng: 0, lat: 0 }, since: "2015-01-01", people, got: 1, plots: [], next: [] }], weapons } } });
  const arm = (n, on = "2016-01-01") => ({ id: `weapon-${n}`, kind: "sunderer", name: `The Sunderer ${n}`, at: "sun", since: "2012-01-01", price: 1, months: 1, paid: 1, ...(on ? { on } : {}) });
  const bare = game(), one = game(aloft(1e8, [arm(1)])), fear = (world, more) => row(world, "fear", more).got;
  assert.equal(fear(one), fear(bare) + 10); assert.equal(fear(game(aloft(0, [arm(1), arm(2)]))), 20, "never past what the row can count for"); assert.equal(fear(game(aloft(0, [arm(1, "")]))), fear(bare), "not before it is finished"); assert.equal(fear(game(aloft(0, [arm(1, "2030-01-01")]))), fear(bare));
  assert.equal(row(one, "people").got, 13); assert.equal(row(game(aloft(1e9)), "people").got, 40); assert.equal(row(game(aloft(5000)), "people").got, 0);
  assert.deepEqual(row(one, "fear").above, ["The Sunderer 1"]); assert.match(row(one, "people").above.join(), /^People of your colonies, 1\.0 million$/); assert.doesNotMatch(behindText(behindHim(one, GB, at)), /colon|Sunderer/);
  const off = { ...one, ...ruled({ "l-weapon": "", "l-colonists": "" }) }; assert.equal(fear(off), fear(bare)); assert.equal(row(off, "people").got, 0);
  const masked = (world) => ({ ...world, character: { ...world.character, identities: [{ id: "i1", name: "The Emperor", fame: 50, status: "active" }] } }); assert.equal(fear(masked(one), { as: "The Emperor" }), fear(masked(bare), { as: "The Emperor" }), "a name nobody knows is his");
});
test("where life is bad more people leave for his colonies, for less, and by his rules", () => {
  const colonies = { hisSpace: { on: DAY, site: { name: "Unst, Shetland", lng: -0.77, lat: 60.82, own: true }, age: { on: DAY, colonies: [{ id: "colony-1", name: "Ares", place: "mars", site: "", spot: { lng: 0, lat: 0 }, since: "2015-01-01", people: 4000, got: 1, plots: [], next: [] }] } } };
  const in_ = (approval, stability, more = {}) => { const world = game({ ...colonies, ...more }); return { ...world, politicalActors: { byPolity: { ...world.politicalActors.byPolity, [GB]: { ...world.politicalActors.byPolity[GB], government: { approval, stability, headOfGovernment: "David Cameron" } } } } }; };
  const good = in_(40, 60), bad = in_(39, 60), asks = (world) => asksFor(world, world.hisSpace.age.colonies[0], DAY), fare = (world) => priceOf.people(world, "moon", 20, DAY);
  assert.equal(leaving(good).country, ""); assert.equal(leaving(bad).country, GB); assert.equal(leaving(in_(60, 39)).country, GB);
  assert.ok(Math.abs(asks(bad) / asks(good) - 1.5) < 1e-9); assert.ok(Math.abs(movesOn(bad, DAY).get("colony-1") / movesOn(good, DAY).get("colony-1") - 1.5) < 1e-9); assert.ok(Math.abs(fare(bad) / fare(good) - 0.9) < 0.002);
  const off = in_(39, 60, ruled({ "l-unhappy": "" })); assert.equal(asks(off), asks(good)); assert.equal(fare(off), fare(good)); assert.equal(leaving({}).more, 1);
  assert.ok(elsewhereOf(bad, "space", { date: DAY, player }).some((one) => one.does === "50% more, for 10% less"));
});
test("what builds Fame is told by this scenario's own numbers, and a deleted one isn't", () => {
  assert.equal(waysTo("publicProfile", {}).length, 6); assert.equal(waysTo("publicProfile", {})[0].by, "+20");
  const his = waysTo("publicProfile", ruled({ "l-country": "7", "l-war": "" })); assert.equal(his.length, 5); assert.ok(his.some((one) => one.by === "+7")); assert.equal(LINKS.length, 25);
});
