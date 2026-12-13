/*! Open Historia — War Command: what the War Council shows © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The War Council screen (stage 2 of docs/war-command.md) shows a head of state his wars as War Command fights them:
// for each war, his aim; for each of his fronts, the enemy, the stance (his order, or his general's choice), the
// general, the armies on it and the balance of strength; the attacks his generals mean to make next, each with its
// odds, so he can veto one; and the last dispatches and battles.
//
// The planned attacks are the engine's own: a day of the war is fought on a copy (engine.js fightWar), and the
// battles it opens are the plans. So what the screen says will happen is what the next time skip does, unless
// something changes before it.
//
// Pure, and loads in plain Node.

import { fightWar, frontsOf, staffStance } from "./engine.js";
import { MOBILISATION, STANCE_WORDS, councilOf, normalizeWarCommand } from "./model.js";

const list = (value) => (Array.isArray(value) ? value : []);
const r2 = (value) => Math.round(value * 100) / 100;
const MEN = 10000;

// councilView({ state, owners, neighbours, wars, weights, country, regionName, date })
export const councilView = ({ state, owners, neighbours, wars, weights = {}, country, regionName = (id) => id, date = "" }) => {
  const s = normalizeWarCommand(state);
  const council = councilOf(s, country);
  const mine = list(wars).filter((war) => (!war?.status || war.status === "active") && (list(war.sideA).includes(country) || list(war.sideB).includes(country)));
  const fronts = frontsOf({ owners, neighbours, wars: mine }).filter((front) => front.a === country || front.b === country);
  // A day ahead, on a copy: the attacks each side opens, with their odds and reasons.
  const ahead = fronts.length ? fightWar({ state: s, owners, neighbours, wars: mine, weights, days: 1, regionName }) : { state: s, battles: [] };
  const deployed = normalizeWarCommand(ahead.state);
  const powerOf = (who, frontId) => deployed.armies.filter((a) => a.country === who && a.front === frontId).reduce((sum, a) => sum + a.strength * (0.5 + a.org / 200), 0);
  return {
    country,
    mobilisation: { level: council.mobilisation, words: MOBILISATION[council.mobilisation].words },
    wars: mine.map((war) => {
      const ours = list(war.sideA).includes(country) ? war.sideA : war.sideB;
      const theirs = ours === war.sideA ? war.sideB : war.sideA;
      return { id: war.id, title: war.title || `${war.sideA[0]}–${war.sideB[0]} War`, allies: list(ours).filter((c) => c !== country), enemies: list(theirs), aim: council.aims[war.id] ?? null, began: ours === war.sideA };
    }),
    fronts: fronts.map((front) => {
      const enemy = front.a === country ? front.b : front.a;
      const ordered = council.fronts[front.id]?.stance || "";
      const myPower = powerOf(country, front.id);
      const theirPower = powerOf(enemy, front.id);
      const began = front.a === country;
      // The stance the engine fought in a day ahead (its general's bonus counted), and the staff's reckoning only where it has none.
      const chosen = ordered || ahead.stances?.[front.id]?.[country] || staffStance({ mine: myPower, theirs: theirPower, began, defendOnly: council.aims[front.war]?.goal === "defend" });
      const generalId = council.fronts[front.id]?.general;
      const general = deployed.generals.find((g) => g.id === generalId) ?? null;
      const armies = deployed.armies.filter((a) => a.country === country && a.front === front.id);
      const plans = ahead.battles.filter((b) => b.front === front.id && b.attacker === country);
      const threats = ahead.battles.filter((b) => b.front === front.id && b.attacker === enemy);
      return {
        id: front.id,
        war: front.war,
        enemy,
        name: `${enemy} front`,
        length: front.a === country ? front.borderA.length : front.borderB.length,
        stance: chosen,
        stanceWords: STANCE_WORDS[chosen],
        ordered: Boolean(ordered),
        general,
        armies: armies.map((a) => ({ id: a.id, name: a.name, men: Math.round(a.strength * MEN), full: Math.round(a.max * MEN), org: a.org })),
        balance: theirPower > 0 ? r2(myPower / theirPower) : null,
        // What his generals mean to attack, and what the enemy is going for.
        planned: plans.map((b) => ({ region: b.region, name: b.name, odds: b.odds, goes: b.result !== "held off", progress: b.before, why: b.reasons })),
        threatened: threats.map((b) => ({ region: b.region, name: b.name, odds: b.odds, goes: b.result !== "held off", progress: b.before })),
        vetoed: council.vetoed.filter((region) => front.a === country ? front.borderB.includes(region) : front.borderA.includes(region)).map((region) => ({ region, name: regionName(region) })),
      };
    }),
    // Every army on his fronts, his and the enemy's, and the fronts themselves, for the map (mapShapes.js).
    armiesOnFronts: deployed.armies.filter((a) => fronts.some((f) => f.id === a.front)).map((a) => ({ id: a.id, name: a.name, country: a.country, front: a.front, men: Math.round(a.strength * MEN), org: a.org })),
    frontShapes: fronts,
    generals: s.generals.filter((g) => g.country === country && g.status !== "dead"),
    dispatches: s.dispatches.filter((d) => d.country === country).slice(-8).reverse(),
    battles: s.battles.filter((b) => b.attacker === country || b.defender === country).slice(-20).reverse(),
    date,
  };
};
