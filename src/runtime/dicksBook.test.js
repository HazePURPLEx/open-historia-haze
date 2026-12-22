import test from "node:test";
import assert from "node:assert/strict";
import { boastsOf, bookBlock, callBlock, callOf, fileBookReply, moodOf, pactsTonight, titlesOf } from "./dicksBook.js";
import { bedroomBlock } from "./bedroom.js";
import { keptTonight } from "./sceneLedger.js";
import { withSceneLeft } from "./sceneHer.js";
import { normalizeHousehold } from "./household.js";

const date = "2016-03-01";
const world = (household = {}) => ({ character: { born: "1997-03-19" }, circle: { people: [{ name: "Daisy Holt", born: "1990" }, { name: "Kim Young", born: "2000" }] }, household: normalizeHousehold({ bedroom: { voices: [{ name: "Dick", when: "always" }, { name: "Her pussy", when: "sex" }] }, ...household }) });

test("his pacts are kept, only with a grown woman's, and nobody without such a voice has the book", () => {
  const done = fileBookReply(world(), "Dick hangs up, delighted.\n[LEDGER] pact | name: Daisy Holt | nick: The Duchess | gives: three encores | gets: a warm-up with his tongue | status: agreed | said: \"Don't be late\"\n[LEDGER] pact | name: Kim Young | status: deal\n[LEDGER] nickname | name: The Ambassador | why: first call abroad\n[LEDGER] rival add | name: Ray", { date });
  assert.equal(done.reply, "Dick hangs up, delighted.\n[LEDGER] rival add | name: Ray");
  const { pacts, names } = done.world.household.dick;
  assert.deepEqual(pacts, [{ name: "Daisy Holt", nick: "The Duchess", gives: "three encores", gets: "a warm-up with his tongue", status: "deal", said: "Don't be late", date }]);
  assert.equal(names[0].name, "The Ambassador");
  assert.match(pactsTonight(done.world, ["Daisy Holt"]), /she knows nothing of it and still decides everything/);
  assert.equal(pactsTonight(done.world, ["Ida"]), "");
  assert.match(bookBlock(done.world), /The Duchess/);
  const paid = fileBookReply(done.world, "[LEDGER] pact | name: Daisy Holt | status: paid", { date });
  assert.equal(paid.world.household.dick.pacts[0].gives, "three encores");
  assert.equal(pactsTonight(paid.world, ["Daisy Holt"]), "");
  const none = { household: normalizeHousehold({}) };
  assert.equal(bookBlock(none), "");
  assert.equal(fileBookReply(none, "[LEDGER] pact | name: Daisy Holt", { date }).reply, "[LEDGER] pact | name: Daisy Holt");
});

test("how he is doing, what he has earned, and what she had to say of him", () => {
  assert.equal(moodOf({}, date).word, "Unopened");
  const log = (last) => ({ log: { columns: ["sex", "orgasm"], rows: [{ name: "Daisy Holt", times: 3, counts: { sex: 3, orgasm: 5 }, lastNight: last }], nights: [] } });
  assert.equal(moodOf(log(date), date).word, "Smug");
  assert.equal(moodOf(log("2016-02-01"), date).word, "In mourning");
  assert.deepEqual(titlesOf(log(date)).map((title) => [title.title, title.got]), [["Open for Business", true], ["Hat-Trick Hero", false]]);
  assert.deepEqual([boastsOf(log(date)).orgasms, boastsOf(log(date)).most.name], [5, "sex"]);
  const left = withSceneLeft(world(), { with: ["Daisy Holt"], started: date, beats: [] }, [{ name: "Daisy Holt", verdict: "Send help. Or don't.", firstSight: "Oh my God." }], { happened: true });
  const again = withSceneLeft(left, { with: ["Daisy Holt"], started: "2016-03-05", beats: [] }, [{ name: "Daisy Holt", verdict: "Again.", firstSight: "x" }], { happened: true });
  assert.deepEqual(again.household.dick.reviews.map(({ says, first }) => [says, first]), [["Again.", "Oh my God."]], "the latest verdict, and always her first words");
  assert.equal(withSceneLeft(world(), { with: ["Daisy Holt"], started: date, beats: [] }, [{ name: "Daisy Holt", verdict: "x" }], {}).household.dick.reviews.length, 0);
});

// "What the intent was for dick to talk dirty about what he is gonna do, it is sex act lol not a business deal"
// (HazePURPLEx, 2026-12-21).
test("a call is the command's own form, never guessed from words", () => {
  assert.equal(callOf("CALL > Daisy Holt"), "Daisy Holt");
  assert.equal(callOf("  call >  Daisy Holt  \nand more"), "Daisy Holt");
  for (const words of ["Call Daisy", "I'll call her later", "Dick, call Daisy Holt's pussy", "SEX > Daisy Holt"]) assert.equal(callOf(words), "");
});

