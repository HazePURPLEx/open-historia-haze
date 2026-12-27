/*! Open Historia — a row already in order is not put in order again © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every question about his sheet, his ventures or his people tidies the whole list first, and a skip asks thousands of times of rows that are as
// they were the last time. So a row that came out just as it went in, every field in its place, is known by itself from then on, and is given back
// as it stands. One that came out any different is tidied every time, as before.
// (Nothing changes such a row where it stands: a change is a new row. Under the tests they are frozen, so one that does is caught there.)
export const isSameData = (a, b) => {
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return Object.is(a, b);
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) return false;
    for (let index = 0; index < a.length; index += 1) if ((index in a) !== (index in b) || !isSameData(a[index], b[index])) return false;
    return true;
  }
  if (Array.isArray(b) || Object.getPrototypeOf(a) !== Object.prototype) return false;
  const keys = Object.keys(a), others = Object.keys(b);
  if (keys.length !== others.length) return false;
  for (let index = 0; index < keys.length; index += 1) if (keys[index] !== others[index] || !isSameData(a[keys[index]], b[keys[index]])) return false;
  return true;
};

const TESTING = typeof process !== "undefined" && Boolean(process.env?.NODE_TEST_CONTEXT);
const freeze = (value) => { if (value && typeof value === "object" && !Object.isFrozen(value)) { Object.freeze(value); Object.values(value).forEach(freeze); } };

// `tidy(row)`, or `tidy(row, given)` where `given` is a text that says how.
export const settledRows = (tidy) => {
  const settled = new WeakMap();
  return (row, given) => {
    const said = typeof given === "string" ? given : "";
    if (!row || typeof row !== "object") return tidy(row, said);
    if (settled.get(row) === said) return row;
    const tidied = tidy(row, said);
    if (!isSameData(tidied, row)) return tidied;
    settled.set(row, said);
    if (TESTING) freeze(row);
    return row;
  };
};
