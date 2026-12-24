/*! Open Historia — the Plan screen: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/GameUI/plan/plan.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PLAN_TABS, onWantedPlan, openPlan, peopleOfPlan, takeWantedPlan } from "./plan.js";
import { openCharacterTab, TABS, WINDOWS } from "../characterTabs.js";
import { openPlanWith, takePersonRequest } from "../personOpen.js";

const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
const asked = [];
globalThis.window = Object.assign(new EventTarget(), {});
globalThis.CustomEvent ??= class extends Event { constructor(name, { detail } = {}) { super(name); this.detail = detail; } };
window.addEventListener("oh:open-panel", (event) => asked.push(event.detail.panel));

test("Plan opens on the page asked for, once, and one there is none of leaves him where he was", () => {
  let heard = 0; const off = onWantedPlan(() => { heard += 1; });
  openPlan("coming");
  assert.deepEqual([asked.at(-1), heard, takeWantedPlan(), takeWantedPlan()], ["plan", 1, "coming", ""]);
  openPlan("nowhere"); assert.equal(takeWantedPlan(), ""); off();
});

test("what stood under You is on Plan: his days, his storylines and what he has settled", () => {
  for (const [old, now] of [["schedule", "days"], ["storylines", "promised"], ["decisions", "promised"]]) {
    openCharacterTab(old); assert.deepEqual([asked.at(-1), takeWantedPlan()], ["plan", now], old);
    assert.ok(!TABS.some(([key]) => key === old) && !JSON.stringify(WINDOWS).includes(`"${old}"`), old);
  }
});

test("a plan with somebody, from their page, waits on Plan for its day", () => {
  openPlanWith({ what: "Coffee", kind: "social", with: "Tom Ashby" });
  assert.equal(asked.at(-1), "plan");
  assert.deepEqual(takePersonRequest("plan"), { plan: { what: "Coffee", kind: "social", with: "Tom Ashby" } });
  assert.deepEqual(peopleOfPlan({ with: "Priya Nair and Tom Ashby, Kane Okoro & Maya" }), ["Priya Nair", "Tom Ashby", "Kane Okoro", "Maya"]);
  assert.deepEqual(peopleOfPlan({}), []);
});

test("every page is on the one window, and nothing the Week Planner did is lost", () => {
  const screen = read("./PlanScreen.jsx"), week = read("./WeekPage.jsx"), bar = read("../chat.jsx"), css = read("./plan.css");
  assert.match(screen, /<OneWindow name="Plan"/);
  for (const [key] of PLAN_TABS) assert.ok(screen.includes(`tab === "${key}"`), key);
  for (const what of ["withLastWeekCopied", "withPlanAsRoutine", "withWeekCleared", "withoutScheduleEntry", "withoutPlan", "askForScene", "CatchUpStrip", "useVoteDays", "pastPlans", "outfits", "planSuggestions"]) assert.ok(week.split(what).length > 2, what);
  assert.match(bar, /activePanel === "plan" && <PlanScreen /);
  assert.doesNotMatch(css, /gradient|purple|violet/);
});

test("the Actions on it are the panel's own, by the same handlers", () => {
  const panel = read("../actions.jsx"), page = read("./ActionsPage.jsx");
  assert.match(panel, /if \(Page\) return <Page /);
  for (const what of ["handleSubmit", "handleImprove", "handleStopImprove", "handleDelete", "handleEdit", "handleQueueSuggestion", "refreshSuggestions", "setHappened"]) assert.ok(page.split(what).length > 2 && panel.split(what).length > 3, what);
  assert.doesNotMatch(page, /mutateWorldState|commitActions|import\("/);
});
