import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { opened, pressed, somethingOpen } from "./useEscape.js";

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

test("the map leaves the key to what stands open over it, so one press closes one thing", () => {
  assert.equal(somethingOpen(), false);
  const off = opened(() => off()); assert.equal(somethingOpen(), true); pressed(key()); assert.equal(somethingOpen(), false);
  assert.match(readFileSync(new URL("../PoliticalMap/PoliticalMap.jsx", import.meta.url), "utf8"), /event\.key === "Escape" && !event\.defaultPrevented && !somethingOpen\(\)/);
});
