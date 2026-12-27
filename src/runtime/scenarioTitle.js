/*! Open Historia — a scenario's title without its version © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Fate: Rise to Power 1.2" is "Fate: Rise to Power" in the bar inside a game. Only a number with a point in it, at the
// very end, is a version: "Modern Day 2016" is a name.
export const titleWithoutVersion = (title) => String(title ?? "").trim().replace(/\s+v?\d+(?:\.\d+)+$/i, "");
