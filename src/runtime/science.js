/*! Open Historia — the player's science: a tree of technologies, research, labs and the race © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Create me some sort of science system … a tech tree of sorts", with discoveries that raise the stats and speed the
// next ones (a player, 2026-12-07). world.science keeps:
//
//   tree         the technologies the player can research: a field, a tier (1 to 5), what it needs first, what it
//                unlocks (the scenario's unit types by name), and whether it is a state secret;
//   research     what is being researched now: a technology of the tree, a lab, a funding level, its progress;
//   discoveries  what has been discovered (or stolen), when, and the stat it raised;
//   labs, scientists  where research is done and by whom: they make it faster;
//   rivals       other powers' breakthroughs the story has told of, and those stolen from the player.
//
// The game does every sum (settleResearch), never a model: a time skip moves each project by its days, at a pace set by
// its tier, its funding, the field's stat, its lab and its scientists, and the discoveries already made in that field;
// it pays each project's yearly cost for those days from the stat the settings name (a project the stat cannot pay for
// stalls); and a project that reaches 100% is a discovery, which raises its field's stat. A technology that unlocks a
// unit type keeps it out of the player's hands until it is discovered (lockedUnitTypes, told to every reading).
//
// The Advisor changes it all with [SCIENCE] lines; a time skip only tells of rivals, thefts and what happens to labs
// and scientists (scienceUpdates). Pure, and runs in bare node.
//
// "is there any way to change the tech research to reflect the nation's tech score?" (HazePURPLEx, 2026-12-07): a
// nation well ahead of the world was researching basics at below the normal pace, and the story told of rivals'
// breakthroughs as if it had nothing of its own. So the field's score is the player's STANDING:
//   - every technology of the tree up to the tier its score has reached (KNOWN_TIER_STEP a tier) is already known
//     (withKnownTechs): it is not researched again, and counts as found for what needs it and the units it unlocks;
//   - research is faster the further the player is ahead of the other powers' average in its field, slower behind;
//   - the time skip and the Advisor are told where the player stands in each field against the best of the rest, so
//     a rival's breakthrough where the player is ahead is told as catching up (standingText).

import { addGameDays, diffGameDays, isGameDate, normalizeGameDate } from "./gameDates.js";
import { parseLooseDate } from "./household.js";
import { parseAmount } from "./character.js";

export const SCIENCE_MOST = Object.freeze({ tree: 300, research: 30, discoveries: 400, labs: 60, scientists: 200, rivals: 300 });
export const TIERS = Object.freeze([1, 2, 3, 4, 5]);
export const FUNDING = Object.freeze({
  paused: { speed: 0, cost: 0 },
  low: { speed: 0.5, cost: 0.4 },
  standard: { speed: 1, cost: 1 },
  crash: { speed: 2, cost: 3 },
});
export const SCIENTIST_STATUSES = Object.freeze(["working", "missing", "defected", "dead", "retired"]);
// How long a technology of each tier takes at standard funding with every factor at its middle, and what it costs a
// year at standard funding (scaled by the settings' costScale), and how much it raises its field's stat.
export const DEFAULT_SCIENCE_SETTINGS = Object.freeze({
  moneyStat: "strategicReserves",
  costScale: 1,
  baseDays: Object.freeze([60, 120, 240, 480, 900]),
  yearlyCost: Object.freeze([50e6, 150e6, 400e6, 1e9, 2.5e9]),
  boost: Object.freeze([2, 3, 4, 5, 6]),
  // Each field and the stat it reads its pace from and raises; "" for a field without one.
  fields: Object.freeze([
    Object.freeze({ name: "Physics", stat: "physicsTech" }),
    Object.freeze({ name: "Biology", stat: "biologyTech" }),
    Object.freeze({ name: "Chemistry", stat: "chemistryTech" }),
    Object.freeze({ name: "Space", stat: "spaceReach" }),
    Object.freeze({ name: "Engineering", stat: "" }),
    Object.freeze({ name: "Computing", stat: "" }),
    Object.freeze({ name: "Military", stat: "" }),
  ]),
  // Who writes to the player of a breakthrough, in that channel: "" for nobody.
  reporter: "",
  // Whether the game chooses the research itself (autoResearch): every lab with nothing to do starts the next
  // technology of its field at each time skip.
  auto: false,
});

const text = (value, most = 300) => String(value ?? "").replace(/\r/g, "").replace(/[ \t]+/g, " ").trim().slice(0, most).trim();
const oneLine = (value, most = 300) => text(value, most).replace(/\s*\n\s*/g, " ");
// A name as compared: case, spacing and punctuation aside, and a leading "the" ("The Rose Collider" is the Rose Collider).
export const foldName = (value) => oneLine(value, 120).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/^the /, "");
const same = (a, b) => Boolean(foldName(a)) && foldName(a) === foldName(b);
const list = (value) => (Array.isArray(value) ? value : []);
const dateOf = (value) => (isGameDate(oneLine(value, 20)) ? normalizeGameDate(oneLine(value, 20)) : "");
const yes = (value) => value === true || /^(y|yes|true|1|secret)$/i.test(oneLine(value, 10));
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const round2 = (value) => Math.round(value * 100) / 100;
// A list of names; "none", "nothing", "n/a" or "-" alone is no name (an Advisor's "requires: None").
const NO_NAME = /^(none|nothing|n\/a|-)$/i;
const names = (value) => (Array.isArray(value) ? value : String(value ?? "").split(/[,;]/)).map((name) => oneLine(name, 100)).filter((name) => name && !NO_NAME.test(name));
const numberList = (value, fallback, low, high) => {
  const given = (Array.isArray(value) ? value : String(value ?? "").split(/[,;\s]+/)).map((entry) => parseAmount(entry)).filter((entry) => Number.isFinite(entry));
  return TIERS.map((_, index) => clamp(Number.isFinite(given[index]) ? given[index] : fallback[index], low, high));
};

