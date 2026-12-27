/*! Open Historia — a world round another star, as a small ball © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the map of the near stars and its card. A giant looks as it does from space; any other as its four numbers have it (world/worldSkin.js), so that one
// he makes green turns green here too. The maps for that are made the first time: until then it is the bare skin, and `later` is called once they are there.
import { placeAt } from "../../../runtime/space/places.js";
import { AIR, ballOf, skinOf } from "../globes.js";
import { barsNow, rimOf } from "../world/worldLook.js";
import { FILES, loadMaps, loadSkin } from "../world/worldMaps.js";
import { worldSkin } from "../world/worldSkin.js";

const W = 160, H = 80, plain = new Map(), maps = new Map(), worn = new Map();
const plainOf = (key) => { if (!plain.has(key)) plain.set(key, skinOf(key, { w: W, h: H })); return plain.get(key); };
const mapsOf = (place, skin, later) => { const own = !!FILES[place], key = own ? place : `skin:${skin}`, had = maps.get(key); if (had?.ready) return had.ready; if (had) had.later.push(later); else { const one = { ready: null, later: [later] }; maps.set(key, one); (own ? loadMaps(place) : loadSkin(skin)).then((ready) => { one.ready = ready; for (const call of one.later.splice(0)) call(); }).catch(() => {}); } return null; };

// { size, data } as globes.js ballOf gives it, or null for no such world. `bars`: 0 to 100.
export const worldBall = (place, bars, r, later = () => {}, sun = [-0.7, 0.4, 0.62]) => {
  const ball = placeAt(place); if (!ball?.skin) return null;
  if (ball.kind === "giant") return ballOf(plainOf(ball.globe), r, { sun, spin: ball.n * 0.17, lean: -12, air: AIR[ball.globe] });
  const now = barsNow(bars), made = mapsOf(place, ball.skin, later), id = `${place}:${bars.map(Math.round).join()}`;
  if (made && !worn.has(id)) { if (worn.size > 60) worn.delete(worn.keys().next().value); worn.set(id, worldSkin(made, ball.skin, now, W, H)); }
  return ballOf(made ? worn.get(id) : plainOf(ball.skin), r, { sun, spin: ball.n * 0.17, lean: -12, air: rimOf(now) });
};
