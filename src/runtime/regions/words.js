/*! Open Historia — small helpers of the provinces © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
export const list = (value) => (Array.isArray(value) ? value : []);
export const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
export const fold = (value) => clean(value).toLowerCase();
export const and = (names) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);
export const capital = (text) => clean(text).replace(/^./, (first) => first.toUpperCase());
