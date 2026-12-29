/*! Open Historia — the interface size: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/interfaceSize.test.js
import assert from "node:assert/strict";
import test from "node:test";
import { interfaceSizePlugin, isScaledFile, pxToRem, scaleScript, scaleSheet, withFloor } from "../../scripts/interface-size.mjs";
import { INTERFACE_SIZES, rootStyleAt, sized, soundInterfaceSize } from "./interfaceSize.js";

test("there are four sizes, and anything else is 100%", () => {
  assert.deepEqual([...INTERFACE_SIZES], [80, 90, 100, 110]);
  for (const bad of ["", null, undefined, "x", 0, 75, 200]) assert.equal(soundInterfaceSize(bad), 100);
  assert.equal(soundInterfaceSize("80"), 80);
});

test("100% is 14 pixels where a rule says 16, in a browser and in the desktop app, and the whole of it on a phone", () => {
  for (const zoomed of [false, true]) assert.equal(rootStyleAt(100, zoomed)["font-size"], "87.5%");
  assert.deepEqual(Object.values(rootStyleAt(100, false, 1)), ["", "", ""]);
  assert.equal(rootStyleAt(110)["font-size"], "96.25%");
  assert.equal(rootStyleAt(110, false, 1)["font-size"], "110%");
});

test("small letters keep a size that can be read, in a browser and in the window's own zoom", () => {
  const usual = rootStyleAt(100), browser = rootStyleAt(80), windowed = rootStyleAt(80, true);
  // Those drawn smaller than the least stay as they are drawn, and no others come under it.
  assert.deepEqual([usual["--oh-letters-keep"], usual["--oh-letters-least"]], ["1.1429", "11.5px"]);
  assert.deepEqual([browser["font-size"], browser["--oh-letters-keep"], browser["--oh-letters-least"]], ["70%", "1.4286", "10.5px"]);
  // The window's zoom scales by itself: the root's letters are the usual ones, or the two would add up.
  assert.equal(windowed["font-size"], "87.5%");
  assert.equal(parseFloat(windowed["--oh-letters-least"]) * 0.8 >= 10.49, true);
  // Smaller still, which only the keys reach: they shrink with the rest from there.
  assert.equal(rootStyleAt(60, true)["--oh-letters-keep"], "1.4286");
  // At a size where they come out larger than drawn there is nothing to keep.
  assert.equal(rootStyleAt(125, true)["--oh-letters-keep"], "");
});

test("without a page, a worked-out length is what it is at 100%", () => assert.equal(sized(400), 400));

test("px becomes the same length in rem, and a hairline stays", () => {
  assert.equal(pxToRem("12px"), "0.75rem");
  assert.equal(pxToRem("1px solid red"), "1px solid red");
  assert.equal(pxToRem("0 8px 24px -4px rgba(0,0,0,0.4)"), "0 0.5rem 1.5rem -0.25rem rgba(0,0,0,0.4)");
  assert.equal(pxToRem('url("a-12px.png") 10px'), 'url("a-12px.png") 0.625rem');
  assert.equal(withFloor("0.6rem"), "calc(0.6rem * var(--oh-letters-keep, 1))");
  assert.equal(withFloor("0.72rem"), "max(0.72rem, var(--oh-letters-least, 0px))");
  assert.equal(withFloor("1rem"), "1rem");
  assert.equal(withFloor("clamp(1rem, 2vw, 2rem)"), "clamp(1rem, 2vw, 2rem)");
});

test("a stylesheet's declarations follow, its media queries and the names on the space map don't", () => {
  assert.equal(scaleSheet("@media (max-width: 760px) { .a { padding: 8px; } }"), "@media (max-width: 760px) { .a { padding: 0.5rem; } }");
  assert.equal(scaleSheet(".a { font: 600 16px/1.3 Figtree; }"), ".a { font: 600 1rem/1.3 Figtree; }");
  assert.equal(scaleSheet(".oh-zoom-names span { padding: 8px; }"), ".oh-zoom-names span { padding: 8px; }");
});

test("styles written in a script follow", () => {
  assert.equal(scaleScript('const a = <div style={{ width: 200, zIndex: 40, opacity: 5, padding: wide ? 12 : "8px 16px" }} />;'),
    'const a = <div style={{ width: "12.5rem", zIndex: 40, opacity: 5, padding: wide ? "0.75rem" : "0.5rem 1rem" }} />;');
  assert.equal(scaleScript('const card = { borderRadius: 8, cursor: "pointer", height: 32 };'), 'const card = { borderRadius: "0.5rem", cursor: "pointer", height: "2rem" };');
  assert.equal(scaleScript('const css = `.a{padding:8px;left:${x}px}@media (max-width:760px){.a{gap:16px}}`;'), 'const css = `.a{padding:0.5rem;left:${x}px}@media (max-width:760px){.a{gap:1rem}}`;');
  assert.equal(scaleScript('box.style.cssText = "position:fixed;top:16px;";'), 'box.style.cssText = "position:fixed;top:1rem;";');
});

test("what is not a style is left as it is", () => {
  for (const code of [
    'g.font = "600 12px Figtree";',
    "const box = { width: 300, height: 200 };",
    "map.fitBounds(bounds, { padding: 80 });",
    'const watch = new IntersectionObserver(see, { rootMargin: "200px" });',
    'const QUERY = "(max-width: 700px)";',
    "const a = <canvas width={300} />;",
    "const a = <div style={{ left: `${x}px` }} />;",
  ]) assert.equal(scaleScript(code), code);
});

test("the build reads the game's own files, not its tests or anybody else's", () => {
  assert.equal(isScaledFile("/x/src/Game/GameUI/a.jsx"), true);
  assert.equal(isScaledFile("/x/src/styles.css"), true);
  for (const id of ["/x/node_modules/b/src/a.css", "/x/src/a.test.js", "/x/src/a.css?raw", "/x/src/a.png"]) assert.equal(isScaledFile(id), false);
  assert.equal(interfaceSizePlugin().enforce, "pre");
});
