// Open Historia — the storylines of his life: worked out from the events, told to the skip and his Advisor. See LICENSE.
import test from "node:test";
import assert from "node:assert/strict";
import { addGameDays } from "./gameDates.js";
import { normalizeEvents, normalizeWorldState } from "./gameState.js";
import { advisorThreadsBlock, fileThreadReply, lifeThreads, liveThreadCount, normalizeThread, skipThreadsBlock, THREAD_MOST, withThreadDropped, withThreadKept } from "./lifeThreads.js";
import { lifeMostFor } from "./hisOwnDoing.js";
import { describeRecordChanges, undoRecordChange, withRecordChange } from "./recordChanges.js";
import { publicEvents } from "./lifeEvents.js";
import { prepareJumpAnswer } from "../Game/AI/jumpAnswerPipeline.js";
import { lightLifePrompt } from "../Game/AI/lifeSkipText.js";
import { getGameplayToolForStatIndices, validateGameplayPayload, withLifeKinds, withoutCountryGame, withoutPolityStats } from "../Game/AI/gameplaySchemas.js";

const event = (date, thread, extra = {}) => ({ date, title: `Something on ${date}`, description: "It happened.", life: "life", knownBy: ["Dana Holt"], thread, impacts: {}, ...extra });
const reload = (events) => normalizeEvents(JSON.parse(JSON.stringify(events)));
const investor = [
  event("2016-03-12", "The investor he turned down | new | She left angry."),
  event("2016-05-02", "the investor he turned down | moved | She has backed a rival robotics firm.", { knownBy: ["Ola Reid"] }),
];
const states = (events, options) => Object.fromEntries(lifeThreads(events, options).map((one) => [one.name, one.state]));

for (const task of ["jumpForward", "autoJumpForward"]) {
  test(`${task}: an event's thread goes through the life skip's answer, the save and into the next skip`, () => {
    const fields = (tool) => tool.schema.properties.events.items.properties;
    const live = withoutCountryGame(withoutPolityStats(withLifeKinds(getGameplayToolForStatIndices(task, [], {}), true)), { calm: true });
    assert.ok(fields(live).thread);
    // A country's game is asked for none.
    assert.ok(!fields(withLifeKinds(live, false)).thread);
    assert.ok(!fields(withLifeKinds(getGameplayToolForStatIndices(task, [], {}), false)).thread);
    // Written on the event, or inside its impacts as some models do.
    const { thread, ...rest } = investor[1];
    const { payload } = prepareJumpAnswer(task, { events: [investor[0], { ...rest, impacts: { thread } }], stopDate: "2016-05-03", clearActions: false, summary: "A spring." });
    assert.equal(validateGameplayPayload(task, payload).valid, true);
    const saved = reload(normalizeEvents(payload.events));
    assert.deepEqual(lifeThreads(saved, { date: "2016-05-10" }), [{ name: "The investor he turned down", opened: "2016-03-12", last: "2016-05-02", now: "She has backed a rival robotics firm.", steps: 2, who: ["Dana Holt", "Ola Reid"], state: "live" }]);
    const told = lightLifePrompt(skipThreadsBlock(saved, { player: "Rowan Marsh", date: "2016-05-10" }), { orders: true });
    assert.match(told, /The investor he turned down \| since 2016-03-12, last 2016-05-02 \| with Dana Holt, Ola Reid \| She has backed a rival robotics firm\./);
  });
}

test("what a thread line may be, and what is no thread", () => {
  assert.deepEqual(normalizeThread("Lease | ended | Settled, he stays."), { name: "Lease", step: "ended", now: "Settled, he stays." });
  assert.deepEqual(normalizeThread("Lease | The landlord wants more."), { name: "Lease", step: "moved", now: "The landlord wants more." });
  assert.deepEqual(normalizeThread({ name: "Lease", step: "NEW", now: "x" }), { name: "Lease", step: "new", now: "x" });
  for (const none of ["", " | new | x", "—", null, 7, [], {}]) assert.equal(normalizeThread(none), null);
  assert.ok(normalizeThread(`${"long ".repeat(60)}| new | ${"word ".repeat(200)}`).now.length <= THREAD_MOST.now);
  // Only an event of his own life carries one.
  const [news] = reload([event("2016-01-02", "A strike | new | x", { life: "country" })]);
  assert.equal(news.thread, undefined);
  // An ending of something nobody heard of starts nothing.
  assert.deepEqual(lifeThreads([event("2016-01-02", "Lease | ended | x")], { date: "2016-02-01" }), []);
});

test("an event undone, deleted or still to come takes its step with it", () => {
  assert.equal(lifeThreads(investor.slice(0, 1), { date: "2016-06-01" })[0].now, "She left angry.");
  assert.equal(lifeThreads(investor, { date: "2016-04-01" })[0].now, "She left angry.");
  assert.deepEqual(lifeThreads([], { date: "2016-06-01" }), []);
});

