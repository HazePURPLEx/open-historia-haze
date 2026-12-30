// Who leads a country and what follows a new leader (leadersChanged.js), and an office of his own (hisOffice.js).
// Run with: node --test src/runtime/leadersChanged.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { runDays } from "./countryDays.js";
import { feelingOf, sumsOf, withSumsBegun } from "./countrySums.js";
import { directLawCountries, domesticAdvisorContext } from "./domesticPoliticsContext.js";
import { advisorOfficeText, fileLawReply, officeToResign, skipOfficeBlock, withResigned } from "./hisOffice.js";
import { countriesHeLeads, hisOffices, leaderOf, leadersChanged, leadersInEvents, samePerson, withNewLeaders } from "./leadersChanged.js";
import { lawOrdersText, readLawUpdates } from "./laws.js";
import { recordOfficeChange } from "./officeChanges.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { backTo, withMoment } from "./rewind.js";
import { politicalReview } from "./domesticPoliticsChat.js";
import { commitDomesticDecision } from "./domesticPoliticsIntegration.js";
import { politicsView } from "../Game/GameUI/politics/model.js";

const UK = "United Kingdom", US = "United States", RU = "Russia", HE = "Rowan Marsh";
const world = () => ({
  person: { name: HE, home: UK }, character: { powers: [{ name: "Back", act: "back" }], identities: [{ name: "Night Owl" }] },
  groups: { [HE]: { kind: "person" } },
  politicalActors: { schemaVersion: 1, byPolity: {
    [UK]: { politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, leader: { name: "David Cameron", title: "Prime Minister" },
      government: { approval: 42, stability: 80, headOfState: "Queen Elizabeth II", headOfGovernment: "David Cameron", rulingPartyIds: [] }, parties: [] },
    [US]: { politicalSystem: { type: "presidential_republic", representation: "electoral" }, leader: { name: "Barack Obama", title: "President" },
      government: { headOfState: "Barack Obama", headOfGovernment: "Barack Obama", rulingPartyIds: [] }, parties: [] },
    [RU]: { politicalSystem: { type: "semi_presidential_republic", representation: "electoral" }, leader: { name: "Vladimir Putin", title: "President" },
      government: { headOfState: "Vladimir Putin", headOfGovernment: "Dmitry Medvedev", rulingPartyIds: [] }, parties: [] },
  } },
});
const office = (w, polityKey, name, key = "headOfGovernment") => { const done = recordOfficeChange(w, { polityKey, office: key, name }); assert.equal(done.error || "", ""); return done.world; };
const pm = (w = world()) => office(w, UK, HE);

test("who leads: whoever heads the government where it answers to a parliament, else the leader the record names", () => {
  const w = world();
  assert.deepEqual(leaderOf(w, UK), { name: "David Cameron", office: "headOfGovernment", title: "Prime Minister" });
  assert.deepEqual(leaderOf(w, US), { name: "Barack Obama", office: "headOfState", title: "President" });
  assert.equal(leaderOf(w, RU).name, "Vladimir Putin");
  assert.equal(leaderOf(w, "Atlantis").name, "");
});

test("a new leader is told by the person, not the spelling, and only of a country he now leads", () => {
  const w = world();
  assert.deepEqual(leadersChanged(w, office(w, UK, "Theresa May")), [{ country: UK, from: "David Cameron", to: "Theresa May" }]);
  assert.deepEqual(leadersChanged(w, office(w, RU, "Putin", "headOfState")), []);
  assert.deepEqual(leadersChanged(w, office(w, UK, "Prime Minister David Cameron")), []);
  assert.deepEqual(leadersChanged(w, office(w, RU, "Alexei Kudrin")), [], "Russia's head of government leads nobody");
  assert.deepEqual(leadersChanged(w, office(w, UK, "Prince Charles", "headOfState")), []);
  assert.equal(samePerson("", ""), false);
});

test("whoever takes a President's office takes both he held, unless the answer says who has the other", () => {
  const w = office(world(), US, HE, "headOfState");
  assert.equal(w.politicalActors.byPolity[US].government.headOfGovernment.name, HE);
  assert.deepEqual(hisOffices(w, HE), [{ country: US, office: "headOfState", title: "President", as: HE, leads: true }]);
});

test("a new leader starts afresh with his country; what was done to the country itself stays", () => {
  const w = withSumsBegun(world(), UK, "2016-02-20");
  const entry = w.countrySums[0];
  w.countrySums = [{ ...entry, now: { ...entry.now, leader: 14, trust: 50, order: 40 }, lasting: { leader: -10, order: -40 }, scar: { leader: -3 } }];
  const next = withNewLeaders(w, pm(w), { date: "2016-05-05" }), kept = sumsOf(next, UK);
  assert.equal(kept.now.leader, entry.start.leader);
  assert.deepEqual([kept.now.trust, kept.now.order, kept.lasting, kept.scar], [50, 40, { order: -40 }, {}]);
  assert.deepEqual(kept.log.at(-1), { date: "2016-05-05", stat: "leader", by: 23.7, what: "a new leader" });
  assert.equal(next.politicalActors.byPolity[UK].government.approval, 41, "and his country's record says so");
  assert.equal(withNewLeaders(w, w), w);
  const early = world();
  assert.equal(sumsOf(withSumsBegun(withNewLeaders(early, pm(early)), UK, "2016-02-20"), UK).start.trust, 52, "and before the first skip, where nothing has begun, its numbers still begin");
});

