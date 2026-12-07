/*! Open Historia — a formation's own strike, played on the map when it fought © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "any chance during the battle we can see crimsons beams as hes fighting" (a player, 2026-12-07).
//
// A scenario's own unit type may name a STRIKE (runtime/unitTypes.js `strike`: one of runtime/strikes.js
// STRIKE_WEAPONS, a titan's "titan strike" above all). Each day a named troop of such a type attacks or is
// attacked on a battlefield (combat.js: fought, engaged), it is noted here. The run hands back one strike a
// formation that fought (`beams`, beamsAtEnd): from where it stands when the run ends, which is where the map's
// replay of the turn leaves its counter, at the nearest of the other side's troops then; a volley for each day it
// fought, up to BEAM_VOLLEYS_MOST. The game puts it with the turn's strikes (Game/AI/frontTurn.js), and the map plays
// it once the battlefields' replay of the turn has ended (Game/Map/StrikeLayers.jsx), not as the turn lands, while
// the counters are still on the move. ("the crimson antions play randomly it looks weird", a player, 2026-12-07.)
// Its id is its turn's and its formation's (`beam-<date>-<n>`): one that kept last turn's would be taken for that
// strike again and not played.
//
// Pure, and runs in bare node.

import { STRIKE_WEAPONS } from "../strikes.js";
import { unitTypeOf } from "../unitTypes.js";

export const BEAM_VOLLEYS_MOST = 3;

const clean = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const round4 = (value) => Math.round(value * 10000) / 10000;

const nearestEnemy = (battle, side, troop) => {
  let target = null;
  let nearest = Infinity;
  for (const enemy of battle.troops[1 - side] ?? []) {
    if (!(enemy.strength > 0)) continue;
    const dx = enemy.x - troop.x;
    const dy = enemy.y - troop.y;
    const far = dx * dx + dy * dy;
    if (far < nearest) {
      nearest = far;
      target = enemy;
    }
  }
  return target;
};

const placesOf = (battle, troop, target) => {
  const [fromLng, fromLat] = battle.place.toLngLat(troop.x, troop.y);
  const [toLng, toLat] = battle.place.toLngLat(target.x, target.y);
  return { from: { lng: round4(fromLng), lat: round4(fromLat) }, to: { name: battle.name, lng: round4(toLng), lat: round4(toLat) } };
};

// The run's beams as it hands them back: each from where its formation stands at the end, at the nearest of the
// other side's troops then (where it fell, from where it last fought), and dated the run's last day.
export const beamsAtEnd = (run, lastDate) => [...(run.beams?.values() ?? [])].map(({ battle, last, ...beam }) => {
  const entry = battle?.named?.find((one) => one.unitId === beam.unitId);
  const troop = entry ? battle.troops[entry.s]?.[entry.i] : null;
  const target = troop && troop.strength > 0 ? nearestEnemy(battle, entry.s, troop) : null;
  const places = target ? placesOf(battle, troop, target) : last;
  return { ...beam, date: clean(lastDate, 40) || beam.date, from: { name: `unit: ${beam.name}`, ...places.from }, to: places.to };
});

// Whether a strike is a formation's own (beamStrikes): played once the battlefields' replay has ended.
export const isBeamStrike = (strike) => String(strike?.id ?? "").startsWith("beam-");

// The day's fighting of the battle's named troops whose types strike, noted on the run (run.beams, by formation).
export const noteBeams = (battle, run, day) => {
  const types = run.input?.unitTypes;
  if (!Array.isArray(types) || types.length === 0 || !Array.isArray(battle.named) || battle.named.length === 0) return;
  const units = Array.isArray(run.input?.units) ? run.input.units : [];
  for (const entry of battle.named) {
    const troop = battle.troops[entry.s]?.[entry.i];
    if (!troop || !(troop.strength > 0) || !(troop.fought || troop.engaged)) continue;
    const unit = units.find((candidate) => clean(candidate?.id) === entry.unitId);
    const weapon = unitTypeOf(types, unit)?.strike;
    if (!unit || !STRIKE_WEAPONS.includes(weapon)) continue;
    const target = nearestEnemy(battle, entry.s, troop);
    if (!target) continue;
    run.beams ??= new Map();
    const kept = run.beams.get(entry.unitId) ?? { unitId: entry.unitId, name: clean(unit.name), owner: clean(unit.ownerCode ?? unit.owner), weapon, battlefield: battle.name, days: 0 };
    kept.days += 1;
    kept.date = run.dateOf(day);
    // (Where it fought, in case it has fallen by the run's end: beamsAtEnd.)
    kept.last = placesOf(battle, troop, target);
    kept.battle = battle;
    run.beams.set(entry.unitId, kept);
  }
};

// The strikes a run's beams make, as runtime/strikes.js keeps them.
export const beamStrikes = (beams) => (Array.isArray(beams) ? beams : []).map((beam, index) => ({
  id: clean(`beam-${clean(beam.date, 10)}-${index}-${clean(beam.unitId).toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, 40),
  eventId: "",
  date: clean(beam.date, 40),
  owner: clean(beam.owner),
  weapon: beam.weapon,
  count: Math.max(1, Math.min(BEAM_VOLLEYS_MOST, Math.round(Number(beam.days) || 1))),
  down: 0,
  from: beam.from,
  to: beam.to,
}));