const normalizeSettings = (raw = {}) => {
  const fields = list(raw.fields).length
    ? list(raw.fields).map((entry) => ({ name: oneLine(entry?.name ?? entry, 40), stat: oneLine(entry?.stat, 60) })).filter((entry) => entry.name)
    : DEFAULT_SCIENCE_SETTINGS.fields.map((entry) => ({ ...entry }));
  const seen = new Set();
  return {
    moneyStat: raw.moneyStat === undefined ? DEFAULT_SCIENCE_SETTINGS.moneyStat : oneLine(raw.moneyStat, 60),
    costScale: clamp(Number(raw.costScale) || DEFAULT_SCIENCE_SETTINGS.costScale, 0, 1000),
    baseDays: numberList(raw.baseDays, DEFAULT_SCIENCE_SETTINGS.baseDays, 1, 100000),
    yearlyCost: numberList(raw.yearlyCost, DEFAULT_SCIENCE_SETTINGS.yearlyCost, 0, 1e15),
    boost: numberList(raw.boost, DEFAULT_SCIENCE_SETTINGS.boost, 0, 100),
    fields: fields.filter((entry) => !seen.has(foldName(entry.name)) && seen.add(foldName(entry.name))).slice(0, 16),
    reporter: oneLine(raw.reporter, 80),
    auto: raw.auto === true || (typeof raw.auto === "string" && yes(raw.auto)),
  };
};
const fieldOf = (settings, value) => settings.fields.find((entry) => same(entry.name, value))?.name || settings.fields.at(-1)?.name || "General";
const tierOf = (value) => clamp(Math.trunc(Number(value)) || 1, 1, 5);

const normalizeTech = (raw, settings) => {
  const name = oneLine(raw?.name, 100);
  if (!name) return null;
  return { id: oneLine(raw.id, 60), name, field: fieldOf(settings, raw.field), tier: tierOf(raw.tier), requires: names(raw.requires).slice(0, 8), unlocks: names(raw.unlocks).slice(0, 8), description: oneLine(raw.description, 400), secret: yes(raw.secret) };
};
const normalizeProject = (raw) => {
  const tech = oneLine(raw?.tech, 100);
  if (!tech) return null;
  const funding = Object.keys(FUNDING).find((key) => key === oneLine(raw.funding, 20).toLowerCase()) || "standard";
  return { id: oneLine(raw.id, 60), tech, lab: oneLine(raw.lab, 100), funding, progress: round2(clamp(Number(raw.progress) || 0, 0, 100)), started: dateOf(raw.started), stalled: raw.stalled === true, notes: oneLine(raw.notes, 300) };
};
const normalizeDiscovery = (raw, settings) => {
  const name = oneLine(raw?.name, 100);
  if (!name) return null;
  return { id: oneLine(raw.id, 60), name, field: fieldOf(settings, raw.field), tier: tierOf(raw.tier), date: dateOf(raw.date), round: Math.max(0, Math.trunc(Number(raw.round)) || 0), stolenFrom: oneLine(raw.stolenFrom, 100), boost: clamp(Number(raw.boost) || 0, 0, 100), notes: oneLine(raw.notes, 300), secret: yes(raw.secret), ...(raw.known === true ? { known: true } : {}) };
};
const normalizeLab = (raw, settings) => {
  const name = oneLine(raw?.name, 100);
  if (!name) return null;
  return { id: oneLine(raw.id, 60), name, field: raw.field ? fieldOf(settings, raw.field) : "", quality: clamp(Math.trunc(Number(raw.quality)) || 0, 0, 50), location: oneLine(raw.location, 120), notes: oneLine(raw.notes, 300), secret: yes(raw.secret) };
};
const normalizeScientist = (raw, settings) => {
  const name = oneLine(raw?.name, 100);
  if (!name) return null;
  const status = SCIENTIST_STATUSES.find((entry) => entry === oneLine(raw.status, 20).toLowerCase()) || "working";
  return { id: oneLine(raw.id, 60), name, field: raw.field ? fieldOf(settings, raw.field) : "", lab: oneLine(raw.lab, 100), skill: clamp(Math.trunc(Number(raw.skill)) || 0, 0, 25), status, notes: oneLine(raw.notes, 300) };
};
const normalizeRival = (raw, settings) => {
  const name = oneLine(raw?.name, 100);
  const country = oneLine(raw?.country, 100);
  if (!name || !country) return null;
  return { id: oneLine(raw.id, 60), country, name, field: fieldOf(settings, raw.field), date: dateOf(raw.date), stolenFromUs: raw.stolenFromUs === true, notes: oneLine(raw.notes, 300) };
};

const withIds = (records, prefix) => {
  const taken = new Set();
  let index = 0;
  return records.map((record) => {
    if (record.id && !taken.has(record.id)) {
      taken.add(record.id);
      return record;
    }
    let id;
    do id = `${prefix}-${(index += 1)}`; while (taken.has(id));
    taken.add(id);
    return { ...record, id };
  });
};
const unique = (records, key) => {
  const seen = new Set();
  return records.filter((record) => !seen.has(foldName(key(record))) && seen.add(foldName(key(record))));
};

