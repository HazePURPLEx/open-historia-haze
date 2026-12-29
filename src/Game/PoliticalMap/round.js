/*! Open Historia — the flat map goes round © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "can we make all the maps wrap around ?" (HazePURPLEx, 2026-12-27). Dragged east or west it goes on for ever, and there is no edge to see. What is on the
// map keeps the one place it has, in kilometres, between 180° west and east (Siberia's end goes on past it: geometry.js, madeWhole). The view goes round
// instead: wherever the screen shows more than one turn of the world, the same map is drawn for each, by a view moved by whole turns. Pure.
import { WORLD_KM } from "./geometry.js";

// `x` as it is on the turn of the world that is nearest to `from`.
export const nearTo = (x, from) => x + Math.round((from - x) / WORLD_KM) * WORLD_KM;
// A box on the turn whose middle is nearest to `from`.
export const boxNear = (box, from) => { const middle = (box[0] + box[2]) / 2, by = nearTo(middle, from) - middle; return by ? [box[0] + by, box[1], box[2] + by, box[3]] : box; };

// The views to draw the map by: `view` itself first, and one for each other turn of the world that is on the screen, `turn` how many round it is. `west`,
// `east`: how far what is drawn goes, in kilometres; `past`: how many pixels a name or a mark sticks out over that.
export const turnsOf = (view, { west = -WORLD_KM / 2, east = WORLD_KM / 2, past = 0 } = {}) => {
  // (A ball has the world on it once: onBall.js.)
  if (view.ball) return [{ ...view, turn: 0 }];
  const half = (view.width / 2 + past) / view.k, out = [];
  for (let turn = Math.ceil((view.x - half - east) / WORLD_KM) + 0; turn <= Math.floor((view.x + half - west) / WORLD_KM); turn += 1) out.push({ ...view, x: view.x - turn * WORLD_KM, turn });
  return out.sort((a, b) => Math.abs(a.turn) - Math.abs(b.turn));
};
// What stands on one turn, as `views` have it, seen by each of the others: so that nothing on one is put over a name of the next. `named`: [{ x, … }].
export const namedRound = (views) => {
  if (views.length < 2 || !views[0].named) return;
  const own = views.map(({ named }) => named);
  for (const view of views) view.named = own.flatMap((named, at) => { const by = (views[at].turn - view.turn) * WORLD_KM; return by ? named.map((one) => ({ ...one, x: one.x + by })) : named; });
};
