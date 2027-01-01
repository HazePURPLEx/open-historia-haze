import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { escapeTaken, opened, openedBeside, pressed, pressedBeside } from "./useEscape.js";

const key = (more = {}) => ({ key: "Escape", target: null, preventDefault() { this.defaultPrevented = true; }, ...more });
test("Escape closes the window opened last, then the one under it, and nothing while he types", () => {
  const shut = [], offA = opened(() => { shut.push("power"); offA(); }), offB = opened(() => { shut.push("designer"); offB(); });
  const box = { closest: (what) => (what.includes("textarea") ? {} : null) };
  assert.equal(pressed(key({ target: box })), false);
  assert.equal(pressed(key({ isComposing: true })), false);
  assert.equal(pressed(key({ key: "Enter" })), false);
  assert.equal(pressed(key()), true); assert.equal(pressed(key()), true); assert.equal(pressed(key()), false);
  assert.deepEqual(shut, ["designer", "power"]);
});

test("the big windows make room for the Advisor when he opens it beside them", () => {
  const css = readFileSync(new URL("./characterScreen.jsx", import.meta.url), "utf8");
  assert.match(css, /\.ohc-screen \{[^\n]*right: calc\(0\.5rem \+ var\(--oh-right-drawer-safe-offset, 0px\) - var\(--moved-x, 0px\)\)/);
});

test("what opens over a window keeps Escape to itself: the scene maker, a scene's start and the night (B-493)", () => {
  const shut = [], under = opened(() => { shut.push("the window"); }), over = opened(() => {});
  assert.equal(pressed(key()), true); assert.deepEqual(shut, []); over(); assert.equal(pressed(key()), true); assert.deepEqual(shut, ["the window"]); under();
  const of = (file, name) => { const text = readFileSync(new URL(file, import.meta.url), "utf8"), at = text.indexOf(`export const ${name} = (`); assert.ok(at > 0, name); return text.slice(at, at + 1500); };
  for (const [file, name] of [["./sceneEnding.jsx", "SceneEnding"], ["./sceneStage.jsx", "SceneMakerWindow"], ["./scene.jsx", "SceneScreen"], ["./scene.jsx", "SceneStart"]]) assert.match(of(file, name), /useEscape\(/, name);
});

test("Escape on a window over the map closes the window alone: the map keeps its country and its colouring", () => {
  assert.equal(escapeTaken(), false);
  const off = opened(() => off()); assert.equal(escapeTaken(), true); assert.equal(pressed(key()), true); assert.equal(escapeTaken(), false);
  assert.match(readFileSync(new URL("../PoliticalMap/PoliticalMap.jsx", import.meta.url), "utf8"), /event\.key === "Escape" && !event\.defaultPrevented && !escapeTaken\(\)/);
});

test("Events, beside the map, closes by Escape once no window and nothing on the map is left to close", () => {
  let closed = 0; const body = {}, page = (busy) => ({ body, querySelector: () => (busy ? {} : null) }), key = () => ({ key: "Escape", target: body, preventDefault() { this.defaultPrevented = true; } });
  const shut = openedBeside(() => { closed += 1; });
  const window2 = opened(() => {}); assert.equal(pressedBeside(key(), page(false)), false); window2();
  assert.equal(pressedBeside(key(), page(true)), false);
  assert.equal(pressedBeside({ ...key(), target: { closest: (what) => (what.startsWith("input") ? {} : null) } }, page(false)), false);
  assert.equal(closed, 0); assert.equal(pressedBeside(key(), page(false)), true); assert.equal(closed, 1);
  // From a button of the bars too, where the focus is once its window has closed; from anywhere else it isn't theirs.
  const on = (where) => ({ ...key(), target: { closest: (what) => (what.includes(where) ? {} : null) } });
  assert.equal(pressedBeside(on(".oh-menu"), page(false)), true); assert.equal(pressedBeside(on(".oh-another"), page(false)), false);
  shut(); assert.equal(pressedBeside(key(), page(false)), false);
});

test("the map of space lies under what he plays and every window, also where it comes back after them, from the maps of the Earth", () => {
  const heard = [], played = opened(() => heard.push("his ship")), map = opened(() => heard.push("the map"), true);
  assert.equal(pressed(key()), true); assert.deepEqual(heard, ["his ship"]); played(); assert.equal(pressed(key()), true); assert.deepEqual(heard, ["his ship", "the map"]); map();
  assert.match(readFileSync(new URL("../Space/SpaceMap.jsx", import.meta.url), "utf8"), /\}, !asleep, true\);/);
});
