/*! Open Historia — first person: what he can take in his hand, and the wheel he picks it from © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: no picture, no keys. What is carried is its host's ([{ id, sort: "tool" | "weapon" | "power" | "food", name, … }]); here is only which of it is in his hand, and which the wheel points at.

/** The order they lie in round the wheel. */
export const SORTS = Object.freeze(["tool", "weapon", "power", "food"]);
export const MOST = 11; /* (Beside the empty hands.) */
const DEAD = 26, FAR = 90; /* (How far the mouse goes from the middle before it points at something, and how far it is followed, in points.) */
/** `takes(item)`: he takes that, or nothing (null); false: he can't just now. */
export const createKept = ({ items = [], takes = () => {} } = {}) => {
  let all = [], now = null, last = null, open = false, x = 0, y = 0, at = -1;
  const sorted = (list) => SORTS.flatMap((sort) => list.filter((one) => one.sort === sort)), ring = () => [null, ...all.slice(0, MOST)], find = (id) => all.find((one) => one.id === id) || null;
  const take = (item) => { if (item === now) return false; if (takes(item) === false) return false; last = now; now = item; return true; };
  const api = {
    get all() { return all; }, get now() { return now; }, get open() { return open; }, /** What the wheel shows, the empty hands (null) at the top, then to the right. */ get ring() { return ring(); }, /** Which of them it points at, -1: none. */ get at() { return at; },
    /** What he has changed: whatever is not his any more leaves his hand. */
    has(list) { all = sorted(list); if (now) { const same = find(now.id); if (same) now = same; else { now = null; takes(null); } } if (last) last = find(last.id); },
    take: (id) => take(id ? find(id) : null), /** Back to what he held before. */ back: () => take(last),
    /** The number keys: 1 is the first of them; the same number again puts it away. */ nth(n) { const item = all[n - 1]; return item ? take(item === now ? null : item) : false; },
    /** The mouse wheel: the next or the one before, never the empty hands and nothing to eat. */ step(way) { const own = all.slice(0, MOST).filter((one) => one.sort !== "food"), many = own.length; if (!many) return false; const k = own.indexOf(now); return take(own[k < 0 ? (way > 0 ? 0 : many - 1) : (k + Math.sign(way) + many) % many]); },
    opens() { open = true; x = y = 0; at = -1; },
    /** The mouse has moved by so many points while it is open. */
    points(dx, dy) { if (!open) return; x += dx; y += dy; const l = Math.hypot(x, y); if (l > FAR) { x *= FAR / l; y *= FAR / l; } const many = ring().length; if (l >= DEAD) at = Math.round((Math.atan2(x, -y) / (Math.PI * 2)) * many + many) % many; },
    /** He lets go: what it points at is in his hand. */
    shuts(picks = true) { if (!open) return false; open = false; const to = at; at = -1; return picks && to >= 0 ? take(ring()[to]) : false; },
  };
  api.has(items); return api;
};
