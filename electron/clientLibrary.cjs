/*! Open Historia — the test app reads the client's scenarios © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The test app ("Open Historia Fate Test", electron/channel.cjs) is a separate application with a library of its own,
// and the owner wants his Fate scenarios in it without importing them ("it should connect to where my fate senarios
// are", HazePURPLEx, 2026-12-27). So each time it starts it looks in the installed client's library and brings in what
// is new or newer there.
//
// The client's folder is only ever read. The test version is ahead of the client, and a scenario or save it has
// written can come back from the client with fields missing, so the two never share a file: these are copies.
//
//   - a scenario the test app has not had yet is copied in;
//   - one that has changed in the client since is copied in again, unless it was edited in the test app too: an edited
//     one is never written over;
//   - one deleted in the test app stays deleted, and one deleted in the client stays in the test app.
//
// "Changed" is the scenario's own updatedAt, which every edit moves and playing does not (server/libraryStore.js
// writeScenarioMeta). What was brought in is kept in client-scenarios.json in the test app's folder. Games, settings
// and the AI connection are not brought in.
//
// Pure of Electron: the folders are handed in, so it runs in a test. Never throws.
const fs = require("node:fs");
const path = require("node:path");

const FOLLOW_MARKER = "client-scenarios.json";
const INCOMING_FOLDER = ".client-incoming";
const BUNDLED_MARKER = "bundled-scenarios.json";
const SCENARIO_MANIFEST = "scenario-manifest.json";

const readJson = (file, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
};
const writeJson = (file, value) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value, null, 2), "utf8");
};
const dataDirOf = (root) => path.join(root, "server", "data");

// When a scenario was last edited, or null when there is none to read (or the client is writing it this moment).
const editedAt = (dir) => {
  const meta = readJson(path.join(dir, "scenario.json"), null);
  return meta && typeof meta === "object" ? String(meta.updatedAt ?? "") : null;
};

// Every file's size and time, to tell whether the client wrote to a scenario while it was being copied.
const footprint = (dir) => fs.readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => {
    const file = path.join(entry.parentPath ?? entry.path, entry.name);
    const { size, mtimeMs } = fs.statSync(file);
    return `${path.relative(dir, file)}:${size}:${mtimeMs}`;
  })
  .sort()
  .join("\n");

// Copied whole beside the library first, then moved into place, so a start cut short never leaves half a scenario.
const bringIn = (source, target, incoming) => {
  fs.rmSync(incoming, { recursive: true, force: true });
  const before = footprint(source);
  fs.cpSync(source, incoming, { recursive: true });
  if (footprint(source) !== before) throw new Error("the client was writing to it; it is tried again at the next start");
  fs.rmSync(target, { recursive: true, force: true, maxRetries: 4, retryDelay: 100 });
  fs.mkdirSync(path.dirname(target), { recursive: true });
  // Windows refuses the move while anything (its virus scanner, most often) still reads a file just written.
  for (let tries = 0; tries < 5; tries += 1) {
    try {
      fs.renameSync(incoming, target);
      return;
    } catch {
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
    }
  }
  fs.cpSync(incoming, target, { recursive: true });
};

// { found, added, updated, kept, failed }: whether there is a client library, and the scenario ids it did each with.
function followClientScenarios({ clientRoot, userRoot } = {}) {
  const done = { found: false, added: [], updated: [], kept: [], failed: [] };
  if (!clientRoot || !userRoot || path.resolve(clientRoot) === path.resolve(userRoot)) return done;
  const from = dataDirOf(clientRoot);
  const to = dataDirOf(userRoot);
  let ids;
  try {
    ids = fs.readdirSync(path.join(from, "scenarios"), { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
      .map((entry) => entry.name);
  } catch {
    return done; // no client on this computer
  }
  done.found = true;
  const markerPath = path.join(userRoot, FOLLOW_MARKER);
  const marker = readJson(markerPath, {});
  const incomingRoot = path.join(userRoot, INCOMING_FOLDER);
  for (const id of ids) {
    const source = path.join(from, "scenarios", id);
    const target = path.join(to, "scenarios", id);
    try {
      const theirs = editedAt(source);
      const had = Object.hasOwn(marker, id);
      if (theirs === null || (had && marker[id] === theirs)) continue;
      const exists = fs.existsSync(target);
      if (exists ? !had || editedAt(target) !== marker[id] : had) {
        done.kept.push(id);
        continue;
      }
      bringIn(source, target, path.join(incomingRoot, id));
      marker[id] = theirs;
      done[exists ? "updated" : "added"].push(id);
    } catch (error) {
      done.failed.push(`${id}: ${error.message}`);
    }
  }
  try {
    fs.rmSync(incomingRoot, { recursive: true, force: true });
    if (done.added.length || done.updated.length) {
      writeJson(markerPath, marker);
      // What the client recorded of the scenarios that ship with the game (server/bundledScenarios.js): without it the
      // copy would pass for one the player made, and the game's own would be put beside it a second time.
      const bundledPath = path.join(to, BUNDLED_MARKER);
      const theirs = readJson(path.join(from, BUNDLED_MARKER), {});
      const ours = readJson(bundledPath, {});
      const missing = done.added.filter((id) => Object.hasOwn(theirs, id) && !Object.hasOwn(ours, id));
      if (missing.length) writeJson(bundledPath, { ...ours, ...Object.fromEntries(missing.map((id) => [id, theirs[id]])) });
    }
    // The first start: the client's order, and the scenario it has selected.
    const manifestPath = path.join(to, SCENARIO_MANIFEST);
    const manifest = readJson(path.join(from, SCENARIO_MANIFEST), null);
    if (done.added.length && manifest && !fs.existsSync(manifestPath)) writeJson(manifestPath, manifest);
  } catch (error) {
    done.failed.push(error.message);
  }
  return done;
}

// The map files the client has already downloaded (some 150 MB), so the test app's first start needs no download.
// `files`: [{ source, target, bytes }]. Only a file of the right size is taken; main.cjs verifyMapData checks what is
// in it afterwards. Copied, not shared: the test version may move to a newer map than the client's.
function borrowClientMap(files = []) {
  let copied = 0;
  for (const { source, target, bytes } of files) {
    const sizeOf = (file) => {
      try {
        return fs.statSync(file).size;
      } catch {
        return -1;
      }
    };
    if (sizeOf(target) === bytes || sizeOf(source) !== bytes) continue;
    const part = `${target}.part`;
    try {
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(source, part);
      fs.renameSync(part, target);
      copied += 1;
    } catch {
      fs.rmSync(part, { force: true }); // the setup screen downloads it instead
    }
  }
  return copied;
}

module.exports = { FOLLOW_MARKER, borrowClientMap, followClientScenarios };
