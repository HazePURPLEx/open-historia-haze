/*! Open Historia — the renamed app's first start © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The stable app ships as "Open Historia Fate" (electron/channel.cjs STABLE_APP_NAME), so its profile, and with it the
// library (saves, scenarios, settings) and the downloaded map, moved to a new folder of that name. Opened after the
// rename, a player's games looked gone ("The desktop app now uses a new saves folder", review, HazePURPLEx,
// 2026-12-13). On the renamed app's first start, a library left under the old names is COPIED into its own folder,
// once, and the map with it: the old folder is never changed or removed (an installed Open Historia beside it keeps
// its own), and a folder that already has games or scenarios is never written to. A file in the user's profile records
// that it was done, so it happens once.
//
// Pure of Electron: the folders are handed in, so it runs in a test.
const fs = require("fs");
const path = require("path");

// Where the stable app kept its profile before the rename: the packaged app's productName, and an unpackaged run's
// package name.
const OLD_PROFILE_NAMES = Object.freeze(["Open Historia", "open-historia"]);
const CARRY_OVER_MARKER = "carried-over.json";

const hasEntries = (dir) => {
  try {
    return fs.readdirSync(dir).length > 0;
  } catch {
    return false;
  }
};
// A library worth carrying: a data folder with a game or a scenario in it.
const hasLibrary = (dataDir) => hasEntries(path.join(dataDir, "games")) || hasEntries(path.join(dataDir, "scenarios"));

// { from, copied } when it copied, else null. `appData`: the folder profiles live in; `userRoot`: this app's profile.
function carryOverLibrary({ appData, userRoot, oldNames = OLD_PROFILE_NAMES, log = console } = {}) {
  if (!appData || !userRoot) return null;
  const markerPath = path.join(userRoot, CARRY_OVER_MARKER);
  if (fs.existsSync(markerPath)) return null;
  const record = (fields) => {
    try {
      fs.mkdirSync(userRoot, { recursive: true });
      fs.writeFileSync(markerPath, JSON.stringify({ at: new Date().toISOString(), ...fields }, null, 2), "utf-8");
    } catch (error) {
      log.warn?.(`[carry over] could not record it: ${error.message}`);
    }
  };
  const target = path.join(userRoot, "server", "data");
  if (hasLibrary(target)) {
    record({ from: null, reason: "this app already had a library" });
    return null;
  }
  for (const name of oldNames) {
    const oldRoot = path.join(appData, name);
    if (path.resolve(oldRoot) === path.resolve(userRoot)) continue;
    const source = path.join(oldRoot, "server", "data");
    if (!hasLibrary(source)) continue;
    const copied = [];
    try {
      fs.mkdirSync(target, { recursive: true });
      // force: false never writes over a file this app already has.
      fs.cpSync(source, target, { recursive: true, force: false, errorOnExist: false });
      copied.push("library");
      const oldAssets = path.join(oldRoot, "public", "assets");
      const assets = path.join(userRoot, "public", "assets");
      if (hasEntries(oldAssets) && !hasEntries(assets)) {
        fs.mkdirSync(assets, { recursive: true });
        fs.cpSync(oldAssets, assets, { recursive: true, force: false, errorOnExist: false });
        copied.push("map");
      }
    } catch (error) {
      log.warn?.(`[carry over] copying from ${oldRoot} failed part way: ${error.message}`);
    }
    record({ from: oldRoot, copied });
    log.log?.(`[carry over] copied ${copied.join(" and ") || "nothing"} from ${oldRoot}; that folder is unchanged`);
    return { from: oldRoot, copied };
  }
  record({ from: null, reason: "no earlier library found" });
  return null;
}

module.exports = { CARRY_OVER_MARKER, OLD_PROFILE_NAMES, carryOverLibrary, hasLibrary };