test("one he leaves alone goes quiet, comes back with its past, and ends", () => {
  assert.equal(lifeThreads(investor, { date: "2016-06-01" })[0].state, "live");
  assert.equal(lifeThreads(investor, { date: "2018-01-01" })[0].state, "quiet");
  // Still told, shortly, with how it stood.
  assert.match(skipThreadsBlock(investor, { date: "2018-01-01" }), /Quiet for now, but not over:\n- The investor he turned down \| last 2016-05-02 \| She has backed a rival robotics firm\./);
  const back = [...investor, event("2019-02-01", "The investor he turned down | moved | She wants in on the float.")];
  assert.deepEqual([lifeThreads(back, { date: "2019-02-08" })[0].state, lifeThreads(back, { date: "2019-02-08" })[0].opened], ["live", "2016-03-12"]);
  const over = [...back, event("2019-06-01", "The investor he turned down | ended | They shook hands.")];
  assert.equal(lifeThreads(over, { date: "2019-07-01" })[0].state, "ended");
  assert.match(skipThreadsBlock(over, { date: "2019-07-01" }), /None open yet\./);
  assert.equal(advisorThreadsBlock(over, { date: "2019-07-01" }), "");
  // Something that never got past its first step fades within a year or so.
  assert.equal(lifeThreads(investor.slice(0, 1), { date: "2017-06-01" })[0].state, "faded");
});

test("he lets one go by name, by his Advisor or on the page, and can take it up again", () => {
  const world = normalizeWorldState({ person: { name: "Rowan Marsh" } });
  const said = "Done, she's gone from the story.\n[STORYLINE] drop | name: the investor he turned down\nAnything else?";
  const filed = fileThreadReply(world, said, { events: investor });
  assert.equal(filed.reply, "Done, she's gone from the story.\nAnything else?");
  assert.deepEqual(filed.notes, ["Storyline let go: The investor he turned down"]);
  assert.deepEqual(normalizeWorldState(JSON.parse(JSON.stringify(filed.world))).lifeThreads, { dropped: ["The investor he turned down"] });
  assert.equal(lifeThreads(investor, { date: "2016-06-01", dropped: filed.world.lifeThreads })[0].state, "dropped");
  assert.doesNotMatch(skipThreadsBlock(investor, { date: "2016-06-01", dropped: filed.world.lifeThreads }), /investor/);
  // A name that is none of his changes nothing, and is not claimed.
  const wrong = fileThreadReply(world, "[STORYLINE] drop | name: The landlord", { events: investor });
  assert.deepEqual([wrong.changed, wrong.notes, wrong.world], [false, [], world]);
  assert.deepEqual(withThreadKept(filed.world.lifeThreads, "THE INVESTOR HE TURNED DOWN"), { dropped: [] });
  // In the history of changes, with its Undo.
  const kept = withRecordChange(world, { ...world, lifeThreads: withThreadDropped(world.lifeThreads, "Lease") }, { source: "You (Storylines)", date: "2016-06-01", round: 3, player: "P1" });
  assert.deepEqual(kept.recordChanges.at(-1).notes, ["Storyline let go: Lease"]);
  assert.deepEqual(describeRecordChanges(kept, world).notes, ["Storyline taken up again: Lease"]);
  const undone = undoRecordChange(kept, kept.recordChanges.at(-1).id);
  assert.deepEqual((undone.world ?? undone).lifeThreads.dropped, []);
});

test("open ones are matter for the skip, and none asks for a step", () => {
  const deeds = { orders: 0, plans: [], routines: [] };
  assert.equal(lifeMostFor({}, deeds, { threads: 5 }), lifeMostFor({}, deeds) + 2);
  const told = skipThreadsBlock(investor, { date: "2016-06-01" });
  assert.match(told, /leave the others out/);
  assert.match(told, /never write what he decides in it/);
});

test("a private one is in no event the world's own tasks read", () => {
  assert.deepEqual(publicEvents(reload(investor)), []);
});

// A long game: ten years of weeks, a stand-in for a model that opens too many, repeats names loosely and rarely ends one.
test("ten years of weekly skips: what is told stays small, and the old ones are still there", () => {
  let events = [], seed = 7, longest = 0, most = 0;
  const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let week = 0; week < 520; week += 1) {
    const from = addGameDays("2016-01-01", week * 7);
    const open = lifeThreads(events, { date: from }).filter((one) => ["live", "quiet"].includes(one.state));
    const day = () => addGameDays(from, 1 + Math.floor(roll() * 6));
    if (roll() < 0.5) events.push(event(day(), `Matter number ${week} of his long life | new | ${"It stands so. ".repeat(20)}`));
    if (open.length && roll() < 0.7) {
      const one = open[Math.floor(roll() * open.length)];
      events.push(event(day(), `${one.name.toUpperCase()} | ${roll() < 0.15 ? "ended" : "moved"} | ${"Then this came of it. ".repeat(12)}`, { knownBy: ["A", "B", "C", "D", "E"].map((x) => `${x} Person-with-a-long-name`) }));
    }
    longest = Math.max(longest, skipThreadsBlock(events, { player: "Rowan Marsh", date: addGameDays(from, 7) }).length);
    most = Math.max(most, liveThreadCount(events, { date: addGameDays(from, 7) }));
  }
  events = reload(events);
  const all = states(events, { date: "2025-12-20" });
  assert.ok(Object.keys(all).length > 200);
  assert.ok(most <= THREAD_MOST.live);
  // The rules, six open ones as long as they can be and six quiet ones, whatever the year.
  assert.ok(longest < 5000, String(longest));
  const from = performance.now();
  lifeThreads(events, { date: "2025-12-20" });
  assert.ok(performance.now() - from < 200);
});