test("told by an event he starts on its day, the same in one skip or two; the numbers after it are his", () => {
  const w = withSumsBegun(world(), UK, "2016-02-20");
  const event = (date, name) => ({ date, title: "x", impacts: { officeChanges: `${UK}~headOfGovernment~${name}` } });
  const leaders = leadersInEvents(w, [event("2016-04-10", HE), event("2016-03-01", "Theresa May")]);
  assert.deepEqual(leaders.map(({ date, to }) => [date, to]), [["2016-03-01", "Theresa May"], ["2016-04-10", HE]]);
  const stats = [{ country: UK, stat: "support", way: "down", size: "large", what: "a scandal", date: "2016-03-20" }, { country: UK, stat: "support", way: "up", size: "medium", what: "a speech", date: "2016-04-20" }];
  const go = (at, from, to) => runDays(at, { from, to, beats: [], given: { pushes: [], leaders: leaders.filter((one) => one.date > from && one.date <= to), stats: stats.filter((one) => one.date > from && one.date <= to) } }).world;
  const one = go(w, "2016-02-20", "2016-05-01"), two = go(go(w, "2016-02-20", "2016-04-01"), "2016-04-01", "2016-05-01");
  assert.deepEqual(one.countrySums, two.countrySums);
  assert.ok(feelingOf(one, UK).support > 42, "the scandal was the last one's");
});

test("an office is his by the country's record, by his whole name or an identity's, and by nothing less", () => {
  assert.deepEqual(hisOffices(world(), HE), []);
  assert.deepEqual(hisOffices(pm(), HE), [{ country: UK, office: "headOfGovernment", title: "Prime Minister", as: HE, leads: true }]);
  assert.equal(hisOffices(office(world(), UK, "Rowan Marsh MP"), HE).length, 1);
  assert.equal(hisOffices(office(world(), UK, "Night Owl"), HE).length, 1);
  assert.equal(hisOffices(office(world(), UK, "Helen Marsh"), HE).length, 0);
  assert.equal(hisOffices(office(world(), UK, "Marsh"), HE).length, 0, "another may have the surname");
  const king = office(world(), UK, HE, "headOfState");
  assert.deepEqual(hisOffices(king, HE).map((one) => one.leads), [false]);
  assert.deepEqual(countriesHeLeads(king, HE), []);
});

test("leading a country, its laws are his: on the Laws screen and by his word in the chat", () => {
  assert.deepEqual(directLawCountries(world(), [HE]), []);
  assert.deepEqual(directLawCountries(pm(), [HE]), [UK]);
  const said = { player: HE, date: "2016-05-06", round: 3 };
  const done = fileLawReply(pm(), "Done, Prime Minister.\n[LAW] op: pass | title: Robot Licence Act | area: Economy | text: Every robot has a licence. It costs £20.", said);
  assert.equal(done.reply, "Done, Prime Minister.");
  assert.deepEqual(done.world.laws.map(({ country, title, text, area, enacted, status }) => ({ country, title, text, area, enacted, status })),
    [{ country: UK, title: "Robot Licence Act", text: "Every robot has a licence. It costs £20.", area: "Economy", enacted: "2016-05-06", status: "in force" }]);
  assert.match(lawOrdersText(done.world.laws, { round: 3 }), /Proclaim the law "Robot Licence Act"/, "and the next skip shows it");
  const amended = fileLawReply(done.world, "[LAW] op: amend | title: robot licence act | text: It costs £50.", said);
  assert.equal(amended.world.laws[0].text, "It costs £50.");
  assert.equal(fileLawReply(amended.world, "[LAW] op: repeal | title: Robot Licence Act", said).world.laws[0].status, "repealed");
  const old = fileLawReply(pm(), "[LAW] op: repeal | title: Hunting Act 2004", said);
  assert.equal(old.world.laws[0].title, "Repeal of Hunting Act 2004", "a law from before the game is repealed by a law");
  for (const [w, line] of [[world(), "[LAW] op: pass | title: A | text: b"], [pm(), "[LAW] op: pass | place: France | title: A | text: b"], [pm(), "[LAW] op: think about | title: A"]]) {
    const refused = fileLawReply(w, line, said);
    assert.equal(refused.changed, false);
    assert.match(refused.reply, /[Nn]o(?:ne)? .*recorded/);
  }
});

