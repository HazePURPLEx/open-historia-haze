import test from "node:test";
import { unusableAnswer } from "./askAgain.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { RUNAWAY_CHECK_EVERY, RUNAWAY_RUN_LEAST, runawayTail, runawayWatcher } from "./runawayAnswer.js";
import { readAnthropicStreamedResponse, readOpenAIStreamedResponse } from "./streamAssembly.js";
import { stoppedAtOutputLimit } from "./providerErrors.js";
import { reshelveJumpAnswer } from "./jumpAnswerShelves.js";
import { decodeRelationUpdates } from "./nativeDiplomaticDirector.js";

// HazePURPLEx's log, 2026-12-08: one event, then a field of the model's own invention, then "_remove_me" to the
// provider's output limit (32,925 tokens, three minutes), and the skip's canned turn.
const EVENT = '{"events": [{"date": "2016-01-02", "title": "Gran Latina\'s Congress Refuses the Farm Bill", "description": "The first sitting of the new year turned at once to the Red River line, where settlers from both sides have built fences across the same fields since the Treaty.", "impacts": {}}], ';
const LOOP = `${EVENT}"actors_simulated_okay_note_ignored_do_not_use_this_key_please_keep_output_clean_note_this_is_not_a_real_field${"_remove_me".repeat(400)}`;

test("an answer that ends in the same piece over and over has run away; one that varies has not", () => {
  assert.deepEqual(runawayTail(LOOP)?.piece.length, 10);
  assert.ok(runawayTail(LOOP).chars >= RUNAWAY_RUN_LEAST);
  assert.ok(runawayTail(`${EVENT}${" ".repeat(2000)}`), "blank space as long is the same loop");
  // A loop that counts as it goes (HazePURPLEx's log, 2026-12-08 02:18): the answer's own field names, numbered up
  // each time round and padded with blank space that varies.
  const fields = ["digest", "date", "title", "description", "impacts", "kind", "importance", "playerRelated", "notable", "places", "tags", "storylineUpdates", "politicalClaims", "concerns", "scriptedBeat"];
  const pad = (n) => " ".repeat(40 + ((n * 37) % 50)) + "\t";
  const countedLoop = `${EVENT}"attestations" ${Array.from({ length: 30 }, (_, round) => fields.map((field, at) => `${pad(round + at)}, "${field}${round + 2}"`).join("")).join("")}`;
  assert.equal(runawayTail(countedLoop)?.counted, true);
  assert.equal(runawayTail(`${countedLoop}\n`)?.counted, true, "ending on a line break or mid-padding changes nothing");
  // And it is caught a dozen or so rounds in, not at the end (in the log, 4,500 characters into the loop).
  const start = countedLoop.indexOf('"attestations"');
  const round = (countedLoop.length - start) / 30;
  let caughtAt = null;
  for (let n = start; n <= countedLoop.length; n += RUNAWAY_CHECK_EVERY) if (runawayTail(countedLoop.slice(0, n))) { caughtAt = n - start; break; }
  assert.ok(caughtAt !== null && caughtAt <= round * 16, `caught ${caughtAt} characters in, ${Math.round(caughtAt / round)} rounds`);
  assert.equal(runawayTail(EVENT), null);
  // A long ordinary answer: many events, every one its own (a real answer's are; one that differs only in its
  // numbers is the counted loop below). Checked against 137 long lines of three players' logs, 1.5 million
  // characters, with no false alarm.
  const people = ["Merkel", "Xi Jinping", "Modi", "Putin", "Zuma", "King Salman", "Rousseff", "Trump", "Obama", "Cameron"];
  const verbs = ["proposed a compact on", "walked out over", "demanded a recount of", "signed a protocol on", "vetoed", "toured"];
  const things = ["the Colorado River", "the Sabine line", "oil quotas", "the refugee gates", "the drafting committee", "Texas wells", "housing in New Lagos"];
  const ordinary = Array.from({ length: 40 }, (_, index) => `{"date": "2016-01-${String(index % 28 + 1).padStart(2, "0")}", "title": "${people[index % 10]} ${verbs[index % 6]} ${things[index % 7]}", "description": "${people[(index * 3) % 10]} ${verbs[(index + 2) % 6]} ${things[(index * 5) % 7]} as ${people[(index + 7) % 10]} looked on."}`).join(", ");
  assert.equal(runawayTail(ordinary), null);
  // Short repeats a real answer has are far below the run: a row of dashes, a list of the same name.
  assert.equal(runawayTail(`${EVENT}${"-".repeat(60)}${EVENT}`), null);
  assert.equal(runawayTail(`${EVENT}${"Gran Latina, ".repeat(20)}`), null);
  // Tested again only once enough more has come.
  let text = EVENT;
  const watch = runawayWatcher(() => text);
  assert.equal(watch(), false);
  text += "_remove_me".repeat(50);
  assert.equal(watch(), false, "too little since the last look");
  text += "_remove_me".repeat(Math.ceil(RUNAWAY_CHECK_EVERY / 10));
  assert.equal(watch(), true);
  assert.equal(watch(), true, "and says so from then on");
});

