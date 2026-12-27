/*! Open Historia — a world round another star, as a small ball © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the map of the near stars and its card. A giant looks as it does from space; any other as its four numbers have it (world/worldSkin.js), so that one
// he makes green turns green here too, in the colours it has on the one map (zoom/madeMaps.js). The maps for that are made the first time: until then there
// is none, and `later` is called once they are there.
import { placeAt } from "../../../runtime/space/places.js";
import { airOf, ballOf, skinOf } from "../globes.js";
import { barsNow, rimOf } from "../world/worldLook.js";
import { FILES, loadMaps } from "../world/worldMaps.js";
import { worldSkin } from "../world/worldSkin.js";
import { typeOf } from "../world/worldTypes.js";
import { madeMaps } from "../zoom/madeMaps.js";

const W = 160, H = 80, plain = new Map(), maps = new Map(), worn = new Map();
const plainOf = (key) => { if (!plain.has(key)) plain.set(key, skinOf(key, { w: W, h: H })); return plain.get(key); };
// (Its own maps where the game has them; else those made from its name, small.)
const mapsFor = async (ball) => { if (FILES[ball.key]) return loadMaps(ball.key); const { clouds } = await loadMaps("mars"), work = madeMaps(ball, W, H); let now = work.next(); while (!now.done) now = work.next(); return { ...now.value, clouds }; };
const mapsOf = (ball, later) => { const had = maps.get(ball.key); if (had?.ready) return had.ready; if (had) { had.later.push(later); return null; } const one = { ready: null, later: [later] }; if (maps.size > 60) maps.delete(maps.keys().next().value); maps.set(ball.key, one); mapsFor(ball).then((ready) => { one.ready = ready; for (const call of one.later.splice(0)) call(); }).catch(() => {}); return null; };

// { size, data } as globes.js ballOf gives it, or null for no such world, or not yet. `bars`: 0 to 100.
export const worldBall = (place, bars, r, later = () => {}, sun = [-0.7, 0.4, 0.62]) => {
  const ball = placeAt(place); if (!ball?.skin) return null;
  if (ball.kind === "giant") { const { globe } = typeOf(ball); if (plain.size > 80) plain.clear(); return ballOf(plainOf(globe), r, { sun, spin: ball.n * 0.17, lean: -12, air: airOf(globe) }); }
  const now = barsNow(bars), made = mapsOf(ball, later), id = `${place}:${bars.map(Math.round).join()}`;
  if (!made) return null; if (!worn.has(id)) { if (worn.size > 60) worn.delete(worn.keys().next().value); worn.set(id, worldSkin(made, place, now, W, H)); }
  return ballOf(worn.get(id), r, { sun, spin: ball.n * 0.17, lean: -12, air: rimOf(now) });
};
