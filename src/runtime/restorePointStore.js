/*! Open Historia — the restore points read and written without holding them all © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For gameplay.js: a turn that adds a restore point (captureRollbackSnapshot),
// and Undo and Intervene that take one (rollBackToSnapshot, interveneAfterEvent).
import { JSON_URLS, loadRollbackSnapshot, loadRollbackSnapshotIndex, readJson, readRollbackSnapshotIndex, writeJson } from "./assets.js";
import { restorePointBytes } from "./restorePointBudget.js";
import { storedRestorePoint } from "../../server/restorePoints.js";

// Restore points, newest first (index 0 = undo the most recent turn), all of
// them whole: up to a score of turns of game, world, events, actions and chat,
// 250 MB in memory in a long game. So nearly nobody asks for this, and it is
// let go of again a moment later (assets.js isNoStoreJsonUrl). SHARED for that
// moment, not copied: whoever changes any of it copies that part.
// `strict`: a read that failed throws, where else it counts as none.
const loadRestorePoints = async ({ strict = false } = {}) => {
  const list = await readJson(JSON_URLS.snapshots, { clone: false }).catch((error) => {
    if (strict && !/HTTP 404\b/.test(String(error?.message))) throw error;
    return [];
  });
  return Array.isArray(list) ? list : [];
};

// Them as the index tells of them (round, dates, whose), which is enough to
// know which can be undone; and one of them whole. One without an id can't be
// asked for alone, and then all come whole.
export const loadRestorePointEntries = async () => {
  const entries = await loadRollbackSnapshotIndex();
  return entries.every((entry) => entry.id) ? entries : loadRestorePoints();
};
export const wholeRestorePoint = async (entry) => (!entry || entry.state ? entry ?? null : loadRollbackSnapshot(entry.id));

// Those a turn puts its own in front of, as the index tells of them, their size
// included. Where one was stored before its size was told there, all are read
// this once and measured, and the turn's write tells the index.
// A list that failed to read is not an empty one: it throws.
export const otherRestorePoints = async () => {
  const entries = await readRollbackSnapshotIndex();
  if (entries.every((entry) => entry.bytes)) return entries;
  return (await loadRestorePoints({ strict: true })).map((point) => storedRestorePoint({ ...point, bytes: restorePointBytes(point) }));
};

// Writes what `next` makes of the others, sending whole only the `fresh` one:
// the store has the rest. If it hasn't, all are read from it and sent whole,
// once `check` has seen that the game is still the same one.
export const storeRestorePoints = async (next, others, { fresh = null, check = () => {} } = {}) => {
  const write = (points) => writeJson(JSON_URLS.snapshots, points, { cacheClone: false, cloneResult: false, echo: false });
  try {
    await write(next(others).map((point) => (point === fresh ? point : storedRestorePoint(point))));
  } catch (error) {
    if (!others.length) throw error;
    const all = await loadRestorePoints({ strict: true });
    check();
    await write(next(all));
  }
};
