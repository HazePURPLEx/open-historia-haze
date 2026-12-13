/*! Open Historia — influence: its lines filed against the game's own names © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The [INFLUENCE] lines of an Advisor's reply and the "influence" lines of a time skip (influence.js), filed against
// the names the game knows: a country by its exact identity (polityIdentity.js resolvePolityIdentity, nothing
// unknown), a region by its exact id or name in the map's region catalog (assets.js). A name the game does not know is
// not filed.
import { getPrimedScenarioRegionCatalog } from "./assets.js";
import { applyInfluenceOps, fadedInfluence, normalizeInfluence, readInfluenceLines, withoutInfluenceLines } from "./influence.js";
import { resolvePolityIdentity } from "./polityIdentity.js";

const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();

const lookupsFor = (world) => {
  const catalog = getPrimedScenarioRegionCatalog() ?? [];
  const byId = new Map(catalog.map((entry) => [fold(entry.id), entry.id]));
  const byName = new Map();
  for (const entry of catalog) if (!byName.has(fold(entry.name))) byName.set(fold(entry.name), entry.id);
  return {
    countryOf: (name) => resolvePolityIdentity(name, world, { allowUnknown: false }).resolved || "",
    regionIdOf: (name) => byId.get(fold(name)) ?? byName.get(fold(name)) ?? "",
  };
};

// The Advisor's reply: its [INFLUENCE] lines filed and taken out. { world, changed, notes, reply }
export const fileInfluenceReply = (world, reply, { date = "" } = {}) => {
  const ops = readInfluenceLines(reply, { tagged: true });
  if (!ops.length) return { world, changed: false, notes: [], reply: String(reply ?? "") };
  const done = applyInfluenceOps(world?.influence, ops, { date, ...lookupsFor(world) });
  return { world: done.changed ? { ...world, influence: done.influence } : world, changed: done.changed, notes: done.notes, reply: withoutInfluenceLines(reply) };
};

// A time skip: what was not renewed fades, then its lines are filed. { influence, notes }
export const settleInfluence = (world, lines, { date = "" } = {}) => {
  const ops = readInfluenceLines((Array.isArray(lines) ? lines : []).map(String).join("\n"), { tagged: false });
  const lookups = lookupsFor(world);
  const renewed = new Set(ops.map((op) => (op.region ? `regions|${lookups.regionIdOf(op.target)}|${lookups.countryOf(op.influencer)}` : `countries|${lookups.countryOf(op.target)}|${lookups.countryOf(op.influencer)}`)));
  const faded = fadedInfluence(world?.influence, renewed);
  const done = applyInfluenceOps(faded, ops, { date, ...lookups });
  return { influence: normalizeInfluence(done.influence), notes: done.notes };
};
