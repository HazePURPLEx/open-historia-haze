/*! Open Historia — what he does on foot in a colony of his, kept in the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The walk (Game/Space/walk, Game/Space/arms) says what happened, here it is written down, at once: whoever was shot is dead and one fewer lives there; a dome that
// lost its air has its dead, and gives nothing until it is mended; and where the people of a colony speak for themselves (factions.js) they hold it against him.
// Its numbers are on the Rules & AI page. Being beaten costs nothing and is kept nowhere. Nothing of it is told to the AI. Pure.
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { colonyBy, withDomeLost, withoutPeople } from "./colony.js";
import { districtOf } from "./districts.js";
import { withHeldAgainst } from "./factions.js";
import { ageOf, told, withAge } from "./record.js";
import { standing } from "./standing.js";

const count = (value) => value.toLocaleString("en-GB"), fold = (value) => String(value ?? "").trim().toLowerCase(), people = (many) => (many === 1 ? "Somebody" : `${count(many)} people`);
// (Several on one day in one colony are one line.)
const tell = (world, row, joined) => withAge(world, (age) => { const all = ageOf(world).told, old = all.find((one) => one.what === row.what && one.id === row.id && one.on === row.on && (one.at ?? "") === (row.at ?? "")); return old ? { told: all.map((one) => (one === old ? joined(old) : one)) } : told(age, row); });
const shotSaid = (colony, names, dead) => { const others = dead - names.length, who = names.length ? `${names.slice(0, 3).join(", ")}${dead > Math.min(3, names.length) ? ` and ${count(dead - Math.min(3, names.length))} more` : ""}` : people(others); return `${who} ${dead === 1 ? "was" : "were"} shot dead in ${colony.name}`; };

/** Somebody he killed there. `name`: theirs, where they have a card (whoever he spoke to has one, talk/about.js spokenTo); "" for one of those who live there. `lives`: false for a guest from elsewhere; `counted`: they are among the dead of a dome already, and only their card doesn't say so yet. { world }. */
export const withKilled = (world, { colony: id = "", name = "", lives = true, counted = false } = {}, { date }) => {
  const colony = colonyBy(world, id), all = world?.circle?.people || [], card = name ? all.find((one) => fold(one.name) === fold(name)) : null; if (!colony || card?.status === "dead") return { world };
  let next = card ? { ...world, circle: { ...world.circle, people: all.map((one) => (one === card ? { ...one, status: "dead", died: date } : one)) } } : world; if (counted) return { world: next }; if (lives) next = withoutPeople(next, id, 1, date).world;
  const names = name ? [name] : [], row = { on: date, what: "shot", id, place: colony.place, names, dead: 1, says: shotSaid(colony, names, 1) };
  return { world: withHeldAgainst(tell(next, row, (old) => { const both = [...(old.names || []), ...names], dead = old.dead + 1; return { ...old, names: both, dead, says: shotSaid(colony, both, dead) }; }), id, ruleNumber(world, "n-shot-mood"), date) };
};

/** A dome there has lost its air. `at`: its plot. `names`: those with a card who died in it. { world, dead, on }: how many died, and the day it is mended. */
export const withAirLost = (world, { colony: id = "", at = -1, names = [] } = {}, { date }) => {
  const colony = colonyBy(world, id), stands = colony && standing(colony, date), what = stands?.get(at)?.what; if (!what) return { world, dead: 0, on: "" };
  // (As many live under one dome as under the next. A dome that has been mended in the same moment, where he has struck that rule, has its dead all the same.)
  const share = Math.ceil(((colony.people / stands.size) * ruleNumber(world, "n-dome-dead")) / 100), gone = new Set(names.map(fold)), all = world?.circle?.people || [], known = all.filter((one) => gone.has(fold(one.name)) && one.status !== "dead");
  let next = known.length ? { ...world, circle: { ...world.circle, people: all.map((one) => (known.includes(one) ? { ...one, status: "dead", died: date } : one)) } } : world;
  const without = withoutPeople(next, id, Math.max(share, known.length), date), lost = ruleHolds(world, "n-dome") ? withDomeLost(without.world, id, at, date) : { world: without.world, on: "" }; next = lost.world;
  const row = { on: date, what: "dome", id, at, place: colony.place, dead: without.died, says: `The dome of the ${districtOf(what).name.toLowerCase()} in ${colony.name} lost its air${without.died ? `. ${people(without.died)} died` : ", and nobody died"}` };
  return { world: withHeldAgainst(tell(next, row, () => row), id, ruleNumber(world, "n-dome-mood"), date), dead: without.died, on: lost.on };
};

/** The domes without air there, by their plots. */
export const airlessIn = (colony, date) => (colony?.plots || []).filter((one) => one.lost && one.on > date).map(({ at }) => at);
/** All he did there in one go, so that it is one change with one Undo (arms/tally.js gathers it). `killed`: withKilled's, one for each; `lost`: withAirLost's, one for each dome. { world, dead }. */
export const withFoughtOn = (world, { colony = "", killed = [], lost = [] } = {}, when) => {
  const had = colonyBy(world, colony)?.people || 0; let next = world;
  for (const one of killed) next = withKilled(next, { colony, ...one }, when).world; for (const one of lost) next = withAirLost(next, { colony, ...one }, when).world;
  return { world: next, dead: had - (colonyBy(next, colony)?.people || 0) };
};

/** What arms/leak.js goes by, with his own numbers for it. `usual`: its LEAK. `rocket`: how hard a rocket hits and how far round it, `blade`: how hard a sword does (arms/fight.js). */
export const leakRules = (world, usual) => ({ ...usual, shuts: ruleNumber(world, "n-dome-shuts") / 100, thin: ruleNumber(world, "n-dome-thin") / 100, rocket: { harm: ruleNumber(world, "n-rocket-harm"), bursts: ruleNumber(world, "n-rocket-wide") }, blade: { harm: ruleNumber(world, "n-blade-harm") } });