export const normalizeScience = (raw) => {
  const source = raw && typeof raw === "object" ? raw : {};
  const settings = normalizeSettings(source.settings);
  return {
    tree: withIds(unique(list(source.tree).map((entry) => normalizeTech(entry, settings)).filter(Boolean), (r) => r.name).slice(0, SCIENCE_MOST.tree), "tech"),
    research: withIds(unique(list(source.research).map(normalizeProject).filter(Boolean), (r) => r.tech).slice(0, SCIENCE_MOST.research), "res"),
    discoveries: withIds(unique(list(source.discoveries).map((entry) => normalizeDiscovery(entry, settings)).filter(Boolean), (r) => r.name).slice(-SCIENCE_MOST.discoveries), "disc"),
    labs: withIds(unique(list(source.labs).map((entry) => normalizeLab(entry, settings)).filter(Boolean), (r) => r.name).slice(0, SCIENCE_MOST.labs), "lab"),
    scientists: withIds(unique(list(source.scientists).map((entry) => normalizeScientist(entry, settings)).filter(Boolean), (r) => r.name).slice(0, SCIENCE_MOST.scientists), "sci"),
    rivals: withIds(list(source.rivals).map((entry) => normalizeRival(entry, settings)).filter(Boolean).slice(-SCIENCE_MOST.rivals), "rival"),
    settings,
  };
};
export const emptyScience = () => normalizeScience({});
export const keepsScience = (world) => {
  const s = normalizeScience(world?.science);
  return Boolean(s.tree.length || s.research.length || s.discoveries.length || s.labs.length);
};

// --- The tree -----------------------------------------------------------------------------------

export const isDiscovered = (science, name) => science.discoveries.some((entry) => same(entry.name, name));
export const missingFor = (science, tech) => tech.requires.filter((need) => !isDiscovered(science, need));
// What a technology of the tree is to the player now: known (by the field's standing, withKnownTechs), discovered,
// researching, available or locked (its needs unmet).
export const techStatus = (science, tech) => {
  const found = science.discoveries.find((entry) => same(entry.name, tech.name));
  if (found) return found.known ? "known" : "discovered";
  if (science.research.some((project) => same(project.tech, tech.name))) return "researching";
  return missingFor(science, tech).length ? "locked" : "available";
};
// The unit types the player cannot field yet: those a technology unlocks that has not been discovered.
export const lockedUnitTypes = (science) => {
  const s = normalizeScience(science);
  const open = new Set(s.tree.filter((tech) => isDiscovered(s, tech.name)).flatMap((tech) => tech.unlocks.map(foldName)));
  return [...new Map(s.tree.filter((tech) => !isDiscovered(s, tech.name)).flatMap((tech) => tech.unlocks.filter((unit) => !open.has(foldName(unit))).map((unit) => [foldName(unit), { unit, tech: tech.name }]))).values()];
};

// --- The standing ------------------------------------------------------------------------------------

const statValue = (world, player, key) => {
  const value = key ? world?.countryStats?.[player]?.customStats?.[key] : undefined;
  return value !== null && value !== "" && Number.isFinite(Number(value)) ? Number(value) : null;
};
// A field's score reaches a tier every KNOWN_TIER_STEP points: 20 knows tier 1, 40 tier 2, … 100 all five.
export const KNOWN_TIER_STEP = 20;
export const knownTierOf = (score) => (Number.isFinite(Number(score)) && score !== null ? clamp(Math.floor(Number(score) / KNOWN_TIER_STEP), 0, 5) : 0);
// Where the player stands in each field with a stat: [{ name, stat, mine, average, best: { country, value } | null,
// knownTier }], the average and the best of the other powers whose sheets carry that stat.
export const fieldStanding = (science, { world = null, player = "" } = {}) => {
  const s = normalizeScience(science);
  const sheets = world?.countryStats && typeof world.countryStats === "object" ? world.countryStats : {};
  return s.settings.fields.filter((field) => field.stat).map((field) => {
    const mine = statValue(world, player, field.stat);
    const others = Object.keys(sheets).filter((country) => country !== player)
      .map((country) => ({ country, value: statValue(world, country, field.stat) }))
      .filter((entry) => entry.value !== null);
    const average = others.length ? round2(others.reduce((sum, entry) => sum + entry.value, 0) / others.length) : null;
    const best = others.reduce((top, entry) => (!top || entry.value > top.value ? entry : top), null);
    return { name: field.name, stat: field.stat, mine, average, best, knownTier: knownTierOf(mine) };
  });
};
// The science as the player's standing makes it: each technology of the tree up to its field's known tier, not yet
// discovered, is among the discoveries as `known` (never kept: settleResearch and the panel's edits write the stored
// science, without them).
export const withKnownTechs = (science, { world = null, player = "" } = {}) => {
  const s = normalizeScience(science);
  if (!world || !player) return s;
  const tiers = new Map(fieldStanding(s, { world, player }).map((field) => [foldName(field.name), field.knownTier]));
  const known = s.tree
    .filter((tech) => !isDiscovered(s, tech.name) && tech.tier <= (tiers.get(foldName(tech.field)) || 0))
    .map((tech) => ({ name: tech.name, field: tech.field, tier: tech.tier, secret: tech.secret, known: true }));
  return known.length ? normalizeScience({ ...s, discoveries: [...s.discoveries, ...known] }) : s;
};
const keptScience = (science) => normalizeScience({ ...science, discoveries: science.discoveries.filter((entry) => !entry.known) });

