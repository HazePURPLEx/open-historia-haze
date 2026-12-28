/*! Open Historia — the last thing he did in space, as the history of changes has it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the line at the foot of the card (TakeBack.jsx). Nothing where that history can't take it back, or once the day is over. Pure.
import { normalizeRecordChanges, undoPlanFor } from "../../runtime/recordChanges.js";

// (What he did, before a number that moved with it: "Fame: 0 → 7", "Fortune: −£3m".)
const MOVED = /: (.* → |[+−])/;
export const lastOrder = (recordChanges, date, source) => {
  const last = normalizeRecordChanges(recordChanges).findLast((one) => one.source === source && !one.undone); if (!last || last.date !== date) return null;
  const { entries, blocked } = undoPlanFor({ recordChanges }, last.id); return blocked ? null : { id: last.id, says: last.notes.find((note) => !MOVED.test(note)) || last.notes[0], more: entries.length - 1 };
};
