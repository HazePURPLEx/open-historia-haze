import test from "node:test";
import assert from "node:assert/strict";
import { PRIVATE_PAST, normalizePrivatePast, privateEventsDue, privatePastJob, privatePastResume, privatePastText, withPrivateYears } from "./privatePast.js";
import { normalizeWorldState } from "./gameState.js";
import { HOST_ONLY_WORLD_KEYS } from "../multiplayer/host/projection.js";
import { PUBLIC_HISTORY_RULE } from "../Game/AI/historyConsolidation.js";
import { buildPromptContext } from "../Game/AI/promptContext.js";

const pad = (n) => String(n).padStart(2, "0");
const his = (n, extra = {}) => ({ id: `h${n}`, date: `${2016 + Math.floor(n / 24)}-${pad((Math.floor(n / 2) % 12) + 1)}-${n % 2 ? "20" : "05"}`, title: `Supper ${n}`, description: `He promised Ivy the boat ${n}. ${"More was said over the soup. ".repeat(12)}`, life: "life", ...extra });
const events = Array.from({ length: 60 }, (_, n) => his(n));

test("only his private events, oldest first, and never the newest", () => {
  const due = privateEventsDue([...events, { id: "w", date: "2016-01-02", title: "World", life: "world" }, his(0, { id: "p", public: true })]);
  assert.equal(due.length, 60 - PRIVATE_PAST.retain);
  assert.equal(due[0].id, "h0");
  assert.ok(!due.some(({ id }) => id === "w" || id === "p"));
  assert.deepEqual(privateEventsDue(events.slice(0, PRIVATE_PAST.retain)), []);
});
test("the job names its years, keeps to its room, and carries the year as it stands", () => {
  const due = privateEventsDue(events), job = privatePastJob(due, { years: [{ year: 2016, text: "He met Ivy." }] }, { player: "Rowan" });
  assert.deepEqual(privatePastResume(due), { years: [2016, 2017], throughEventId: "h47", throughDate: "2017-12-20" });
  assert.ok(job.includes("As it stands, 2016: He met Ivy.") && job.includes("Supper 47"));
  assert.ok(job.length < 50 * 64 + 900, `${job.length}`);
  assert.equal(privatePastJob([], null), "");
});
test("an answer is kept by the years asked for, and a year left out is asked for again", () => {
  const resume = privatePastResume(privateEventsDue(events));
  const part = withPrivateYears(null, [{ year: 2016, text: "He promised Ivy a boat." }, { year: 1999, text: "No." }], resume);
  assert.deepEqual(part.years, [{ year: 2016, text: "He promised Ivy a boat." }]);
  assert.equal(privateEventsDue(events, part)[0].id, "h0");
  const whole = withPrivateYears(part, [{ year: "2016", text: "The boat was promised." }, { year: 2017, text: "It was launched." }], resume);
  assert.deepEqual(whole.years.map((row) => row.text), ["The boat was promised.", "It was launched."]);
  assert.deepEqual(privateEventsDue(events, whole), []);
  const more = [...events, ...Array.from({ length: 5 }, (_, n) => his(60 + n))];
  assert.deepEqual(privateEventsDue(more, whole).map(({ id }) => id), ["h48", "h49", "h50", "h51", "h52"]);
  assert.equal(privateEventsDue(more.filter(({ id }) => id !== "h47"), whole)[0].id, "h48", "the event it went up to deleted");
  assert.equal(withPrivateYears(whole, undefined, resume), whole);
  assert.equal(withPrivateYears(null, "nonsense", null), null);
});
test("it is saved, bounded, and never sent to another player", () => {
  const long = normalizeWorldState({ privatePast: { years: [{ year: 2016, text: "One thing was said. ".repeat(90) }, { year: "x", text: "no" }], throughEventId: "h1" } }).privatePast;
  assert.equal(long.years.length, 1);
  assert.ok(long.years[0].text.length <= PRIVATE_PAST.yearChars && long.years[0].text.endsWith("."));
  assert.equal("privatePast" in normalizeWorldState({}), false);
  assert.ok(HOST_ONLY_WORLD_KEYS.includes("privatePast"));
  assert.equal(normalizePrivatePast({ years: [] }), null);
});
test("a skip is told the newest years that fit; nobody else is told any", async () => {
  const past = { years: [2013, 2014, 2015, 2016].map((year) => ({ year, text: `In ${year} he kept bees. ${"y".repeat(310)}` })), throughEventId: "", throughDate: "" };
  const told = privatePastText(past);
  assert.ok(told.includes("2016: ") && told.includes("2015: ") && !told.includes("2013: ") && told.indexOf("2015: ") < told.indexOf("2016: "));
  const bundle = { game: { gameDate: "2017-01-01", startDate: "2013-01-01", country: "Rowan" }, world: normalizeWorldState({ privatePast: past }), events: [], actions: [], chats: [] };
  for (const [taskKey, has] of [["jumpForward", true], ["autoJumpForward", true], ["rostraFeed", false], ["eventConsolidator", false], ["idleDiplomacy", false], ["newPerson", false]]) {
    const context = await buildPromptContext(bundle, { taskKey }).catch((error) => { throw new Error(`${taskKey}: ${error.message}`); });
    assert.equal(JSON.stringify(context).includes("he kept bees"), has, taskKey);
  }
});
test("the public history is told to stay public, asked by a skip or on its own", async () => {
  const { readFileSync } = await import("node:fs");
  const source = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(source, /historyDocumentContext: \[\s*\.\.\.\(lifeFocusOn\([^\n]*\[PUBLIC_HISTORY_RULE\]/);
  assert.match(PUBLIC_HISTORY_RULE, /public, read by everyone/);
});
