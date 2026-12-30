import assert from "node:assert/strict";
import test from "node:test";
import { TABS, WINDOWS } from "../characterTabs.js";
import { TABS as PEOPLE } from "../people/model.js";
import { LOVE_TABS, OWN_PAGES, lastPage, leftOn, ownOpen, ownPageOf } from "./ownPages.js";

test("every page with a button of its own is still one its old window has, by the same name", () => {
  const sheet = WINDOWS.you[1];
  for (const one of OWN_PAGES.filter(({ panel }) => panel === "you")) {
    const [, name, tabs] = sheet.find(([key]) => key === one.key);
    assert.deepEqual([one.name, one.tabs], [name, tabs]);
    for (const tab of tabs) assert.ok(TABS.some(([key]) => key === tab), tab);
  }
  // (Its settings are a part of the People window's own, and have no page there.)
  for (const [key, name] of LOVE_TABS.filter(([each]) => each !== "records")) assert.deepEqual(PEOPLE.find(([each]) => each === key), [key, name]);
});

test("a link's page is told from the rest of its window", () => {
  assert.equal(ownPageOf("you", "hers-paragon").key, "mirrors");
  assert.equal(ownPageOf("you", "shadow").key, "ledgers");
  assert.equal(ownPageOf("people", "tree").key, "love");
  for (const [panel, tab] of [["you", "overview"], ["you", "properties"], ["people", "circle"], ["people", "settings"], ["business", "home"]]) assert.equal(ownPageOf(panel, tab), null, `${panel} ${tab}`);
});

test("You and People open on what is theirs, whatever page of its own was open last", () => {
  assert.equal(lastPage("people"), "circle");
  leftOn("you", "work"); leftOn("you", "powers"); leftOn("people", "know"); leftOn("people", "bedroom");
  assert.deepEqual([lastPage("you"), lastPage("people")], ["work", "know"]);
});

test("the Mirrors have a button only in a game that has them", () => {
  const { there } = OWN_PAGES.find(({ key }) => key === "mirrors");
  assert.equal(there({ household: { mirrors: [] } }), false);
  assert.equal(there({ household: { mirrors: [{ name: "A" }] } }), true);
  assert.equal(there(null), false);
});

test("the one that is open is the one he is at, and only while its window is", () => {
  assert.equal(ownOpen("people", { screen: "people", tab: "memories" }).key, "love");
  assert.equal(ownOpen("people", { screen: "people", tab: "circle" }), null);
  assert.equal(ownOpen("you", { screen: "people", tab: "memories" }), null);
  assert.equal(ownOpen(null, { screen: "people", tab: "memories" }), null);
});
