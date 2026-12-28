/*! Open Historia — a part of a save read through once © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What is kept of the countries and their provinces is read through each time it is asked for, which over years of days was most of the work, though
// little of it is another than the day before. None of it is ever changed where it stands: a new one is put in its place. So what has been
// read through once stays read, for as long as it is the same thing. Pure.
//
//   settledOnce(read)        a reading: the same as read(it), worked out once for each thing. What reads as it stands is given back itself, so
//                            that the next to ask, a day later, finds it read already
const plain = (value) => value !== null && typeof value === "object";
// Whether two are the same to the last figure, with their keys in the same order: they would be saved the same.
export const sameThrough = (a, b) => {
  if (Object.is(a, b)) return true;
  if (!plain(a) || !plain(b) || Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a), others = Object.keys(b);
  return keys.length === others.length && keys.every((key, at) => key === others[at] && sameThrough(a[key], b[key]));
};
export const settledOnce = (read) => {
  const done = new WeakMap();
  return (raw) => {
    if (!plain(raw)) return read(raw);
    let out = done.get(raw);
    if (out === undefined) { out = read(raw); if (sameThrough(raw, out)) out = raw; done.set(raw, out); }
    return out;
  };
};
