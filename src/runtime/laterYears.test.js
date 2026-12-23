import test from "node:test";
import assert from "node:assert/strict";
import { LATER_YEARS, withLaterYears } from "./laterYears.js";
import { getActiveWorldDirection, setActiveFeatures } from "./gameFeatures.js";
import { VOTES } from "./votes.js";
import { buildScriptedEventsInstruction } from "../Game/AI/worldDirection.js";

const own = [{ id: "cal-2016-04-21-prince-dies", date: "2016-04-21", title: "Prince Dies", text: "Prince dies." }];
test("each of the later years' events is whole, on a real day, in order, once, and is no vote of the game's own", () => {
  assert.ok(LATER_YEARS.length >= 80);
  const dates = LATER_YEARS.map(({ date }) => date);
  assert.deepEqual(dates, [...dates].sort());
  assert.equal(new Set(LATER_YEARS.map(({ id }) => id)).size, LATER_YEARS.length);
  const years = new Set(dates.map((date) => date.slice(0, 4)));
  assert.deepEqual([...years], ["2017", "2018", "2019", "2020", "2021", "2022", "2023", "2024", "2025"]);
  for (const { id, date, title, text, trigger } of LATER_YEARS) {
    assert.equal(new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10), date);
    assert.ok(id === `cal-${date}` && title && title.length <= 60 && text.endsWith("it happens as it really did.]"), id);
    assert.equal(trigger.percent, 100);
    assert.ok(!VOTES.some((vote) => vote.beats[id] || vote.beat === id));
    assert.doesNotMatch(`${title} ${text}`, /\b(elect(ed|ion)|votes?|Brexit)\b/i, "what a vote decides is the game's to work out");
  }
});

test("a game of one person's life on a 2016 calendar goes on into them, and nobody else's calendar is touched", () => {
  const with_ = withLaterYears({ scriptedEvents: own, eventPace: 100 }, { life: true });
  assert.equal(with_.scriptedEvents.length, own.length + LATER_YEARS.length);
  assert.equal(with_.eventPace, 100);
  assert.equal(withLaterYears({ scriptedEvents: own }, { life: true }).scriptedEvents, with_.scriptedEvents, "one list, so nothing is worked out twice");
  for (const [events, life] of [[own, false], [[], true], [[{ id: "a", date: "1914-08-01" }], true], [[...own, { id: "b", date: "2017-05-01" }], true]]) { const direction = { scriptedEvents: events }; assert.equal(withLaterYears(direction, { life }), direction); }
  assert.equal(withLaterYears(null, { life: true }), null);
});

test("the game's own direction has them", () => {
  setActiveFeatures({ worldDirection: { enabled: true, scriptedEvents: own }, personalScreens: { enabled: true, lifeFocus: true } }, null);
  const now = getActiveWorldDirection();
  assert.ok(now.scriptedEvents.some(({ title }) => title === "Notre-Dame Burns"));
  assert.ok(now.scriptedEvents.some(({ title }) => title === "Prince Dies"));
  setActiveFeatures(null, null);
});

test("a year of them says the calendar's note once, and one alone keeps its own", () => {
  const year = LATER_YEARS.filter(({ date }) => date.startsWith("2018")), told = buildScriptedEventsInstruction(year), note = "Unless events in play have already changed";
  assert.equal(told.split(note).length - 1, 1);
  assert.ok(told.endsWith("[Each of them: Unless events in play have already changed or prevented it, it happens as it really did.]"));
  for (const { id, text } of year) assert.ok(told.includes(`[${id}] `) && told.includes(text.slice(0, text.lastIndexOf(" ["))));
  assert.ok(buildScriptedEventsInstruction(year.slice(0, 1)).includes(`${year[0].text}`));
  for (const y of new Set(LATER_YEARS.map(({ date }) => date.slice(0, 4)))) { const block = buildScriptedEventsInstruction(LATER_YEARS.filter(({ date }) => date.startsWith(y))).length; assert.ok(block <= 2500, `${y}: ${block} characters, for a whole year in one skip`); }
  const mixed = buildScriptedEventsInstruction([...year, { id: "own", date: "2018-12-01", text: "A thing of the author's.", textMode: "generated" }]);
  assert.equal(mixed.split(note).length - 1, year.length, "where one has no such note, each keeps its own");
});
