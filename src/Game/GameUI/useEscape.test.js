import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { opened, pressed } from "./useEscape.js";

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
  assert.match(css, /\.ohc-screen \{[^\n]*right: calc\(0\.5rem \+ var\(--oh-right-drawer-safe-offset, 0px\)\)/);
});
