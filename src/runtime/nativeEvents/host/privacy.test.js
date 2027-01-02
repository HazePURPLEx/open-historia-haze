// Integration (Agent 4): native event data never reaches the AI. Only these files may read world.nativeEvents: the
// native event modules themselves, the time skip's landing (gameplay.js), rewind (which restores it whole) and the
// multiplayer projection (which keeps it from other players). A new reader is a possible prompt leak: review it and
// the zero-growth comparison (scripts/demo/nativeEvents.sh) before adding it here.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
// (heirs/succession.js names the key among those it leaves untouched, and reads nothing of it.) Live time runs the same modules on the days it passes: liveDays.js turns them on in a world that has none yet, liveChain.js sees that a card has come, to stop there. Neither writes a request.
const ALLOWED = new Set(["Game/AI/gameplay.js", "runtime/rewind.js", "multiplayer/host/projection.js", "runtime/live/liveChain.js", "runtime/live/liveDays.js", "runtime/heirs/succession.js"]);

test("only the native event modules, the skip's landing, rewind and the projection read native event data", () => {
  const readers = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const rel = path.relative(SRC, full).split(path.sep).join("/");
      if (entry.isDirectory()) { if (rel !== "runtime/nativeEvents" && rel !== "Game/GameUI/nativeEvents") walk(full); continue; }
      if (!/\.(js|jsx|mjs)$/.test(entry.name) || /\.test\.(js|mjs)$/.test(entry.name)) continue;
      // The world key: `.nativeEvents` or a quoted "nativeEvents" (an import path like ./nativeEvents/ is not a read).
      if (/\.nativeEvents\b|["'`]nativeEvents["'`]/.test(fs.readFileSync(full, "utf8"))) readers.push(rel);
    }
  };
  walk(SRC);
  assert.deepEqual(readers.filter((rel) => !ALLOWED.has(rel)), []);
});
