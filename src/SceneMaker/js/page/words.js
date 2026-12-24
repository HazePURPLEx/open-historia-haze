// Which move answers to what somebody types. Pure and small, because the game will use this very file.
// The words have to be typed exactly: capitals, extra spaces and the stop at the end don't matter, but words inside a longer sentence
// don't count ("dance" answers to "Dance." and not to "I'd like to dance").

export const tidyWords = (text) => String(text ?? "").normalize("NFKC").replace(/[\u2018\u2019\u02BC]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\s+/g, " ").trim().replace(/[\s.!?\u2026]+$/, "").toLowerCase();

// `moves`: anything with `words: []`. Gives back every one that answers, in order: none, one, or several that share the words.
export const answering = (typed, moves) => { const said = tidyWords(typed); return said ? (moves || []).filter((m) => Array.isArray(m?.words) && m.words.some((w) => tidyWords(w) === said)) : []; };

// The words that more than one move answers to: { words: [moves] }, by their tidied form.
export const shared = (moves) => {
  const by = new Map();
  for (const m of moves || []) for (const w of new Set((Array.isArray(m?.words) ? m.words : []).map(tidyWords))) if (w) by.set(w, [...(by.get(w) || []), m]);
  return Object.fromEntries([...by].filter(([, list]) => list.length > 1));
};

// What he typed as words for a move, kept as he wrote it but without doubles, blanks or anything endless.
export const cleanWords = (list) => { const seen = new Set(), out = []; for (const w of Array.isArray(list) ? list : []) { const kept = String(w ?? "").replace(/\s+/g, " ").trim().slice(0, 80), key = tidyWords(kept); if (key && !seen.has(key)) { seen.add(key); out.push(kept); } } return out.slice(0, 40); };
