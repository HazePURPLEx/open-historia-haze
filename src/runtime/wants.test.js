// What people want (runtime/wants.js, HazePURPLEx said yes to THE-PLAN.md, 2026-12-22): one want on a card, moved by a skip,
// never written over by one, and ended once.
import test from "node:test";
import assert from "node:assert/strict";
import { advisorCircleBlock, applyCircleOps, fileCircleReply, fileCircleSkipLines, findPerson, mayWant, normalizeCircle, normalizePerson, readCircleLines, skipCircleBlock, speakerCircleBlock } from "./circle.js";
import { askedLately, peopleChanged, stepsIn, wantNote, withWantTyped } from "./wants.js";
import { roomIn, waitingFor } from "./waiting.js";
import { syncPeople } from "./people.js";
import { personalAction } from "./personalLife.js";
import { normalizeHousehold } from "./household.js";
import { withMoment, backTo } from "./rewind.js";
import { withRecordChange } from "./recordChanges.js";

const PARLIAMENT = "to be picked as a candidate for Parliament";
const imogen = (more = {}) => ({ name: "Imogen Thursfield", group: "people", role: "Researcher for an MP", stage: "known", met: "a bar in Westminster", ...more });
const stranger = { name: "Katya Voronova", group: "people", role: "Runs a command in London" };
const world = (...people) => ({ circle: normalizeCircle({ people }) });
const on = (w, name) => findPerson(w.circle, name);
const skip = (w, lines, dates = { from: "2016-01-01", date: "2016-02-01" }) => fileCircleSkipLines(w, lines, { date: dates.date, room: roomIn(w, { from: dates.from, to: dates.date }) }).world;
const say = (w, line, date = "2016-01-05") => fileCircleReply(w, `He nods.\n[CIRCLE] ${line}`, { date }).world;

test("a skip gives a want to someone he knows who has none, and moves it along", () => {
  let w = skip(world(imogen()), [`circle update | name: Imogen Thursfield | wants: ${PARLIAMENT}`]);
  assert.equal(on(w, "Imogen").wants, PARLIAMENT);
  assert.equal(on(w, "Imogen").told, undefined);
  w = skip(w, ["circle update | name: Imogen Thursfield | so far: On the shortlist, against a man with rich backers | told: yes"]);
  assert.equal(on(w, "Imogen").soFar, "On the shortlist, against a man with rich backers");
  assert.equal(on(w, "Imogen").told, true);
  // Saved and read again it is the same.
  assert.deepEqual(normalizeCircle(JSON.parse(JSON.stringify(w.circle))), w.circle);
});

test("a skip never writes over a want, whoever gave it; his Advisor does, and it starts afresh", () => {
  let w = say(world(imogen()), `update | name: Imogen Thursfield | wants: ${PARLIAMENT} | so far: Two local members back her | told: yes`);
  w = skip(w, ["circle update | name: Imogen Thursfield | wants: to leave politics for good"]);
  assert.equal(on(w, "Imogen").wants, PARLIAMENT);
  w = say(w, "update | name: Imogen Thursfield | wants: to be Mayor of London");
  assert.equal(on(w, "Imogen").wants, "to be Mayor of London");
  assert.equal(on(w, "Imogen").soFar, undefined);
  assert.equal(on(w, "Imogen").told, undefined);
});

test("nobody he hasn't met, nobody dead and nobody marked with none is given one by a skip", () => {
  const dave = { name: "Dave Mills", group: "circle", noWants: true };
  const w = skip(world(stranger, imogen({ status: "dead" }), dave), [stranger.name, "Imogen Thursfield", "Dave Mills"].map((name) => `circle update | name: ${name} | wants: a bakery`));
  for (const name of [stranger.name, "Imogen Thursfield", "Dave Mills"]) assert.equal(on(w, name).wants, undefined, name);
  assert.equal(mayWant(normalizePerson({ name: "Zed", group: "people", stage: "talking" })), true, "in touch is enough");
  assert.equal(mayWant(normalizePerson({ name: "Marcus", group: "circle" })), true, "his own people have one");
  // Met in the very line that gives it.
  assert.equal(on(skip(world(stranger), [`circle update | name: ${stranger.name} | met: at a briefing, 4 January 2016 | wants: a bigger budget`]), stranger.name).wants, "a bigger budget");
});