test("the call: dirty talk between the two voices, from her records, only with a grown woman's, and binding nothing", () => {
  const w = world({ profiles: [{ name: "Daisy Holt", likes: "slow and loud", limits: "nothing rough" }, { name: "Kim Young" }] });
  const call = callBlock(w, "Daisy Holt", { date });
  assert.match(call, /This Message Is a Call/);
  assert.match(call, /talks filthy about exactly what he is going to do to her/);
  assert.match(call, /"Dick:" and "Daisy Holt's pussy:"/);
  assert.match(call, /never a negotiation/);
  assert.match(call, /What she likes: slow and loud/);
  assert.match(call, /What she won't do: nothing rough/);
  assert.match(call, /Never anything on what she won't do/);
  assert.match(call, /nothing said binds her: in person she decides everything/);
  assert.match(call, /never knows of the call and hears nothing of it: at most she feels what his power's own words say/);
  assert.match(call, /no scene begins, there is no tally line/);
  assert.match(call, /has not been heard before: give it a voice/);
  assert.match(call, /\[LEDGER\] call \| name: Daisy Holt \|/);
  assert.match(callBlock(w, "Kim Young", { date }), /age is not known to be 18 or over.*play no call/s);
  assert.doesNotMatch(callBlock(w, "Kim Young", { date }), /talks filthy/);
  assert.match(callBlock(w, "Nobody Here", { date }), /nobody called Nobody Here.*play no call/s);
  assert.equal(callBlock({ household: normalizeHousehold({}) }, "Daisy Holt", { date }), "");
});

test("a call's line keeps her voice for ever after; the call's words map to the stored statuses", () => {
  const w = world({ profiles: [{ name: "Daisy Holt" }] });
  const first = fileBookReply(w, "[LEDGER] call | name: Daisy Holt | nick: The Duchess | voice: bratty, all dares | promised: he takes his time with her | wants: him slower | status: promised | said: Prove it", { date });
  const [pact] = first.world.household.dick.pacts;
  assert.deepEqual([pact.voice, pact.gives, pact.gets, pact.status, pact.said], ["bratty, all dares", "he takes his time with her", "him slower", "deal", "Prove it"]);
  assert.equal(first.reply, "");
  const again = fileBookReply(first.world, "[LEDGER] call | name: Daisy Holt | voice: shy | status: teasing", { date });
  assert.equal(again.world.household.dick.pacts[0].voice, "bratty, all dares");
  assert.equal(again.world.household.dick.pacts[0].status, "talking");
  assert.match(callBlock(again.world, "Daisy Holt", { date }), /as it has always sounded: bratty, all dares\. Keep it\./);
  assert.match(callBlock(again.world, "Daisy Holt", { date }), /Their last call: .*he promised: he takes his time with her/);
  assert.equal(fileBookReply(again.world, "[LEDGER] call | name: Daisy Holt | status: done", { date }).world.household.dick.pacts[0].status, "paid");
  // A scene settles it through its kept lines.
  assert.deepEqual(keptTonight({ beats: [{ kept: ["call | name: Daisy Holt | status: done"] }] }), ["[LEDGER] call | name: Daisy Holt | status: done"]);
  assert.match(pactsTonight(first.world, ["Daisy Holt"]), /promised hers what he would do to her/);
});

test("a call sends the voices heard only in sex, his body and the acts' names, but never how a scene is played", () => {
  const bedroom = { rules: "RULES", scenes: "SCENE TEXT", body: "BODY TEXT", voices: [{ name: "Dick", when: "always", sounds: "A" }, { name: "Her pussy", when: "sex", sounds: "B" }], practices: [{ name: "Missionary" }] };
  const call = bedroomBlock(bedroom, { scene: false, call: true });
  assert.ok(call.includes("Her pussy") && call.includes("BODY TEXT") && call.includes("Missionary"));
  assert.ok(!call.includes("SCENE TEXT"));
  assert.doesNotMatch(call, /never describe or measure it here/);
  const chat = bedroomBlock(bedroom, { scene: false });
  assert.ok(!chat.includes("BODY TEXT") && !chat.includes("- Her pussy"));
});

// "hes like a wingman working on his own ... i mean hes baasically flierting and just talking" (HazePURPLEx, 2026-12-21).
test("Dick flirts with her pussy on his own in ordinary conversation: only talk, only grown women, now and then", () => {
  const book = bookBlock(world());
  assert.match(book, /Dick also does it on his own, uninvited, in ordinary conversation/);
  assert.match(book, /about one reply in three that has a woman in it, and never in a serious moment/);
  assert.match(book, /plays wingman with terrible advice, heckles him mid-sentence, or comes back with gossip/);
  assert.match(book, /It is only talk: she hears none of it, it changes nothing she says or does/);
  assert.match(book, /Never a woman whose age is not certainly 18 or over/);
  assert.match(book, /\[LEDGER\] call \| name: <her full name> \| voice: <its voice> \| status: teasing/);
  assert.equal(bookBlock({ household: normalizeHousehold({}) }), "");
});
