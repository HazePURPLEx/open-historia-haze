import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { catchUpDays, catchUpNote, catchUpTold, storyAhead, storyDateOf } from "./storyDate.js";

test("the story's date is read from the line a reply opens on, in the forms the Advisor writes it", () => {
  assert.equal(storyDateOf("[2016-01-11 | Oxford]\n\nMy room is cold."), "2016-01-11");
  assert.equal(storyDateOf("[Monday 11 January 2016 | Balliol College, Oxford]"), "2016-01-11");
  assert.equal(storyDateOf("[January 11, 2016 | Oxford]"), "2016-01-11");
  assert.equal(storyDateOf("[11th Jan 2016 | Oxford]"), "2016-01-11");
  for (const text of ["My room is cold.", "[Oxford | Balliol]", "", "Later: [2016-01-11 | Oxford]"]) assert.equal(storyDateOf(text), "", text);
});

test("Catch up is offered when the newest dated reply is two days or more past the clock, from the chief's own replies", () => {
  const chat = [
    { role: "advisor", text: "[2016-01-01 | Oxford]" },
    { role: "user", text: "spend the next 7 days developing it" },
    { role: "advisor", text: "[2016-01-11 | Oxford]\nIt takes a morning." },
    { role: "advisor", text: "A night with Clem began.", scene: { status: "live" } },
  ];
  assert.equal(storyAhead(chat, "2016-01-01"), "2016-01-11");
  assert.equal(storyAhead(chat, "2016-01-10"), "", "a day ahead is a chat that ran into the night");
  assert.equal(storyAhead(chat, "2016-01-11"), "");
  assert.equal(storyAhead(chat, "2016-01-20"), "", "the clock past the story");
  assert.equal(storyAhead([{ role: "advisor", text: "no date here" }], "2016-01-01"), "");
  assert.equal(catchUpDays("2016-01-01", "2016-01-11"), 10);
  assert.match(catchUpNote("2016-01-01", "2016-01-11"), /already told the story from 2016-01-01 to 2016-01-11/);
  // The skip never sees the Advisor's chat: the note carries what it told since the clock's day.
  const told = catchUpTold([{ role: "advisor", text: "[2016-01-01 | Oxford]\nOld." }, ...chat], "2016-01-01");
  assert.equal(told, "He: spend the next 7 days developing it\n\nAdvisor: [2016-01-11 | Oxford]\nIt takes a morning.");
  assert.match(catchUpNote("2016-01-01", "2016-01-11", told), /The chat, as it told those days:\n<<<\nHe: spend the next 7 days/);
  assert.ok(catchUpTold(chat.concat(Array.from({ length: 40 }, () => ({ role: "user", text: "x".repeat(500) }))), "2016-01-01", { chars: 3000 }).length <= 3300, "kept to its length, newest first");
});

test("Catch up's wiring: the Advisor and the Week Planner offer it, and the Timeline runs the skip with its note", () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  assert.match(read("../Game/GameUI/advisor.jsx"), /<CatchUpStrip date=\{storyAheadOf\}/);
  assert.match(read("../Game/GameUI/plan/WeekPage.jsx"), /<CatchUpStrip compact date=\{ahead\} gameDate=\{today\} \/>/);
  assert.match(read("../Game/GameUI/catchUp.jsx"), /new CustomEvent\("oh:catch-up", \{ detail: \{ date \} \}\)/);
  const time = read("../Game/GameUI/time.jsx");
  assert.match(time, /window\.addEventListener\("oh:catch-up", onCatchUp\)/);
  assert.match(time, /runJump\(days, "jump", \{ retryDirective: catchUpNote\(from, date, catchUpTold\(chat, from\)\) \}\)/);
});
