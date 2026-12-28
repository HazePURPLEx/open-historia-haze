/*! Open Historia — scenarios that ship with the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Fate and Fate: Rise to Power ("in the game's own list", yes, HazePURPLEx, 2026-12-27) ship with the game ("can you transfer fate onto the build by default", HazePURPLEx, 2026-12-13). Each folder
// under server/seed/bundled is a scenario as an export zip holds it, unpacked: its scenario.json and the assets/ it
// points to. On start the server brings each into the library:
//   - on a first run (never seeded here, and not in the library) it is imported and selected, so it is the scenario
//     the game opens on;
//   - when the game updates and the bundled copy changed, the library's copy is updated from it in place (as the
//     community hub's Update button does), so an installed game gets the new version with the next update, but only
//     while the library's copy is still exactly what this brought in;
//   - one the player has edited since (its rules, map, anything), or one that was in the library before this ever
//     brought it in, is the player's and is never written over: the new version comes in beside it, as
//     "<name> (latest version)", and is kept up to date in its own right while the player leaves it as it is
//     ("Fate's automatic update can overwrite your own edits", review, HazePURPLEx, 2026-12-13);
//   - one the player had brought in himself that is this very version is left alone, and no second one comes in;
//   - one the player deleted after it was seeded stays deleted, the latest-version copy too.
// One that is on our Community page too says so in a community.json beside its scenario.json, which
// scripts/community/build-index.mjs writes: the link a copy imported from that page would carry (hubProvenance.js
// hubOrigin). The library's copy is given it, so the page knows the player has the scenario and offers to play it, and
// an Update from there replaces this copy instead of adding a second. Such a copy, unedited, is still the game's to
// update, and is left alone while it is the newer of the two.
//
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

// What a library copy holds, to tell whether the player has changed it since it was brought in: its export, without
// the stamps an export or a save puts on it. Two equal stamps are the same scenario; when they differ, or one cannot
// be had, the copy counts as the player's.
const STAMP_IGNORED = new Set(["exportedAt", "updatedAt", "createdAt", "lastPlayedAt", "lastOpenedAt", "cacheToken", "usageCount"]);
const stripStamps = (value) => {
  if (Array.isArray(value)) return value.map(stripStamps);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.keys(value).sort().filter((key) => !STAMP_IGNORED.has(key)).map((key) => [key, stripStamps(value[key])]));
};
export const libraryStampOf = (store, id) => {
  try {
    const bundle = store.exportScenarioBundle?.(id);
    return bundle ? crypto.createHash("sha256").update(JSON.stringify(stripStamps(bundle))).digest("hex").slice(0, 24) : "";
  } catch {
    return "";
  }
};
// Whether the library's copy already holds all this version does: the player had imported the same file before the game shipped it.
const NOT_KEPT = new Set([...STAMP_IGNORED, "license"]);
const holds = (copy, wanted) => {
  if (!wanted || typeof wanted !== "object") return copy === wanted;
  if (!copy || typeof copy !== "object" || Array.isArray(copy) !== Array.isArray(wanted) || (Array.isArray(wanted) && copy.length !== wanted.length)) return false;
  return Object.keys(wanted).every((key) => NOT_KEPT.has(key) || holds(copy[key], wanted[key]));
};
const alreadyHas = (store, id, bundle) => {
  try { return holds(store.exportScenarioBundle?.(id), JSON.parse(JSON.stringify(bundle))); } catch { return false; }
};
// What was recorded for a scenario: { revision, stamp }; a record from before stamps were kept is its revision alone.
const recordOf = (value) => (typeof value === "string" ? { revision: value, stamp: "" } : value && typeof value === "object" ? { revision: String(value.revision || ""), stamp: String(value.stamp || "") } : null);
// Whether a copy in the library is one that ships with the game, as it was brought in: every machine with the game has it (BUGS.md B-588).
export const isAsShipped = ({ store, dataDir }, id) => { const stamp = recordOf(readJson(path.join(dataDir, MARKER), {})[id])?.stamp; return Boolean(stamp) && libraryStampOf(store, id) === stamp; };
export const LATEST_SUFFIX = "-latest";
const COMMUNITY_POST = "community.json";

// Brings every bundled scenario into the library as described above. `store`: the library's importScenarioBundle,
// updateScenarioFromBundle, exportScenarioBundle, a scenarioExists(id), and scenarioHubOrigin and linkScenarioToPost for
// a scenario with a community.json. Returns what it did, one line each.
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
      const record = recordOf(marker[id]);
      const latestId = `${id}${LATEST_SUFFIX}`;
      const post = readJson(path.join(dir, COMMUNITY_POST), null);
      // What is recorded of a copy, with the post's file it was linked to.
      const mark = (copyId, stamp) => { marker[copyId] = { revision, stamp, ...(post ? { post: post.bundleUrl } : {}) }; };
      const link = (copyId) => { if (post) store.linkScenarioToPost(copyId, post); };
      if (record?.revision === revision) {
        // Brought in before it was on the Community page: linked now, while it is as it was brought in.
        for (const copyId of post ? [id, latestId] : []) {
          const copy = recordOf(marker[copyId]);
          if (copy?.revision !== revision || !copy.stamp || marker[copyId].post === post.bundleUrl || !store.scenarioExists(copyId)) continue;
          if (libraryStampOf(store, copyId) === copy.stamp) link(copyId);
          mark(copyId, copy.stamp);
          changed = true;
        }
        continue;
      }
      const exists = store.scenarioExists(id);
      // Seeded before and deleted by the player since: it stays deleted.
      if (!exists && record) continue;
      const bundle = restoreFromFolder(raw, dir);
      if (!exists) {
        store.importScenarioBundle(bundle, { setSelected: true });
        link(id);
        mark(id, libraryStampOf(store, id));
        done.push(`added ${id}`);
        changed = true;
        continue;
      }
      // Brought in here, and since then updated from the Community page: that file, unless this one is newer.
      const origin = post && record?.stamp ? store.scenarioHubOrigin(id) : null;
      const fromPage = Boolean(origin) && origin.postId === post.postId && !origin.editedAt;
      if (fromPage && (origin.bundleUrl === post.bundleUrl || Date.parse(origin.fileAt) > Date.parse(post.fileAt))) {
        mark(id, record.stamp);
        changed = true;
        continue;
      }
      // Still exactly as it was brought in: updated in place.
      const stamp = libraryStampOf(store, id);
      if (fromPage || (record?.stamp && stamp && record.stamp === stamp)) {
        store.updateScenarioFromBundle(id, bundle);
        link(id);
        mark(id, libraryStampOf(store, id));
        done.push(`updated ${id}`);
        changed = true;
        continue;
      }
      // The player's, and this very version: nothing to bring in. (It stays the player's: no stamp.)
      if (!record && alreadyHas(store, id, bundle)) {
        if (post && !store.scenarioHubOrigin(id)) link(id);
        mark(id, "");
        changed = true;
        continue;
      }
      // The player's: left as it is, and the new version brought in beside it.
      const latestRecord = recordOf(marker[latestId]);
      const latestExists = store.scenarioExists(latestId);
      const latestBundle = { ...bundle, scenario: { ...bundle.scenario, id: latestId, name: `${bundle.scenario?.name || id} (latest version)` } };
      mark(id, record?.stamp || "");
      changed = true;
      if (!latestExists && latestRecord) {
        done.push(`kept your ${id}; its latest version was deleted, so it is not brought back`);
        continue;
      }
      if (!latestExists) {
        store.importScenarioBundle(latestBundle, { setSelected: false });
        link(latestId);
        mark(latestId, libraryStampOf(store, latestId));
        done.push(`kept your ${id}; added ${latestId}`);
        continue;
      }
      const latestStamp = libraryStampOf(store, latestId);
      if (latestRecord?.stamp && latestStamp && latestRecord.stamp === latestStamp) {
        store.updateScenarioFromBundle(latestId, latestBundle);
        link(latestId);
        mark(latestId, libraryStampOf(store, latestId));
        done.push(`kept your ${id}; updated ${latestId}`);
      } else {
        done.push(`kept your ${id} and your edited ${latestId}; the new version was not brought in`);
      }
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
