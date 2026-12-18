import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readRostraWaveDeliveries, readSkipPollResults } from "../../runtime/socialFeed.js";

const source = readFileSync(new URL("./gameplay.js", import.meta.url), "utf8");

test("a poll the skip left open is asked on its own after the skip, and only one posted before it began", () => {
  assert.match(source, /void answerPollsAfterSkip\(\{ from: normalizeString\(applyArgs\.baseGame\?\.gameDate\) \}\)/);
  assert.match(source, /openRostraPolls\(world\.socialFeed\)\.filter\(\(post\) => !start \|\| !post\.date \|\| post\.date <= start\)/);
  assert.match(source, /readSkipPollResults\(results, \{ feed: latest\?\.socialFeed/);
  assert.match(source, /poll\(s\) the skip's answer did not vote on/);
});

test("the answer's shape is read as a skip's pollResults", () => {
  const feed = [{ id: "p1", kind: "player", author: "Zandar Zandarian", text: "Listen to the petitions?", date: "2016-02-19", poll: { choices: ["Yes", "No", "Deport them"] } }];
  const voted = readSkipPollResults([{ poll: "p1", shares: [20, 50, 30], votes: 120000, consensus: "Most think the petitioners are a nuisance." }], { feed, round: 4 });
  assert.equal(voted.answered, 1);
  assert.deepEqual(voted.feed[0].poll.results.shares, [20, 50, 30]);
});

test("a valid open poll result survives a wave with no admissible new posts and cannot be applied twice", () => {
  const feed = [{ id: "p42", kind: "player", author: "Alex", text: "Extend library hours?", date: "2026-01-01", poll: { choices: ["Yes", "No"] } }];
  const result = [{ poll: "p42", shares: [70, 30], votes: 200 }];
  const wave = readRostraWaveDeliveries({ posts: [], managerPosts: [], pollResults: result, feed, from: "2026-01-02", round: 2 });
  assert.equal(wave.usable, true);
  assert.equal(wave.voted.answered, 1);
  assert.deepEqual(wave.voted.feed[0].poll.results.shares, [70, 30]);
  const repeated = readRostraWaveDeliveries({ pollResults: result, feed: wave.voted.feed, from: "2026-01-02", round: 2 });
  assert.equal(repeated.usable, false);
  assert.equal(repeated.voted.answered, 0);
  assert.equal(readRostraWaveDeliveries({ pollResults: result, feed, from: "2025-12-31", round: 2 }).usable, false, "the poll was not open at the start");
  assert.equal(readRostraWaveDeliveries({ pollResults: [{ poll: "missing", shares: [70, 30] }], feed, from: "2026-01-02", round: 2 }).usable, false);
});

test("a natively validated manager post is independent of public posts", () => {
  const managerPost = { account: { name: "Juniper Channel" }, text: "New library schedule announced.", date: "2026-01-05" };
  assert.equal(readRostraWaveDeliveries({ posts: [], managerPosts: [managerPost] }).usable, true);
  assert.equal(readRostraWaveDeliveries({ posts: [], managerPosts: [] }).usable, false);
});
