/*! Open Historia — what the flat map shows, in a word © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The country he has open, while any of it is on the screen. Otherwise the one in the middle of what is not covered, once it is large enough there to be what he is looking at, and its province once that is; and whether the
// one he has open is off the screen. Pure.
import { provinceAt } from "./model.js";
import { boxNear } from "./round.js";
import { putOn, spotOn } from "./onBall.js";

// (`SHARES`: on the Globe, the places of a country's box that are looked for on the screen.)
const FILLS = 0.3, NEAR_PX = 60, SHARES = [0, 0.2, 0.4, 0.6, 0.8, 1];
// `room`: [top, right, bottom, left], how much of the screen is covered along each edge. Gives { land, pick, away }.
export const seenOn = (model, view, { land = null, pick = null, room = [0, 0, 0, 0] } = {}) => {
  const [top, right, bottom, left] = room, wide = Math.max(1, view.width - left - right), high = Math.max(1, view.height - top - bottom);
  const [x, y] = spotOn(view, left + wide / 2, top + high / 2);
  const fills = ([west, north, east, south]) => Math.max(((east - west) * view.k) / wide, ((south - north) * view.k) / high) >= FILLS;
  const mid = provinceAt(model, x, y, NEAR_PX / view.k), country = mid?.holder ? model.country.get(mid.holder) : null, big = country && fills(country.main);
  const open = land ? (pick ? model.province.get(pick)?.shape.box : model.country.get(land)?.main) : null, box = open && boxNear(open, view.x);
  const off = Boolean(box) && view.ball ? !SHARES.some((a) => SHARES.some((b) => { const [px, py] = putOn(view, box[0] + (box[2] - box[0]) * a, box[1] + (box[3] - box[1]) * b); return px > left && px < view.width - right && py > top && py < view.height - bottom; })) : Boolean(box) && ((box[2] - view.x) * view.k < left - view.width / 2 || (box[0] - view.x) * view.k > view.width / 2 - right || (box[3] - view.y) * view.k < top - view.height / 2 || (box[1] - view.y) * view.k > view.height / 2 - bottom);
  if (box && !off) {
    const inside = mid?.holder === land && country.provinces.length > 1 && fills(mid.shape.box) && (mid.shape.box[2] - mid.shape.box[0]) * view.k > wide * 0.6;
    return { land, pick: pick || (inside ? mid.id : ""), away: false };
  }
  return { land: big ? mid.holder : "", pick: big && country.provinces.length > 1 && fills(mid.shape.box) && (mid.shape.box[2] - mid.shape.box[0]) * view.k > wide * 0.6 ? mid.id : "", away: off };
};