// --- The pace and the cost ------------------------------------------------------------------------
export const STANDING_POINTS = 40;
export const STANDING_RANGE = Object.freeze([0.5, 2.5]);
// How many percent a project moves a day, and why: { perDay, factors }.
export const paceOf = (science, project, { world = null, player = "" } = {}) => {
  const s = normalizeScience(science);
  const tech = s.tree.find((entry) => same(entry.name, project.tech));
  const tier = tech?.tier || 1;
  const field = tech?.field || "";
  const fieldStat = s.settings.fields.find((entry) => same(entry.name, field))?.stat || "";
  const stat = statValue(world, player, fieldStat);
  const standing = fieldStat ? fieldStanding(s, { world, player }).find((entry) => entry.stat === fieldStat) : null;
  const lab = s.labs.find((entry) => same(entry.name, project.lab));
  const team = s.scientists.filter((person) => person.status === "working" && lab && same(person.lab, lab.name));
  const labPoints = lab ? lab.quality + (lab.field && !same(lab.field, field) ? -10 : 0) + team.reduce((sum, person) => sum + person.skill, 0) : 0;
  const factors = {
    funding: FUNDING[project.funding]?.speed ?? 1,
    // Against the other powers' average in the field: level is 1, each STANDING_POINTS ahead one more, behind one
    // less, from STANDING_RANGE[0] to [1]. With no one else to measure against, by the score alone, as it was.
    stat: stat === null ? 1 : standing?.average !== null && standing?.average !== undefined
      ? round2(clamp(1 + (stat - standing.average) / STANDING_POINTS, STANDING_RANGE[0], STANDING_RANGE[1]))
      : 0.5 + clamp(stat, 0, 100) / 100,
    lab: clamp(1 + labPoints / 100, 0.8, 2),
    momentum: Math.min(2, 1 + 0.05 * s.discoveries.filter((entry) => same(entry.field, field)).length),
  };
  const perDay = (100 / s.settings.baseDays[tier - 1]) * factors.funding * factors.stat * factors.lab * factors.momentum;
  return { perDay: Math.round(perDay * 1000) / 1000, factors };
};
export const yearlyCostOf = (science, project) => {
  const s = normalizeScience(science);
  const tier = s.tree.find((entry) => same(entry.name, project.tech))?.tier || 1;
  return round2(s.settings.yearlyCost[tier - 1] * s.settings.costScale * (FUNDING[project.funding]?.cost ?? 1));
};
export const daysLeft = (science, project, options) => {
  const { perDay } = paceOf(science, project, options);
  return perDay > 0 ? Math.ceil((100 - project.progress) / perDay) : null;
};

// The world after a period from `from` to `to`: each project that can go on (its needs discovered, paid for) moves
// by its days; one that reaches 100% is a discovery, raising its field's stat. { world, discovered, stalled, spent }.
// "Can we add an option to automate it too?" (HazePURPLEx, 2026-12-07). With the settings' `auto` on, the game
// chooses the research: each lab with no project of its own starts the technology of its field that can be researched
// now (its needs found, not known, not under way) of the lowest tier, first on the tree among equals, at standard
// funding; with no labs at all, one project goes on at a time, the same way across every field. `science` as the
// standing shows it (withKnownTechs). Returns { science, started: [{ tech, lab }] }.
export const autoResearch = (science, { date = "" } = {}) => {
  let s = normalizeScience(science);
  const started = [];
  if (!s.settings.auto) return { science: s, started };
  const nextIn = (field) => s.tree
    .filter((tech) => techStatus(s, tech) === "available" && (!field || same(tech.field, field)))
    .sort((a, b) => a.tier - b.tier)[0] ?? null;
  const begin = (tech, lab) => {
    s = normalizeScience({ ...s, research: [...s.research, { tech: tech.name, lab, funding: "standard", started: date }] });
    started.push({ tech: tech.name, lab });
  };
  if (!s.labs.length) {
    const tech = s.research.length ? null : nextIn("");
    if (tech) begin(tech, "");
    return { science: s, started };
  }
  for (const lab of s.labs) {
    if (s.research.some((project) => same(project.lab, lab.name))) continue;
    const tech = nextIn(lab.field);
    if (tech) begin(tech, lab.name);
  }
  return { science: s, started };
};

