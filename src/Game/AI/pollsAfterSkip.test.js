import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readSkipPollResults } from "../../runtime/socialFeed.js";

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