test("he says they are to have nothing of their own, and later that they are", () => {
  let w = say(world(imogen({ wants: PARLIAMENT, soFar: "Shortlisted", owes: "a favour" })), "update | name: Imogen Thursfield | wants: none");
  assert.deepEqual([on(w, "Imogen").wants, on(w, "Imogen").soFar, on(w, "Imogen").noWants, on(w, "Imogen").owes], [undefined, undefined, true, "a favour"]);
  w = say(w, "update | name: Imogen Thursfield | wants: a seat in the Lords");
  assert.deepEqual([on(w, "Imogen").wants, on(w, "Imogen").noWants], ["a seat in the Lords", undefined]);
});

test("a want that is over goes into what they have done, once, with its day", () => {
  const end = "circle update | name: Imogen Thursfield | ended: got it | so far: She is on the ballot for Croydon Central | wants: to be picked as a candidate for Parliament";
  let w = skip(world(imogen({ wants: PARLIAMENT, soFar: "On the shortlist", owes: "a favour in Parliament" })), [end]);
  const past = () => on(w, "Imogen").deeds.map((deed) => [deed.date, deed.text]);
  const once = [["2016-02-01", "Wanted to be picked as a candidate for Parliament, and got it. She is on the ballot for Croydon Central"]];
  assert.deepEqual(past(), once);
  assert.deepEqual([on(w, "Imogen").wants, on(w, "Imogen").soFar], [undefined, undefined]);
  assert.equal(on(w, "Imogen").owes, "a favour in Parliament", "what she owes him stays");
  w = skip(w, ["circle update | name: Imogen Thursfield | ended: got it | so far: Again"]);
  assert.deepEqual(past(), once);
  assert.deepEqual(on(skip(world(imogen({ wants: "a bakery." })), ["circle update | name: Imogen Thursfield | ended: gave up"]), "Imogen").deeds.map((deed) => deed.text), ["Wanted a bakery, and gave up."]);
  // A word that says neither leaves it going.
  assert.equal(on(skip(world(imogen({ wants: "a bakery" })), ["circle update | name: Imogen Thursfield | ended: not yet | so far: Found a shop"]), "Imogen").soFar, "Found a shop");
});

test("what they owe him is kept until he calls it in", () => {
  let w = say(world(imogen()), "update | name: Imogen Thursfield | owes: a favour in Parliament, for the £20,000");
  assert.equal(on(w, "Imogen").owes, "a favour in Parliament, for the £20,000");
  w = skip(w, ["circle update | name: Imogen Thursfield | owes: settled | deed: got his question asked in the House"]);
  assert.equal(on(w, "Imogen").owes, undefined);
});

test("at most two a month bring him something, counted by the game", () => {
  const people = ["Ann", "Ben", "Cat", "Dee"].map((name) => ({ name, group: "people", stage: "friend", wants: "a hand" }));
  const ask = (names) => names.map((name) => `circle update | name: ${name} | so far: asked him | asks: yes`);
  let w = skip(world(...people), ask(["Ann", "Ben", "Cat"]));
  assert.deepEqual(w.circle.people.map((p) => p.asked || ""), ["2016-02-01", "2016-02-01", "", ""]);
  assert.equal(on(w, "Cat").soFar, "asked him", "the step itself is kept");
  // A week later there is no room; a month and more later there is.
  w = skip(w, ask(["Cat"]), { from: "2016-02-01", date: "2016-02-08" });
  assert.equal(on(w, "Cat").asked, undefined);
  assert.deepEqual(askedLately(w.circle.people, "2016-02-08").map((p) => p.name), ["Ann", "Ben"]);
  assert.deepEqual(waitingFor(w, { date: "2016-02-08" }).map((one) => one.what), ["Ann: a hand", "Ben: a hand"]);
  assert.match(skipCircleBlock(w.circle, { date: "2016-02-08", to: "2016-02-15", room: roomIn(w, { from: "2016-02-08", to: "2016-02-15" }) }), /None of them asks the player for help/);
  assert.equal(on(skip(w, ask(["Cat"]), { from: "2016-03-05", date: "2016-04-05" }), "Cat").asked, "2016-04-05");
  assert.equal(roomIn(world(), { from: "2016-01-01", to: "2016-07-01" }), 12);
  assert.equal(roomIn(w, { from: "2016-02-08", to: "2016-04-08" }), 2);
  assert.deepEqual([stepsIn(7, 5), stepsIn(30, 5), stepsIn(30, 2), stepsIn(180, 5)], [1, 3, 2, 5]);
});

