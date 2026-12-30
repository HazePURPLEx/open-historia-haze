/*! Open Historia — what stands at his space port, parted by what it is made of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One material that knows every kind of surface takes Windows' compiler half a minute. So the concrete, whose pools mirror the ships, is drawn by one and all that stands on it by another, and each knows only the kinds it draws. What is seen is the same.
import { BufferAttribute, BufferGeometry } from "three";

const PART = 30000, kindAt = (stuff, n) => Math.floor(stuff.getX(n) + 0.5);
/** The same shape in two, `ground(kind)`: which kinds of surface go into the first: [first, second], null where there is nothing of it. They share their points. A generator, a part of it at a step. */
export const parted = function* (shape, ground) {
  const { stuff } = shape.attributes, all = shape.index.array, to = [[], []];
  for (let n = 0; n < all.length; n += 3) { if (n % PART === PART - 3) yield; to[ground(kindAt(stuff, all[n])) ? 0 : 1].push(all[n], all[n + 1], all[n + 2]); }
  if (!to[0].length || !to[1].length) return to[0].length ? [shape, null] : [null, shape];
  return to.map((index) => { const out = new BufferGeometry(); out.attributes = shape.attributes; out.setIndex(new BufferAttribute(new Uint32Array(index), 1)); return out; });
};
/** The numbers of all the kinds of surface that these shapes draw, in order. */
export const kindsIn = (shapes) => { const had = new Set(); for (const { attributes: { stuff }, index } of shapes) for (const n of index.array) had.add(kindAt(stuff, n)); return [...had].sort((a, b) => a - b); };
/** GLSL as walk/stuff.js createStuff takes it for `extra.kinds`, without the kinds that aren't in `uses`: each begins on a line of its own, `if(k==…){` or `else if(k==…){`, and what else belongs to it is set in by one space. What asks for a kind that isn't there gets its answer at once. */
export const onlyKinds = (text, uses) => {
  const has = new Set(uses), out = []; let gone = false; for (const line of text.split("\n")) {
    const its = /^(else )?if\(k==(\d+)\.\)\{/.exec(line); if (its) { gone = !has.has(Number(its[2])); if (gone) { out.push(`${its[1] || ""}if(false){}`); continue; } } else if (gone && line.startsWith(" ")) continue; else gone = false; out.push(line);
  }
  return out.join("\n").replace(/\bk==(\d+)\./g, (all, n) => (has.has(Number(n)) ? all : "false")).replace(/\bk!=(\d+)\./g, (all, n) => (has.has(Number(n)) ? all : "true"));
};
