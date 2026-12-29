/*! Open Historia — how high somebody's words stand over them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/** Metres over the ground they stand on: over the head of a person, and clear of the horns of whoever is taller (found.js `top`). */
export const wordsAt = ({ view }) => Math.max(2.05, (view.found?.top || 0) + 0.12);
