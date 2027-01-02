/*! Open Historia — the Paragon's Ledger: its records © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Paragon's Ledger ("things he brings to the world like inventions, papers or unique stuff like that" and "the
// movement thing which can lead to political parties and or leaders", HazePURPLEx, 2026-12-12), kept on his
// character sheet (runtime/character.js normalizeCharacter: `gifts` and `movements`). Two halves:
//   gifts      what he brings to the world: an invention, a paper, a cure, a book, software, a work of art. Whose name is
//              on it (his, an identity's, someone fronting for him, or nobody), how it was released (free, patented, to
//              one government, licensed), what a patent or licence pays him, how it stands (dated), how far ahead of
//              its time it is (a Science tier, 1 to 10), and the countries that have taken it up;
//   movements  an idea of his that grows: its creed, its face, how it stands (dated, up to a party and government),
//              the countries it is active in and how strong in each, and the party it became, which lives in that
//              country's own politics (runtime/politicalActors.js), where it wins or loses like any other.
// This module only shapes the records: filing them, paying royalties and telling the AI are runtime/paragonsLedger.js.
//
// Pure, and runs in bare node.

import { isGameDate, normalizeGameDate } from "./gameDates.js";

export const GIFT_KINDS = Object.freeze(["invention", "paper", "cure", "book", "software", "art", "other"]);
export const GIFT_RELEASES = Object.freeze(["free", "patented", "government", "licensed"]);
export const GIFT_STATUSES = Object.freeze(["made", "released", "spreading", "changed the world", "buried", "stolen", "failed"]);
export const MOVEMENT_STATUSES = Object.freeze(["founded", "growing", "national", "party", "in government", "banned", "split", "faded"]);
export const MOVEMENT_STRENGTHS = Object.freeze(["seeded", "rising", "mainstream", "party", "in government"]);
export const PARAGON_MOST = Object.freeze({ gifts: 80, movements: 20, countries: 60, creed: 5, stages: 30 });

const oneLine = (value, most = 300) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => oneLine(value, 60).toLowerCase().replace(/[^a-z ]+/g, " ").replace(/\s+/g, " ").trim();
const dateOf = (value) => (isGameDate(oneLine(value, 20)) ? normalizeGameDate(oneLine(value, 20)) : "");
const PERIODS = { week: "week", weekly: "week", month: "month", monthly: "month", year: "year", yearly: "year", annual: "year", annually: "year" };
export const giftPeriodOf = (value) => PERIODS[fold(value).replace(/^(a|an|per|each|every)\s+/, "")] || "";

const WORDS = {
  gift: { made: "made", built: "made", written: "made", ready: "made", release: "released", published: "released", launched: "released", out: "released", spread: "spreading", adopted: "spreading", "taking off": "spreading",
    "changed world": "changed the world", changed: "changed the world", transformed: "changed the world", bury: "buried", suppressed: "buried", banned: "buried", steal: "stolen", copied: "stolen", fail: "failed", flopped: "failed" },
  movement: { found: "founded", new: "founded", started: "founded", grow: "growing", spreading: "growing", nationwide: "national", "a party": "party", "political party": "party",
    governing: "in government", government: "in government", ruling: "in government", "in power": "in government", ban: "banned", outlawed: "banned", splits: "split", fade: "faded", dead: "faded", over: "faded" },
  strength: { seed: "seeded", new: "seeded", rise: "rising", growing: "rising", main: "mainstream", strong: "mainstream", "a party": "party", governing: "in government", "in power": "in government" },
  kind: { cures: "cure", medicine: "cure", treatment: "cure", vaccine: "cure", drug: "cure", study: "paper", research: "paper", article: "paper", novel: "book", idea: "book", app: "software", code: "software", program: "software", painting: "art", music: "art", song: "art", film: "art", device: "invention", machine: "invention", technology: "invention", tech: "invention" },
  release: { open: "free", "given away": "free", "open source": "free", gift: "free", patent: "patented", "to a government": "government", state: "government", licence: "licensed", license: "licensed", licenced: "licensed" },
};
const pickFrom = (choices, words) => (value, fallback = "") => {
  const said = fold(value);
  if (!said) return fallback;
  if (choices.includes(said)) return said;
  return words[said] || choices.find((choice) => said.startsWith(choice)) || fallback;
};
export const giftStatusOf = pickFrom(GIFT_STATUSES, WORDS.gift);
export const movementStatusOf = pickFrom(MOVEMENT_STATUSES, WORDS.movement);
export const strengthOf = pickFrom(MOVEMENT_STRENGTHS, WORDS.strength);
export const giftKindOf = pickFrom(GIFT_KINDS, WORDS.kind);
export const releaseOf = pickFrom(GIFT_RELEASES, WORDS.release);

const statusFor = (kind) => (kind === "gift" ? giftStatusOf : movementStatusOf);
const normalizeStage = (kind) => (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const status = statusFor(kind)(raw.status);
  return status ? { date: dateOf(raw.date), status, why: oneLine(raw.why, 200) } : null;
};
const names = (value, most) => {
  const all = (Array.isArray(value) ? value : String(value ?? "").split(/[,;]/)).map((entry) => oneLine(entry, 80)).filter(Boolean);
  return [...new Map(all.map((entry) => [fold(entry), entry])).values()].slice(0, most);
};

export const normalizeGift = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const name = oneLine(raw.name, 120);
  if (!name) return null;
  const royalty = Number(raw.royalty);
  const tier = Math.trunc(Number(raw.tier));
  return {
    id: oneLine(raw.id, 60),
    name,
    kind: giftKindOf(raw.kind, "invention"),
    // What it does, in a line.
    does: oneLine(raw.does, 300),
    // Whose name is on it: "" for his own, one of his identities, someone fronting for him, or "anonymous".
    credit: oneLine(raw.credit, 100),
    release: releaseOf(raw.release, "free"),
    // What a patent or licence pays him, and how often (nothing for a gift given away).
    royalty: Number.isFinite(royalty) && royalty > 0 ? Math.round(royalty * 100) / 100 : 0,
    per: giftPeriodOf(raw.per) || "month",
    status: giftStatusOf(raw.status, "made"),
    stages: list(raw.stages).map(normalizeStage("gift")).filter(Boolean).slice(-PARAGON_MOST.stages),
    // How far ahead of its time: a Science tier, 1 to 10 (0 unknown); past 5 is beyond the world of 2016.
    tier: Number.isFinite(tier) && tier >= 1 && tier <= 10 ? tier : 0,
    // The technology of his Science tab it came from, if it did.
    from: oneLine(raw.from, 100),
    adoptedBy: names(raw.adoptedBy, PARAGON_MOST.countries),
    // How the world took it: acclaim, backlash, who copies it, who wants it buried.
    reception: oneLine(raw.reception, 300),
    notes: oneLine(raw.notes, 400),
  };
};

const normalizeReach = (raw) => {
  if (!raw) return null;
  const source = typeof raw === "string" ? { name: raw } : raw;
  const name = oneLine(source.name, 80);
  return name ? { name, strength: strengthOf(source.strength, "seeded") } : null;
};

// Who is behind a movement, place by place (movements.js): { began, starts: [{ place, country, date }], gains: [{ size, place, date }], by }.
const normalizeBackers = (raw) => {
  if (!raw || typeof raw !== "object" || !isGameDate(raw.began)) return null;
  const by = Object.fromEntries(Object.entries(raw.by && typeof raw.by === "object" ? raw.by : {}).flatMap(([id, n]) => (oneLine(id, 120) && Number(n) > 0 ? [[oneLine(id, 120), Math.round(Number(n))]] : [])));
  const given = Object.fromEntries(Object.entries(raw.given && typeof raw.given === "object" ? raw.given : {}).flatMap(([country, word]) => (oneLine(country, 80) && oneLine(word, 20) ? [[oneLine(country, 80), oneLine(word, 20)]] : [])));
  const starts = list(raw.starts).filter((one) => oneLine(one?.place, 80)).slice(-12).map((one) => ({ place: oneLine(one.place, 80), ...(oneLine(one.country, 80) ? { country: oneLine(one.country, 80) } : {}), date: dateOf(one.date) }));
  const gains = list(raw.gains).filter((one) => ["small", "medium", "large", "huge"].includes(one?.size)).slice(-30).map((one) => ({ size: one.size, ...(oneLine(one.place, 80) ? { place: oneLine(one.place, 80) } : {}), date: dateOf(one.date) }));
  // (`spoke`: the month each channel of his last spoke for it, links/channels.js.)
  const spoke = Object.fromEntries(Object.entries(raw.spoke && typeof raw.spoke === "object" ? raw.spoke : {}).filter(([, month]) => /^\d{4}-\d{2}$/.test(month)));
  return { began: dateOf(raw.began), ...(starts.length ? { starts } : {}), ...(gains.length ? { gains } : {}), ...(Object.keys(given).length ? { given } : {}), ...(Object.keys(spoke).length ? { spoke } : {}), by };
};

export const normalizeMovement = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const name = oneLine(raw.name, 120);
  if (!name) return null;
  const countries = list(raw.countries).map(normalizeReach).filter(Boolean), backers = normalizeBackers(raw.backers);
  return {
    id: oneLine(raw.id, 60),
    name,
    // Up to five principles.
    creed: (Array.isArray(raw.creed) ? raw.creed : String(raw.creed ?? "").split(/;|\n/)).map((line) => oneLine(line, 160)).filter(Boolean).slice(0, PARAGON_MOST.creed),
    // Its face to the world: "" for himself, one of his identities, or one of his people.
    face: oneLine(raw.face, 100),
    status: movementStatusOf(raw.status, "founded"),
    stages: list(raw.stages).map(normalizeStage("movement")).filter(Boolean).slice(-PARAGON_MOST.stages),
    countries: [...new Map(countries.map((entry) => [fold(entry.name), entry])).values()].slice(0, PARAGON_MOST.countries),
    // The party it became, by the name it has in the countries' politics (the movement's own name unless it took
    // another), and who leads it.
    party: oneLine(raw.party, 120),
    leader: oneLine(raw.leader, 100),
    notes: oneLine(raw.notes, 400),
    ...(backers ? { backers } : {}),
  };
};

// `record` moved to `status` on `date` for `why`: a dated stage, only when the status changed (or it has none yet).
export const withParagonStage = (kind, record, status, { date = "", why = "" } = {}) => {
  const now = statusFor(kind)(status);
  if (!record || !now) return record;
  if (now === record.status && record.stages.length) return record;
  return { ...record, status: now, stages: [...record.stages, { date: dateOf(date), status: now, why: oneLine(why, 200) }].slice(-PARAGON_MOST.stages) };
};

// `countries` merged in: "France (rising), Japan" adds or updates each one, with its strength where it says one.
export const withCountries = (movement, said) => {
  const given = String(said ?? "").split(/[,;]/).map((part) => {
    const match = part.match(/^\s*([^()]+?)\s*(?:\(([^)]*)\))?\s*$/);
    return match ? { name: oneLine(match[1], 80), strength: strengthOf(match[2] || "") } : null;
  }).filter((entry) => entry?.name);
  if (!given.length) return movement;
  const countries = [...movement.countries];
  for (const entry of given) {
    const at = countries.findIndex((country) => fold(country.name) === fold(entry.name));
    if (at < 0) countries.push({ name: entry.name, strength: entry.strength || "seeded" });
    else if (entry.strength) countries[at] = { ...countries[at], strength: entry.strength };
  }
  return { ...movement, countries: countries.slice(0, PARAGON_MOST.countries) };
};
