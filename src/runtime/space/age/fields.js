/*! Open Historia — the asteroid fields © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where the thick swarms of asteroids are that he can fly into: in the belt round a star, and on the way of a giant, a sixth of a turn ahead of it or behind
// it, where such stones really gather. The Sun has its own three. Always the same ones, worked out from the star's name, and nothing of them is kept.
// `f:<star>:<n>` is one's key. They are only to look at: nobody lands there, and no sum of the game asks for them. Knows nothing of a game. Pure.
import { sameDice } from "./galaxyShape.js";
import { seedOf } from "./madeGround.js";
import { starNamed, worldsRound } from "./stars.js";

// { key, star, n, name, says, after (in the belt: the place, counted outwards from 0, of the world just inside it), by (the key of the giant it goes with), ahead (1 ahead of that, -1 behind), size (against others) }.
const field = (star, n, name, says, more) => Object.freeze({ key: `f:${star}:${n}`, star, n, name, says, after: null, by: "", ahead: 0, size: 1, ...more });
const OURS = Object.freeze([
  field("sun", 1, "The asteroid belt", "Between Mars and Jupiter. What was left over when the planets were made: more than a million stones wider than a kilometre.", { after: 3, size: 1.2 }),
  field("sun", 2, "The Greek camp", "Thousands of asteroids that go round the Sun on Jupiter's own path, ahead of it, and never catch it up.", { by: "jupiter", ahead: 1 }),
  field("sun", 3, "The Trojan camp", "Thousands of asteroids that go round the Sun on Jupiter's own path, behind it, and never catch it up.", { by: "jupiter", ahead: -1 }),
]);
const made = new Map();
export const fieldsOf = (star) => {
  if (!star || star === "sun") return OURS; if (made.has(star)) return made.get(star);
  // (`own`: those with a way of their own round the star. The other of twin worlds, last in the list, goes round its twin: no belt can lie outside it.)
  const one = starNamed(star), worlds = one ? worldsRound(star) : [], own = worlds.filter(({ twinOf }) => !twinOf).length, dice = sameDice(seedOf(star) + 88), all = [];
  if (worlds.length > 1 && dice() < 0.65) all.push(field(star, 1, `The belt of ${one.name}`, "A ring of broken stone right round the star. Whatever began to be a planet here never finished.", { after: Math.min(own - 1, dice() < 0.7 ? Math.floor(dice() * (worlds.length - 1)) : worlds.length - 1), size: 0.8 + 0.6 * dice() }));
  for (const ball of worlds) if (ball.kind === "giant" && dice() < 0.4) all.push(field(star, all.length + 1, `The stones of ${ball.name}`, `They go round the star on the same path as ${ball.name}, and never catch it up.`, { by: ball.key, ahead: dice() < 0.5 ? 1 : -1, size: 0.7 + 0.5 * dice() }));
  if (made.size > 400) made.clear(); made.set(star, Object.freeze(all)); return made.get(star);
};
const KEY = /^f:([^:]+):(\d+)$/;
export const fieldNamed = (key) => { const at = KEY.exec(key || ""); return at ? fieldsOf(at[1]).find(({ n }) => n === Number(at[2])) || null : null; };
