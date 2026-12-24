/*! Open Historia — the Science screen: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/GameUI/science/science.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SCIENCE_TABS, openScience, takeWantedScience } from "./openScience.js";
import { TABS, WINDOWS, openCharacterTab, spotOfTab } from "../characterTabs.js";
import { dockLaunchers } from "../hudDock.js";
import { spotOf } from "../window/spots.js";

const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
const asked = [];
globalThis.window = new EventTarget();
window.addEventListener("oh:open-panel", (event) => asked.push(event.detail.panel));

test("Science opens on the page asked for, once", () => {
  openScience("found"); assert.deepEqual([asked.at(-1), takeWantedScience(), takeWantedScience()], ["science", "found", ""]);
  openScience("nowhere"); assert.equal(takeWantedScience(), "");
});

test("the Workshop and the robots, which stood under Business, are here, from wherever they were opened", () => {
  for (const tab of ["workshop", "robots"]) {
    openCharacterTab(tab); assert.deepEqual([asked.at(-1), takeWantedScience()], ["science", tab]);
    assert.deepEqual(spotOfTab(tab), { screen: "science", tab });
    assert.ok(!TABS.some(([key]) => key === tab) && !JSON.stringify(WINDOWS).includes(`"${tab}"`), tab);
  }
  assert.deepEqual([spotOfTab("schedule"), spotOfTab("wealth"), spotOfTab("powers")], [{ screen: "plan", tab: "days" }, { screen: "business", tab: "wealth" }, { screen: "you", tab: "powers" }]);
});

test("every page is on the one window, and nothing the old panel did is lost", () => {
  const screen = read("./ScienceScreen.jsx"), working = read("./WorkingOn.jsx"), bar = read("../chat.jsx");
  assert.match(screen, /<OneWindow name="Science"/);
  for (const [key] of SCIENCE_TABS) assert.ok(screen.includes(`tab === "${key}"`), key);
  for (const what of ["auto: on", "withoutScienceRecord", "funding", "lab", "daysLeft", "yearlyCostOf", "onlyGranted"]) assert.ok(working.includes(what), what);
  for (const what of ["shield: on", "kind: \"share\"", "kind: \"unshare\"", "lockedUnitTypes", "techTold", "TechDoes", "SettingsForm", "ProjectsBoard", "AisPanel", "RobotsTab", "WorkshopTab"]) assert.ok(screen.includes(what), what);
  for (const list of ["tree", "labs", "scientists", "discoveries", "rivals"]) assert.ok(screen.includes(`collection="${list}"`), list);
  assert.match(bar, /activePanel === "science" && <ScienceScreen /);
  for (const file of ["./science.css", "../science.jsx"]) assert.doesNotMatch(read(file), /gradient|purple|violet/, file);
});

test("the Actions button goes only where both its pages have gone: a game played as one person", () => {
  assert.ok(!dockLaunchers({ actions: false }).includes("actions") && dockLaunchers().includes("actions"));
  assert.match(read("../hudDock.js"), /science: !mobile \|\| power, actions: !power/);
  // The Advisor's "open the Actions" and "open the Projects" lead to Plan and Science there.
  const main = read("../main.jsx");
  assert.match(main, /if \(joined\) openPlan\("actions"\)/); assert.match(main, /if \(joined\) openScience\("projects"\)/);
});

test("something being researched or built is found by the name the records keep", () => {
  const world = { science: { research: [{ tech: "Self-Defence" }] }, character: { builds: [{ id: "b-1", name: "Sentinel" }] } };
  assert.deepEqual(spotOf(world, { kind: "research", name: "self-defence" }), { screen: "science", tab: "working" });
  assert.deepEqual([spotOf(world, { kind: "research", name: "Robotics" }), spotOf(world, { kind: "build", id: "b-1" })], [null, { screen: "science", tab: "workshop" }]);
});
