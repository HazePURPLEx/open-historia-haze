import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { TABS, WINDOWS } from "../characterTabs.js";
import { TABS as PEOPLE } from "../people/model.js";
import { LOVE_TABS, OWN_PAGES, lastPage, leftOn, ownOpen, ownPageOf } from "./ownPages.js";

test("every page with a button of its own is still one its old window has, by the same name", () => {
  const fate = OWN_PAGES.find(({ key }) => key === "fate"), sheet = WINDOWS.you[1].filter(([key]) => fate.pages.includes(key));
  assert.deepEqual(fate.pages, ["powers", "mirrors", "ledgers", "legend"]);
  assert.deepEqual([...fate.tabs].sort(), sheet.flatMap(([, , tabs]) => tabs).sort());
  for (const tab of fate.tabs) assert.ok(TABS.some(([key]) => key === tab), tab);
  // (Its settings are a part of the People window's own, and have no page there.)
  for (const [key, name] of LOVE_TABS.filter(([each]) => each !== "records")) assert.deepEqual(PEOPLE.find(([each]) => each === key), [key, name]);
});

test("a link's page is told from the rest of its window", () => {
  assert.equal(ownPageOf("you", "hers-paragon").key, "fate");
  assert.equal(ownPageOf("you", "shadow").key, "fate");
  assert.equal(ownPageOf("people", "tree").key, "love");
  for (const [panel, tab] of [["you", "overview"], ["you", "properties"], ["people", "circle"], ["people", "settings"], ["business", "home"]]) assert.equal(ownPageOf(panel, tab), null, `${panel} ${tab}`);
});

test("You and People open on what is theirs, whatever page of its own was open last", () => {
  assert.equal(lastPage("people"), "circle");
  leftOn("you", "work"); leftOn("you", "powers"); leftOn("people", "know"); leftOn("people", "bedroom");
  assert.deepEqual([lastPage("you"), lastPage("people")], ["work", "know"]);
});

test("the tiles of the main screen have Fate and Love life once each, after Business, and the whole list has his ships", async () => {
  assert.deepEqual(OWN_PAGES.map(({ name }) => name), ["Fate", "Love life"]);
  const menu = await readFile(new URL("./Menu.jsx", import.meta.url), "utf8"), tiles = await readFile(new URL("../main/Tiles.jsx", import.meta.url), "utf8"), phone = await readFile(new URL("../chat.jsx", import.meta.url), "utf8");
  assert.ok(tiles.indexOf("PAGES.map") < tiles.lastIndexOf("OWN_PAGES.map"));
  assert.equal(tiles.match(/OWN_PAGES\.map/g).length, 1);
  assert.equal(menu.match(/"Ships"/g).length, 1); assert.match(menu, /\["ship", "Ships", \{ place: "fleets" \}, "fleets"\]/);
  assert.match(phone, /\["Business", "business"\]\][\s\S]{0,400}OWN_PAGES\.map[\s\S]{0,300}name="Ships"/);
});

test("the one that is open is the one he is at, and only while its window is", () => {
  assert.equal(ownOpen("people", { screen: "people", tab: "memories" }).key, "love");
  assert.equal(ownOpen("people", { screen: "people", tab: "circle" }), null);
  assert.equal(ownOpen("you", { screen: "people", tab: "memories" }), null);
  assert.equal(ownOpen(null, { screen: "people", tab: "memories" }), null);
});