// A project on a technology the player's standing already knows is no project: it is ended (`known`).
// With the settings' `auto` on, the idle labs are set to work first (autoResearch), and what they began is `started`.
export const settleResearch = (world, player, from, to, { round = 0 } = {}) => {
  let s = normalizeScience(world?.science);
  if (!isGameDate(from) || !isGameDate(to)) return { world, discovered: [], stalled: [], spent: 0, known: [], started: [] };
  const days = Math.max(0, diffGameDays(from, to));
  if (!days) return { world, discovered: [], stalled: [], spent: 0, known: [], started: [] };
  // The research the game chooses: started on the period's first day, from the science as the standing shows it,
  // and kept without what the standing knows.
  const chosen = autoResearch(withKnownTechs(s, { world, player }), { date: from });
  if (chosen.started.length) s = keptScience(chosen.science);
  if (!s.research.length) return { world: chosen.started.length ? { ...world, science: s } : world, discovered: [], stalled: [], spent: 0, known: [], started: [] };
  const view = withKnownTechs(s, { world, player });
  const known = [];
  let stats = { ...(world?.countryStats?.[player]?.customStats || {}) };
  const moneyKey = s.settings.moneyStat;
  const pays = moneyKey && moneyKey in stats;
  let spent = 0;
  const discovered = [];
  const stalled = [];
  const research = [];
  for (const project of s.research) {
    const tech = s.tree.find((entry) => same(entry.name, project.tech));
    if (view.discoveries.some((entry) => entry.known && same(entry.name, project.tech))) { known.push(project.tech); continue; }
    if (project.funding === "paused") { research.push({ ...project, stalled: false }); continue; }
    if (tech && missingFor(view, tech).length) { research.push({ ...project, stalled: true }); stalled.push(project.tech); continue; }
    const cost = round2((yearlyCostOf(s, project) * days) / 365);
    if (pays && cost > (Number(stats[moneyKey]) || 0)) { research.push({ ...project, stalled: true }); stalled.push(project.tech); continue; }
    if (pays && cost) { stats[moneyKey] = round2((Number(stats[moneyKey]) || 0) - cost); spent += cost; }
    const { perDay } = paceOf(s, project, { world: { ...world, countryStats: { ...world?.countryStats, [player]: { ...world?.countryStats?.[player], customStats: stats } } }, player });
    const progress = round2(Math.min(100, project.progress + perDay * days));
    if (progress < 100) { research.push({ ...project, progress, stalled: false }); continue; }
    // Discovered on the day it reached 100%.
    const onDay = Math.max(0, Math.min(days, Math.ceil((100 - project.progress) / Math.max(perDay, 1e-9))));
    const date = addGameDays(from, onDay) || to;
    const tier = tech?.tier || 1;
    const field = tech?.field || fieldOf(s.settings, "");
    const boost = s.settings.boost[tier - 1];
    const fieldStat = s.settings.fields.find((entry) => same(entry.name, field))?.stat || "";
    if (fieldStat && fieldStat in stats) stats[fieldStat] = clamp(round2((Number(stats[fieldStat]) || 0) + boost), 0, 100);
    discovered.push({ name: project.tech, field, tier, date, round, boost: fieldStat && fieldStat in stats ? boost : 0, secret: tech?.secret === true, unlocks: tech?.unlocks || [] });
  }
  s = keptScience({ ...s, research, discoveries: [...s.discoveries, ...discovered.map((entry) => ({ ...entry }))] });
  const playerStats = world?.countryStats?.[player];
  const nextWorld = { ...world, science: s, ...(playerStats?.customStats ? { countryStats: { ...world.countryStats, [player]: { ...playerStats, customStats: stats } } } : {}) };
  return { world: nextWorld, discovered, stalled, spent: round2(spent), known, started: chosen.started };
};

// --- Changes -------------------------------------------------------------------------------------------
//
//   [SCIENCE] tech add | name: Railgun Prototypes | field: Physics | tier: 2 | requires: Superconductors | unlocks: Railgun Battery
//   [SCIENCE] research start | tech: Railgun Prototypes | lab: Caltech Annex | funding: crash
//   [SCIENCE] research update | tech: Railgun Prototypes | funding: paused      (research stop | tech: …)
//   [SCIENCE] lab add | name: Caltech Annex | field: Physics | quality: 20 | location: Pasadena
//   [SCIENCE] scientist add | name: Dr Mira Patel | field: Physics | lab: Caltech Annex | skill: 10
//   [SCIENCE] scientist update | name: Dr Mira Patel | status: defected
//   [SCIENCE] rival add | country: Celestial Republic | name: Fusion Ignition | field: Physics
//   [SCIENCE] steal | name: Fusion Ignition | from: Celestial Republic        (our spies took it)
//   [SCIENCE] stolen | name: Railgun Prototypes | by: Eurasian Federation     (theirs took ours)
//   [SCIENCE] discovery add | name: … | field: … | tier: …                    (the Advisor and the panel only)

const KEY_ALIASES = { needs: "requires", prerequisites: "requires", prereqs: "requires", unlock: "unlocks", technology: "tech", project: "tech", what: "description", who: "name", owner: "country", power: "country", thief: "by", stolenby: "by", stolenfrom: "from" };
const keyOf = (raw) => {
  const flat = String(raw || "").toLowerCase().replace(/[^a-z]/g, "");
  return KEY_ALIASES[flat] || flat;
};
const KINDS = new Set(["tech", "research", "lab", "scientist", "rival", "steal", "stolen", "discovery"]);

// The fields a line can carry, by their own names or an alias.
const LINE_KEYS = new Set(["name", "field", "tier", "requires", "unlocks", "description", "secret", "tech", "lab", "funding", "notes", "quality", "location", "skill", "status", "country", "from", "by", "date", ...Object.keys(KEY_ALIASES)]);
// A line written with commas between its fields where `|` belongs ("name: X, field: Physics, tier: 1"), as an Advisor
// wrote one (2026-12-07): split before each ", <field>:" whose field is one a line can carry, and nowhere else.
const splitFields = (line) => {
  const cuts = [];
  for (const match of line.matchAll(/,\s*([A-Za-z][A-Za-z ]{0,24}?)\s*:/g)) {
    if (LINE_KEYS.has(match[1].toLowerCase().replace(/[^a-z]/g, ""))) cuts.push(match.index);
  }
  const pieces = [];
  let start = 0;
  for (const cut of cuts) {
    pieces.push(line.slice(start, cut));
    start = line.indexOf(",", cut) + 1;
  }
  pieces.push(line.slice(start));
  return pieces;
};

export const readScienceLines = (reply) => {
  const ops = [];
  for (const match of String(reply ?? "").matchAll(/^[ \t>*-]*\[SCIENCE\][ \t]*(.*)$/gim)) {
    const [head, ...parts] = match[1].split("|").flatMap(splitFields);
    const [kindWord = "", opWord = ""] = head.trim().toLowerCase().replace(/:$/, "").split(/\s+/);
    const kind = kindWord === "technology" ? "tech" : kindWord;
    if (!KINDS.has(kind)) continue;
    const op = ["add", "update", "remove", "start", "stop"].includes(opWord) ? opWord : "add";
    const fields = {};
    for (const part of parts) {
      const colon = part.indexOf(":");
      if (colon < 0) continue;
      const key = keyOf(part.slice(0, colon));
      if (key) fields[key] = part.slice(colon + 1).trim();
    }
    ops.push({ kind, op, fields });
  }
  return ops;
};
export const withoutScienceLines = (reply) => String(reply ?? "")
  .replace(/^[ \t>*-]*\[SCIENCE\].*(?:\r?\n|$)/gim, "")
  .replace(/\n{3,}/g, "\n\n")
  .trim();

