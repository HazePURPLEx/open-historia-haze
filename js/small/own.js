// A small scene he has made his own: which of the scenes he has kept stands in for a ready one. Pure: nothing is loaded for it.
export const smallKey = (v) => (typeof v === "string" && /^[a-z0-9-]{1,40}$/.test(v) ? v : "");
// `kept`: the scenes as they are kept, { at, what: { small, … }, … }, in a list or by their ids. → the newest one made from `key`, as it was given, or null.
export const ownSmall = (kept, key) => { if (!smallKey(key)) return null; let best = null; for (const s of Array.isArray(kept) ? kept : Object.values(kept && typeof kept === "object" ? kept : {})) if (s?.what?.small === key && Array.isArray(s.what.moves) && s.what.moves.length && (!best || (Number(s.at) || 0) > (Number(best.at) || 0))) best = s; return best; };
