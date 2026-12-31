/*! Open Historia — what guards the Liss' world, shown in the flight and in a battle © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The ring with its cannons, gates, fleets and shield is one drawing (made/planet/ring); it is told here, in the flight's own lengths, what of it moves just now. The flight and the battle both use this, so both look the same.
// createGuard({ docks, r, at, seen }): `docks`: the ring as it hangs (place.docks), `r`, `at`: the world it is round, `seen`: age/defences.js defenceAt's `broken` and `fleets`.
import { theirsAt } from "./theirs.js";

// A shield shows eight places at a time where it was struck, each for some seconds: what hits it close by a fresh one is part of that.
const HITS = 8, STAYS = 7, CLOSE = 0.05, FRESH = 0.8;
export const createGuard = ({ docks, r, at, seen = null }) => {
  const k = r / 1000, its = theirsAt(r), mil = (p) => [(p.x - at.x) / k, (p.y - at.y) / k, (p.z - at.z) / k], hits = [], broken = { cannon: seen?.broken?.cannon || [], sea: seen?.broken?.sea || [] }; let seconds = 0;
  const one = ({ open = 0, aim = null, mark = null, fired = null, gone = false }, from) => (gone ? { broken: true } : { open, ...(aim ? { aim: mil(from.clone().addScaledVector(aim, 400)) } : {}), ...(mark ? { mark: mil(mark) } : {}), ...(fired ? { fire: mil(fired.to), ends: 2, much: fired.much } : {}) });
  return {
    its,
    /** Something struck the shield at a place. */
    struck: (place) => { const way = mil(place), l = Math.hypot(...way) || 1, to = way.map((v) => v / l); if (hits.some(([had, since]) => seconds - since < FRESH && Math.hypot(...had.map((v, n) => v - to[n])) < CLOSE)) return; hits.push([to, seconds]); if (hits.length > HITS) hits.shift(); },
    /** It breaks: from where it was struck last, all over. */
    breaks: (place) => { const way = mil(place), l = Math.hypot(...way) || 1; hits.length = 0; for (let n = 0; n < HITS; n += 1) { const a = n * 2.4, wide = n ? 0.16 + 0.09 * n : 0, p = way.map((v) => v / l), side = [Math.cos(a), Math.sin(a * 1.3), Math.sin(a)], to = p.map((v, i) => v + side[i] * wide), long = Math.hypot(...to); hits.push([to.map((v) => v / long), seconds + n * 0.12]); } },
    /**
     * What is to be seen now. `cannons`, `seas`: [{ n, at, open (0 to 1), aim (a way), mark (where its line of gold goes), fired: { to, much (1 to 0) }, gone }], those that do anything; `fleets`: how many of theirs lie round the world; `gates`: { number: how far open }; `ships`: [{ look, at, ahead, up }]; `light`: [[from, to, much]], beams that do no harm.
     */
    show: (dt, { cannons = [], seas = [], fleets = seen?.fleets, gates = null, ships = null, light = null } = {}) => {
      seconds += dt; const all = Object.fromEntries(broken.cannon.map((n) => [n, { broken: true }])); for (const it of cannons) all[it.n] = one(it, it.at);
      const sea = broken.sea.filter((n) => !seas.some((it) => it.n === n)).map((n) => ({ n, gone: true })).concat(seas).map((it) => { const { up: way } = its.seas[it.n]; return { ...one(it, it.at), at: way.map((v) => v * 1000), up: way }; });
      while (hits.length && seconds - hits[0][1] > STAYS) hits.shift();
      docks.act({ cannons: all, seas: sea, fleets, hits: hits.filter(([, since]) => since <= seconds).map(([way, since]) => [way, seconds - since]), ...(gates ? { gates } : {}), ...(ships ? { ships: ships.map((ship) => ({ ...ship, at: mil(ship.at) })) } : {}), ...(light ? { light: light.map(([from, to, much]) => [mil(from), mil(to), much]) } : {}) });
    },
  };
};
