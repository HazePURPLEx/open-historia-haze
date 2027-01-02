// Every page of the game has a guard of its own (PageGuard.jsx): one that faults closes, and the game goes on.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("each page fetched when it is opened lies in a guard", () => {
  const main = read("../Game/GameUI/main.jsx");
  for (const page of [...main.matchAll(/const (Lazy\w+) = lazy\(/g)].map((found) => found[1])) {
    const before = main.slice(0, main.indexOf(`<${page}`)), guard = Math.max(before.lastIndexOf("<Page name="), before.lastIndexOf("<PageGuard name=")), end = Math.max(before.lastIndexOf("</Page>"), before.lastIndexOf("</PageGuard>"));
    assert.ok(guard > end, `${page} has no guard round it`);
  }
  assert.match(read("../App.jsx"), /<PageGuard name="The world map"[\s\S]{0,120}<WorldMap/);
  assert.match(read("../Game/Space/SpaceHost.jsx"), /<PageGuard name="Space" onClose=[\s\S]{0,40}<Suspense fallback=\{null\}><SpaceMap/);
  assert.match(read("../Game/GameUI/chat.jsx"), /const windows = <PageGuard key=\{activePanel/);
});