// A Response-shaped stub whose body never ends on its own: a loop the reader has to stop.
const endlessResponse = (frames, piece) => {
  const encoder = new TextEncoder();
  let sent = 0;
  return {
    body: new ReadableStream({
      pull(controller) {
        if (sent < frames.length) controller.enqueue(encoder.encode(`data: ${JSON.stringify(frames[sent])}\n\n`));
        else if (sent < 5000) controller.enqueue(encoder.encode(`data: ${JSON.stringify(piece)}\n\n`));
        else controller.close();
        sent += 1;
      },
    }),
    pulled: () => sent,
  };
};

test("a stream that runs away is stopped there and handed back cut off, marked so", async () => {
  const openai = endlessResponse([{ choices: [{ delta: { content: EVENT } }] }], { choices: [{ delta: { content: "_remove_me" } }] });
  const data = await readOpenAIStreamedResponse(openai);
  assert.equal(data.runaway, true);
  assert.equal(stoppedAtOutputLimit(data), true, "read as cut off, as an answer at its limit is");
  assert.ok(openai.pulled() < 1000, `stopped within a few thousand characters, not read on (${openai.pulled()} frames)`);
  assert.ok(data.choices[0].message.content.startsWith(EVENT));

  const tool = endlessResponse([{ choices: [{ delta: { tool_calls: [{ index: 0, id: "c1", function: { name: "submit_jump_result", arguments: EVENT } }] } }] }],
    { choices: [{ delta: { tool_calls: [{ index: 0, function: { arguments: "_remove_me" } }] } }] });
  assert.equal((await readOpenAIStreamedResponse(tool)).runaway, true, "in a tool call's arguments as well");

  const anthropic = endlessResponse([{ type: "content_block_start", index: 0, content_block: { type: "text", text: "" } }, { type: "content_block_delta", index: 0, delta: { type: "text_delta", text: EVENT } }],
    { type: "content_block_delta", index: 0, delta: { type: "text_delta", text: "_remove_me" } });
  const claude = await readAnthropicStreamedResponse(anthropic);
  assert.equal(claude.runaway, true);
  assert.equal(stoppedAtOutputLimit(claude), true);
});

test("an answer that ran away is asked for once more, and the loop is never sent back", () => {
  const gameplay = readFileSync(new URL("./gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /const ranAwayUnusable = cutAtLimitUnusable && \(attemptSink\.ranAway === true \|\| Boolean\(runawayTail\(rawText\)\)\);/);
  assert.match(gameplay, /if \(cutAtLimitUnusable && !ranAwayUnusable\) break;/);
  // (Or the part before its loop, kept and then refused: jsonSalvage.js parseEventsBeforeLoop.)
  assert.match(gameplay, /parts: \[\{ text: unusableAnswer\(\{ loop: Boolean\(ranAwayUnusable \|\| keptBeforeLoop\), /);
  assert.equal(unusableAnswer({ loop: true, rawText: "aaaa" }), "(The answer fell into repeating the same few characters over and over, and was stopped there.)");
  const main = readFileSync(new URL("./main.jsx", import.meta.url), "utf8");
  assert.match(main, /answerRanAway = data\?\.runaway === true;/);
  assert.match(main, /if \(answerRanAway\) \{\n {12}if \(debugSink && typeof debugSink === "object"\) debugSink\.ranAway = true;/);
});

// The same day's log: a relation in its five-field form, written inside an event, had its summary replaced by the
// event's number.
test("a relation written inside an event keeps its summary", () => {
  const { payload } = reshelveJumpAnswer({ events: [
    { date: "2016-01-09", title: "A", description: "B", impacts: { relationUpdates: ["United States~Celestial Republic~-20~tense~Washington recalls its envoy."] } },
    { date: "2016-01-10", title: "C", description: "D", impacts: { relationUpdates: ["Gran Latina~United States~-40~hostile~~Talks break down."] } },
    { date: "2016-01-11", title: "E", description: "F", impacts: { relationUpdates: ["Gran Latina~Islamic Union~10~cordial~2016-01-09"] } },
  ] });
  const read = decodeRelationUpdates(payload.relationUpdates).map((update) => [update.a, update.eventIndexes, update.summary]);
  assert.deepEqual(read, [
    ["United States", [0], "Washington recalls its envoy."],
    ["Gran Latina", [1], "Talks break down."],
    // A last field that names an event by its date is that event, as before.
    ["Gran Latina", [0], ""],
  ]);
});