test("a skip is told five at most, those his Actions name first, and asked to fill two while there is room", () => {
  const people = Array.from({ length: 9 }, (_, i) => ({ name: `Person${i} Surname${i}`, group: "people", stage: "known", ...(i < 4 || i === 8 ? { wants: `want ${i}` } : {}), lastSeen: `2016-01-0${i + 1}` }));
  const block = skipCircleBlock(normalizeCircle({ people: [...people, stranger] }), { player: "Rowan", date: "2016-02-01", to: "2016-03-01", about: "Give Surname0 £20,000 for the campaign.", room: 2 });
  assert.deepEqual([...block.matchAll(/; wants: want (\d)/g)].map((m) => m[1]), ["0", "1", "2", "3", "8"]);
  assert.equal([...block.matchAll(/wants: want 0/g)].length, 1);
  assert.match(block, /About 3 take a step/);
  assert.match(block, /At most 2 may ask Rowan for help/);
  assert.doesNotMatch(block, /NO WANT YET/, "five is enough");
  assert.match(skipCircleBlock(normalizeCircle({ people: people.slice(0, 7) }), { date: "2016-02-01" }), /NO WANT YET: Person6 Surname6, Person5 Surname5\./);
  // Long ones never pass what a skip and the Advisor may be told of them.
  const long = normalizeCircle({ people: people.map((p, i) => ({ ...p, wants: `${"to be more than anyone thought she could be ".repeat(5)}${i}`, soFar: "a long way still to go and no money ".repeat(6), owes: "one very large favour ".repeat(8) })) });
  const plain = normalizeCircle({ people: people.map((p) => ({ ...p, wants: "", noWants: true })) });
  const more = (block, options) => block(long, options).length - block(plain, options).length;
  assert.ok(more(skipCircleBlock, { player: "Rowan Marsh", date: "2016-02-01", to: "2016-03-01" }) <= 1640);
  assert.ok(advisorCircleBlock(long, { date: "2016-02-01" }).length - advisorCircleBlock(plain, { date: "2016-02-01" }).length <= 600);
  // Nobody he knows: not a word more than before.
  assert.doesNotMatch(skipCircleBlock(normalizeCircle({ people: [stranger] }), { date: "2016-02-01" }), /WANT/);
});

test("his Advisor sees wants and debts; the person speaking knows their own, and whether he knows", () => {
  const circle = normalizeCircle({ people: [imogen({ wants: PARLIAMENT, soFar: "Two back her", owes: "a favour" })] });
  assert.match(advisorCircleBlock(circle, { date: "2016-02-01" }), /wants: to be picked as a candidate for Parliament \(untold\); so far: Two back her; owes him: a favour/);
  assert.match(speakerCircleBlock(circle, "Imogen Thursfield"), /What you are after for yourself: to be picked as a candidate for Parliament\. So far: Two back her\. You have not told him/);
});

test("JAX, who keeps his records and runs his businesses, is after nothing of his own unless he is given it", () => {
  const game = (people, manager = "JAX") => syncPeople({ circle: normalizeCircle({ people }), household: normalizeHousehold({ settings: { recordsKeeper: "JAX" } }), ventures: { settings: { manager } } });
  const jax = { name: "JAX", group: "secret", loyalty: "Absolute, to him alone" };
  assert.equal(on(game([jax]), "JAX").noWants, true);
  assert.equal(on(game([{ ...jax, wants: "a body" }]), "JAX").wants, "a body");
  assert.equal(on(game([jax], "Marcus"), "JAX").noWants, undefined);
  assert.doesNotMatch(skipCircleBlock(game([jax]).circle, { date: "2016-02-01" }), /NO WANT YET/);
});

