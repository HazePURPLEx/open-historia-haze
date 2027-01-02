/*! Open Historia — the Science screen: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/GameUI/science/science.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SCIENCE_TABS, SPACE_TAB, openScience, takeWantedScience } from "./openScience.js";
import { TABS, WINDOWS, openCharacterTab, spotOfTab } from "../characterTabs.js";
import { BAR_SCREENS, DOCK_MOBILE_GAP_REM, dockGeometry, dockLaunchers } from "../hudDock.js";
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
  // (Space's tree is a page of its own over the map: its tab opens that, and that leads back here.)
  for (const [key] of SCIENCE_TABS) assert.ok(key === SPACE_TAB ? screen.includes("if (key === SPACE_TAB) { toSpace();") : screen.includes(`tab === "${key}"`), key);
  assert.ok(read("../../Space/ResearchPage.jsx").includes("openScience()"));
  for (const what of ["auto: on", "withoutScienceRecord", "funding", "lab", "daysLeft", "yearlyCostOf", "onlyGranted"]) assert.ok(working.includes(what), what);
  for (const what of ["shield: on", "kind: \"share\"", "kind: \"unshare\"", "lockedUnitTypes", "techTold", "TechDoes", "SettingsForm", "ProjectsBoard", "AisPanel", "RobotsTab", "WorkshopTab"]) assert.ok(screen.includes(what), what);
  for (const list of ["tree", "labs", "scientists", "discoveries", "rivals"]) assert.ok(screen.includes(`collection="${list}"`), list);
  assert.match(bar, /activePanel === "science" && <ScienceScreen /);
  for (const file of ["./science.css", "../science.jsx"]) assert.doesNotMatch(read(file), /gradient|purple|violet/, file);
});

test("the Actions button goes only where both its pages have gone: a game played as one person", () => {
  assert.ok(!dockLaunchers({ actions: false }).includes("actions") && dockLaunchers().includes("actions"));
  assert.ok(!BAR_SCREENS.includes("actions") && BAR_SCREENS.includes("science") && BAR_SCREENS.includes("plan"));
  // The Advisor's "open the Actions" and "open the Projects" lead to Plan and Science there.
  const main = read("../main.jsx");
  assert.match(main, /if \(joined\) openPlan\("actions"\)/); assert.match(main, /if \(joined\) openScience\("projects"\)/);
});

test("something being researched or built is found by the name the records keep", () => {
  const world = { science: { research: [{ tech: "Self-Defence" }] }, character: { builds: [{ id: "b-1", name: "Sentinel" }] } };
  assert.deepEqual(spotOf(world, { kind: "research", name: "self-defence" }), { screen: "science", tab: "working" });
  assert.deepEqual([spotOf(world, { kind: "research", name: "Robotics" }), spotOf(world, { kind: "build", id: "b-1" })], [null, { screen: "science", tab: "workshop" }]);
});

test("a link on You to the workshop, the robots or his days leads to where they are now", () => {
  const you = read("../character.jsx");
  assert.match(you, /const openTab = \(key\) => \{ const spot = spotOfTab\(key\);/);
  assert.doesNotMatch(you, /goTo\(\{ screen: placeOfTab\(/, "a page that is nowhere on You or Business opened an empty one");
});

test("Science opens where it was left: Projects only when it is asked for", () => {
  assert.match(read("./ScienceScreen.jsx"), /useState\(\(\) => takeWantedScience\(\) \|\| kept\)/);
  assert.match(read("../main.jsx"), /finance:true[^\n]*\n\s*if\(joined\)openScience\("projects"\)/);
});

test("a new record is saved as its form shows it, and a paused project says so", () => {
  const form = read("../science.jsx"), working = read("./WorkingOn.jsx");
  assert.match(form, /filter\(\(\[, , type\]\) => options\[type\]\)\.map\(\(\[key, , type\]\) => \[key, options\[type\]\[0\]\]\)/);
  assert.match(read("./ScienceScreen.jsx"), /collection="tree" begin=\{\{ field: shown \}\}/);
  assert.match(working, /project\.funding === "paused" \? "Paused"/);
});

test("on a phone the bar with four on it, and Search beside it, lies over none of the map's buttons", () => {
  const map = read("../MapModeSelector.jsx"), streets = read("../../Map/atlas/host/AtlasControl.jsx"), rem = 16;
  assert.match(map, /const under = mobile && most > 0 && wide - 0\.5 \* rem - most < taken - SEARCH_GAP_REM \* rem;/);
  assert.match(map, /under \? "7\.2rem" : /); assert.match(map, /<AtlasControl alone over=\{under\}/);
  assert.match(streets, /marginRight: over \? 0 : BESIDE_BUTTONS/);
  // Over the advisor's button on a phone, not on it.
  const [, up, tall] = read("../main.jsx").match(/isMobile \? "([\d.]+)rem" : "3rem"[\s\S]*?height: isMobile \? "([\d.]+)rem"/).map(Number);
  assert.ok(7.2 >= up + tall, `${up} + ${tall}`);
  // Political and World are some 77 px wide: with Search beside four buttons there is no room for them at the foot at 360.
  const four = dockGeometry(4, DOCK_MOBILE_GAP_REM), search = (parseFloat(four.besideDockLeft) + 3.2) * rem;
  assert.ok(360 - 0.5 * rem - 77 < search && 390 - 0.5 * rem - 77 >= search, String(search));
});
