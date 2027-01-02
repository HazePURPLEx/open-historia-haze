/*! Open Historia — the player's science: a tree of technologies, research, labs and the race © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Create me some sort of science system … a tech tree of sorts", with discoveries that raise the stats and speed the
// next ones (a player, 2026-12-07). world.science keeps:
//
//   tree         the technologies the player can research: a field, a tier (1 to 10), what it needs first, what it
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
//
// "Fusion is NOWHERE near in the real world and the republica already has fusion" (HazePURPLEx, 2026-12-07): a
// scenario's own scale says what a score means (25 the world of 2016, 35 commercial fusion), so
//   - the ladder of known tiers is the scenario's: tier 1 known at settings.tierFrom, one more every tierStep;
//   - the story is shown what each field's score means, in the scenario's own words (standingText `describe`);
//   - with the TECH SHIELD on (settings.shield), nobody steals the player's technology and no other power's score in a
//     field rises above what it held when the shield first saw it (`held`, holdRivals, heldSheet), but by what the
//     player shares with it ([SCIENCE] share: up to that technology's tier, kept); and the player's power can make
//     a technology real at once ([SCIENCE] manifest), a discovery like any other.

import { keptOf, mostOf, noneTooMany } from "./rules/numbers.js";
import { researchPlan, researchWork, reviewResearch } from "./researchOrders.js";
import { afterDiscovery } from "./factoryResearch.js";
import { lineBody, taggedLine, wordLine } from "./recordLine.js";
import { addGameDays, diffGameDays, isGameDate, normalizeGameDate } from "./gameDates.js";
import { parseLooseDate } from "./household.js";
import { parseAmount } from "./character.js";
import { scoreSaid } from "./amounts.js";
import { militaryLookup } from "./militaryStats.js";
import { personStatRow, personStatValue, withPersonStat } from "./person.js";
import { powerEffectsOf } from "./powerEffects.js";
import { techAtWork, worksOf } from "./techAtWork.js";
import { statsAtWork, withReason } from "./yourStats.js";
import { labsOpening } from "./space/atWork.js";
import { spaceTechNamed } from "./space/places.js";
import { knows } from "./space/age/knows.js";
import { techNamed as ageTechNamed } from "./space/age/techs.js";
import { fromDesigns } from "./net/military.js";
import { netSteps } from "./net/works.js";
import { FORESIGHT_SKIP, researchBoostOf } from "./ais.js";
import { doorSays } from "./doorsSay.js";
import { heldForBills } from "./payday.js";

export const SCIENCE_MOST = Object.freeze({ tree: 300, get research() { return keptOf("m-research"); }, discoveries: 400, labs: 60, scientists: 200, rivals: 300, shared: 300 });
// Ten tiers: the first five what the world of 2016 can reach in a lifetime, six to ten what lies past it (by the
// default ladder, a field's score of 120 knows tier 6 and 200 tier 10). "imagine a star trek type upgrades"
// (HazePURPLEx, 2026-12-07).
export const TIERS = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
export const TIER_MOST = TIERS.length;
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
  baseDays: Object.freeze([60, 120, 240, 480, 900, 1300, 1800, 2400, 3100, 4000]),
  yearlyCost: Object.freeze([50e6, 150e6, 400e6, 1e9, 2.5e9, 4e9, 6e9, 9e9, 13e9, 20e9]),
  boost: Object.freeze([2, 3, 4, 5, 6, 8, 10, 12, 14, 16]),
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
  // The ladder of tiers a field's score already knows: tier 1 at tierFrom, one more every tierStep.
  tierFrom: 20,
  tierStep: 20,
  // The tech shield: no theft of the player's technology, no other power rising in a field but by what is shared.
  shield: false,
  // Fork: the first tier that is never researched, only granted by the player ([SCIENCE] manifest); 11 for none
  // ("the only way I want these available is if I directly grant them", HazePURPLEx, 2026-12-09, of tiers 6 to 10).
  grantedFrom: 11,
});

const text = (value, most = 300) => String(value ?? "").replace(/\r/g, "").replace(/[ \t]{2,}|\t/g, " ").trim().slice(0, most).trim();
const oneLine = (value, most = 300) => text(value, most).replace(/\s*\n\s*/g, " ");
// A name as compared: case, spacing and punctuation aside, and a leading "the" ("The Rose Collider" is the Rose Collider).
export const foldName = (value) => oneLine(value, 120).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/^the /, "");
const same = (a, b) => Boolean(foldName(a)) && foldName(a) === foldName(b);
const list = (value) => (Array.isArray(value) ? value : []);
const dateOf = (value) => { const said = oneLine(value, 20); return isGameDate(said) ? normalizeGameDate(said) : ""; };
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
    // 0 is free research, not "unset".
    costScale: clamp(Number.isFinite(parseAmount(raw.costScale)) ? parseAmount(raw.costScale) : DEFAULT_SCIENCE_SETTINGS.costScale, 0, 1000),
    baseDays: numberList(raw.baseDays, DEFAULT_SCIENCE_SETTINGS.baseDays, 1, 100000),
    yearlyCost: numberList(raw.yearlyCost, DEFAULT_SCIENCE_SETTINGS.yearlyCost, 0, 1e15),
    boost: numberList(raw.boost, DEFAULT_SCIENCE_SETTINGS.boost, 0, 100),
    fields: fields.filter((entry) => !seen.has(foldName(entry.name)) && seen.add(foldName(entry.name))).slice(0, 16),
    reporter: oneLine(raw.reporter, 80),
    auto: raw.auto === true || (typeof raw.auto === "string" && yes(raw.auto)),
    // Research handed to someone to carry on (runtime/commitments.js): an idle lab starts the next technology, within
    // the same time skip too, as soon as the last one is found.
    ...(raw.carryOn === true ? { carryOn: true } : {}),
    tierFrom: clamp(Number.isFinite(parseAmount(raw.tierFrom)) ? parseAmount(raw.tierFrom) : DEFAULT_SCIENCE_SETTINGS.tierFrom, 0, 100),
    tierStep: clamp(Number.isFinite(parseAmount(raw.tierStep)) && parseAmount(raw.tierStep) > 0 ? parseAmount(raw.tierStep) : DEFAULT_SCIENCE_SETTINGS.tierStep, 1, 100),
    shield: raw.shield === true || (typeof raw.shield === "string" && yes(raw.shield)),
    grantedFrom: clamp(Math.trunc(Number.isFinite(parseAmount(raw.grantedFrom)) ? parseAmount(raw.grantedFrom) : DEFAULT_SCIENCE_SETTINGS.grantedFrom), 1, TIER_MOST + 1),
  };
};
// Whether a technology is past what research reaches: only the player grants it (settings.grantedFrom).
export const onlyGranted = (science, tech) => Boolean(tech) && tierOf(tech.tier) >= normalizeScience(science).settings.grantedFrom;
// A field as written: its name, else one of its words or one sharing its first five letters ("Quantum physics",
// "Biological", "Computer science"); "" for none (matchField). A field none of them is fell silently into the last
// one, Military (review, 2026-12-10): the lines' reader notes it now (applyScienceOps).
const matchField = (settings, value) => {
  const exact = settings.fields.find((entry) => same(entry.name, value));
  if (exact) return exact.name;
  const said = foldName(value).split(" ").filter((word) => word.length >= 4);
  const near = settings.fields.filter((entry) => {
    const own = foldName(entry.name);
    return said.some((word) => word === own || (own.length >= 5 && word.length >= 5 && word.slice(0, 5) === own.slice(0, 5)));
  });
  return near.length === 1 ? near[0].name : "";
};
const fieldOf = (settings, value) => matchField(settings, value) || settings.fields.at(-1)?.name || "General";
// "Tier 4", "4 (advanced)": the first number (review, 2026-12-10: read as tier 1).
// The best a lab and one of its scientists can be.
const LAB_MOST = 50, SKILL_MOST = 25;
const tierOf = (value) => clamp(Math.trunc(Number(String(value ?? "").match(/\d+/)?.[0])) || 1, 1, TIER_MOST);
// A funding level as written: "Crash program", "crash", "high", "halted" (review, 2026-12-10: only the bare word was
// read, and anything else was standard).
const FUNDING_WORDS = { paused: "paused", pause: "paused", halted: "paused", halt: "paused", stopped: "paused", frozen: "paused", none: "paused", low: "low", minimal: "low", reduced: "low", limited: "low", standard: "standard", normal: "standard", full: "standard", regular: "standard", crash: "crash", high: "crash", maximum: "crash", max: "crash", emergency: "crash", priority: "crash" };
const fundingOf = (value) => FUNDING_WORDS[foldName(value).split(" ")[0]] || "";