test("the ambition typed on their private page is the same as what their card says they want", () => {
  const card = normalizeCircle({ people: [imogen({ id: "imogen" })] });
  // An old game, with one typed before the cards had any.
  const old = syncPeople({ circle: card, household: normalizeHousehold({ personal: [{ id: "imogen", name: "Imogen Thursfield", goal: PARLIAMENT }] }) });
  assert.equal(on(old, "Imogen").wants, PARLIAMENT);
  assert.equal(syncPeople(old), old, "settled at once");
  // Over on the card, it is over there too, and does not come back.
  const over = syncPeople(skip(old, ["circle update | name: Imogen Thursfield | ended: gave up"]));
  assert.equal(on(over, "Imogen").wants, undefined);
  assert.equal(over.household.personal[0].goal, "");
  assert.equal(on(syncPeople(over), "Imogen").wants, undefined);
  // Typed now, it goes on the card; saving the page for something else leaves what the story gave her.
  const typed = syncPeople(personalAction(over, "imogen", { type: "facts", goal: "a gallery", interest: "", boundary: "" }, "2016-02-02"));
  assert.equal(on(typed, "Imogen").wants, "a gallery");
  const hers = syncPeople({ circle: normalizeCircle({ people: [imogen({ id: "imogen", wants: "a gallery", soFar: "Found a room" })] }), household: normalizeHousehold({}) });
  const saved = personalAction(hers, "imogen", { type: "facts", goal: "a gallery", interest: "chess", boundary: "" }, "2016-02-02");
  assert.equal(on(saved, "Imogen").soFar, "Found a room");
  assert.equal(saved.household.personal[0].goal, "");
});

test("typed on their page, a new want starts afresh; ticked as wanting nothing, it goes", () => {
  const was = normalizePerson(imogen({ wants: PARLIAMENT, soFar: "Two back her", told: true, asked: "2016-01-20" }));
  const same = withWantTyped(was, { ...was, soFar: "Three back her" });
  assert.deepEqual([same.soFar, same.told], ["Three back her", true]);
  const other = withWantTyped(was, { ...was, wants: "a gallery" });
  assert.deepEqual([other.wants, other.soFar, other.told, other.asked], ["a gallery", undefined, undefined, undefined]);
  const none = withWantTyped(was, { ...was, noWants: true });
  assert.deepEqual([none.wants, none.noWants], [undefined, true]);
});

test("the history says what changed, and going back puts it as it was", () => {
  const before = world(imogen({ wants: PARLIAMENT }));
  const after = say(before, "update | name: Imogen Thursfield | owes: a favour in Parliament");
  assert.equal(wantNote(on(before, "Imogen"), on(after, "Imogen")), "Imogen Thursfield owes you: a favour in Parliament");
  assert.match(JSON.stringify(withRecordChange(before, after, { source: "Advisor", date: "2016-01-05", round: 1, player: "UK" }).recordChanges || {}), /Imogen Thursfield owes you: a favour in Parliament/);
  // Said in a chat, then rewound (rewind.js keeps the circle whole).
  const powers = { character: { powers: [{ name: "Rewind", act: "back" }] } };
  const kept = withMoment({ ...before, ...powers }, { id: "m1", date: "2016-01-05" });
  const said = say(kept, "update | name: Imogen Thursfield | owes: a favour in Parliament | told: yes");
  const back = backTo(said, "m1");
  assert.deepEqual((back.world || back).circle, before.circle);
});

test("the page after a skip: who waits for him first, then what is over, then the rest", () => {
  const before = world(...["Ann", "Ben", "Cat", "Dee", "Eve"].map((name) => ({ name, group: "people", stage: "friend", wants: "a bakery" })));
  const after = skip(before, ["circle update | name: Ann | so far: Found a shop", "circle update | name: Ben | ended: got it | so far: It opened | owes: a free lunch", "circle update | name: Cat | so far: The bank said no | asks: yes", "circle update | name: Dee | told: yes"]);
  assert.deepEqual(peopleChanged(before, after), ["Cat asks for your help: a bakery. The bank said no", "Ben wanted a bakery, and got it. It opened. They owe you: a free lunch", "Ann, so far: Found a shop", "Dee told you what they want"]);
  assert.deepEqual(peopleChanged(after, after), []);
});
