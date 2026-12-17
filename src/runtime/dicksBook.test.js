import test from "node:test";
import assert from "node:assert/strict";
import { boastsOf, bookBlock, fileBookReply, moodOf, pactsTonight, titlesOf } from "./dicksBook.js";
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