test("an Action that repeals a law from before the game does it", () => {
  const row = { op: "repeal", country: UK, title: "Hunting Act 2004" };
  assert.equal(readLawUpdates([row], { countries: [UK], his: true }).laws[0].title, "Repeal of Hunting Act 2004");
  assert.equal(readLawUpdates([row], { countries: [UK] }).changed, 0);
});

test("the AI is told whose decisions they are, and nothing where he holds no office", () => {
  assert.equal(advisorOfficeText(world(), HE), "");
  assert.equal(skipOfficeBlock(world(), HE), "");
  assert.match(advisorOfficeText(pm(), HE), /He is Prime Minister of the United Kingdom and leads its government/);
  assert.match(skipOfficeBlock(pm(), HE), /tell of none he did not order/);
  assert.ok(skipOfficeBlock(pm(), HE).length < 260 && advisorOfficeText(pm(), HE).length < 480);
  const context = domesticAdvisorContext(pm(), { player: HE, life: true, chief: true });
  assert.match(context, /leads its government/);
  assert.doesNotMatch(context, /gives no power to enact laws/);
  assert.match(domesticAdvisorContext(world(), { player: HE, life: true, chief: true }), /gives no power to enact laws/);
  assert.match(skipOfficeBlock(office(world(), UK, HE, "headOfState"), HE), /does not lead its government/);
});

const session = { campaignId: "g1", activeId: "g1", shared: false };
const game = { country: HE, gameDate: "2016-05-06", round: 3 };
test("he resigns the office the record gives him, on his yes, and an undo or going back gives it back", () => {
  const w = pm(withSumsBegun(world(), UK, "2016-02-20"));
  assert.equal(officeToResign(world(), HE), null);
  const asked = politicalReview(w, game, session, '[POLITICS] {"kind":"resign","who":"self"}', "m1");
  assert.match(asked.text, /resignation of Rowan Marsh as Prime Minister of the United Kingdom/);
  const done = commitDomesticDecision(w, game, session, { ...asked.approval, confirmed: true, id: "m1" });
  assert.equal(done.outcome, "saved", done.reason);
  assert.deepEqual(hisOffices(done.world, HE), []);
  assert.equal(leaderOf(done.world, UK).name, "");
  assert.equal(done.world.politicalActors.byPolity[UK].government.approval, 42, "and how the country feels is still on its record");
  assert.match(skipOfficeBlock(done.world, HE), /No one leads the United Kingdom now/);
  const back = undoRecordChange(done.world, "m1");
  assert.equal(back.blocked, "");
  assert.equal(hisOffices(back.world, HE)[0].title, "Prime Minister");
  const kept = withMoment(w, { id: "t1", text: "hello", date: "2016-05-06" });
  const rewound = backTo(commitDomesticDecision(kept, game, session, { ...asked.approval, confirmed: true, id: "m1" }).world, "t1").world;
  assert.equal(hisOffices(rewound, HE).length, 1);
  assert.equal(withMoment(world(), { id: "t1", text: "hello", date: "2016-05-06" }).moments[0].offices, undefined, "nothing more is kept where he holds none");
});

test("of two offices he says which, and a President can resign", () => {
  const both = office(pm(), US, HE, "headOfState");
  assert.match(officeToResign(both, HE).problem, /Which office: .*President of the United States/);
  assert.equal(officeToResign(both, HE, US).office.country, US);
  const w = withResigned(both, HE, US);
  assert.equal(leaderOf(w, US).name, "");
  assert.deepEqual(countriesHeLeads(w, HE), [UK]);
});

test("an office change is one entry in what changed, and an undo of it puts back who was there", () => {
  const w = world(), after = withRecordChange(w, pm(w), { id: "o1", player: HE });
  assert.deepEqual(after.recordChanges[0].notes, ["United Kingdom's head of government: David Cameron → Rowan Marsh"]);
  assert.equal(leaderOf(undoRecordChange(after, "o1").world, UK).name, "David Cameron");
});

test("the Politics page shows the office", () => {
  assert.deepEqual(politicsView(pm(), { polity: UK, playerId: HE, player: HE }, null).held.map((one) => one.title), ["Prime Minister"]);
  assert.deepEqual(politicsView(world(), { polity: UK, playerId: HE, player: HE }, null).held, []);
});

test("whoever heads Germany's or Austria's government is its Chancellor where the record gives no title, and a Prime Minister elsewhere", () => {
  const led = (country) => leaderOf({ politicalActors: { byPolity: { [country]: { politicalSystem: { type: "parliamentary-republic" }, government: { headOfGovernment: { name: "Anna Weiss" } }, parties: [] } } } }, country);
  assert.equal(led("Germany").title, "Chancellor"); assert.equal(led("Austria").title, "Chancellor"); assert.equal(led("Italy").title, "Prime Minister");
});
