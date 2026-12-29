/*! Open Historia — a line of a drawing program put in the place of another © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
export const changed = (text, pairs) => pairs.reduce((all, [from, to]) => { if (!all.includes(from)) throw new Error(`The ground's look has changed: ${from}`); return all.replaceAll(from, to); }, text);
