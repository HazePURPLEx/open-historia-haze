/*! Open Historia — a formation's own strike, played on the map when it fought © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "any chance during the battle we can see crimsons beams as hes fighting" (a player, 2026-12-07).
//
// A scenario's own unit type may name a STRIKE (runtime/unitTypes.js `strike`: one of runtime/strikes.js
// STRIKE_WEAPONS, a titan's "titan strike" above all). Each day a named troop of such a type attacks or is
// attacked on a battlefield (combat.js: fought, engaged), it is noted here, with the nearest of the other side's
// troops as its target. The run hands back one strike a formation (`beams`): from where it last fought, at what it
// last fought, a volley for each day it fought up to BEAM_VOLLEYS_MOST. The game puts it with the turn's strikes,
// so the map plays it when the turn lands (Game/AI/frontTurn.js), as it plays every other strike.
//
// Pure, and runs in bare node.

import { STRIKE_WEAPONS } from "../strikes.js";
import { unitTypeOf } from "../unitTypes.js";

export const BEAM_VOLLEYS_MOST = 3;

const clean = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const round4 = (value) => Math.round(value * 10000) / 10000;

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
    let target = null;
    let nearest = Infinity;
    for (const enemy of battle.troops[1 - entry.s] ?? []) {
      if (!(enemy.strength > 0)) continue;
      const dx = enemy.x - troop.x;
      const dy = enemy.y - troop.y;
      const far = dx * dx + dy * dy;
      if (far < nearest) {
        nearest = far;
        target = enemy;
      }
    }
    if (!target) continue;
    const [fromLng, fromLat] = battle.place.toLngLat(troop.x, troop.y);
    const [toLng, toLat] = battle.place.toLngLat(target.x, target.y);
    run.beams ??= new Map();
    const kept = run.beams.get(entry.unitId) ?? { unitId: entry.unitId, name: clean(unit.name), owner: clean(unit.ownerCode ?? unit.owner), weapon, battlefield: battle.name, days: 0 };
    kept.days += 1;
    kept.date = run.dateOf(day);
    kept.from = { name: `unit: ${kept.name}`, lng: round4(fromLng), lat: round4(fromLat) };
    kept.to = { name: battle.name, lng: round4(toLng), lat: round4(toLat) };
    run.beams.set(entry.unitId, kept);
  }
};

// The strikes a run's beams make, as runtime/strikes.js keeps them.
export const beamStrikes = (beams) => (Array.isArray(beams) ? beams : []).map((beam, index) => ({
  id: clean(`beam-${index}-${clean(beam.unitId).toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, 40),
  eventId: "",
  date: clean(beam.date, 40),
  owner: clean(beam.owner),
  weapon: beam.weapon,
  count: Math.max(1, Math.min(BEAM_VOLLEYS_MOST, Math.round(Number(beam.days) || 1))),
  down: 0,
  from: beam.from,
  to: beam.to,
}));
