/*! Open Historia — the stats engine: the game, not the AI, moves the numbers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "make it so the engine updates stats rather then the AI model" (HazePURPLEx, 2026-12-13): a country's economy,
// stability and strategic indices are moved by the game, by fixed rules, and the AI only says what happened (CAUSES).
// The AI's own writes to those fields for a country that already exists are dropped (gameplay.js); a country it creates
// or restores still gets its starting figures from it.
//
// world.statsEngine = {
//   causes:   [{ id, kind, on, severity 1-5, from, until, why }]   what is pressing on a country, while it lasts
//   baseline: { [country]: { growth, inflation, unemployment, budget } }   its normal, where the numbers drift back to
//   last:     { [country]: [{ stat, change, reasons: [text] }] }    what the last skip changed and why
// }
//
// Each skip, for each country: every cause on it moves its numbers by its kind's rates (CAUSE_EFFECTS, a year at
// severity 1, times its severity, over the days it was in force); its wars press on it as war causes of their own
// (warCauses); and what nothing presses on drifts back toward its baseline (DRIFT). Growth is not compounded by the engine:
// it SETS the year's growth rate (baseline plus the causes'), which the game's own progression then applies to GDP
// (countryStatsProgression.js). Every change keeps its reasons.
//
// Pure, and loads in plain Node.
import { addGameDays, diffGameDays, isGameDate, normalizeGameDate } from "./gameDates.js";

export const CAUSE_KINDS = Object.freeze(["war", "sanctions", "riots", "disaster", "epidemic", "recession", "boom", "reform", "scandal", "coup", "peace", "aid", "blockade"]);
// How long a cause lasts where the AI gives no end, in days (a war's lasts while the war does).
export const CAUSE_DAYS = Object.freeze({ war: 365, sanctions: 730, riots: 60, disaster: 180, epidemic: 365, recession: 540, boom: 540, reform: 730, scandal: 120, coup: 120, peace: 365, aid: 365, blockade: 365 });
// What a cause does a YEAR at severity 1 (it scales with severity). growth, inflation, unemployment and budget in
// percentage points (growth and budget as rates, set while it lasts; inflation and unemployment move by it each year);
// debt in points of GDP a year; stability and the indices in points a year.
export const CAUSE_EFFECTS = Object.freeze({
  war: { growth: -0.6, inflation: 0.8, budget: -1, debt: 2, stability: -1.5, sovereignty: 0, internalSecurity: -1 },
  sanctions: { growth: -0.5, inflation: 0.6, unemployment: 0.2, stability: -0.5, economicIndependence: -2, internationalReputation: -1 },
  blockade: { growth: -0.7, inflation: 1, foodAutonomy: -2, energyAutonomy: -2, stability: -1 },
  riots: { growth: -0.3, stability: -12, internalSecurity: -6 },
  disaster: { growth: -0.8, budget: -0.6, debt: 1, stability: -3, foodAutonomy: -1 },
  epidemic: { growth: -0.7, unemployment: 0.4, budget: -0.5, debt: 1, stability: -1.5 },
  recession: { growth: -0.9, unemployment: 0.6, budget: -0.6, stability: -2 },
  boom: { growth: 0.5, unemployment: -0.3, budget: 0.3, stability: 1 },
  reform: { growth: 0.2, stability: -0.5, economicIndependence: 0.5 },
  scandal: { stability: -6, internationalReputation: -3 },
  coup: { stability: -30, internalSecurity: -10, internationalReputation: -4 },
  peace: { growth: 0.3, stability: 2, internationalReputation: 1 },
  aid: { growth: 0.2, stability: 1 },
});
export const INDEX_KEYS = Object.freeze(["sovereignty", "foodAutonomy", "energyAutonomy", "economicIndependence", "internalSecurity", "internationalReputation"]);
// Drift back toward normal a year, as a share of the gap: stability toward 60, inflation and unemployment and the
// budget toward the country's own baseline.
export const DRIFT = Object.freeze({ stability: 0.15, inflation: 0.3, unemployment: 0.2, budget: 0.25 });
export const STABILITY_NORMAL = 60;
export const ENGINE_MOST = Object.freeze({ causes: 200, last: 12 });

const record = (value) => (value && typeof value === "object" && !Array.isArray(value) ? value : {});
const clean = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => clean(value).toLowerCase();
const num = (value) => (Number.isFinite(Number(value)) && value !== null && value !== "" ? Number(value) : null);
const r1 = (n) => Math.round(n * 10) / 10;
const r2 = (n) => Math.round(n * 100) / 100;
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const dateOf = (value) => (isGameDate(clean(value, 20)) ? normalizeGameDate(clean(value, 20)) : "");

const normalizeCause = (raw) => {
  const r = record(raw);
  const kind = fold(r.kind);
  const on = clean(r.on, 80);
  if (!CAUSE_KINDS.includes(kind) || !on) return null;
  return { id: clean(r.id, 80) || `${kind}:${on}:${dateOf(r.from)}`, kind, on, severity: clamp(Math.round(num(r.severity) ?? 2), 1, 5), from: dateOf(r.from), until: dateOf(r.until), why: clean(r.why, 200) };
};
export const normalizeStatsEngine = (raw) => {
  const r = record(raw);
  const baseline = {};
  for (const [country, row] of Object.entries(record(r.baseline))) {
    const b = {};
    // (setGrowth, setBudget: what the engine last set them to, to tell a hand's change from its own.)
    for (const key of ["growth", "inflation", "unemployment", "budget", "setGrowth", "setBudget"]) if (num(row?.[key]) !== null) b[key] = r2(num(row[key]));
    if (Object.keys(b).length && clean(country, 80)) baseline[clean(country, 80)] = b;
  }
  const last = {};
  for (const [country, rows] of Object.entries(record(r.last))) {
    const list = (Array.isArray(rows) ? rows : []).map((row) => ({ stat: clean(row?.stat, 40), change: r2(num(row?.change) ?? 0), reasons: (Array.isArray(row?.reasons) ? row.reasons : []).map((x) => clean(x, 160)).filter(Boolean).slice(0, 6) })).filter((row) => row.stat).slice(0, ENGINE_MOST.last);
    if (list.length) last[clean(country, 80)] = list;
  }
  return { causes: (Array.isArray(r.causes) ? r.causes : []).map(normalizeCause).filter(Boolean).slice(-ENGINE_MOST.causes), baseline, last };
};

// --- Causes from the story -----------------------------------------------------------------------------------------
//   cause | war | on: Ukraine | severity: 4 | why: the invasion
//   cause | sanctions | on: Russia | severity: 3 | until: 2027-06-01 | why: …
//   cause | end | sanctions | on: Russia            (lifted early)
const LINE = /^[\s>*-]*cause\b[ \t]*\|?(.*)$/i;
// `from`: the day the period they tell of began. What a skip tells of happened during it, so it counts from then.
export const readCauseLines = (lines, { date = "", from = "", countryOf = (n) => n } = {}) => {
  const start = dateOf(from) || dateOf(date);
  const add = [];
  const end = [];
  for (const line of (Array.isArray(lines) ? lines : String(lines ?? "").split("\n")).map(String)) {
    const match = line.trim().match(LINE);
    if (!match) continue;
    const parts = match[1].split("|").map((p) => p.trim()).filter(Boolean);
    let ending = false;
    if (fold(parts[0]) === "end") { ending = true; parts.shift(); }
    const kind = fold(parts.shift());
    const fields = {};
    for (const part of parts) {
      const colon = part.indexOf(":");
      if (colon > 0) fields[fold(part.slice(0, colon))] = part.slice(colon + 1).trim();
    }
    const on = countryOf(fields.on ?? "");
    if (!CAUSE_KINDS.includes(kind) || !on) continue;
    if (ending) { end.push({ kind, on }); continue; }
    const cause = normalizeCause({ kind, on, severity: fields.severity, from: start, until: dateOf(fields.until) || (start ? addGameDays(start, CAUSE_DAYS[kind]) : ""), why: fields.why });
    if (cause) add.push(cause);
  }
  return { add, end };
};

// The causes with a skip's new ones added (one of a kind on a country at a time: the newer, stronger one stands) and
// those it ended taken off, and those whose time is up dropped.
export const withCauses = (raw, { add = [], end = [], date = "" } = {}) => {
  const e = normalizeStatsEngine(raw);
  let causes = e.causes.filter((c) => !end.some((x) => x.kind === c.kind && fold(x.on) === fold(c.on)));
  for (const cause of add) {
    const same = causes.find((c) => c.kind === cause.kind && fold(c.on) === fold(cause.on));
    causes = same ? causes.map((c) => (c === same ? { ...cause, id: same.id, from: same.from, severity: Math.max(same.severity, cause.severity) } : c)) : [...causes, cause];
  }
  if (isGameDate(date)) causes = causes.filter((c) => !c.until || diffGameDays(date, c.until) >= 0);
  return normalizeStatsEngine({ ...e, causes });
};

// A country's active wars as causes of their own, at a severity from how many wars it is in (one 3, two or more 4).
export const warCauses = (wars, { from = "" } = {}) => {
  const counts = new Map();
  for (const war of Array.isArray(wars) ? wars : []) {
    if (war?.status && war.status !== "active") continue;
    for (const side of [war.sideA, war.sideB]) for (const country of Array.isArray(side) ? side : []) counts.set(country, (counts.get(country) ?? 0) + 1);
  }
  return [...counts].map(([on, n]) => ({ id: `war-on:${on}`, kind: "war", on, severity: n >= 2 ? 4 : 3, from, until: "", why: n >= 2 ? `at war on ${n} fronts` : "at war" }));
};

// --- A skip ------------------------------------------------------------------------------------------------------

// The countries' stats after a skip of `days` days. `causes` are those in force (withCauses' and warCauses').
// { countryStats, engine } with each change explained in engine.last.
export const advanceStats = (countryStats, raw, { days = 0, causes = null, date = "" } = {}) => {
  const e = normalizeStatsEngine(raw);
  if (!(days > 0) || !countryStats || typeof countryStats !== "object") return { countryStats, engine: e };
  const years = days / 365;
  const pressing = Array.isArray(causes) ? causes : e.causes;
  const next = { ...countryStats };
  const baseline = { ...e.baseline };
  const last = {};
  for (const [country, sheet] of Object.entries(countryStats)) {
    if (!sheet || typeof sheet !== "object") continue;
    const economy = record(sheet.economy);
    // Its normal, taken the first time the engine sees it.
    const base = baseline[country] ?? {
      ...(num(economy.gdpGrowth) !== null ? { growth: num(economy.gdpGrowth) } : {}),
      ...(num(economy.inflation) !== null ? { inflation: num(economy.inflation) } : {}),
      ...(num(economy.unemployment) !== null ? { unemployment: num(economy.unemployment) } : {}),
      ...(num(economy.budgetBalance) !== null ? { budget: num(economy.budgetBalance) } : {}),
    };
    // A rate changed by hand since the engine last set it (the Game Master, a scenario): the new normal.
    if (base.setGrowth !== undefined && num(economy.gdpGrowth) !== null && r2(num(economy.gdpGrowth)) !== base.setGrowth) base.growth = num(economy.gdpGrowth);
    if (base.setBudget !== undefined && num(economy.budgetBalance) !== null && r2(num(economy.budgetBalance)) !== base.setBudget) base.budget = num(economy.budgetBalance);
    if (Object.keys(base).length) baseline[country] = base;
    const mine = pressing.filter((c) => fold(c.on) === fold(country));
    const changes = new Map(); // stat -> { change, reasons }
    const push = (stat, change, reason) => {
      if (!change) return;
      const row = changes.get(stat) ?? { change: 0, reasons: [] };
      row.change += change;
      if (reason) row.reasons.push(`${change > 0 ? "+" : ""}${r2(change)} ${reason}`);
      changes.set(stat, row);
    };
    // The share of the skip each cause was in force.
    const inForce = (c) => {
      if (!isGameDate(date)) return 1;
      const start = isGameDate(addGameDays(date, -days)) ? addGameDays(date, -days) : "";
      const began = c.from && start ? Math.max(0, diffGameDays(start, c.from) ?? 0) : 0;
      const ended = c.until ? Math.max(0, diffGameDays(c.until, date) ?? 0) : 0;
      return clamp((days - began - ended) / days, 0, 1);
    };
    // Rates (growth, budget): set while a cause lasts, from the baseline.
    let growth = base.growth ?? null;
    let budget = base.budget ?? null;
    for (const c of mine) {
      const fx = CAUSE_EFFECTS[c.kind];
      const share = inForce(c);
      const label = `${c.kind}${c.why ? ` (${c.why})` : ""}`;
      if (fx.growth && growth !== null) { growth += fx.growth * c.severity * share; push("growth", fx.growth * c.severity * share, label); }
      if (fx.budget && budget !== null) { budget += fx.budget * c.severity * share; push("budget", fx.budget * c.severity * share, label); }
      for (const key of ["inflation", "unemployment", "debt", "stability", ...INDEX_KEYS]) if (fx[key]) push(key, fx[key] * c.severity * share * years, label);
    }
    // Drift back to normal where nothing presses.
    const drift = (stat, now, normal) => (now !== null && normal !== undefined && normal !== null ? (normal - now) * Math.min(1, DRIFT[stat] * years) : 0);
    const stabilityNow = num(sheet.stability);
    if (stabilityNow !== null && !mine.some((c) => CAUSE_EFFECTS[c.kind].stability)) push("stability", drift("stability", stabilityNow, STABILITY_NORMAL), "returning toward normal");
    for (const [stat, field] of [["inflation", "inflation"], ["unemployment", "unemployment"]]) {
      if (!mine.some((c) => CAUSE_EFFECTS[c.kind][stat])) push(stat, drift(stat, num(economy[field]), base[stat]), "returning toward normal");
    }
    // Written.
    const nextEconomy = { ...economy };
    if (growth !== null) nextEconomy.gdpGrowth = r2(clamp(growth, -30, 30));
    if (budget !== null) nextEconomy.budgetBalance = r2(clamp(budget, -40, 20));
    baseline[country] = { ...baseline[country], ...(growth !== null ? { setGrowth: nextEconomy.gdpGrowth } : {}), ...(budget !== null ? { setBudget: nextEconomy.budgetBalance } : {}) };
    if (changes.has("inflation") && num(economy.inflation) !== null) nextEconomy.inflation = r2(clamp(num(economy.inflation) + changes.get("inflation").change, -5, 500));
    if (changes.has("unemployment") && num(economy.unemployment) !== null) nextEconomy.unemployment = r2(clamp(num(economy.unemployment) + changes.get("unemployment").change, 0, 60));
    if (changes.has("debt") && num(economy.publicDebt) !== null) nextEconomy.publicDebt = r1(clamp(num(economy.publicDebt) + changes.get("debt").change, 0, 400));
    let made = { ...sheet, economy: nextEconomy };
    if (changes.has("stability") && stabilityNow !== null) made.stability = Math.round(clamp(stabilityNow + changes.get("stability").change, 0, 100));
    const indices = record(sheet.indices);
    const nextIndices = { ...indices };
    for (const key of INDEX_KEYS) if (changes.has(key) && num(indices[key]) !== null) nextIndices[key] = Math.round(clamp(num(indices[key]) + changes.get(key).change, 0, 100));
    if (Object.keys(indices).length) made = { ...made, indices: nextIndices };
    if (!Object.keys(economy).length) delete made.economy;
    next[country] = made;
    const told = [...changes].filter(([, row]) => Math.abs(row.change) >= 0.05).map(([stat, row]) => ({ stat, change: r2(row.change), reasons: row.reasons }));
    if (told.length) last[country] = told;
  }
  return { countryStats: next, engine: normalizeStatsEngine({ ...e, baseline, last }) };
};

// The fields of a country's stats the engine owns, taken out of a stats change the AI wrote for a country that exists
// already. The rest (government, leader, capital, the scenario's own stats, population figures) stays the AI's.
export const withoutEngineFields = (stats) => {
  const s = record(stats);
  const { stability: _s, indices: _i, ...rest } = s;
  if (s.economy) {
    const { gdpGrowth: _g, inflation: _in, unemployment: _u, publicDebt: _d, budgetBalance: _b, gdp: _gdp, gdpPerCapita: _pc, ...economy } = record(s.economy);
    if (Object.keys(economy).length) rest.economy = economy;
    else delete rest.economy;
  }
  return rest;
};

// --- What the AI is told -------------------------------------------------------------------------------------------

export const skipCausesBlock = (raw, { wars = [] } = {}) => {
  const e = normalizeStatsEngine(raw);
  const now = e.causes.map((c) => `${c.kind} on ${c.on} (severity ${c.severity}${c.until ? `, until ${c.until}` : ""}${c.why ? `: ${c.why}` : ""})`);
  return [
    "[The Numbers: Moved by the Game]",
    "The game itself moves every country's economy (growth, inflation, unemployment, debt, budget), stability and strategic indices, by fixed rules, from what is pressing on it. Never write those numbers in polityChanges for a country that exists (a country you create or restore still gets its starting figures). Instead, say what happened: for each thing this period that should move a country's numbers, a characterUpdates line:",
    `cause | <${CAUSE_KINDS.join(", ")}> | on: <country> | severity: <1 slight to 5 extreme> | until: <YYYY-MM-DD, if it has a known end> | why: <a few words>`,
    "and when one is over early (sanctions lifted, the riots put down): cause | end | <kind> | on: <country>. A country's wars press on it of themselves: never write a war cause for a war the game already knows.",
    now.length ? `Pressing now: ${now.join("; ")}.` : "Nothing presses on any country now.",
  ].join("\n");
};
