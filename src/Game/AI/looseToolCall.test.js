import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readLooseToolCall } from "./looseToolCall.js";
import { SCENE_BEAT_TOOL, SCENE_END_TOOL } from "./gameplaySchemas.js";

test("a tool call a model wrote out as text in its own form (Gemma 4) is read, prose commas and colons kept", () => {
  const beat = 'call:submit_scene_beat{choices:[Hold her close,Sneak out,Let her lead],her:100,herMove:,herMoveBy:,him:90,own:85,text:He doesn\'t slow down. He ignores the clock, focusing on her: "yes", she says.\n\nDick: LOUD, BOYS!}';
  assert.deepEqual(readLooseToolCall(beat, SCENE_BEAT_TOOL), {
    choices: ["Hold her close", "Sneak out", "Let her lead"], her: 100, herMove: "", herMoveBy: "", him: 90, own: 85,
    text: 'He doesn\'t slow down. He ignores the clock, focusing on her: "yes", she says.\n\nDick: LOUD, BOYS!',
    acts: [], came: [], liked: "", went: "", betTaken: false, kept: [],
  });
  const end = "call:submit_scene_end{report:[NIGHT REPORT]\nActs: Missionary, Doggy\n\n[HOUSEHOLD] night add | Clem | 2016-02-29,summary:You spent the morning with Clem, and agreed to move in.}";
  assert.deepEqual(readLooseToolCall(end, SCENE_END_TOOL), { report: "[NIGHT REPORT]\nActs: Missionary, Doggy\n\n[HOUSEHOLD] night add | Clem | 2016-02-29", summary: "You spent the morning with Clem, and agreed to move in.", chronicle: "" });
  assert.deepEqual(readLooseToolCall('submit_scene_end{"summary": "Quoted, with a comma", "report": ""}', SCENE_END_TOOL), { summary: "Quoted, with a comma", report: "", chronicle: "" });
  assert.equal(readLooseToolCall("Just prose, no call.", SCENE_BEAT_TOOL), null);
  assert.equal(readLooseToolCall("call:submit_scene_beat{choices:[A],her:5}", SCENE_BEAT_TOOL), null, "a required field missing: not an answer");
  assert.match(readFileSync(new URL("./gameplay.js", import.meta.url), "utf8"), /if \(!parsed && rawText && tool && !JUMP_TASK_KEYS\.has\(taskKey\)\) \{\n\s+const loose = readLooseToolCall\(rawText, tool\);/);
});
