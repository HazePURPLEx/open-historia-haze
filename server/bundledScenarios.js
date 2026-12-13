/*! Open Historia — scenarios that ship with the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Fate ships with the game ("can you transfer fate onto the build by default", HazePURPLEx, 2026-12-13). Each folder
// under server/seed/bundled is a scenario as an export zip holds it, unpacked: its scenario.json and the assets/ it
// points to. On start the server brings each into the library:
//   - on a first run (never seeded here, and not in the library) it is imported and selected, so it is the scenario
//     the game opens on;
//   - when the game updates and the bundled copy changed, the library's copy is updated from it in place (as the
//     community hub's Update button does), so an installed game gets the new version with the next update;
//   - one the player deleted after it was seeded stays deleted.
// Which revision of each was last brought in is kept in the data directory, in bundled-scenarios.json.
//
// Never throws: a scenario that cannot be read or imported is logged and skipped, and the game starts without it.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import url from "node:url";

const SERVER_DIR = path.dirname(url.fileURLToPath(import.meta.url));
export const BUNDLED_SEED_ROOT = path.join(SERVER_DIR, "seed", "bundled");
const MARKER = "bundled-scenarios.json";

const readJson = (file, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf-8"));
  } catch {
    return fallback;
  }
};

// The bundle with its lifted assets put back from the folder, exactly as an import of the zip puts them back
// (src/runtime/bundleFiles.js restoreBundleFiles, which the installed app does not carry, so it is done here the same
// way). A missing file is left as a default slot. Paths never leave the folder.
const restoreFromFolder = (bundle, dir) => {
  const root = path.resolve(dir);
  const assets = {};
  for (const [key, descriptor] of Object.entries(bundle?.assets ?? {})) {
    if (descriptor?.mode !== "file" || !descriptor.file) {
      assets[key] = descriptor;
      continue;
    }
    const { file, format, ...rest } = descriptor;
    const full = path.resolve(root, String(file));
    if (!full.startsWith(root + path.sep) || !fs.existsSync(full)) {
      assets[key] = { ...rest, mode: "default" };
    } else if (format === "base64") {
      assets[key] = { ...rest, data: fs.readFileSync(full).toString("base64"), encoding: "base64", mode: "embedded" };
    } else if (format === "text") {
      assets[key] = { ...rest, data: fs.readFileSync(full, "utf-8"), mode: "embedded" };
    } else {
      assets[key] = { ...rest, data: JSON.parse(fs.readFileSync(full, "utf-8")), mode: "embedded" };
    }
  }
  return { ...bundle, assets };
};

// A bundled scenario's revision: what its files hold, so any change to them is a new one.
const revisionOf = (dir, bundle) => {
  const hash = crypto.createHash("sha256").update(fs.readFileSync(path.join(dir, "scenario.json")));
  for (const descriptor of Object.values(bundle?.assets ?? {})) {
    if (descriptor?.mode === "file" && descriptor.file && fs.existsSync(path.join(dir, descriptor.file))) hash.update(fs.readFileSync(path.join(dir, descriptor.file)));
  }
  return hash.digest("hex").slice(0, 16);
};

// Brings every bundled scenario into the library as described above. `store`: the library's importScenarioBundle,
// updateScenarioFromBundle and a scenarioExists(id). Returns what it did, one line each.
export const seedBundledScenarios = async ({ store, dataDir, seedRoot = BUNDLED_SEED_ROOT, log = console } = {}) => {
  const done = [];
  if (!store || !dataDir || !fs.existsSync(seedRoot)) return done;
  const markerPath = path.join(dataDir, MARKER);
  const marker = readJson(markerPath, {});
  let changed = false;
  for (const name of fs.readdirSync(seedRoot).sort()) {
    const dir = path.join(seedRoot, name);
    try {
      if (!fs.statSync(dir).isDirectory() || !fs.existsSync(path.join(dir, "scenario.json"))) continue;
      const raw = readJson(path.join(dir, "scenario.json"), null);
      const id = raw?.scenario?.id;
      if (!id) continue;
      const revision = revisionOf(dir, raw);
      if (marker[id] === revision) continue;
      const exists = store.scenarioExists(id);
      // Seeded before and deleted by the player since: it stays deleted.
      if (!exists && marker[id]) continue;
      const bundle = restoreFromFolder(raw, dir);
      if (exists) {
        store.updateScenarioFromBundle(id, bundle);
        done.push(`updated ${id}`);
      } else {
        store.importScenarioBundle(bundle, { setSelected: true });
        done.push(`added ${id}`);
      }
      marker[id] = revision;
      changed = true;
    } catch (error) {
      log.warn?.(`[bundled scenarios] ${name}: ${error.message}`);
    }
  }
  if (changed) {
    try {
      fs.writeFileSync(markerPath, JSON.stringify(marker, null, 2), "utf-8");
    } catch (error) {
      log.warn?.(`[bundled scenarios] could not record what was seeded: ${error.message}`);
    }
  }
  return done;
};
