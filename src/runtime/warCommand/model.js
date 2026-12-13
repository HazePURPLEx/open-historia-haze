/*! Open Historia — War Command: its record © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// War Command ("redesign the whole thing ... Hearts of Iron fronts ... head of state", HazePURPLEx, 2026-12-13):
// a war is fought region by region along its fronts by a handful of ARMIES a country, each under the GENERAL its
// front is given. The head of state does not move troops: he sets his War Council (councils[country]): how far the
// country is mobilised, each front's stance and general, what he wants from each war, and which of his generals'
// plans he vetoes. The engine (engine.js) fights it from there and says why each battle went as it did.
//
// world.warCommand = {
//   councils: { [country]: { mobilisation, fronts: { [frontId]: { stance, general } }, aims: { [warId]: { goal,
//                regions: [ids] } }, vetoed: [regionIds] } },
//   generals: [{ id, country, name, traits: [trait], skill 1-5, xp, renown, status, front }],
//   armies:   [{ id, country, name, front, strength, max, org, xp }],
//   progress: { [region]: { by, n } }   how far an attack on each region has got (0-100; it falls at 100),
//   dispatches: [{ date, country, front, general, lines: [text] }],   what each front's general reported
//   battles:  [{ ... }]   the last run's battles, with their reasons (engine.js),
// }
//
// Pure, and loads in plain Node.

export const STANCES = Object.freeze(["offensive", "push", "hold", "dig in"]);
export const STANCE_WORDS = Object.freeze({ offensive: "All-out offensive", push: "Push", hold: "Hold the line", "dig in": "Dig in" });
// How much of a country's strength it puts in the field, and the effect on it at home (read by the time skip).
export const MOBILISATION = Object.freeze({
  volunteer: { field: 0.6, refill: 0.002, words: "Volunteers only" },
  partial: { field: 1, refill: 0.004, words: "Partial mobilisation" },
  total: { field: 1.5, refill: 0.007, words: "Total war" },
});
export const MOBILISATION_LEVELS = Object.freeze(Object.keys(MOBILISATION));
export const WAR_GOALS = Object.freeze(["take regions", "defend", "surrender"]);
export const WAR_GOAL_WORDS = Object.freeze({ "take regions": "Take these regions", defend: "Defend what we hold", surrender: "Force their surrender" });

// A general's traits: what each does to his front.
//   attack, defence   his armies' power attacking and defending
//   loss              the losses his armies take
//   org               how fast they recover their organisation
//   oddsNeeded        the odds he wants before he attacks (otherwise the stance's)
export const TRAITS = Object.freeze({
  bold: { attack: 0.15, loss: 0.2, words: "Bold: attacks harder, loses more men" },
  cautious: { defence: 0.15, oddsNeeded: 1.5, words: "Cautious: strong in defence, attacks only at good odds" },
  logistician: { org: 0.5, supply: 0.25, words: "Logistician: his armies recover faster and stay supplied" },
  butcher: { attack: 0.1, loss: 0.5, enemyLoss: 0.3, words: "Butcher: wins ground at a terrible price on both sides" },
  brilliant: { attack: 0.1, defence: 0.1, words: "Brilliant: better at everything" },
  green: { attack: -0.1, defence: -0.1, words: "Green: new to command" },
});
export const TRAIT_KEYS = Object.freeze(Object.keys(TRAITS));
export const GENERAL_STATUSES = Object.freeze(["serving", "reserve", "dead", "captured", "dismissed"]);

const list = (value) => (Array.isArray(value) ? value : []);
const record = (value) => (value && typeof value === "object" && !Array.isArray(value) ? value : {});
const clean = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const num = (value, fallback = 0) => (Number.isFinite(Number(value)) ? Number(value) : fallback);
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const round2 = (value) => Math.round(value * 100) / 100;

export const MOST = Object.freeze({ generals: 120, armies: 160, dispatches: 60, battles: 120 });

const normalizeGeneral = (raw) => {
  const r = record(raw);
  const id = clean(r.id, 60);
  const name = clean(r.name, 80);
  if (!id || !name) return null;
  return {
    id,
    country: clean(r.country, 80),
    name,
    traits: [...new Set(list(r.traits).map((t) => clean(t, 20).toLowerCase()).filter((t) => TRAITS[t]))].slice(0, 3),
    skill: clamp(Math.round(num(r.skill, 2)), 1, 5),
    xp: Math.max(0, Math.round(num(r.xp))),
    renown: Math.max(0, Math.round(num(r.renown))),
    status: GENERAL_STATUSES.includes(clean(r.status, 20)) ? clean(r.status, 20) : "serving",
    front: clean(r.front, 160),
  };
};
const normalizeArmy = (raw) => {
  const r = record(raw);
  const id = clean(r.id, 60);
  const country = clean(r.country, 80);
  if (!id || !country) return null;
  const max = Math.max(1, round2(num(r.max, num(r.strength, 10))));
  return {
    id,
    country,
    name: clean(r.name, 80) || id,
    front: clean(r.front, 160),
    strength: clamp(round2(num(r.strength, max)), 0, max),
    max,
    org: clamp(Math.round(num(r.org, 100)), 0, 100),
    xp: Math.max(0, Math.round(num(r.xp))),
  };
};
const normalizeCouncil = (raw) => {
  const r = record(raw);
  const fronts = {};
  for (const [frontId, setting] of Object.entries(record(r.fronts))) {
    const s = record(setting);
    const stance = STANCES.includes(clean(s.stance, 20)) ? clean(s.stance, 20) : "";
    const general = clean(s.general, 60);
    if (stance || general) fronts[clean(frontId, 160)] = { stance, general };
  }
  const aims = {};
  for (const [warId, aim] of Object.entries(record(r.aims))) {
    const a = record(aim);
    const goal = WAR_GOALS.includes(clean(a.goal, 20)) ? clean(a.goal, 20) : "";
    if (goal) aims[clean(warId, 80)] = { goal, regions: [...new Set(list(a.regions).map((id) => clean(id, 80)).filter(Boolean))].slice(0, 200) };
  }
  return {
    mobilisation: MOBILISATION_LEVELS.includes(clean(r.mobilisation, 20)) ? clean(r.mobilisation, 20) : "partial",
    fronts,
    aims,
    vetoed: [...new Set(list(r.vetoed).map((id) => clean(id, 80)).filter(Boolean))].slice(0, 100),
  };
};
const unique = (rows, keyOf, most) => {
  const seen = new Set();
  const out = [];
  for (const row of rows) {
    if (!row || seen.has(keyOf(row))) continue;
    seen.add(keyOf(row));
    out.push(row);
    if (out.length >= most) break;
  }
  return out;
};

export const normalizeWarCommand = (raw) => {
  const r = record(raw);
  const councils = {};
  for (const [country, council] of Object.entries(record(r.councils))) if (clean(country, 80)) councils[clean(country, 80)] = normalizeCouncil(council);
  const progress = {};
  for (const [region, entry] of Object.entries(record(r.progress))) {
    const e = record(entry);
    const n = clamp(num(e.n), 0, 100);
    if (clean(region, 80) && clean(e.by, 80) && n > 0) progress[clean(region, 80)] = { by: clean(e.by, 80), n: round2(n) };
  }
  return {
    councils,
    generals: unique(list(r.generals).map(normalizeGeneral), (g) => g.id, MOST.generals),
    armies: unique(list(r.armies).map(normalizeArmy), (a) => a.id, MOST.armies),
    progress,
    dispatches: list(r.dispatches).map((d) => ({ date: clean(d?.date, 20), country: clean(d?.country, 80), front: clean(d?.front, 160), general: clean(d?.general, 80), lines: list(d?.lines).map((l) => clean(l, 300)).filter(Boolean).slice(0, 8) })).filter((d) => d.lines.length).slice(-MOST.dispatches),
    battles: list(r.battles).filter((b) => b && typeof b === "object").slice(-MOST.battles),
  };
};

export const councilOf = (state, country) => normalizeWarCommand(state).councils[country] ?? normalizeCouncil({});

// --- The head of state's orders ------------------------------------------------------------------------------
const withCouncil = (state, country, change) => {
  const s = normalizeWarCommand(state);
  return normalizeWarCommand({ ...s, councils: { ...s.councils, [country]: change(councilOf(s, country)) } });
};
export const withMobilisation = (state, country, level) => withCouncil(state, country, (c) => ({ ...c, mobilisation: level }));
export const withStance = (state, country, frontId, stance) => withCouncil(state, country, (c) => ({ ...c, fronts: { ...c.fronts, [frontId]: { ...(c.fronts[frontId] ?? {}), stance } } }));
export const withFrontGeneral = (state, country, frontId, generalId) => {
  const s = withCouncil(state, country, (c) => ({ ...c, fronts: { ...c.fronts, [frontId]: { ...(c.fronts[frontId] ?? {}), general: generalId } } }));
  // A general commands one front: given this one, he leaves any other.
  const others = Object.entries(councilOf(s, country).fronts).filter(([id, f]) => id !== frontId && f.general === generalId);
  let next = s;
  for (const [id] of others) next = withCouncil(next, country, (c) => ({ ...c, fronts: { ...c.fronts, [id]: { ...c.fronts[id], general: "" } } }));
  return normalizeWarCommand({ ...next, generals: next.generals.map((g) => (g.id === generalId ? { ...g, front: frontId, status: "serving" } : g.front === frontId && g.country === country ? { ...g, front: "", status: g.status === "serving" ? "reserve" : g.status } : g)) });
};
export const withAim = (state, country, warId, aim) => withCouncil(state, country, (c) => ({ ...c, aims: { ...c.aims, [warId]: aim } }));
export const withVeto = (state, country, regionId, vetoed = true) => withCouncil(state, country, (c) => ({ ...c, vetoed: vetoed ? [...c.vetoed, regionId] : c.vetoed.filter((id) => id !== regionId) }));
export const withGeneral = (state, values) => {
  const s = normalizeWarCommand(state);
  const made = normalizeGeneral(values);
  if (!made) return s;
  return normalizeWarCommand({ ...s, generals: [...s.generals.filter((g) => g.id !== made.id), made] });
};
export const withGeneralDismissed = (state, generalId) => {
  const s = normalizeWarCommand(state);
  const general = s.generals.find((g) => g.id === generalId);
  if (!general) return s;
  const councils = Object.fromEntries(Object.entries(s.councils).map(([country, c]) => [country, { ...c, fronts: Object.fromEntries(Object.entries(c.fronts).map(([id, f]) => [id, f.general === generalId ? { ...f, general: "" } : f])) }]));
  return normalizeWarCommand({ ...s, councils, generals: s.generals.map((g) => (g.id === generalId ? { ...g, status: "dismissed", front: "" } : g)) });
};
