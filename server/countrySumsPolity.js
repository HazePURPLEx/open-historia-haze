/*! Open Historia — a country's numbers when it is renamed or taken © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The numbers a country is kept by (src/runtime/countrySums.js) go with it to its new name, and end with it. A vote needs no part
// here: its country is found by whatever name it goes by, and one in a country that is no more is not held (votes.js).
export const sumsOnPolityChange = (world, { how, from, to, same }) => {
  const rows = world?.countrySums;
  if (!Array.isArray(rows) || !rows.some((row) => same(row?.country, from))) return world;
  return { ...world, countrySums: how === "renamed" ? rows.map((row) => (same(row?.country, from) ? { ...row, country: to } : row)) : rows.filter((row) => !same(row?.country, from)) };
};