const upsert = (records, name, make, update) => {
  const at = records.findIndex((record) => same(record.name ?? record.tech, name));
  return at < 0 ? [...records, make()] : records.map((record, index) => (index === at ? update(record) : record));
};
const given = (fields, keys) => Object.fromEntries(keys.filter((key) => fields[key] !== undefined && fields[key] !== "").map((key) => [key, fields[key]]));

// `public`: the ops come from a time skip, which may only tell of rivals, thefts, labs and scientists, and nothing of
// the player's tree, research or discoveries but what was stolen from them.
export const applyScienceOps = (science, ops, { date = "", round = 0, public: fromWorld = false } = {}) => {
  let s = normalizeScience(science);
  const notes = [];
  const when = (value) => parseLooseDate(value, date) || date;
  for (const { kind, op, fields } of list(ops)) {
    const name = oneLine(fields.name || fields.tech, 100);
    if (fromWorld && ["tech", "research", "discovery"].includes(kind)) continue;
    if (kind === "tech" && name) {
      if (op === "remove") { s = { ...s, tree: s.tree.filter((tech) => !same(tech.name, name)) }; notes.push(`${name} off the tree`); continue; }
      const values = given(fields, ["field", "tier", "requires", "unlocks", "description", "secret"]);
      s = { ...s, tree: upsert(s.tree, name, () => ({ name, ...values }), (tech) => ({ ...tech, ...values })) };
      notes.push(`${name} on the tree`);
    } else if (kind === "research" && name) {
      const tech = s.tree.find((entry) => same(entry.name, name));
      if (op === "stop" || op === "remove") { s = { ...s, research: s.research.filter((project) => !same(project.tech, name)) }; notes.push(`research on ${name} stopped`); continue; }
      if (isDiscovered(s, name)) continue;
      // A technology not on the tree yet goes onto it, in the field named.
      if (!tech) s = { ...s, tree: [...s.tree, { name, field: fields.field, tier: fields.tier || 1 }] };
      const values = given(fields, ["lab", "funding", "notes"]);
      s = { ...s, research: upsert(s.research, name, () => ({ tech: name, started: date, ...values }), (project) => ({ ...project, ...values })) };
      notes.push(`researching ${name}`);
    } else if (kind === "lab" && name) {
      if (op === "remove") { s = { ...s, labs: s.labs.filter((lab) => !same(lab.name, name)) }; notes.push(`${name} closed`); continue; }
      const values = given(fields, ["field", "quality", "location", "notes", "secret"]);
      if (fromWorld && s.labs.find((lab) => same(lab.name, name))?.secret) continue;
      s = { ...s, labs: upsert(s.labs, name, () => ({ name, ...values }), (lab) => ({ ...lab, ...values })) };
      notes.push(`${name}`);
    } else if (kind === "scientist" && name) {
      if (op === "remove") { s = { ...s, scientists: s.scientists.filter((person) => !same(person.name, name)) }; notes.push(`${name} gone`); continue; }
      const values = given(fields, ["field", "lab", "skill", "status", "notes"]);
      s = { ...s, scientists: upsert(s.scientists, name, () => ({ name, ...values }), (person) => ({ ...person, ...values })) };
      notes.push(`${name}${values.status ? `: ${values.status}` : ""}`);
    } else if (kind === "rival" && name && fields.country) {
      if (s.rivals.some((entry) => same(entry.name, name) && same(entry.country, fields.country))) continue;
      s = { ...s, rivals: [...s.rivals, { country: fields.country, name, field: fields.field, date: when(fields.date), notes: fields.notes }] };
      notes.push(`${fields.country}: ${name}`);
    } else if (kind === "steal" && name) {
      if (isDiscovered(s, name)) continue;
      const from = oneLine(fields.from, 100);
      const theirs = s.rivals.find((entry) => same(entry.name, name));
      const tech = s.tree.find((entry) => same(entry.name, name));
      const field = tech?.field || theirs?.field || fields.field;
      const tier = tech?.tier || tierOf(fields.tier);
      s = { ...s, research: s.research.filter((project) => !same(project.tech, name)), discoveries: [...s.discoveries, { name, field, tier, date: when(fields.date), round, stolenFrom: from || theirs?.country || "", boost: 0, notes: fields.notes }] };
      notes.push(`${name} stolen${from ? ` from ${from}` : ""}`);
    } else if (kind === "stolen" && name && fields.by) {
      if (s.rivals.some((entry) => same(entry.name, name) && same(entry.country, fields.by))) continue;
      s = { ...s, rivals: [...s.rivals, { country: fields.by, name, field: s.tree.find((entry) => same(entry.name, name))?.field || fields.field, date: when(fields.date), stolenFromUs: true, notes: fields.notes }] };
      notes.push(`${fields.by} stole ${name}`);
    } else if (kind === "discovery" && name) {
      if (op === "remove") { s = { ...s, discoveries: s.discoveries.filter((entry) => !same(entry.name, name)) }; continue; }
      if (isDiscovered(s, name)) continue;
      const tech = s.tree.find((entry) => same(entry.name, name));
      s = { ...s, research: s.research.filter((project) => !same(project.tech, name)), discoveries: [...s.discoveries, { name, field: tech?.field || fields.field, tier: tech?.tier || fields.tier, date: when(fields.date), round, notes: fields.notes, secret: tech?.secret || fields.secret }] };
      notes.push(`${name} discovered`);
    }
    s = normalizeScience(s);
  }
  return { science: normalizeScience(s), notes };
};

