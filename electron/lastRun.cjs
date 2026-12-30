/*! Open Historia — how the last run of the app ended © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// When the whole app ends at once there is nobody left to write it down: a
// player's window vanished (2026-12-30), and his log went straight from the
// last thing he did to the next start. So while the app runs a small file lies
// beside the log, written again every half minute, and it is taken away when
// the app closes properly. A start that still finds it says in the log that the
// last run did not close, when it was last seen, what the game was doing and
// how much memory was in use. A proper close is a line of its own, so that the
// two can be told apart.
//
// `doing` is what the page says (src/runtime/freezeLog.js): words from the
// code, never a name or text of the player's game.

const fs = require("node:fs");
const path = require("node:path");

const BEAT_MS = 30_000;

const createLastRun = ({ file, log, memory = () => ({}), askPage = async () => "", build = "", now = () => new Date() }) => {
  const run = { started: now().toISOString(), build };
  let timer = null;
  let ended = false;
  let asking = false;

  const write = () => {
    if (ended) return;
    try {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify({ ...run, seen: now().toISOString(), memory: memory() }), "utf8");
    } catch {
      // Never in the game's way.
    }
  };

  // The page is asked without waiting for it: one that hangs doesn't answer,
  // and `answered` then stays where it was, which is worth knowing too.
  const beat = async () => {
    write();
    if (asking) return;
    asking = true;
    try {
      const doing = await askPage();
      run.doing = String(doing || "").slice(0, 200);
      run.answered = now().toISOString();
      write();
    } catch {
      // No page just now.
    } finally {
      asking = false;
    }
  };

  const begin = () => {
    let last = null;
    try {
      last = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch {
      // It closed properly, or this is the first start.
    }
    if (last && typeof last === "object") {
      log("error", "app.vanished", `The last run did not close properly: the whole app ended at once. It was last seen at ${last.seen || "an unknown time"}.`, last);
    }
    write();
    timer = setInterval(beat, BEAT_MS);
    timer.unref?.();
  };

  // Called from every way out; the first one counts.
  const end = (why) => {
    if (ended) return;
    ended = true;
    clearInterval(timer);
    try {
      fs.rmSync(file, { force: true });
    } catch {
      // The next start then says too much, rather than nothing.
    }
    log("info", "app.closed", why);
  };

  return { begin, beat, end };
};

// Megabytes in use, by kind of process ("Tab" is the game's page), and what the
// computer has left.
const memoryInUse = (metrics, freeBytes) => {
  const used = {};
  for (const { type, memory } of metrics) used[type] = (used[type] || 0) + Math.round((memory?.workingSetSize || 0) / 1024);
  return { ...used, free: Math.round(freeBytes / 1024 / 1024) };
};

module.exports = { BEAT_MS, createLastRun, memoryInUse };
