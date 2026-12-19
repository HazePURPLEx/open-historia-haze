/*! Open Historia — which replies are being checked for records © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The automatic records check (AI/main.jsx autoCheckRecords) runs in the background after a reply; while it does, the
// reply's own "Check this message for records" (GameUI/recordChanges.jsx) waits, and what it filed is shown under the
// reply. Both had run on one reply at once and each filed what it found in its own words: a flight, a hostel and a
// moved tutorial saved twice, and the tutorial played twice by the next time skip (HazePURPLEx's log, 2026-12-13).
// Keyed by the reply's recordChangeId; the check's own entry in the history of changes is checkChangeId of it.

const running = new Set();
const watchers = new Set();
const tell = () => { for (const watcher of [...watchers]) watcher(); };

export const checkChangeId = (recordChangeId) => (recordChangeId ? `${recordChangeId}-check` : "");
export const startRecordCheck = (id) => { if (id) { running.add(id); tell(); } };
export const endRecordCheck = (id) => { if (id && running.delete(id)) tell(); };
export const recordCheckRunning = (id) => Boolean(id) && running.has(id);
export const subscribeRecordChecks = (watcher) => {
  watchers.add(watcher);
  return () => watchers.delete(watcher);
};

// Separate lease for a committed turn. Multiple UI completion paths can
// reach the same turn; only one may spend a provider request at a time.
const skipChecks = new Set();
const completedSkipChecks = new Set();
const SKIP_CHECKS_MOST = 64;
export const claimSkipRecordCheck = (key) => {
  if (!key || skipChecks.has(key) || completedSkipChecks.has(key)) return null;
  skipChecks.add(key);
  let released = false;
  return (completed = false) => {
    if (released) return;
    released = true;
    skipChecks.delete(key);
    if (completed) {
      completedSkipChecks.add(key);
      if (completedSkipChecks.size > SKIP_CHECKS_MOST) completedSkipChecks.delete(completedSkipChecks.values().next().value);
    }
  };
};
