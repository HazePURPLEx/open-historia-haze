import assert from "node:assert/strict";
import test from "node:test";
import { answerInShape } from "./answerShape.js";
import { GAMEPLAY_SCHEMAS, normalizeGameplayPayload, validateGameplayPayload } from "./gameplaySchemas.js";

const read = (task, value) => { const payload = normalizeGameplayPayload(task, value); return { payload, ...validateGameplayPayload(task, payload) }; };
const ann = { name: "Ann Bell", age: 34, job: "pilot", place: "Leeds", known: "Flies for a small line.", meet: "At the airfield.", wants: "Her own plane", real: false };

test("an answer wrapped in one more name is the answer", () => {
  assert.deepEqual(read("rostraMessage", { result: { reply: "Thanks!" } }).payload, { reply: "Thanks!" });
  assert.deepEqual(read("newPerson", { person: ann, note: "as asked" }).payload, ann);
  assert.equal(read("phoneText", { output: { from: "Ann Bell", text: "Hi" } }).valid, true);
  assert.equal(read("datingProfiles", { data: { profiles: [] } }).payload.profiles.length, 0);
  // Two that could each be it are neither.
  assert.equal(read("rostraMessage", { a: { reply: "Yes" }, b: { reply: "No" } }).valid, false);
});

test("a number, a yes or a choice written as words is read, and nothing is rounded or guessed", () => {
  assert.deepEqual(read("newPerson", { ...ann, age: "34", real: "False" }).payload, ann);
  for (const age of ["17.6", "thirty", "", "34 years", null]) assert.equal(read("newPerson", { ...ann, age }).valid, false, String(age));
  assert.equal(read("newPerson", { ...ann, real: "perhaps" }).valid, false);
  assert.equal(read("phoneText", { from: "Ann Bell", text: "Hi", planAction: "Made" }).payload.planAction, "made");
  assert.equal(read("phoneText", { from: "Ann Bell", text: "Hi", planAction: "maybe" }).valid, false);
});

test("one thing where a list was asked is a list of one, and what nobody asked for is left out", () => {
  assert.deepEqual(read("phoneText", { from: "Ann Bell", text: "Hi", more: "Are you there?", thought: "short" }).payload.more, ["Are you there?"]);
  assert.equal(Object.hasOwn(read("phoneText", { from: "Ann Bell", text: "Hi", thought: "short" }).payload, "thought"), false);
  assert.deepEqual(read("phoneGroup", { messages: { from: "Ann Bell", text: "Count me in" } }).payload.messages, [{ from: "Ann Bell", text: "Count me in" }]);
});

test("a group's answer without a plan needs no word about one, and one that has to be there is still missed", () => {
  const { valid, payload } = read("phoneGroup", { messages: [{ from: "Ann Bell", text: "Hello all" }] });
  assert.equal(valid, true); assert.equal(payload.planAction, "none");
  assert.equal(read("phoneGroup", { planAction: "none" }).valid, false);
  assert.equal(read("newPerson", { ...ann, age: undefined }).valid, false);
});

test("a right answer comes through as it is, for every small form", () => {
  assert.deepEqual(answerInShape(GAMEPLAY_SCHEMAS.newPerson, ann), ann);
  const topics = { topics: [{ id: "t", title: "Work", description: "What comes next", actions: [{ id: "a", title: "Ask", text: "I ask for more.", kind: "action", invitees: [], chatStarter: "" }] }] };
  assert.deepEqual(answerInShape(GAMEPLAY_SCHEMAS.actions, topics), topics);
  for (const value of [null, "words", [ann], 3]) assert.equal(answerInShape(GAMEPLAY_SCHEMAS.newPerson, value), value);
});

test("the longer answers are read the same way: Rostra's posts, a goal, a plan", () => {
  const post = { author: "Ann Bell", text: "Good morning." };
  const feed = read("rostraFeed", { posts: [{ ...post, photo: null, mentions: "Bo Dale", offTopic: "false" }, null], trends: { topic: "Rain" }, thought: "short" });
  assert.deepEqual([feed.valid, feed.payload.posts.length, feed.payload.posts[0].mentions, feed.payload.posts[0].offTopic, feed.payload.trends.length], [true, 1, ["Bo Dale"], false, 1]);
  // Its own reader still knows the posts by the skip's name.
  assert.equal(read("rostraFeed", { socialPosts: [post] }).payload.posts.length, 1);
  const goal = read("goalProgress", { result: { progress: "40", summary: "On its way.", achieved: "A first step", obstacles: "[]", nextSteps: ["One", "Two"] } });
  assert.deepEqual(goal.payload, { progress: 40, summary: "On its way.", achieved: ["A first step"], obstacles: [], nextSteps: ["One", "Two"] });
  assert.equal(read("goalProgress", { progress: "well on its way", summary: "On its way.", achieved: [], obstacles: [], nextSteps: [] }).valid, false);
});

test("what writes a country's record is taken as strictly as before", () => {
  assert.equal(read("territoryDirector", { regionControlOps: "[]" }).valid, false);
});