// What a technology does to the player's stats once, when it is discovered: [{ stat, change }], from records or from
// what a person or the Advisor writes ("industrialCapacity +10, publicHealth +5"; "stat: -3" too). "add effects yes"
// (HazePURPLEx, 2026-12-07): a tier 5 discovery raised its field by +6 and nothing else.
export const TECH_EFFECTS_MOST = 8;
// The stats' ranges as the scenario's sheet sets them, { key: [least, most] }, from its rows (statIndexDefinitions.js
// flattenStatSheetRows). A stat with no maximum has none. "If all stats are 100 ... is there anyway to increase it"
// (HazePURPLEx, 2026-12-07): a discovery's boost stopped at 100 whatever the sheet said; it now stops at the sheet's.
// A stat the sheet gives no minimum has none either, as the stats engine itself reads it (server/statIndexDefinitions.js
// clamps only to a bound that is set): "fix 4" (HazePURPLEx, 2026-12-07), after a review found an effect could not take
// such a stat below 0. Only where there is no sheet to read at all does a stat stop at 0 (rangeOf).
const boundOf = (value, none) => (value === null || value === undefined || value === "" || !Number.isFinite(Number(value)) ? none : Number(value));
export const statBoundsFrom = (rows) => Object.fromEntries(list(rows).filter((row) => row?.key).map((row) => [row.key, [boundOf(row.minimum, -Infinity), boundOf(row.maximum, Infinity)]]));
// The game's own figures a technology's effects may move besides the scenario's stats: what each does in play, and
// its range. A technology "with in-game effects" (HazePURPLEx, 2026-12-07) changes how the player's forces fight, how
// fast its economy and people grow, how far it stands on its own, and how steady it is, through the same figures
// the war engine (militaryPower.js), the monthly economy and the stats panel read.
export const NATIVE_EFFECTS = Object.freeze({
  "military.technology": { range: [0, 100], does: "how advanced its forces' weapons are: battle strength and military power" },
  "military.quality": { range: [0, 100], does: "how well its forces are trained and led: battle strength" },
  "military.land": { range: [0, 100], does: "its land arm in battle" },
  "military.sea": { range: [0, 100], does: "its navy in battle" },
  "military.air": { range: [0, 100], does: "its air arm in battle" },
  "military.readiness": { range: [0, 100], does: "how ready its forces are to fight now" },
  "military.manpowerShare": { range: [0.1, 100], does: "the share of its people who can fight, in points" },
  "economy.gdpGrowth": { range: [-50, 50], does: "its yearly economic growth in percent, for good" },
  "economy.inflation": { range: [-100, 1000], does: "its yearly inflation in percent" },
  "economy.unemployment": { range: [0, 100], does: "its unemployment in percent" },
  "population.annualGrowthRate": { range: [-20, 20], does: "its yearly population growth in percent, for good" },
  "indices.energyAutonomy": { range: [0, 100], does: "how far it powers itself" },
  "indices.foodAutonomy": { range: [0, 100], does: "how far it feeds itself" },
  "indices.economicIndependence": { range: [0, 100], does: "how far its economy stands alone" },
  "indices.internalSecurity": { range: [0, 100], does: "its grip on its own territory" },
  "indices.sovereignty": { range: [0, 100], does: "how freely it makes its own choices" },
  stability: { range: [0, 100], does: "how stable it is" },
});
// One of those figures of a power's sheet moved: { sheet, change } with the change it actually made, and `missing`
// where it moved nothing for want of the figure. A military figure the sheet does not hold yet starts from what the
// scenario's author gave the power, else 50. Any other one the sheet does not hold is not moved at all: "3" (HazePURPLEx,
// 2026-12-07, after a review found "indices.energyAutonomy +5" set a sheet without the index to 5%, and "stability +5" a
// sheet without stability to 5, worse than the game reading none). Each of those is read only where it is set.
const presentFigure = (value) => value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value));
const withNativeEffect = (sheet, key, change, { world = null, player = "" } = {}) => {
  const native = NATIVE_EFFECTS[key];
  if (!native) return { sheet, change: 0 };
  const [section, field] = key.includes(".") ? key.split(".") : ["", key];
  const holder = section ? (sheet?.[section] && typeof sheet[section] === "object" ? sheet[section] : {}) : sheet;
  if (!presentFigure(holder?.[field]) && section !== "military") return { sheet, change: 0, missing: true };
  const before = presentFigure(holder?.[field]) ? Number(holder[field]) : Number(militaryLookup(world)(player)?.[field] ?? 50);
  const after = clamp(round2(before + change), native.range[0], native.range[1]);
  if (after === before) return { sheet, change: 0 };
  const next = section ? { ...sheet, [section]: { ...holder, [field]: after } } : { ...sheet, [field]: after };
  return { sheet: next, change: round2(after - before) };
};
// A technology's effects on the player's sheet: the scenario's stats (within `bounds`) and the game's own figures.
// { sheet, applied: [{ stat, change }], missing: [stat] }, `missing` the effects that moved nothing because the sheet
// holds no such figure or stat.
export const withTechEffects = (sheet, effects, { bounds = {}, world = null, player = "" } = {}) => {
  let next = sheet && typeof sheet === "object" ? sheet : {};
  const applied = [];
  const missing = [];
  for (const effect of list(effects)) {
    if (NATIVE_EFFECTS[effect.stat]) {
      const moved = withNativeEffect(next, effect.stat, effect.change, { world, player });
      next = moved.sheet;
      if (moved.change) applied.push({ stat: effect.stat, change: moved.change });
      if (moved.missing) missing.push(effect.stat);
      continue;
    }
    const custom = next.customStats && typeof next.customStats === "object" ? next.customStats : null;
    if (!custom || !(effect.stat in custom)) { missing.push(effect.stat); continue; }
    const [least, most] = rangeOf(bounds, effect.stat, Infinity);
    const before = Number(custom[effect.stat]) || 0;
    const after = clamp(round2(before + effect.change), least, most);
    if (after === before) continue;
    next = { ...next, customStats: { ...custom, [effect.stat]: after } };
    applied.push({ stat: effect.stat, change: round2(after - before) });
  }
  return { sheet: next, applied, missing };
};
// Which of the game's own figures the player's sheet holds now, and so which a technology's effects can move (a
// military one always can).
export const nativeFiguresOn = (sheet) => Object.keys(NATIVE_EFFECTS).filter((key) => {
  const [section, field] = key.includes(".") ? key.split(".") : ["", key];
  if (section === "military") return true;
  return presentFigure(section ? sheet?.[section]?.[field] : sheet?.[field]);
});
// An effect as a reader is told it: "military technology +10", "yearly economic growth +1".
const EFFECT_WORDS = { "military.technology": "military technology", "military.quality": "military quality", "military.land": "land forces", "military.sea": "naval forces", "military.air": "air forces", "military.readiness": "military readiness", "military.manpowerShare": "share of people under arms", "economy.gdpGrowth": "yearly economic growth", "economy.inflation": "inflation", "economy.unemployment": "unemployment", "population.annualGrowthRate": "yearly population growth", "indices.energyAutonomy": "energy autonomy", "indices.foodAutonomy": "food autonomy", "indices.economicIndependence": "economic independence", "indices.internalSecurity": "internal security", "indices.sovereignty": "sovereignty", stability: "stability" };
export const effectWords = (effects) => list(effects).map((effect) => `${EFFECT_WORDS[effect.stat] || String(effect.stat).replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase()} ${effect.change > 0 ? "+" : ""}${effect.change}`).join(", ");
// A stat's range: the sheet's where it is given, else from 0 to `most` (a field's score 100, as before).
const rangeOf = (bounds, key, most = 100) => (Array.isArray(bounds?.[key]) ? bounds[key] : [0, most]);
const KEY_OF_WORDS = Object.fromEntries(Object.entries(EFFECT_WORDS).map(([key, words]) => [words, key]));
// Fork: the sheet's own path to a scenario stat ("customStats.industrialCapacity", as a tree built in play wrote its
// effects) is that stat, the key the sheet keeps it under: written so, every such effect moved nothing and was logged
// "not on the sheet" while the sheet held it (a player's log, 2026-12-09).
const SHEET_STAT_PATH = "customStats.";
const effectKeyOf = (said) => {
  const words = String(said ?? "").trim().replace(/\s+/g, " ");
  if (!words) return "";
  if (words.startsWith(SHEET_STAT_PATH) && words.length > SHEET_STAT_PATH.length && !words.includes(" ")) return words.slice(SHEET_STAT_PATH.length);
  if (!words.includes(" ")) return words;
  const native = KEY_OF_WORDS[words.toLowerCase()];
  if (native) return native;
  const [first, ...rest] = words.split(" ");
  return `${first.toLowerCase()}${rest.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join("")}`;
};
export const parseEffects = (value) => {
  const entries = Array.isArray(value)
    ? value.map((entry) => (typeof entry === "string" ? entry : `${entry?.stat ?? ""} ${entry?.change ?? ""}`))
    : String(value ?? "").split(/[,;\n]/);
  const kept = [];
  for (const entry of entries) {
    // A key ("industrialCapacity +10") or its words ("industrial capacity +10", "military technology +15", "yearly
    // economic growth +2"): the words are made the key they read as, the game's own figures by what they are called.
    const match = /^\s*([A-Za-z][\w. ]*?)\s*:?\s*([+-]?\s*\d+(?:\.\d+)?)\s*%?\s*$/.exec(String(entry ?? ""));
    if (!match) continue;
    const stat = effectKeyOf(match[1]);
    const change = clamp(Number(match[2].replace(/\s+/g, "")), -100, 100);
    if (!stat || !change || kept.some((effect) => effect.stat === stat)) continue;
    kept.push({ stat, change: round2(change) });
  }
  return kept.slice(0, TECH_EFFECTS_MOST);
};
export const effectsText = (effects) => list(effects).map((effect) => `${effect.stat} ${effect.change > 0 ? "+" : ""}${effect.change}`).join(", ");
const normalizeTech = (raw, settings) => {
  const name = oneLine(raw?.name, 100);
  if (!name) return null;
  return { id: oneLine(raw.id, 60), name, field: fieldOf(settings, raw.field), tier: tierOf(raw.tier), requires: names(raw.requires).slice(0, 8), unlocks: names(raw.unlocks).slice(0, 8), effects: parseEffects(raw.effects), description: oneLine(raw.description, 400), secret: yes(raw.secret) };
};
const normalizeProject = (raw) => {
  const tech = oneLine(raw?.tech, 100);
  if (!tech) return null;
  const funding = fundingOf(raw.funding) || "standard";
  return { id: oneLine(raw.id, 60), tech, lab: oneLine(raw.lab, 100), funding, progress: round2(clamp(Number(raw.progress) || 0, 0, 100)), started: dateOf(raw.started), stalled: raw.stalled === true, notes: oneLine(raw.notes, 300), ...(raw.foresight === true ? { foresight: true } : {}), ...(raw.ahead === true ? { ahead: true } : {}) };
};
const normalizeDiscovery = (raw, settings) => {
  const name = oneLine(raw?.name, 100);
  if (!name) return null;
  return { id: oneLine(raw.id, 60), name, field: fieldOf(settings, raw.field), tier: tierOf(raw.tier), date: dateOf(raw.date), round: Math.max(0, Math.trunc(Number(raw.round)) || 0), stolenFrom: oneLine(raw.stolenFrom, 100), boost: clamp(Number(raw.boost) || 0, 0, 100), notes: oneLine(raw.notes, 300), secret: yes(raw.secret), ...(raw.known === true ? { known: true } : {}), ...(raw.manifested === true ? { manifested: true } : {}) };
};
const normalizeLab = (raw, settings) => {
  const name = oneLine(raw?.name, 100);
  if (!name) return null;
  return { id: oneLine(raw.id, 60), name, field: raw.field ? fieldOf(settings, raw.field) : "", quality: clamp(Math.trunc(Number(raw.quality)) || 0, 0, LAB_MOST), location: oneLine(raw.location, 120), notes: oneLine(raw.notes, 300), secret: yes(raw.secret) };
};
const normalizeScientist = (raw, settings) => {
  const name = oneLine(raw?.name, 100);
  if (!name) return null;
  const status = SCIENTIST_STATUSES.find((entry) => entry === oneLine(raw.status, 20).toLowerCase()) || "working";
  return { id: oneLine(raw.id, 60), name, field: raw.field ? fieldOf(settings, raw.field) : "", lab: oneLine(raw.lab, 100), skill: clamp(Math.trunc(Number(raw.skill)) || 0, 0, SKILL_MOST), status, notes: oneLine(raw.notes, 300) };
};
const normalizeRival = (raw, settings) => {
  const name = oneLine(raw?.name, 100);
  const country = oneLine(raw?.country, 100);
  if (!name || !country) return null;
  return { id: oneLine(raw.id, 60), country, name, field: fieldOf(settings, raw.field), date: dateOf(raw.date), stolenFromUs: raw.stolenFromUs === true, notes: oneLine(raw.notes, 300) };
};

