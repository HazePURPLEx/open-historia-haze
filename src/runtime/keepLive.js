/*! Open Historia — what goes when a list of his records is full © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every list of his has a length, so that a save stays small. In a long life they fill, and what went was simply the oldest, or the newest was
// refused: an investor of 2016 lost his shares to the fortieth offer after his, and after twenty jobs, the old ones counted, he could take no new one
// (docs/integration/long-life/README.md). What still counts is never what goes. Pure.

// `rows`, the oldest first, brought to `most`: `goes(row)` is 0 for one that still counts and never goes, 1 for what is over and goes first, 2 for
// what may go after that. Of the same, the oldest first. (More that count than `most` are all kept.)
export const keepLive = (rows, most, goes) => {
  let over = rows.length - most;
  if (over <= 0) return rows;
  const gone = new Set();
  for (const turn of [1, 2]) for (const row of rows) if (over > 0 && !gone.has(row) && goes(row) === turn) { gone.add(row); over -= 1; }
  return rows.filter((row) => !gone.has(row));
};