// The world with a reply's (or a time skip's) [SCIENCE] changes applied: { world, changed, notes, reply }.
export const fileScienceReply = (world, reply, { date = "", round = 0, public: fromWorld = false } = {}) => {
  const ops = Array.isArray(reply) ? readScienceLines(reply.map((row) => (String(row).startsWith("[SCIENCE]") ? row : `[SCIENCE] ${row}`)).join("\n")) : readScienceLines(reply);
  const shown = Array.isArray(reply) ? "" : withoutScienceLines(reply);
  if (!ops.length) return { world, changed: false, notes: [], reply: shown };
  const before = normalizeScience(world?.science);
  const done = applyScienceOps(before, ops, { date, round, public: fromWorld });
  const changed = JSON.stringify(done.science) !== JSON.stringify(before);
  return { world: changed ? { ...world, science: done.science } : world, changed, notes: changed ? done.notes : [], reply: shown };
};

// --- As the readings are told it -------------------------------------------------------------------------

const unlocksText = (tech) => (tech.unlocks.length ? `, unlocks ${tech.unlocks.join(", ")}` : "");
// Where the player stands in each field, and what follows for the story: told to the time skip and the Advisor.
export const standingText = (science, { world = null, player = "" } = {}) => {
  const rows = fieldStanding(science, { world, player }).filter((row) => row.mine !== null);
  if (!rows.length) return "";
  const who = player || "The player";
  const lines = [`Where ${who} stands in each field (its score out of 100; the best of the other powers): ${rows.map((row) => `${row.name} ${row.mine}${row.best ? ` (best: ${row.best.country} ${row.best.value})` : ""}`).join("; ")}.`];
  const ahead = rows.filter((row) => row.best && row.mine > row.best.value);
  if (ahead.length) {
    lines.push(`${who} is ahead of every other power in ${ahead.map((row) => `${row.name} (by ${round2(row.mine - row.best.value)})`).join(", ")}. A rival's breakthrough there reaches what ${who} already has: tell it as catching up, and the further behind, the smaller it is beside ${who}. No rival passes ${who} in a field unless an event of the period shows how.`);
  }
  const knows = rows.filter((row) => row.knownTier > 0);
  if (knows.length) lines.push(`By its standing ${who} already has every technology of a field up to ${knows.map((row) => `tier ${row.knownTier} in ${row.name}`).join(", ")}: never an achievement or a breakthrough for ${who} now.`);
  return lines.join("\n");
};

export const scienceSheetText = (science, { secrets = false, world = null, player = "" } = {}) => {
  const s = withKnownTechs(science, { world, player });
  const shown = (record) => secrets || !record.secret;
  const lines = [];
  const discovered = s.discoveries.filter((entry) => shown(entry) && !entry.known);
  const knownHere = s.discoveries.filter((entry) => shown(entry) && entry.known);
  if (knownHere.length) lines.push(`Already known by its standing in the field (not researched): ${knownHere.map((d) => `${d.name} (${d.field}, tier ${d.tier})`).join("; ")}`);
  if (discovered.length) lines.push(`Discovered: ${discovered.map((d) => `${d.name} (${d.field}, tier ${d.tier}${d.date ? `, ${d.date}` : ""}${d.stolenFrom ? `, stolen from ${d.stolenFrom}` : ""}${secrets && d.secret ? ", secret" : ""})`).join("; ")}`);
  const researching = s.research.filter((project) => secrets || !s.tree.find((tech) => same(tech.name, project.tech))?.secret);
  if (researching.length) lines.push(`Researching: ${researching.map((p) => `${p.tech} ${Math.floor(p.progress)}%${p.lab ? ` at ${p.lab}` : ""}, ${p.funding}${p.stalled ? ", stalled" : ""}${secrets ? (() => { const left = daysLeft(s, p, { world, player }); return left ? `, about ${left} days left` : ""; })() : ""}`).join("; ")}`);
  if (secrets) {
    const open = s.tree.filter((tech) => techStatus(s, tech) === "available");
    if (open.length) lines.push(`Can research next: ${open.map((tech) => `${tech.name} (${tech.field}, tier ${tech.tier}${unlocksText(tech)})`).join("; ")}`);
    const locked = s.tree.filter((tech) => techStatus(s, tech) === "locked");
    if (locked.length) lines.push(`Needs more first: ${locked.map((tech) => `${tech.name} (needs ${missingFor(s, tech).join(", ")})`).join("; ")}`);
  }
  const labs = s.labs.filter(shown);
  if (labs.length) lines.push(`Labs: ${labs.map((lab) => `${lab.name}${lab.field ? ` (${lab.field})` : ""}${lab.location ? ` in ${lab.location}` : ""}`).join("; ")}`);
  const team = s.scientists.filter((person) => person.status === "working" && (secrets || !s.labs.find((lab) => same(lab.name, person.lab))?.secret));
  if (team.length) lines.push(`Scientists: ${team.map((person) => `${person.name}${person.field ? ` (${person.field})` : ""}${person.lab ? `, ${person.lab}` : ""}`).join("; ")}`);
  const locks = lockedUnitTypes(s);
  if (locks.length) lines.push(`Not yet fieldable (their technology is undiscovered): ${locks.map((lock) => `${lock.unit} (needs ${lock.tech})`).join("; ")}`);
  if (s.rivals.length) lines.push(`Rivals' breakthroughs: ${s.rivals.slice(-12).map((r) => `${r.country}: ${r.name}${r.stolenFromUs ? " (stolen from us)" : ""}`).join("; ")}`);
  return lines.join("\n");
};