const normalizeShare = (raw, settings) => {
  const name = oneLine(raw?.name, 100);
  const country = oneLine(raw?.country, 100);
  if (!name || !country) return null;
  return { id: oneLine(raw.id, 60), country, name, field: fieldOf(settings, raw.field), tier: tierOf(raw.tier), date: dateOf(raw.date), notes: oneLine(raw.notes, 300) };
};
const normalizeHeld = (raw) => Object.fromEntries(Object.entries(raw && typeof raw === "object" ? raw : {})
  .map(([country, stats]) => [oneLine(country, 100), Object.fromEntries(Object.entries(stats && typeof stats === "object" ? stats : {})
    .filter(([key, value]) => oneLine(key, 60) && Number.isFinite(Number(value)) && value !== null && value !== "")
    .map(([key, value]) => [oneLine(key, 60), round2(clamp(Number(value), -1e12, 1e12))]))])
  .filter(([country, stats]) => country && Object.keys(stats).length));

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
    // What the player has shared with whom, and each other power's score the tech shield holds it to.
    shared: withIds(list(source.shared).map((entry) => normalizeShare(entry, settings)).filter(Boolean).slice(-SCIENCE_MOST.shared), "share"),
    held: normalizeHeld(source.held),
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
// The player's own score in a field: his polity's sheet, or else his own record when he is one person who keeps that
// stat there (runtime/person.js), as his money is read in settleResearch ("Fix the code", HazePURPLEx, 2026-12-11: a
// field linked to Fitness or Charm read nothing, so his skills neither set his pace nor rose with what he learned).
const ownStatValue = (world, player, key) => {
  const sheet = statValue(world, player, key);
  if (sheet !== null || !key || !personStatRow(world?.person, key)) return sheet;
  return personStatValue(world, key);
};
// A field's score knows tier 1 at the settings' tierFrom and one more every tierStep: by default 20 knows tier 1,
// 40 tier 2, … 100 all five; a scenario on which 35 is commercial fusion sets 35 and 10.
export const KNOWN_TIER_STEP = DEFAULT_SCIENCE_SETTINGS.tierStep;
export const knownTierOf = (score, { tierFrom = DEFAULT_SCIENCE_SETTINGS.tierFrom, tierStep = DEFAULT_SCIENCE_SETTINGS.tierStep } = {}) => {
  if (score === null || score === "" || !Number.isFinite(Number(score)) || Number(score) < tierFrom) return 0;
  return clamp(Math.floor((Number(score) - tierFrom) / tierStep) + 1, 0, TIER_MOST);
};
// The score at which a tier is known.
export const tierScoreOf = (tier, { tierFrom = DEFAULT_SCIENCE_SETTINGS.tierFrom, tierStep = DEFAULT_SCIENCE_SETTINGS.tierStep } = {}) => tierFrom + (tierOf(tier) - 1) * tierStep;
// Where the player stands in each field with a stat: [{ name, stat, mine, average, best: { country, value } | null,
// knownTier }], the average and the best of the other powers whose sheets carry that stat.
export const fieldStanding = (science, { world = null, player = "" } = {}) => {
  const s = normalizeScience(science);
  const sheets = world?.countryStats && typeof world.countryStats === "object" ? world.countryStats : {};
  return s.settings.fields.filter((field) => field.stat).map((field) => {
    const mine = ownStatValue(world, player, field.stat);
    const others = Object.keys(sheets).filter((country) => country !== player)
      .map((country) => ({ country, value: statValue(world, country, field.stat) }))
      .filter((entry) => entry.value !== null);
    const average = others.length ? round2(others.reduce((sum, entry) => sum + entry.value, 0) / others.length) : null;
    const best = others.reduce((top, entry) => (!top || entry.value > top.value ? entry : top), null);
    return { name: field.name, stat: field.stat, mine, average, best, knownTier: knownTierOf(mine, s.settings) };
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
    .filter((tech) => !isDiscovered(s, tech.name) && tech.tier < s.settings.grantedFrom && tech.tier <= (tiers.get(foldName(tech.field)) || 0))
    .map((tech) => ({ name: tech.name, field: tech.field, tier: tech.tier, secret: tech.secret, known: true }));
  // (And one of those that take him into space, on this tree or needed by something on it, once he has found it in the space tree.)
  const asked = new Map(s.tree.flatMap((tech) => [tech.name, ...tech.requires]).map((name) => spaceTechNamed(name)).filter((one) => one && !isDiscovered(s, one.name) && !known.some((row) => same(row.name, one.name)) && knows(world, one.name)).map((one) => [one.name, one]));
  known.push(...[...asked.values()].map((one) => ({ name: one.name, field: s.tree.find((tech) => same(tech.name, one.name))?.field || spaceField(s), tier: one.tier, known: true })));
  return known.length ? normalizeScience({ ...s, discoveries: [...s.discoveries, ...known] }) : s;
};
// --- The tech shield --------------------------------------------------------------------------------

// The score a power may hold in a field's stat under the tech shield: what it held when the shield first saw it, or
// what the player's sharing has raised that to. Null when nothing holds it (no shield, the player, no field stat).
export const heldCeiling = (science, { player = "", country = "", stat = "" } = {}) => {
  const s = normalizeScience(science);
  if (!s.settings.shield || !country || country === player || !stat) return null;
  const held = s.held[country]?.[stat];
  return Number.isFinite(held) ? held : null;
};
const fieldStats = (s) => s.settings.fields.map((field) => field.stat).filter(Boolean);
// One power's sheet held under the shield: each field stat no higher than its ceiling. `sheet` as the game keeps it
// ({ customStats }); returned unchanged when nothing holds it. For every write of another power's sheet.
export const heldSheet = (world, player, country, sheet) => {
  const s = normalizeScience(world?.science);
  if (!s.settings.shield || !sheet?.customStats || !country || country === player) return sheet;
  let changed = false;
  const customStats = { ...sheet.customStats };
  for (const stat of fieldStats(s)) {
    const ceiling = heldCeiling(s, { player, country, stat });
    const value = Number(customStats[stat]);
    if (ceiling !== null && Number.isFinite(value) && value > ceiling) {
      customStats[stat] = ceiling;
      changed = true;
    }
  }
  return changed ? { ...sheet, customStats } : sheet;
};
// At each time skip, under the shield: every other power's score in a field the player leads is first held where it
// stands (the first time the shield sees it there), and then held there. A field where a power is level with the
// player or ahead (Space, for a player who has not gone up yet) is left free until the player passes it.
// { world, held: [{ country, stat, from, to }] }.
export const holdRivals = (world, player) => {
  let s = normalizeScience(world?.science);
  if (!s.settings.shield || !world?.countryStats) return { world, held: [] };
  const held = { ...s.held };
  const lowered = [];
  const countryStats = { ...world.countryStats };
  for (const [country, sheet] of Object.entries(world.countryStats)) {
    if (country === player || !sheet?.customStats) continue;
    const mine = { ...(held[country] || {}) };
    for (const stat of fieldStats(s)) {
      const value = Number(sheet.customStats[stat]);
      if (!(stat in sheet.customStats) || !Number.isFinite(value)) continue;
      const lead = statValue(world, player, stat);
      if (!Number.isFinite(mine[stat]) && lead !== null && value < lead) mine[stat] = value;
    }
    if (Object.keys(mine).length) held[country] = mine;
  }
  s = normalizeScience({ ...s, held });
  const next = { ...world, science: s };
  for (const [country, sheet] of Object.entries(world.countryStats)) {
    const kept = heldSheet(next, player, country, sheet);
    if (kept === sheet) continue;
    for (const stat of fieldStats(s)) {
      if (kept.customStats[stat] !== sheet.customStats[stat]) lowered.push({ country, stat, from: sheet.customStats[stat], to: kept.customStats[stat] });
    }
    countryStats[country] = kept;
  }
  return { world: { ...next, countryStats }, held: lowered };
};

const keptScience = (science) => normalizeScience({ ...science, discoveries: science.discoveries.filter((entry) => !entry.known) });

// --- The pace and the cost ------------------------------------------------------------------------
// Points ahead of the average per step of pace: two tiers' worth of the settings' ladder (40 by default).
export const STANDING_POINTS = 2 * DEFAULT_SCIENCE_SETTINGS.tierStep;
// Research is up to five times faster for a field far enough ahead of the others (it was 2.5, reached at about 60
// points ahead, so a score past 100 did nothing for it).
export const STANDING_RANGE = Object.freeze([0.5, 5]);
// What makes him fast in a field, and what it all comes to from `start`: { factors, all }. The one place it is worked out: for a project on his tree
// (paceOf), and for the space tree (hisPace).
const makesFast = (s, { field, lab = null, hers = null, finds }, { world, player }, start = 1) => {
  const fieldStat = s.settings.fields.find((entry) => same(entry.name, field))?.stat || "";
  const stat = ownStatValue(world, player, fieldStat);
  const standing = fieldStat ? fieldStanding(s, { world, player }).find((entry) => entry.stat === fieldStat) : null;
  const team = s.scientists.filter((person) => person.status === "working" && lab && same(person.lab, lab.name));
  const labPoints = hers ? hers.quality : lab ? lab.quality + (lab.field && !same(lab.field, field) ? -10 : 0) + team.reduce((sum, person) => sum + person.skill, 0) : 0;
  const factors = {
    // Against the other powers' average in the field: level is 1, each STANDING_POINTS ahead one more, behind one
    // less, from STANDING_RANGE[0] to [1]. With no one else to measure against, by the score alone, as it was.
    stat: stat === null ? 1 : standing?.average !== null && standing?.average !== undefined
      ? round2(clamp(1 + (stat - standing.average) / (2 * s.settings.tierStep), STANDING_RANGE[0], STANDING_RANGE[1]))
      : 0.5 + clamp(stat, 0, 100) / 100,
    lab: clamp(1 + labPoints / 100, 0.8, 2),
    momentum: Math.min(2, 1 + 0.05 * finds),
  };
  // His own powers, where he is one person with a sheet ("learning ×2", runtime/powerEffects.js); a nation has none.
  const learning = powerEffectsOf(world?.character, { stronger: statsAtWork(world).powers }).learning;
  if (learning !== 1) factors.powers = learning;
  // What he has found of how to learn (techAtWork.js).
  const found = techAtWork(world).learning;
  if (found !== 1) factors.found = found;
  // And a woman of his in science, where it is done (fourDoors.js).
  const door = doorSays("researchFaster", world, { location: lab?.location, spot: hers?.spot });
  if (door !== 1) factors.hers = round2(door);
  // His AIs on research and what he already knows of how it turns out (ais.js researchBoostOf), read from his save.
  const boost = researchBoostOf(world?.character, world);
  if (boost.factor !== 1) factors.ai = boost.factor;
  // The designs of the armies that are his on the Net (net/military.js).
  const designs = fromDesigns(world);
  if (designs !== 1) factors.designs = designs;
  return { factors, all: start * factors.stat * factors.lab * factors.momentum * learning * found * door * boost.factor * designs };
};
// How many percent a project moves a day, and why: { perDay, factors }.
export const paceOf = (science, project, { world = null, player = "" } = {}) => {
  const s = normalizeScience(science);
  const tech = s.tree.find((entry) => same(entry.name, project.tech));
  const tier = tech?.tier || 1;
  const field = tech?.field || "";
  const lab = s.labs.find((entry) => same(entry.name, project.lab));
  const funding = FUNDING[project.funding]?.speed ?? 1;
  const { factors, all } = makesFast(s, { field, lab, hers: lab ? null : doorSays("labOfHers", world, s.research, project), finds: s.discoveries.filter((entry) => same(entry.field, field)).length }, { world, player }, (100 / s.settings.baseDays[tier - 1]) * funding);
  return { perDay: Math.round(all * 1000) / 1000, factors: { funding, ...factors } };
};
// The field of his that space belongs to: one called Space where the scenario has it, else the one that makes things.
const spaceField = (s) => (s.settings.fields.find((one) => foldName(one.name) === "space") || s.settings.fields.find((one) => foldName(one.name) === "craft") || s.settings.fields.find((one) => worksOf(one) === "craft") || s.settings.fields.at(-1))?.name || "";
// How many times plain pace he goes at in the space tree (space/age/tree.js), which is kept apart from his own: in whichever of his laboratories
// nothing is being researched in does the most for it, with `finds` of the tree's own as its momentum. Funding is the tree's, and is not in it.
// (Asked on every day a long skip in space stops at, of the one record: so that is read once.)
let lastRead = { raw: null, s: null };
export const hisPace = (world, player, { finds = 0 } = {}) => {
  if (!lastRead.s || lastRead.raw !== world?.science) lastRead = { raw: world?.science, s: normalizeScience(world?.science) };
  const { s } = lastRead, field = spaceField(s), work = { tech: "", lab: "", funding: "standard" }, hers = doorSays("labOfHers", world, [...s.research, work], work);
  const free = s.labs.filter((lab) => !s.research.some((project) => project.funding !== "paused" && same(project.lab, lab.name)));
  return Math.max(...[{}, ...(hers ? [{ hers }] : []), ...free.map((lab) => ({ lab }))].map((where) => makesFast(s, { field, finds, ...where }, { world, player }).all));
};
export const yearlyCostOf = (science, project) => {
  const s = normalizeScience(science);
  const tier = s.tree.find((entry) => same(entry.name, project.tech))?.tier || 1;
  return round2(s.settings.yearlyCost[tier - 1] * s.settings.costScale * (FUNDING[project.funding]?.cost ?? 1));
};
// What the research going on costs in a year, as it stands, from the money kept under `stat` ("" for whichever it is): nothing for one paused or
// stalled, or that only the player can grant. (It was in no sum of what goes out each year: BUGS.md B-553.)
export const researchAYear = (science, stat = "") => {
  if (!list(science?.research).length) return 0;
  const s = normalizeScience(science);
  if (stat && s.settings.moneyStat !== stat) return 0;
  return round2(s.research.filter((project) => project.funding !== "paused" && !project.stalled && (s.tree.find((entry) => same(entry.name, project.tech))?.tier || 1) < s.settings.grantedFrom)
    .reduce((sum, project) => sum + yearlyCostOf(s, project), 0));
};
// How far on he begins it, in percent: once his Intellect is among the best (yourStats.js), whatever he has finished in a field starts the next
// one he takes up there so far along.
const aheadOf = (s, project, world) => {
  const { headStart } = statsAtWork(world), field = headStart && !project.ahead && !project.progress ? s.tree.find((entry) => same(entry.name, project.tech))?.field : "";
  return field && s.discoveries.some((entry) => !entry.known && same(entry.field, field) && !(isGameDate(project.started) && isGameDate(entry.date) && diffGameDays(project.started, entry.date) > 0)) ? headStart * 100 : 0;
};
// (With what he already knows of it skipped, where the next time skip will skip it: settleResearch below.)
export const daysLeft = (science, project, options) => {
  const { perDay } = paceOf(science, project, options);
  const skips = !project.foresight && researchBoostOf(options?.world?.character, options?.world).foresight;
  const from = Math.max(skips ? Math.max(project.progress, FORESIGHT_SKIP) : project.progress, aheadOf(normalizeScience(science), project, options?.world));
  return perDay > 0 ? Math.ceil((100 - from) / perDay) : null;
};

// The world after a period from `from` to `to`: each project that can go on (its needs discovered, paid for) moves
// by its days; one that reaches 100% is a discovery, raising its field's stat. { world, discovered, stalled, spent }.
// "Can we add an option to automate it too?" (HazePURPLEx, 2026-12-07). With the settings' `auto` on, the game
// chooses the research: each lab with no project of its own starts the technology of its field that can be researched
// now (its needs found, not known, not under way) of the lowest tier, first on the tree among equals, at standard
// funding; with no labs at all, one project goes on at a time, the same way across every field. `science` as the
// standing shows it (withKnownTechs). Returns { science, started: [{ tech, lab }] }.
export const autoResearch = (science, { date = "", priorities = [], general = true } = {}) => {
  let s = normalizeScience(science);
  const started = [];
  if (!s.settings.auto) return { science: s, started };
  const nextIn = (field) => priorities.find(tech => (!field || same(tech.field, field)) && techStatus(s, tech) === "available")
    || (general ? s.tree
    .filter((tech) => techStatus(s, tech) === "available" && tech.tier < s.settings.grantedFrom && (!field || same(tech.field, field)))
    .sort((a, b) => a.tier - b.tier)[0] : null);
  const begin = (tech, lab) => {
    if (s.research.length >= mostOf("m-research")) return;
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
// `bounds`: { stat: [least, most] } from the scenario's stat sheet, which a technology's effects are kept within (a
// stat it does not name is kept from going below 0).
function chooseResearch(s, world, player, date) {
  const { goals, general } = researchWork(world, player);
  const view = withKnownTechs(s, { world, player });
  const priorities = goals.flatMap(goal => researchPlan(view, goal.focus, foldName, goal.goalMode).available || []);
  const enabled = s.settings.auto || s.settings.carryOn;
  return autoResearch({ ...view, settings:{ ...view.settings, auto:enabled } },
    { date, priorities, general:s.settings.auto || general });
}

export function settleResearch(world, player, from, to, options = {}) {
  // A laboratory of his that opens off the Earth within these days makes what comes after it quicker, and nothing before (space/atWork.js): so
  // the same days come to the same however they are cut. The designs he has on the Net the same way, till a country takes them back.
  const steps = fromDesigns(world) === 1 && !world?.net?.orders ? null : netSteps(world, from, to), turns = [...new Set([...labsOpening(world, from, to), ...(steps || []).slice(1).map((step) => step.date)])].filter((date) => date !== to).sort();
  if (turns.length) {
    const { hisSpace: space, net } = world, days = [from, ...turns, to], all = { discovered: [], started: [], known: [], stalled: [], spent: 0, own: false };
    let next = world;
    for (let at = 1; at < days.length; at += 1) {
      const part = settleResearch({ ...next, ...(space ? { hisSpace: { ...space, on: days[at - 1] } } : {}), ...(steps ? { net: steps.findLast((step) => diffGameDays(step.date, days[at - 1]) >= 0).net } : {}) }, player, days[at - 1], days[at], options);
      next = part.world;
      for (const key of ["discovered", "started", "known"]) all[key].push(...part[key]);
      all.stalled = part.stalled; all.spent = round2(all.spent + part.spent); all.own ||= Boolean(part.own);
    }
    return { ...all, world: { ...next, ...(space ? { hisSpace: space } : {}), ...(steps ? { net } : {}) }, days: diffGameDays(from, to) };
  }
  // Commitments settle first. Keep a newly commissioned AI out of the earlier
  // part of this skip, including the capacity it would give subordinate AIs.
  const build = list(world?.advisorOrders?.commitments).find(row =>
    row?.player === player && row.status === "done" && row.researchAiId && isGameDate(row.ended) &&
    isGameDate(from) && isGameDate(to) && diffGameDays(from,row.ended) > 0 && diffGameDays(row.ended,to) >= 0);
  let result;
  if (build && list(world.character?.ais).some(ai => ai.id === build.researchAiId)) {
    const before = { ...world, character:{ ...world.character, ais:world.character.ais.filter(ai => ai.id !== build.researchAiId) } };
    const first = settlePeriod(before, player, from, build.ended, options);
    const restored = { ...first.world, character:{ ...first.world.character, ais:world.character.ais } };
    const last = settlePeriod(restored, player, build.ended, to, options);
    result = { ...last, discovered:[...first.discovered,...last.discovered], started:[...first.started,...last.started],
      known:[...first.known,...last.known], stalled:build.ended === to ? first.stalled : last.stalled,
      spent:round2(first.spent+last.spent), days:diffGameDays(from,to), own:Boolean(first.own || last.own) };
  } else result = settlePeriod(world, player, from, to, options);
  if (isGameDate(from) && isGameDate(to) && diffGameDays(from,to) > 0 && researchWork(result.world, player).goals.length) {
    const view = withKnownTechs(result.world.science, { world:result.world, player });
    result.world = reviewResearch(result.world, player, view, to, foldName);
  }
  return result;
}

const settlePeriod = (world, player, from, to, { round = 0, bounds = {}, only = null } = {}) => {
  let s = normalizeScience(world?.science);
  if (!isGameDate(from) || !isGameDate(to)) return { world, discovered: [], stalled: [], spent: 0, known: [], started: [] };
  const days = Math.max(0, diffGameDays(from, to));
  if (!days) return { world, discovered: [], stalled: [], spent: 0, known: [], started: [] };
  // The research the game chooses: started on the period's first day, from the science as the standing shows it,
  // and kept without what the standing knows.
  const keepGoing = s.settings.auto || s.settings.carryOn;
  const chosen = chooseResearch(s, world, player, from);
  if (chosen.started.length && !s.settings.auto) chosen.science = { ...chosen.science, settings: { ...chosen.science.settings, auto: false } };
  if (chosen.started.length) s = keptScience(chosen.science);
  if (!s.research.length) return { world: chosen.started.length ? { ...world, science: s } : world, discovered: [], stalled: [], spent: 0, known: [], started: [] };
  const view = withKnownTechs(s, { world, player });
  const known = [];
  let stats = { ...(world?.countryStats?.[player]?.customStats || {}) };
  // The rest of the sheet a technology's effects moved (military, economy, population, indices, stability).
  const extra = {};
  const moneyKey = s.settings.moneyStat;
  // The person the player plays ("Play as a person", runtime/person.js) pays from his own record, and his own stats are
  // what his studies improve: his polity's sheet holds neither (Fate's personal research, 2026-12-11).
  const ownMoney = Boolean(moneyKey) && !(moneyKey in stats) && Boolean(personStatRow(world?.person, moneyKey));
  if (ownMoney) stats[moneyKey] = personStatValue(world, moneyKey) ?? 0;
  const due = ownMoney ? heldForBills(world?.character) : 0;
  let personal = world;
  const pays = moneyKey && moneyKey in stats;
  let spent = 0;
  const discovered = [];
  const stalled = [];
  const research = [];
  for (let project of s.research) {
    // (A pass over the rest of a period, after a discovery, moves only what it began: the rest moved already.)
    if (only && !only.has(project.tech)) { research.push(project); continue; }
    const tech = s.tree.find((entry) => same(entry.name, project.tech));
    if (view.discoveries.some((entry) => entry.known && same(entry.name, project.tech))) { known.push(project.tech); continue; }
    if (project.funding === "paused") { research.push({ ...project, stalled: false }); continue; }
    if (tech && missingFor(view, tech).length) { research.push({ ...project, stalled: true }); stalled.push(project.tech); continue; }
    // Past what research reaches: it goes nowhere and costs nothing; only the player grants it.
    if (tech && tech.tier >= s.settings.grantedFrom) { research.push({ ...project, stalled: true }); stalled.push(project.tech); continue; }
    // Set the pace from the current holdings before charging this project.
    // Only bill the days it actually needs: a long skip must not charge for
    // research after its discovery, or stall work the player can afford.
    // What he already knows of it is skipped once, the first time it is worked on with foresight (ais.js).
    if (researchBoostOf(world?.character, world).foresight && !project.foresight && project.progress < FORESIGHT_SKIP) project = { ...project, progress: FORESIGHT_SKIP, foresight: true };
    const ahead = aheadOf(s, project, world);
    if (ahead) project = { ...project, progress: ahead, ahead: true };
    const { perDay } = paceOf(s, project, { world: { ...world, person: personal?.person, countryStats: { ...world?.countryStats, [player]: { ...world?.countryStats?.[player], customStats: stats } } }, player });
    const activeDays = Math.max(0, Math.min(days, Math.ceil((100 - project.progress) / Math.max(perDay, 1e-9))));
    const cost = round2((yearlyCostOf(s, project) * activeDays) / 365);
    // (Research goes on by itself, so it leaves him what this month's bills and his debts already come to: payday.js.)
    if (pays && cost > (Number(stats[moneyKey]) || 0) - due) { research.push({ ...project, stalled: true }); stalled.push(project.tech); continue; }
    if (pays && cost) { stats[moneyKey] = round2((Number(stats[moneyKey]) || 0) - cost); spent += cost; }
    const progress = round2(Math.min(100, project.progress + perDay * activeDays));
    if (progress < 100) { research.push({ ...project, progress, stalled: false }); continue; }
    // Discovered on the day it reached 100%.
    const date = addGameDays(from, activeDays) || to;
    const tier = tech?.tier || 1;
    const field = tech?.field || fieldOf(s.settings, "");
    const boost = s.settings.boost[tier - 1];
    const fieldStat = s.settings.fields.find((entry) => same(entry.name, field))?.stat || "";
    // Its field's stat rises: on his polity's sheet, or on his own record where he keeps it there.
    const ownField = Boolean(fieldStat) && !(fieldStat in stats) && Boolean(personStatRow(personal?.person, fieldStat));
    if (fieldStat && fieldStat in stats) stats[fieldStat] = clamp(round2((Number(stats[fieldStat]) || 0) + boost), ...rangeOf(bounds, fieldStat));
    else if (ownField) personal = withReason(personal, withPersonStat(personal, fieldStat, (personStatValue(personal, fieldStat) ?? 0) + boost).world, personStatRow(personal.person, fieldStat).key, { date, why: `${project.tech}, found` });
    // His own stats first (runtime/person.js): an effect on one of them moves his record, never a country's sheet.
    const own = list(tech?.effects).filter((effect) => personStatRow(personal?.person, effect.stat));
    for (const effect of own) {
      const now = personStatValue(personal, effect.stat) ?? 0;
      personal = withReason(personal, withPersonStat(personal, effect.stat, now + (Number(effect.change) || 0)).world, personStatRow(personal.person, effect.stat).key, { date, why: `${project.tech}, found` });
    }
    const ownApplied = own.map((effect) => ({ stat: effect.stat, change: Number(effect.change) || 0 }));
    // Its own effects, once: on the scenario's stats and the game's own figures (withTechEffects).
    const moved = withTechEffects({ ...(world?.countryStats?.[player] || {}), ...extra, customStats: stats }, list(tech?.effects).filter((effect) => !own.includes(effect)), { bounds, world, player });
    stats = { ...(moved.sheet.customStats || stats) };
    for (const key of Object.keys(moved.sheet)) if (key !== "customStats" && moved.sheet[key] !== world?.countryStats?.[player]?.[key]) extra[key] = moved.sheet[key];
    discovered.push({ name: project.tech, field, tier, date, round, boost: fieldStat && (fieldStat in stats || ownField) ? boost : 0, secret: tech?.secret === true, unlocks: tech?.unlocks || [], effects: [...ownApplied, ...moved.applied], ...(moved.missing.length ? { unapplied: moved.missing } : {}), description: tech?.description || "" });
  }
  s = keptScience({ ...s, research, discoveries: [...s.discoveries, ...discovered.map((entry) => ({ ...entry }))] });
  if (ownMoney) {
    personal = withPersonStat(personal, moneyKey, stats[moneyKey]).world;
    delete stats[moneyKey];
  }
  const playerStats = world?.countryStats?.[player];
  const nextWorld = { ...world, ...(personal === world ? {} : { person: personal.person }), science: s, ...(playerStats?.customStats || Object.keys(extra).length ? { countryStats: { ...world.countryStats, [player]: { ...(playerStats || {}), ...extra, ...(playerStats?.customStats ? { customStats: stats } : {}) } } } : {}) };
  // `own`: paid from his own record, which the Character sheet's ledger tells (character.js noteResearchPaid).
  const result = { world: afterDiscovery(nextWorld,discovered,to), discovered, stalled, spent: round2(spent), own: ownMoney, days, known, started: chosen.started };
  // Research carried on: what was found before the period's end makes room for the next, from the day it was found,
  // so a long skip keeps finding things instead of idling after the first (the delegation stress run, 2026-12-19).
  const lastFound = discovered.map((entry) => entry.date).filter(isGameDate).sort().at(-1);
  if (keepGoing && lastFound && diffGameDays(lastFound, to) > 0 && !normalizeScience(result.world.science).research.some((project) => project.funding !== "paused" && !project.stalled)) {
    const before = new Set(normalizeScience(result.world.science).research.map((project) => project.tech));
    const peek = chooseResearch(normalizeScience(result.world.science), result.world, player, lastFound);
    const fresh = peek.started.map((row) => row.tech).filter((tech) => !before.has(tech));
    if (fresh.length) {
      const more = settlePeriod(result.world, player, lastFound, to, { round, bounds, only: new Set(fresh) });
      return { ...more, discovered: [...discovered, ...more.discovered], stalled: [...new Set([...stalled, ...more.stalled])], spent: round2(spent + more.spent), days, known: [...known, ...more.known], started: [...chosen.started, ...more.started] };
    }
  }
  return result;
};

// The timeline tag of a breakthrough's event (gameplay.js), one of the six an event may carry: Military where it moves
// the player's forces' figures or opens a unit type to field, Economy otherwise. It was "Science", which no event may
// carry, and the tag was taken off (the review of 2026-12-07).
// The first line of a breakthrough's event: a country's scientists completed it; a player who is one person
// (groups.js playerIsPerson) completed it himself ("fix the scientist", HazePURPLEx, 2026-12-11: Fate's Science is his
// own training, and "Zandar Zandarian's scientists completed Basic Fitness" read as a country's).
export const breakthroughLead = (found, { person = false } = {}) =>
  (person ? `${found.player} now knows ${found.name} (${found.field}).` : `${found.player}'s scientists completed ${found.name}, a tier ${found.tier} advance in ${found.field}.`);
export const breakthroughTag = (found) => (list(found?.effects).some((effect) => String(effect?.stat ?? "").startsWith("military.")) || list(found?.unlocks).length ? "Military" : "Economy");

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

const KEY_ALIASES = { to: "with", sharedwith: "with", recipient: "with", needs: "requires", prerequisites: "requires", prereqs: "requires", unlock: "unlocks", technology: "tech", project: "tech", what: "description", who: "name", owner: "country", power: "country", thief: "by", stolenby: "by", stolenfrom: "from" };
const keyOf = (raw) => {
  const flat = String(raw || "").toLowerCase().replace(/[^a-z]/g, "");
  return KEY_ALIASES[flat] || flat;
};
const KINDS = new Set(["tech", "research", "lab", "scientist", "rival", "steal", "stolen", "discovery", "share", "unshare", "manifest"]);
// The kinds as also written, many or one (review, 2026-12-10: "labs add" was dropped).
const KIND_OF = { technology: "tech", technologies: "tech", techs: "tech", labs: "lab", laboratory: "lab", laboratories: "lab", scientists: "scientist", rivals: "rival", discoveries: "discovery", projects: "research", project: "research" };
// The changes as also written: stopping research ("cancel", "end", "halt") and pausing or resuming its funding
// ("research pause" was read as an add, and changed nothing: review, 2026-12-10).
const OP_OF = { cancel: "stop", cancels: "stop", cancelled: "stop", end: "stop", ends: "stop", halt: "stop", halts: "stop", abandon: "stop", stops: "stop", begin: "start", starts: "start", pause: "pause", pauses: "pause", paused: "pause", resume: "resume", resumes: "resume", resumed: "resume", delete: "remove", close: "remove" };

// The fields a line can carry, by their own names or an alias.
const LINE_KEYS = new Set(["name", "field", "tier", "requires", "unlocks", "effects", "description", "secret", "tech", "lab", "funding", "notes", "quality", "location", "skill", "status", "country", "from", "by", "date", "with", ...Object.keys(KEY_ALIASES)]);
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
  for (const match of String(reply ?? "").matchAll(taggedLine("SCIENCE", "gim"))) {
    const [head, ...parts] = lineBody(match[1]).split("|").flatMap(splitFields);
    const [kindWord = "", opWord = ""] = head.trim().toLowerCase().replace(/[*_`]+/g, "").replace(/:$/, "").split(/\s+/).map((word) => word.replace(/:$/, ""));
    const kind = KIND_OF[kindWord] || kindWord;
    if (!KINDS.has(kind)) continue;
    const said = OP_OF[opWord] || opWord;
    let op = ["add", "update", "remove", "start", "stop"].includes(said) ? said : "add";
    const fields = {};
    for (const part of parts) {
      const colon = part.indexOf(":");
      if (colon < 0) continue;
      const key = keyOf(part.slice(0, colon));
      if (key) fields[key] = part.slice(colon + 1).trim();
    }
    if (said === "pause" || said === "resume") {
      op = "update";
      fields.funding = said === "pause" ? "paused" : fields.funding || "standard";
    }
    ops.push({ kind, op, fields });
  }
  return ops;
};
export const withoutScienceLines = (reply) => String(reply ?? "")
  .split("\n").filter((line) => !taggedLine("SCIENCE").test(line)).join("\n")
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
  for (const { kind, op, fields: written } of list(ops)) {
    const fields = { ...written };
    const name = oneLine(fields.name || fields.tech, 100);
    if (fromWorld && ["tech", "research", "discovery", "share", "unshare", "manifest"].includes(kind)) continue;
    // A field none of his is: said, and left out (a lab's or a scientist's, an update's: what it had) or, for a new
    // technology or a rival's, the last field as before.
    if (fields.field !== undefined && fields.field !== "" && !matchField(s.settings, fields.field)) {
      notes.push(`${name || kind}: "${oneLine(fields.field, 40)}" is not one of the fields (${s.settings.fields.map((entry) => entry.name).join(", ")})`);
      const known = (kind === "tech" ? s.tree : kind === "lab" ? s.labs : kind === "scientist" ? s.scientists : []).some((entry) => same(entry.name, name));
      if (["lab", "scientist", "research"].includes(kind) || known) delete fields.field;
    }
    // ("60/100" was a lab of no quality at all.)
    for (const [key, most] of [["quality", LAB_MOST], ["skill", SKILL_MOST]]) if (fields[key] !== undefined && fields[key] !== "") { const score = scoreSaid(fields[key], most); if (score === null) delete fields[key]; else fields[key] = score; }
    if (fields.funding !== undefined && fundingOf(fields.funding)) fields.funding = fundingOf(fields.funding);
    // What only the space tree has (space/age/tree.js) is found there and nowhere else, whoever writes its name; one of the same name that is on
    // his own tree is a thing of its own.
    if (["tech", "research", "steal", "discovery", "manifest"].includes(kind) && op !== "remove" && op !== "stop" && ageTechNamed(name)?.side === "space" && !spaceTechNamed(name) && !s.tree.some((entry) => same(entry.name, name))) { notes.push(`refused: ${ageTechNamed(name).name} is found on the Space screen`); continue; }
    // Under the tech shield nobody takes the player's technology: a theft the story wrote is refused.
    if (kind === "stolen" && s.settings.shield) { notes.push(`refused: ${fields.by || "a power"} cannot steal ${name || "a technology"} through the tech shield`); continue; }
    if (kind === "tech" && name) {
      if (op === "remove") { s = { ...s, tree: s.tree.filter((tech) => !same(tech.name, name)) }; notes.push(`${name} off the tree`); continue; }
      const values = given(fields, ["field", "tier", "requires", "unlocks", "effects", "description", "secret"]);
      s = { ...s, tree: upsert(s.tree, name, () => ({ name, ...values }), (tech) => ({ ...tech, ...values })) };
      notes.push(`${name} on the tree`);
    } else if (kind === "research" && name) {
      const tech = s.tree.find((entry) => same(entry.name, name));
      if (op === "stop" || op === "remove") { s = { ...s, research: s.research.filter((project) => !same(project.tech, name)) }; notes.push(`research on ${name} stopped`); continue; }
      if (isDiscovered(s, name)) continue;
      if (tech && tech.tier >= s.settings.grantedFrom) { notes.push(`refused: ${name} is past what research reaches: only the player grants it`); continue; }
      // A technology not on the tree yet goes onto it, in the field named.
      // (One of those that take him into space is as space/places.js has it, whoever writes its name.)
      const into = spaceTechNamed(name);
      if (!tech) s = { ...s, tree: [...s.tree, { name: into?.name || name, field: fields.field, tier: into?.tier || fields.tier || 1, ...(into ? { requires: into.requires.filter((need) => !isDiscovered(s, need)), description: into.description } : {}) }] };
      const values = given(fields, ["lab", "funding", "notes"]);
      s = { ...s, research: upsert(s.research, name, () => ({ tech: name, started: date, ...values }), (project) => ({ ...project, ...values })) };
      notes.push(`researching ${name}`);
    } else if (kind === "lab" && name) {
      if (op === "remove") { s = { ...s, labs: s.labs.filter((lab) => !same(lab.name, name)) }; notes.push(`${name} closed`); continue; }
      const values = given(fields, ["field", "quality", "location", "notes", "secret"]);
      const lab = s.labs.find((entry) => same(entry.name, name));
      if (fromWorld && lab?.secret) continue;
      // A time skip tells of what the world can see: it makes no secret lab, nor a known one secret (review, 2026-12-10).
      if (fromWorld && yes(values.secret)) { if (!lab) continue; delete values.secret; }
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
    } else if (kind === "share" && name && fields.with) {
      // What the player gives another power: up to that technology's tier in its field (fileScienceReply raises it).
      const tech = s.tree.find((entry) => same(entry.name, name)) || s.discoveries.find((entry) => same(entry.name, name));
      if (s.shared.some((entry) => same(entry.name, name) && same(entry.country, fields.with))) continue;
      s = { ...s, shared: [...s.shared, { country: fields.with, name, field: tech?.field || fields.field, tier: tech?.tier || fields.tier, date: when(fields.date), notes: fields.notes }] };
      notes.push(`${name} shared with ${fields.with}`);
    } else if (kind === "unshare" && name && fields.with) {
      // Sharing stopped: no more of it is given, and what was learned is kept.
      s = { ...s, shared: s.shared.filter((entry) => !(same(entry.name, name) && same(entry.country, fields.with))) };
      notes.push(`${name} no longer shared with ${fields.with}`);
    } else if (kind === "manifest" && name) {
      // The player's power makes a technology real at once: a discovery, which raises its field (fileScienceReply).
      if (isDiscovered(s, name)) continue;
      const tech = s.tree.find((entry) => same(entry.name, name));
      s = { ...s, research: s.research.filter((project) => !same(project.tech, name)), discoveries: [...s.discoveries, { name, field: tech?.field || fields.field, tier: tech?.tier || fields.tier, date: when(fields.date), round, notes: fields.notes, secret: tech?.secret || fields.secret, manifested: true }] };
      notes.push(`${name} manifested`);
    } else if (kind === "discovery" && name) {
      if (op === "remove") { s = { ...s, discoveries: s.discoveries.filter((entry) => !same(entry.name, name)) }; continue; }
      if (isDiscovered(s, name)) continue;
      const tech = s.tree.find((entry) => same(entry.name, name));
      s = { ...s, research: s.research.filter((project) => !same(project.tech, name)), discoveries: [...s.discoveries, { name, field: tech?.field || fields.field, tier: tech?.tier || fields.tier, date: when(fields.date), round, notes: fields.notes, secret: tech?.secret || fields.secret }] };
      notes.push(`${name} discovered`);
    }
    s = normalizeScience(s);
  }
  return { science: noneTooMany({ research: "m-research" }, normalizeScience(science), normalizeScience(s)), notes };
};

// The world with a reply's (or a time skip's) [SCIENCE] changes applied: { world, changed, notes, reply }.
// What a share or a manifestation does to the stats: a technology manifested raises the player's field as a
// discovery does; one shared lifts that power's field to its tier's score (tierScoreOf), and what the shield holds it
// to with it, never lowering either.
const withScienceEffects = (world, before, after, { player = "", bounds = {} } = {}) => {
  let next = { ...world, science: after };
  const stats = (country) => next.countryStats?.[country]?.customStats;
  const put = (country, key, value) => {
    next = { ...next, countryStats: { ...next.countryStats, [country]: { ...next.countryStats[country], customStats: { ...stats(country), [key]: value } } } };
  };
  const statOf = (field) => after.settings.fields.find((entry) => same(entry.name, field))?.stat || "";
  // His own record (runtime/person.js), for a person who keeps the stat there and not on his polity's sheet, as
  // settleResearch moves it.
  const ownStat = (key) => Boolean(player && key) && !(stats(player) && key in stats(player)) && Boolean(personStatRow(next.person, key));
  const raiseOwn = (key, change) => { next = withPersonStat(next, key, (personStatValue(next, key) ?? 0) + change).world; };
  for (const found of after.discoveries.filter((entry) => entry.manifested && !isDiscovered(before, entry.name))) {
    const key = statOf(found.field);
    if (player && key && stats(player) && key in stats(player)) put(player, key, clamp(round2((Number(stats(player)[key]) || 0) + after.settings.boost[found.tier - 1]), ...rangeOf(bounds, key)));
    else if (ownStat(key)) raiseOwn(key, after.settings.boost[found.tier - 1]);
    // And the technology's own effects, as a discovery's: his own stats on his record, the rest on his sheet.
    const tech = after.tree.find((entry) => same(entry.name, found.name));
    const own = list(tech?.effects).filter((effect) => ownStat(effect.stat));
    for (const effect of own) raiseOwn(effect.stat, Number(effect.change) || 0);
    const rest = list(tech?.effects).filter((effect) => !own.includes(effect));
    if (player && rest.length && next.countryStats?.[player]) {
      const moved = withTechEffects(next.countryStats[player], rest, { bounds, world: next, player });
      next = { ...next, countryStats: { ...next.countryStats, [player]: moved.sheet } };
    }
  }
  for (const gift of after.shared.filter((entry) => !before.shared.some((old) => same(old.name, entry.name) && same(old.country, entry.country)))) {
    const key = statOf(gift.field);
    const country = Object.keys(next.countryStats || {}).find((name) => same(name, gift.country)) || "";
    if (!key || !country || !stats(country) || !(key in stats(country))) continue;
    const level = tierScoreOf(gift.tier, after.settings);
    if ((Number(stats(country)[key]) || 0) < level) put(country, key, level);
    const held = next.science.held;
    if (!Number.isFinite(held[country]?.[key]) || held[country][key] < level) {
      next = { ...next, science: normalizeScience({ ...next.science, held: { ...held, [country]: { ...(held[country] || {}), [key]: level } } }) };
    }
  }
  return next;
};

export const fileScienceReply = (world, reply, { date = "", round = 0, public: fromWorld = false, player = "", bounds = {} } = {}) => {
  // A time skip's rows, tagged here without the bullet, number or emphasis they were set off with ("- lab add …" was
  // read as a kind "-": review, 2026-12-10).
  const asTagged = (row) => {
    const said = String(row);
    if (taggedLine("SCIENCE").test(said)) return said;
    const lead = said.match(wordLine(""));
    return `[SCIENCE] ${lead ? lead[1] : said}`;
  };
  const ops = Array.isArray(reply) ? readScienceLines(reply.map(asTagged).join("\n")) : readScienceLines(reply);
  const shown = Array.isArray(reply) ? "" : withoutScienceLines(reply);
  if (!ops.length) return { world, changed: false, notes: [], reply: shown };
  const before = normalizeScience(world?.science);
  const done = applyScienceOps(before, ops, { date, round, public: fromWorld });
  const refused = done.notes.filter((note) => note.startsWith("refused:"));
  const changed = JSON.stringify(done.science) !== JSON.stringify(before);
  if (!changed) return { world, changed: false, notes: refused, reply: shown };
  return { world: withScienceEffects(world, before, done.science, { player, bounds }), changed, notes: done.notes, reply: shown };
};

// --- As the readings are told it -------------------------------------------------------------------------

const unlocksText = (tech) => `${tech.unlocks.length ? `, unlocks ${tech.unlocks.join(", ")}` : ""}${tech.effects?.length ? `, effects ${effectsText(tech.effects)}` : ""}`;
// Where the player stands in each field, and what follows for the story: told to the time skip and the Advisor.
// `describe(statKey)`: the scenario's own words for what a stat's scores mean (its sheet's description), shown beside
// the standing so a gap is read on the scenario's scale ("35 commercial fusion"), not as a few points.
export const standingText = (science, { world = null, player = "", describe = null } = {}) => {
  const s = normalizeScience(science);
  const rows = fieldStanding(s, { world, player }).filter((row) => row.mine !== null);
  if (!rows.length) return "";
  const who = player || "The player";
  const lines = [`Where ${who} stands in each field (its score; the best of the other powers): ${rows.map((row) => `${row.name} ${row.mine}${row.best ? ` (best: ${row.best.country} ${row.best.value})` : ""}`).join("; ")}.`];
  const scales = typeof describe === "function" ? rows.map((row) => [row, oneLine(describe(row.stat), 600)]).filter(([, text]) => text) : [];
  if (scales.length) lines.push(`What those scores mean, on this scenario's own scale (read every gap on it, never as a few points): ${scales.map(([row, text]) => `${row.name}: ${text}`).join(" | ")}`);
  const ahead = rows.filter((row) => row.best && row.mine > row.best.value);
  if (ahead.length) {
    lines.push(`${who} is ahead of every other power in ${ahead.map((row) => `${row.name} (by ${round2(row.mine - row.best.value)})`).join(", ")}. A rival's breakthrough there reaches what ${who} already has: tell it as catching up, and the further behind, the smaller it is beside ${who}. No rival passes ${who} in a field unless an event of the period shows how.`);
  }
  if (s.settings.shield) {
    const gifts = s.shared.map((gift) => `${gift.name} (${gift.field}, tier ${gift.tier}) to ${gift.country}`);
    lines.push(`${who}'s technology is SHIELDED: no power can spy on it, steal it or catch up with it. No other power's score in a field ${who} leads rises, whatever it builds or discovers, but by what ${who} chooses to share; its breakthroughs are only ever steps below what it already held. Never write a theft of ${who}'s technology, nor a rival drawing level.${gifts.length ? ` Shared by ${who}: ${gifts.join("; ")}.` : ` ${who} has shared nothing.`}`);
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
  // Kept to the latest of each list: a long game's science would otherwise fill the prompt (game 13's run of 30 weeks
  // already wrote 6,400 characters for the time skip, and every discovery added to it).
  const latest = (rows, most) => (rows.length > most ? { rows: rows.slice(-most), more: rows.length - most } : { rows, more: 0 });
  const earlier = (more) => (more ? ` (and ${more} earlier)` : "");
  const knownShown = latest(knownHere, secrets ? 40 : 20);
  const discoveredShown = latest(discovered, secrets ? 60 : 30);
  if (knownHere.length) lines.push(`Already known by its standing in the field (not researched)${earlier(knownShown.more)}: ${knownShown.rows.map((d) => `${d.name} (${d.field}, tier ${d.tier})`).join("; ")}`);
  if (discovered.length) lines.push(`Discovered${earlier(discoveredShown.more)}: ${discoveredShown.rows.map((d) => `${d.name} (${d.field}, tier ${d.tier}${d.date ? `, ${d.date}` : ""}${d.stolenFrom ? `, stolen from ${d.stolenFrom}` : ""}${secrets && d.secret ? ", secret" : ""})`).join("; ")}`);
  // What those discoveries are, so the story shows them in use rather than as names ("is there anyway to change the
  // tech to refelect in events", HazePURPLEx, 2026-12-07): the latest ten with what the tree says each one is.
  const meant = discovered.map((d) => ({ d, tech: s.tree.find((tech) => same(tech.name, d.name)) })).filter(({ tech }) => tech?.description).slice(-10);
  if (meant.length) lines.push(`What its discoveries let it do now (show them in use where events touch them): ${meant.map(({ d, tech }) => `${d.name}: ${tech.description.slice(0, 200)}`).join(" | ")}`);
  const researching = s.research.filter((project) => secrets || !s.tree.find((tech) => same(tech.name, project.tech))?.secret);
  if (researching.length) lines.push(`Researching: ${researching.map((p) => `${p.tech} ${Math.floor(p.progress)}%${p.lab ? ` at ${p.lab}` : ""}, ${p.funding}${p.stalled ? ", stalled" : ""}${secrets ? (() => { const left = daysLeft(s, p, { world, player }); return left ? `, about ${left} days left` : ""; })() : ""}`).join("; ")}`);
  if (secrets) {
    const open = s.tree.filter((tech) => techStatus(s, tech) === "available");
    if (open.length) lines.push(`Can research next: ${open.slice(0, 40).map((tech) => `${tech.name} (${tech.field}, tier ${tech.tier}${unlocksText(tech)})`).join("; ")}`);
    const locked = s.tree.filter((tech) => techStatus(s, tech) === "locked");
    if (locked.length) lines.push(`Needs more first${locked.length > 40 ? ` (40 of ${locked.length})` : ""}: ${locked.slice(0, 40).map((tech) => `${tech.name} (needs ${missingFor(s, tech).join(", ")})`).join("; ")}`);
  }
  const labs = s.labs.filter(shown);
  if (labs.length) lines.push(`Labs: ${labs.map((lab) => `${lab.name}${lab.field ? ` (${lab.field})` : ""}${lab.location ? ` in ${lab.location}` : ""}`).join("; ")}`);
  const team = s.scientists.filter((person) => person.status === "working" && (secrets || !s.labs.find((lab) => same(lab.name, person.lab))?.secret));
  if (team.length) lines.push(`Scientists: ${team.map((person) => `${person.name}${person.field ? ` (${person.field})` : ""}${person.lab ? `, ${person.lab}` : ""}`).join("; ")}`);
  // Only the scenario's own unit types: an unlock that names none of them locks nothing (game 13's tree unlocked
  // "Auto-Factory" and the like, and the skip was told they could not be fielded).
  const locks = realLocks(s, world);
  if (locks.length) lines.push(`Not yet fieldable (their technology is undiscovered): ${locks.map((lock) => `${lock.unit} (needs ${lock.tech})`).join("; ")}`);
  if (s.rivals.length) lines.push(`Rivals' breakthroughs: ${s.rivals.slice(-12).map((r) => `${r.country}: ${r.name}${r.stolenFromUs ? " (stolen from us)" : ""}`).join("; ")}`);
  return lines.join("\n");
};

const GRAMMAR = [
  "To change his science, add one line per change at the end of the reply (the game files them, takes them out of what is shown, and does every sum: progress, cost and the stats a discovery raises):",
  "[SCIENCE] <tech|research|lab|scientist|rival|steal|stolen|discovery> <add|update|remove|start|stop> | field: value | field: value",
  "tech (name, field, tier 1 to 10, requires: names discovered first, unlocks: unit type names, description: what it is and what it lets him do, effects: what it does once when discovered, as key +N or key -N, comma-separated, by his stats' keys or the game's own figures listed above, bigger for higher tiers, secret: yes); research start or update (tech, lab, funding: paused, low, standard or crash; a tech not on the tree is put on it); research stop (tech); lab (name, field, quality 0 to 50, location, secret); scientist (name, field, lab, skill 0 to 25, status: working, missing, defected, dead or retired); rival (country, name, field); steal (name, from: the country his spies took it from); stolen (name, by: the country that took it); discovery add (name, field, tier) only when he insists a thing is simply known; share (name, with: the country he gives it to) and unshare (name, with) when he gives another power a technology or stops; manifest (name, field, tier) when his own power makes a technology real at once, only where the scenario gives him such a power.",
  "Never write progress or money yourself, and never call a technology discovered that the game has not: research runs on its own every time skip.",
].join("\n");

const statKeysOf = (world, player) => Object.keys(world?.countryStats?.[player]?.customStats || {}).slice(0, 80);
const realLocks = (science, world) => {
  const names = new Set(list(world?.unitTypes).map((type) => foldName(type?.name)).filter(Boolean));
  const locks = lockedUnitTypes(science);
  return names.size ? locks.filter((lock) => names.has(foldName(lock.unit))) : locks;
};
const unitTypeNames = (world) => list(world?.unitTypes).map((type) => oneLine(type?.name, 100)).filter(Boolean).slice(0, 80);
// `life`: one person's life sim, whose figures of a country's kind are told by name alone.
const lifeEffectsLine = (world, player, s) => {
  const held = nativeFiguresOn(world?.countryStats?.[player]);
  const top = `Tiers 6 to 10 are what lies past anything on Earth (a field's score of ${tierScoreOf(6, s.settings)} knows tier 6, ${tierScoreOf(10, s.settings)} tier 10): give them effects to match.`;
  return held.length ? `Effects may also move the game's own figures that his sheet holds, and no others: ${held.join(", ")}. ${top}` : top;
};
export const advisorScienceBlock = (science, { world = null, player = "", date = "", round = 0, describe = null, life = false } = {}) => {
  const s = normalizeScience(science);
  const fresh = s.discoveries.filter((entry) => entry.round && round > 0 && entry.round === round - 1);
  return [
    `[${player || "The player"}'s Science, Kept by the Game]`,
    scienceSheetText(s, { secrets: true, world, player }) || "Nothing researched yet.",
    standingText(s, { world, player, describe }),
    fresh.length ? `Breakthroughs at the end of the last time skip: ${fresh.map((entry) => entry.name).join(", ")}.` : "",
    `Fields and the stats they read and raise: ${s.settings.fields.map((field) => `${field.name}${field.stat ? ` (${field.stat})` : ""}`).join(", ")}. A technology can only be researched once everything it requires is discovered; more discoveries in a field make the next ones faster. A field's score knows tier 1 at ${s.settings.tierFrom} and one more tier every ${s.settings.tierStep} points; a known tier is never researched: build each field's tree on that ladder (tier N is what the score ${s.settings.tierFrom} + (N - 1) × ${s.settings.tierStep} means on the scenario's scale), its first technologies above what the score already knows. Research is faster the further ahead of the other powers' average the field is.${date ? ` Today is ${date}.` : ""}`,
    // "unlocks" names the scenario's own unit types; with none listed, a game 13 tree (2026-12-07) unlocked "Auto-Factory"
    // and "Guided Munition", which no unit is, and locked nothing.
    statKeysOf(world, player).length
      ? `His stats' keys, for a technology's effects: ${statKeysOf(world, player).join(", ")}. Give every technology of tier 3 and above effects worth the years it takes (a tier 5 one +10 to +20 on what it changes, tiers 6 to 10 more), and a description of what it lets him do, which the time skips are shown.`
      : "",
    life ? lifeEffectsLine(world, player, s) : `Effects may also move the game's own figures, which change play itself: ${Object.entries(NATIVE_EFFECTS).filter(([key]) => nativeFiguresOn(world?.countryStats?.[player]).includes(key)).map(([key, native]) => `${key} (${native.does})`).join("; ")}. Only those: a figure his sheet does not hold yet is not moved by an effect. A weapon moves military.technology or an arm, a replicator or fusion grid economy.gdpGrowth and indices.energyAutonomy, medicine population.annualGrowthRate. Tiers 6 to 10 are what lies past anything on Earth (a field's score of ${tierScoreOf(6, s.settings)} knows tier 6, ${tierScoreOf(10, s.settings)} tier 10): give them effects to match.`,
    unitTypeNames(world).length
      ? `The scenario's unit types, the only names a technology's unlocks may give (leave unlocks empty for one that opens none of them): ${unitTypeNames(world).join(", ")}.`
      : "This scenario has no unit types of its own: leave every technology's unlocks empty.",
    s.settings.grantedFrom <= TIER_MOST ? `Technologies of tier ${s.settings.grantedFrom} and above are never researched, by anyone: they exist only when the player himself grants one, and then you write its manifest line. Never start research on one, and never treat one as near.` : "",
    s.settings.auto ? "The player has the game choose the research: at every time skip each idle lab starts the next technology of its field on the tree, lowest tier first. Keep the tree stocked above what is known, so the labs always have something to start; start or stop research yourself only when he asks." : "",
    GRAMMAR,
  ].filter(Boolean).join("\n\n");
};

export const SCIENCE_UPDATES_FIELD = "scienceUpdates";
// The time skip's view: what the world could know of his science, the breakthroughs made as the last skip ended (to
// show them and their first effects), and the unit types still out of his reach.
export const skipScienceBlock = (science, { player = "", round = 0, world = null, describe = null } = {}) => {
  const s = withKnownTechs(science, { world, player });
  const sheet = scienceSheetText(s, { secrets: false, world, player });
  const standing = standingText(s, { world, player, describe });
  // A discovery of round 0 is one the game began with (a scenario's, server/scenarioRecords.js): never fresh news.
  const told = (entry) => !entry.secret && !entry.known && entry.round && round > 0 && !entry.stolenFrom;
  // Research finished in the last skip (settleResearch, filed with that skip's round), which the game put on the
  // timeline itself.
  const fresh = s.discoveries.filter((entry) => told(entry) && !entry.manifested && entry.round === round - 1);
  // A technology the player's own power made real since then (the Advisor's manifest line, filed with this round):
  // on no timeline yet, so this skip tells it. It was told one skip late, as research of the last period already on
  // the timeline, and so never told at all (the review of 2026-12-07).
  const manifested = s.discoveries.filter((entry) => told(entry) && entry.manifested && entry.round === round);
  if (!sheet && !fresh.length && !manifested.length) return "";
  return [
    `[${player}'s Science]`,
    sheet,
    standing,
    fresh.length ? `Breakthroughs ${player} made as the last period ended (the game has already put each on the timeline: write no event announcing one again, but show it put to use and how others react): ${fresh.map((entry) => `${entry.name} (${entry.field})`).join("; ")}` : "",
    manifested.length ? `Made real at once by ${player}'s own power since the last period, with no research at all, and on no timeline yet: ${manifested.map((entry) => `${entry.name} (${entry.field})`).join("; ")}. Write an event of this period showing each one appear, and how the world reacts to it.` : "",
    realLocks(s, world).length ? `${player} cannot field the unit types listed as not yet fieldable: no event raises one for ${player} until its technology is discovered.` : "",
  ].filter(Boolean).join("\n");
};
export const scienceUpdatesRule = (player = "the player", { shield = false } = {}) => [
  "[How Science Is Recorded]",
  shield ? `${player}'s technology is shielded: no power steals it, so never write a stolen line.` : "",
  `When an event has another power make a scientific breakthrough, ${player}'s spies steal a technology${shield ? "" : ` or a power steal one of ${player}'s`}, or one of ${player}'s labs or scientists change (a lab founded, bombed or closed; a scientist hired, killed, missing or defected), write a scienceUpdates line, one line a change:`,
  "rival add | country: <power> | name: <breakthrough> | field: <field>  ·  steal | name: <technology> | from: <power>  ·  stolen | name: <technology> | by: <power>  ·  lab add|update|remove | name: … | location: …  ·  scientist add|update | name: … | lab: … | status: working, missing, defected, dead or retired",
  `- ${player}'s own research and discoveries are the game's to work out: never write them. Empty if none.`,
].filter(Boolean).join("\n");

// --- The panel's own edits ---------------------------------------------------------------------------------

export const SCIENCE_COLLECTIONS = Object.freeze(["tree", "research", "discoveries", "labs", "scientists", "rivals"]);
export const withScienceRecord = (science, collection, record) => {
  const s = normalizeScience(science);
  if (!SCIENCE_COLLECTIONS.includes(collection) || !record) return s;
  const at = record.id ? s[collection].findIndex((entry) => entry.id === record.id) : -1;
  const next = at < 0 ? [...s[collection], { ...record, id: record.id || "" }] : s[collection].map((entry, index) => (index === at ? { ...entry, ...record } : entry));
  return noneTooMany({ research: "m-research" }, s, normalizeScience({ ...s, [collection]: next }));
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