const GRAMMAR = [
  "To change his science, add one line per change at the end of the reply (the game files them, takes them out of what is shown, and does every sum: progress, cost and the stats a discovery raises):",
  "[SCIENCE] <tech|research|lab|scientist|rival|steal|stolen|discovery> <add|update|remove|start|stop> | field: value | field: value",
  "tech (name, field, tier 1 to 5, requires: names discovered first, unlocks: unit type names, description, secret: yes); research start or update (tech, lab, funding: paused, low, standard or crash; a tech not on the tree is put on it); research stop (tech); lab (name, field, quality 0 to 50, location, secret); scientist (name, field, lab, skill 0 to 25, status: working, missing, defected, dead or retired); rival (country, name, field); steal (name, from: the country his spies took it from); stolen (name, by: the country that took it); discovery add (name, field, tier) only when he insists a thing is simply known.",
  "Never write progress or money yourself, and never call a technology discovered that the game has not: research runs on its own every time skip.",
].join("\n");

export const advisorScienceBlock = (science, { world = null, player = "", date = "", round = 0 } = {}) => {
  const s = normalizeScience(science);
  const fresh = s.discoveries.filter((entry) => entry.round && round > 0 && entry.round === round - 1);
  return [
    `[${player || "The player"}'s Science, Kept by the Game]`,
    scienceSheetText(s, { secrets: true, world, player }) || "Nothing researched yet.",
    standingText(s, { world, player }),
    fresh.length ? `Breakthroughs at the end of the last time skip: ${fresh.map((entry) => entry.name).join(", ")}.` : "",
    `Fields and the stats they read and raise: ${s.settings.fields.map((field) => `${field.name}${field.stat ? ` (${field.stat})` : ""}`).join(", ")}. A technology can only be researched once everything it requires is discovered; more discoveries in a field make the next ones faster. Every ${KNOWN_TIER_STEP} points of a field's score is a tier of it already known, which is never researched: put the tree's first technologies of a field above what its score knows. Research is faster the further ahead of the other powers' average the field is.${date ? ` Today is ${date}.` : ""}`,
    s.settings.auto ? "The player has the game choose the research: at every time skip each idle lab starts the next technology of its field on the tree, lowest tier first. Keep the tree stocked above what is known, so the labs always have something to start; start or stop research yourself only when he asks." : "",
    GRAMMAR,
  ].filter(Boolean).join("\n\n");
};

export const SCIENCE_UPDATES_FIELD = "scienceUpdates";
// The time skip's view: what the world could know of his science, the breakthroughs made as the last skip ended (to
// show them and their first effects), and the unit types still out of his reach.
export const skipScienceBlock = (science, { player = "", round = 0, world = null } = {}) => {
  const s = withKnownTechs(science, { world, player });
  const sheet = scienceSheetText(s, { secrets: false, world, player });
  const standing = standingText(s, { world, player });
  const fresh = s.discoveries.filter((entry) => !entry.secret && !entry.known && round > 0 && entry.round === round - 1 && !entry.stolenFrom);
  if (!sheet && !fresh.length) return "";
  return [
    `[${player}'s Science]`,
    sheet,
    standing,
    fresh.length ? `Breakthroughs ${player} made as the last period ended (show each being announced or put to use, and how others react): ${fresh.map((entry) => `${entry.name} (${entry.field})`).join("; ")}` : "",
    lockedUnitTypes(s).length ? `${player} cannot field the unit types listed as not yet fieldable: no event raises one for ${player} until its technology is discovered.` : "",
  ].filter(Boolean).join("\n");
};
export const scienceUpdatesRule = (player = "the player") => [
  "[How Science Is Recorded]",
  `When an event of this period has another power make a scientific breakthrough, ${player}'s spies steal a technology or a power steal one of ${player}'s, or one of ${player}'s labs or scientists change (a lab founded, bombed or closed; a scientist hired, killed, missing or defected), write a scienceUpdates line, one line a change:`,
  "rival add | country: <power> | name: <breakthrough> | field: <field>  ·  steal | name: <technology> | from: <power>  ·  stolen | name: <technology> | by: <power>  ·  lab add|update|remove | name: … | location: …  ·  scientist add|update | name: … | lab: … | status: working, missing, defected, dead or retired",
  `- ${player}'s own research and discoveries are the game's to work out: never write them. Empty if none.`,
].join("\n");

// --- The panel's own edits ---------------------------------------------------------------------------------

export const SCIENCE_COLLECTIONS = Object.freeze(["tree", "research", "discoveries", "labs", "scientists", "rivals"]);
export const withScienceRecord = (science, collection, record) => {
  const s = normalizeScience(science);
  if (!SCIENCE_COLLECTIONS.includes(collection) || !record) return s;
  const at = record.id ? s[collection].findIndex((entry) => entry.id === record.id) : -1;
  const next = at < 0 ? [...s[collection], { ...record, id: record.id || "" }] : s[collection].map((entry, index) => (index === at ? { ...entry, ...record } : entry));
  return normalizeScience({ ...s, [collection]: next });
};
export const withoutScienceRecord = (science, collection, id) => {
  const s = normalizeScience(science);
  if (!SCIENCE_COLLECTIONS.includes(collection)) return s;
  return normalizeScience({ ...s, [collection]: s[collection].filter((entry) => entry.id !== id) });
};
export const withScienceSettings = (science, settings) => {
  const s = normalizeScience(science);
  return normalizeScience({ ...s, settings: { ...s.settings, ...settings } });
};
