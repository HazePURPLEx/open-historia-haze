/*! Open Historia — the household's records © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A player's private records, kept by the game rather than by a chat: who is in the household (the roster), the
// pregnancies and children (the bloodline), a dated chronicle of the private life, and the lovers with a log of nights
// (a player, 2026-12-07: "create me systems that can handle the whole Scarlet/Velvet roles"). Two characters of the
// scenario, reached through their diplomacy channels, keep them: the records' keeper (Velvet by default) the roster,
// bloodline and chronicle, the log's keeper (Scarlet) the lovers and the log. Before this they kept them in their own
// replies, reprinting the whole record every time, and a long thread compacted into a summary lost names and counts.
//
// Now the records live in the world (world.household). The keepers are shown them with every message and write a
// change as a [HOUSEHOLD] line (householdLines below), which the game files and takes out of the reply; the Advisor
// does the same, and its night and household reports ([FOR SCARLET], [NIGHT REPORT], [FOR VELVET]) are filed as they
// are written (fileReports). A pregnancy whose due date a time skip passes is born (birthsDue), and what is due soon
// is told (dueSoon). The chats with the private channels are kept out of every other reading, the time skip's
// included (isPrivateChannelChat), and the scenario's Brides and Children stats follow the records (statCounts).
//
// What a night counts is the scenario's own: the log's columns are whatever the reports count, added as they first
// appear. Pure, and runs in bare node.

import { addGameDays, diffGameDays, isGameDate, normalizeGameDate, parseGameDate } from "./gameDates.js";

export const HOUSEHOLD_MOST = Object.freeze({ brides: 200, pregnancies: 100, children: 400, chronicle: 600, lovers: 600, nights: 2000, columns: 16 });
export const PREGNANCY_KINDS = Object.freeze(["Bride", "lover", "secret"]);
export const DEFAULT_HOUSEHOLD_SETTINGS = Object.freeze({
  recordsKeeper: "Velvet",
  logKeeper: "Scarlet",
  privateChannels: Object.freeze(["Velvet", "Scarlet", "The Order of the Rose"]),
  bridesStat: "brides",
  childrenStat: "children",
  pregnancyDays: 280,
  reminderDays: 7,
  // "Eager 0, Confident 11, Skilled 41": the log's tiers by times, as the scenario names them.
  tiers: "",
});

const text = (value, most = 300) => String(value ?? "").replace(/\r/g, "").replace(/[ \t]+/g, " ").trim().slice(0, most).trim();
const oneLine = (value, most = 300) => text(value, most).replace(/\s*\n\s*/g, " ");
export const foldName = (value) => oneLine(value, 120).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const count = (value) => (Number.isFinite(Number(value)) && Number(value) > 0 ? Math.min(1e6, Math.trunc(Number(value))) : 0);
const yes = (value) => /^(y|yes|true|1|secret)$/i.test(oneLine(value, 10));
const dateOf = (value) => (isGameDate(oneLine(value, 20)) ? normalizeGameDate(oneLine(value, 20)) : "");
const list = (value) => (Array.isArray(value) ? value : []);
const idOf = (prefix, taken, seed) => {
  let index = 1;
  const base = `${prefix}-${String(seed).replace(/[^a-z0-9-]+/gi, "").slice(0, 24) || "x"}`;
  let id = base;
  while (taken.has(id)) id = `${base}-${(index += 1)}`;
  taken.add(id);
  return id;
};

// --- Dates as the reports write them ----------------------------------------------------
//
// "2016-03-03", "3 March 2016", "Friday 1 January 2016", "March 3, 2016", "3 Mar" (the year from `ref`, the next
// such day on or after it). "" when it is none of those.
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const monthOf = (word) => {
  const w = String(word || "").toLowerCase().replace(/\./g, "");
  if (w.length < 3) return 0;
  const index = MONTHS.findIndex((month) => month.startsWith(w));
  return index + 1;
};
const iso = (year, month, day) => `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
export const parseLooseDate = (value, ref = "") => {
  const raw = oneLine(value, 80);
  if (!raw) return "";
  const exact = raw.match(/-?\d{4}-\d{2}-\d{2}/);
  if (exact && isGameDate(exact[0])) return normalizeGameDate(exact[0]);
  const refParts = parseGameDate(ref);
  const tryMake = (year, month, day) => {
    const made = iso(year, month, day);
    return isGameDate(made) ? normalizeGameDate(made) : "";
  };
  let found = raw.match(/(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\.?,?\s*(\d{4})?/);
  let day; let month; let year;
  if (found && monthOf(found[2])) [day, month, year] = [Number(found[1]), monthOf(found[2]), found[3] ? Number(found[3]) : null];
  else {
    found = raw.match(/([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s*(\d{4})?/);
    if (found && monthOf(found[1])) [day, month, year] = [Number(found[2]), monthOf(found[1]), found[3] ? Number(found[3]) : null];
  }
  if (!month) return "";
  if (year) return tryMake(year, month, day);
  if (!refParts) return "";
  const same = tryMake(refParts.year, month, day);
  return same && diffGameDays(ref, same) >= 0 ? same : tryMake(refParts.year + 1, month, day);
};

// --- The records ------------------------------------------------------------------------

const normalizeBride = (raw) => {
  const name = oneLine(raw?.name, 80);
  if (!name) return null;
  return { id: oneLine(raw.id, 60), name, age: oneLine(raw.age, 10), job: oneLine(raw.job, 120), looks: oneLine(raw.looks, 200), since: dateOf(raw.since), rank: oneLine(raw.rank, 30), notes: oneLine(raw.notes, 300) };
};
const normalizeLover = (raw) => {
  const name = oneLine(raw?.name, 80);
  if (!name) return null;
  return { id: oneLine(raw.id, 60), name, met: oneLine(raw.met, 120), firstNight: dateOf(raw.firstNight), cheatingOn: oneLine(raw.cheatingOn, 120), bride: raw.bride === true, rank: oneLine(raw.rank, 30), notes: oneLine(raw.notes, 300) };
};
const normalizePregnancy = (raw) => {
  const mother = oneLine(raw?.mother, 80);
  if (!mother) return null;
  const kind = PREGNANCY_KINDS.find((entry) => entry.toLowerCase() === oneLine(raw.kind, 20).toLowerCase()) || "lover";
  return { id: oneLine(raw.id, 60), mother, kind, conceived: dateOf(raw.conceived), due: dateOf(raw.due), raisedBy: oneLine(raw.raisedBy, 120), notes: oneLine(raw.notes, 300) };
};
const normalizeChild = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const name = oneLine(raw.name, 80);
  const mother = oneLine(raw.mother, 80);
  if (!name && !mother) return null;
  const suspicion = Math.max(0, Math.min(100, Math.trunc(Number(raw.suspicion) || 0)));
  return { id: oneLine(raw.id, 60), name, born: dateOf(raw.born), mother, secret: raw.secret === true, raisedBy: oneLine(raw.raisedBy, 120), suspicion, notes: oneLine(raw.notes, 300) };
};
const normalizeChronicle = (raw) => {
  const line = oneLine(raw?.text, 400);
  if (!line) return null;
  return { id: oneLine(raw.id, 60), date: dateOf(raw.date), text: line };
};
const COLUMN_RE = /^[\p{L}][\p{L}\p{N} '-]{0,30}$/u;
const normalizeColumns = (value) => [...new Set(list(value).map((column) => oneLine(column, 30).toLowerCase()).filter((column) => COLUMN_RE.test(column)))].slice(0, HOUSEHOLD_MOST.columns);
const normalizeLogRow = (raw, columns) => {
  const name = oneLine(raw?.name, 80);
  if (!name) return null;
  const counts = {};
  for (const column of columns) if (count(raw?.counts?.[column])) counts[column] = count(raw.counts[column]);
  return { name, times: count(raw.times), counts, lastNight: dateOf(raw.lastNight) };
};
const normalizeSettings = (raw = {}) => ({
  recordsKeeper: oneLine(raw.recordsKeeper, 80) || DEFAULT_HOUSEHOLD_SETTINGS.recordsKeeper,
  logKeeper: oneLine(raw.logKeeper, 80) || DEFAULT_HOUSEHOLD_SETTINGS.logKeeper,
  privateChannels: Array.isArray(raw.privateChannels) ? [...new Set(raw.privateChannels.map((name) => oneLine(name, 80)).filter(Boolean))].slice(0, 12) : [...DEFAULT_HOUSEHOLD_SETTINGS.privateChannels],
  bridesStat: raw.bridesStat === undefined ? DEFAULT_HOUSEHOLD_SETTINGS.bridesStat : oneLine(raw.bridesStat, 60),
  childrenStat: raw.childrenStat === undefined ? DEFAULT_HOUSEHOLD_SETTINGS.childrenStat : oneLine(raw.childrenStat, 60),
  pregnancyDays: Math.max(1, Math.min(400, Math.trunc(Number(raw.pregnancyDays)) || DEFAULT_HOUSEHOLD_SETTINGS.pregnancyDays)),
  reminderDays: Math.max(1, Math.min(60, Math.trunc(Number(raw.reminderDays)) || DEFAULT_HOUSEHOLD_SETTINGS.reminderDays)),
  tiers: oneLine(raw.tiers, 300),
});

const withIds = (records, prefix, seedOf) => {
  const taken = new Set();
  return records.map((record) => {
    if (record.id && !taken.has(record.id)) {
      taken.add(record.id);
      return record;
    }
    return { ...record, id: idOf(prefix, taken, seedOf(record)) };
  });
};

export const emptyHousehold = () => normalizeHousehold({});

export const normalizeHousehold = (raw) => {
  const source = raw && typeof raw === "object" ? raw : {};
  const columns = normalizeColumns(source.log?.columns);
  const rows = [];
  const seen = new Set();
  for (const row of list(source.log?.rows)) {
    const kept = normalizeLogRow(row, columns);
    if (!kept || seen.has(foldName(kept.name))) continue;
    seen.add(foldName(kept.name));
    rows.push(kept);
  }
  const nights = list(source.log?.nights)
    .map((night) => ({ name: oneLine(night?.name, 80), date: dateOf(night?.date) }))
    .filter((night) => night.name)
    .slice(-HOUSEHOLD_MOST.nights);
  return {
    brides: withIds(list(source.brides).map(normalizeBride).filter(Boolean).slice(0, HOUSEHOLD_MOST.brides), "bride", (r) => r.name),
    pregnancies: withIds(list(source.pregnancies).map(normalizePregnancy).filter(Boolean).slice(0, HOUSEHOLD_MOST.pregnancies), "preg", (r) => r.mother),
    children: withIds(list(source.children).map(normalizeChild).filter(Boolean).slice(0, HOUSEHOLD_MOST.children), "child", (r) => r.name || r.mother),
    chronicle: withIds(list(source.chronicle).map(normalizeChronicle).filter(Boolean).slice(-HOUSEHOLD_MOST.chronicle), "chron", (r) => r.date || "x"),
    lovers: withIds(list(source.lovers).map(normalizeLover).filter(Boolean).slice(0, HOUSEHOLD_MOST.lovers), "lover", (r) => r.name),
    log: { columns, rows, nights },
    settings: normalizeSettings(source.settings),
  };
};

const same = (a, b) => Boolean(foldName(a)) && foldName(a) === foldName(b);
export const totalTimes = (household) => household.log.rows.reduce((sum, row) => sum + row.times, 0);

// The scenario's tiers ("Eager 0, Confident 11, Skilled 41"), and the one a total reaches.
export const tiersOf = (settings) => oneLine(settings?.tiers, 300).split(/[,;\n]/)
  .map((part) => part.trim().match(/^(.*?)[\s:=]+(\d+)\s*\+?$/))
  .filter(Boolean)
  .map((match) => ({ name: match[1].trim(), from: Number(match[2]) }))
  .filter((tier) => tier.name)
  .sort((a, b) => a.from - b.from);
export const tierAt = (settings, times) => tiersOf(settings).filter((tier) => times >= tier.from).at(-1)?.name || "";

// --- Changes ----------------------------------------------------------------------------
//
// Every change is a record-level operation, { kind, op, fields }, whether a keeper wrote it as a [HOUSEHOLD] line or
// it was read off a report. applyOps applies them in order and says what changed in plain words.

const KEY_ALIASES = {
  firstnight: "firstNight", first: "firstNight", cheatingon: "cheatingOn", cheating: "cheatingOn", partner: "cheatingOn",
  raisedby: "raisedBy", newname: "newName", rename: "newName", level: "level", child: "child",
};
const keyOf = (raw) => {
  const flat = String(raw || "").toLowerCase().replace(/[^a-z]/g, "");
  return KEY_ALIASES[flat] || flat;
};
const RECORD_KINDS = new Set(["bride", "lover", "pregnancy", "child", "chronicle", "night", "suspicion"]);

const upsert = (records, match, make, update) => {
  const index = records.findIndex(match);
  if (index < 0) return [...records, make()];
  return records.map((record, at) => (at === index ? update(record) : record));
};
const pick = (fields, keys) => Object.fromEntries(keys.filter((key) => fields[key] !== undefined && fields[key] !== "").map((key) => [key, fields[key]]));

// A `soft` op (read off a report) fills what a record lacks and never overwrites what it has.
const applyOne = (household, { kind, op, fields, soft = false }, { date = "" } = {}) => {
  const h = household;
  const notes = [];
  const when = (value) => parseLooseDate(value, date) || "";
  if (kind === "bride") {
    const name = oneLine(fields.name, 80);
    if (!name) return { household: h, notes };
    const match = (bride) => same(bride.name, name);
    if (op === "remove") {
      if (!h.brides.some(match)) return { household: h, notes };
      return { household: { ...h, brides: h.brides.filter((bride) => !match(bride)), lovers: h.lovers.map((lover) => (same(lover.name, name) ? { ...lover, bride: false } : lover)) }, notes: [`${name} left the roster`] };
    }
    const given = pick({ ...fields, since: fields.since ? when(fields.since) : undefined }, ["age", "job", "looks", "since", "rank", "notes"]);
    const existed = h.brides.some(match);
    const brides = upsert(h.brides, match, () => normalizeBride({ name, since: date, ...given }), (bride) => normalizeBride({ ...bride, ...given, ...(fields.newName ? { name: fields.newName } : {}) }));
    return { household: { ...h, brides, lovers: h.lovers.map((lover) => (same(lover.name, name) ? { ...lover, bride: true } : lover)) }, notes: [existed ? `${name} updated` : `${name} joined the roster`] };
  }
  if (kind === "lover") {
    const name = oneLine(fields.name, 80);
    if (!name) return { household: h, notes };
    const match = (lover) => same(lover.name, name);
    if (op === "remove") return h.lovers.some(match) ? { household: { ...h, lovers: h.lovers.filter((lover) => !match(lover)) }, notes: [`${name} off the lovers`] } : { household: h, notes };
    const given = pick({ ...fields, firstNight: fields.firstNight ? when(fields.firstNight) : undefined, bride: fields.bride !== undefined ? yes(fields.bride) : undefined }, ["met", "firstNight", "cheatingOn", "rank", "notes", "bride"]);
    if (given.cheatingOn && /^(no|none|single|-)$/i.test(given.cheatingOn)) given.cheatingOn = "";
    const existed = h.lovers.some(match);
    const lovers = upsert(h.lovers, match, () => normalizeLover({ name, bride: h.brides.some((bride) => same(bride.name, name)), ...given }),
      (lover) => normalizeLover(soft ? { ...given, ...Object.fromEntries(Object.entries(lover).filter(([, value]) => value !== "" && value !== false)) } : { ...lover, ...given, ...(fields.newName ? { name: fields.newName } : {}) }));
    return { household: { ...h, lovers }, notes: [existed ? `${name} updated` : `${name} added to the lovers`] };
  }
  if (kind === "pregnancy") {
    const mother = oneLine(fields.mother || fields.name, 80);
    if (!mother) return { household: h, notes };
    const match = (entry) => same(entry.mother, mother);
    if (op === "remove") return h.pregnancies.some(match) ? { household: { ...h, pregnancies: h.pregnancies.filter((entry) => !match(entry)) }, notes: [`${mother}'s pregnancy ended`] } : { household: h, notes };
    const conceived = fields.conceived ? when(fields.conceived) : "";
    const lover = h.lovers.find((entry) => same(entry.name, mother));
    const kind = oneLine(fields.kind, 20) || (h.brides.some((bride) => same(bride.name, mother)) ? "Bride" : lover?.cheatingOn ? "secret" : "lover");
    const raisedBy = fields.raisedBy || (kind === "secret" ? lover?.cheatingOn?.replace(/\s*\(.*\)\s*$/, "") || "" : "");
    const due = fields.due ? when(fields.due) : "";
    const existed = h.pregnancies.some(match);
    const pregnancies = upsert(h.pregnancies, match,
      () => normalizePregnancy({ mother, kind, conceived: conceived || date, due: due || addGameDays(conceived || date, h.settings.pregnancyDays) || "", raisedBy, notes: fields.notes }),
      (entry) => normalizePregnancy({ ...entry, ...pick({ kind: fields.kind, conceived, due, raisedBy: fields.raisedBy, notes: fields.notes }, ["kind", "conceived", "due", "raisedBy", "notes"]) }));
    return { household: { ...h, pregnancies }, notes: [existed ? `${mother}'s pregnancy updated` : `${mother} is pregnant`] };
  }
  if (kind === "child") {
    const name = oneLine(fields.name, 80);
    const mother = oneLine(fields.mother, 80);
    if (!name && !mother) return { household: h, notes };
    // A child is found by name, or an unnamed one by its mother (naming a newborn).
    const match = (child) => (name && same(child.name, name)) || (!child.name && mother && same(child.mother, mother)) || (!name && mother && same(child.mother, mother));
    if (op === "remove") return h.children.some(match) ? { household: { ...h, children: h.children.filter((child) => !match(child)) }, notes: [`${name || `${mother}'s child`} off the ledger`] } : { household: h, notes };
    const given = pick({ ...fields, born: fields.born ? when(fields.born) : undefined, secret: fields.secret !== undefined ? yes(fields.secret) : undefined, suspicion: fields.suspicion !== undefined ? Number(fields.suspicion) : undefined }, ["name", "born", "mother", "secret", "raisedBy", "suspicion", "notes"]);
    const existed = h.children.some(match);
    const pregnancy = mother ? h.pregnancies.find((entry) => same(entry.mother, mother)) : null;
    const children = upsert(h.children, match,
      () => normalizeChild({ born: date, secret: pregnancy?.kind === "secret", raisedBy: pregnancy?.raisedBy, ...given }),
      (child) => normalizeChild({ ...child, ...given, ...(fields.newName ? { name: fields.newName } : {}) }));
    // A child added for a mother who was pregnant is that pregnancy born.
    const pregnancies = !existed && pregnancy ? h.pregnancies.filter((entry) => entry !== pregnancy) : h.pregnancies;
    return { household: { ...h, children, pregnancies }, notes: [existed ? `${name || `${mother}'s child`} updated` : `${name || "a child"} born to ${mother || "the household"}`] };
  }
  if (kind === "chronicle") {
    const line = oneLine(fields.text || fields.line || fields.what, 400);
    if (!line) return { household: h, notes };
    const at = fields.date ? when(fields.date) : date;
    if (op === "remove") return { household: { ...h, chronicle: h.chronicle.filter((entry) => foldName(entry.text) !== foldName(line)) }, notes: ["a chronicle line removed"] };
    if (h.chronicle.some((entry) => entry.date === at && foldName(entry.text) === foldName(line))) return { household: h, notes };
    return { household: { ...h, chronicle: [...h.chronicle, { id: "", date: at, text: line }] }, notes: ["chronicle"] };
  }
  if (kind === "suspicion") {
    const name = oneLine(fields.child || fields.name, 80);
    const level = Math.max(0, Math.min(100, Math.trunc(Number(fields.level ?? fields.suspicion) || 0)));
    if (!name || !h.children.some((child) => same(child.name, name))) return { household: h, notes };
    return { household: { ...h, children: h.children.map((child) => (same(child.name, name) ? { ...child, suspicion: level, notes: fields.note ? oneLine(fields.note, 300) : child.notes } : child)) }, notes: [`suspicion of ${name}: ${level}`] };
  }
  if (kind === "night") {
    const name = oneLine(fields.name, 80);
    if (!name) return { household: h, notes };
    const at = fields.date ? when(fields.date) || date : date;
    // The same woman's night on the same day is filed once, however many times its report is pasted.
    if (at && h.log.nights.some((night) => same(night.name, name) && night.date === at)) return { household: h, notes };
    const reserved = new Set(["__labels", "name", "date", "where", "times", "first", "firstNight", "cheatingOn", "met", "rank", "notes", "kind", "bride"]);
    const counted = Object.entries(fields)
      .filter(([key]) => !reserved.has(key))
      .map(([key, value]) => [oneLine(fields.__labels?.[key] || key, 30).toLowerCase(), count(String(value).match(/\d+/)?.[0])])
      .filter(([column]) => COLUMN_RE.test(column));
    const columns = normalizeColumns([...h.log.columns, ...counted.map(([column]) => column)]);
    const before = h.log.rows.find((row) => same(row.name, name));
    const row = { name: before?.name || name, times: (before?.times || 0) + 1, counts: { ...(before?.counts || {}) }, lastNight: at };
    for (const [column, value] of counted) if (columns.includes(column) && value) row.counts[column] = (row.counts[column] || 0) + value;
    const rows = before ? h.log.rows.map((entry) => (entry === before ? row : entry)) : [...h.log.rows, row];
    const lovers = h.lovers.some((lover) => same(lover.name, name))
      ? h.lovers
      : [...h.lovers, normalizeLover({ name, firstNight: at, met: oneLine(fields.where || fields.met, 120), cheatingOn: oneLine(fields.cheatingOn, 120), rank: oneLine(fields.rank, 30), bride: h.brides.some((bride) => same(bride.name, name)) })];
    const tierBefore = tierAt(h.settings, totalTimes(h));
    const next = { ...h, lovers, log: { columns, rows, nights: [...h.log.nights, { name, date: at }].slice(-HOUSEHOLD_MOST.nights) } };
    const tierNow = tierAt(h.settings, totalTimes(next));
    return { household: next, notes: [`a night with ${name}`, ...(tierNow && tierNow !== tierBefore ? [`new tier: ${tierNow}`] : [])] };
  }
  return { household: h, notes };
};

// The records with `ops` applied: { household, changed (how many ops changed something), notes }.
export const applyOps = (household, ops, options = {}) => {
  let h = normalizeHousehold(household);
  let changed = 0;
  const notes = [];
  for (const op of list(ops)) {
    if (!op || !RECORD_KINDS.has(op.kind)) continue;
    const before = JSON.stringify(h);
    const done = applyOne(h, op, options);
    h = done.household;
    if (JSON.stringify(h) !== before) {
      changed += 1;
      notes.push(...done.notes);
    }
  }
  return { household: normalizeHousehold(h), changed, notes };
};

// --- [HOUSEHOLD] lines ------------------------------------------------------------------
//
//   [HOUSEHOLD] bride add | name: Mia Torres | age: 24 | job: surgeon | rank: Bud
//   [HOUSEHOLD] night add | name: Sara | date: 2016-01-09 | <a count>: 2
//   [HOUSEHOLD] child update | mother: Ava | name: Leo
//   [HOUSEHOLD] chronicle add | date: 2016-02-14 | text: Promised Mia dinner in Paris

const LINE_RE = /^[ \t>*-]*\[HOUSEHOLD\][ \t]*(.*)$/gim;
export const readHouseholdLines = (reply) => {
  const ops = [];
  for (const match of String(reply ?? "").matchAll(LINE_RE)) {
    const [head, ...parts] = match[1].split("|");
    const [kindWord, opWord] = head.trim().toLowerCase().split(/\s+/);
    const kind = kindWord === "roster" ? "bride" : kindWord;
    if (!RECORD_KINDS.has(kind)) continue;
    const op = ["add", "update", "remove", "set"].includes(opWord) ? opWord : "add";
    const fields = { __labels: {} };
    for (const part of parts) {
      const at = part.indexOf(":");
      if (at < 0) continue;
      const label = part.slice(0, at).trim();
      const key = keyOf(label);
      if (!key) continue;
      fields[key] = part.slice(at + 1).trim();
      fields.__labels[key] = label;
    }
    ops.push({ kind, op, fields });
  }
  return ops;
};
export const withoutHouseholdLines = (reply) => String(reply ?? "")
  .replace(/^[ \t>*-]*\[HOUSEHOLD\].*(?:\r?\n|$)/gim, "")
  .replace(/\n{3,}/g, "\n\n")
  .trim();

// --- Reports ------------------------------------------------------------------------------
//
// The Advisor's blocks after a night: [FOR SCARLET] and [NIGHT REPORT] (a date and place, then for each woman a line
// "Name: Bride or lover, rank | single or cheating on X, her husband | first night", and "Acts: <label> N, ..."
// with "Cheating:", "Pregnant:" and "Chronicle:" lines), and [FOR VELVET] ("date | Name", "Pregnant:", "Chronicle:").

const REPORT_HEAD = /^\s*\[(FOR SCARLET|NIGHT REPORT|FOR VELVET)\]\s*(.*)$/i;
const FIELD_LINE = /^\s*(cheating|acts|pregnant|chronicle|night|where|date)\s*:\s*(.*)$/i;
const ANY_HEAD = /^\s*\[[A-Z][A-Z ]+\]/;
const nothing = (value) => /^(no|none|nothing|n\/a|-|—|no change)\.?$/i.test(oneLine(value, 30));

const cheatingFrom = (value) => {
  const said = oneLine(value, 160);
  if (!said || nothing(said) || /^single/i.test(said)) return "";
  const match = said.match(/on\s+(.+?)(?:,\s*her\s+(husband|fianc[eé]e?|boyfriend))?$/i);
  if (!match) return said.replace(/^cheating\s*/i, "");
  return match[2] ? `${match[1].trim()} (${match[2].toLowerCase()})` : match[1].trim();
};
const actsFrom = (value) => {
  const fields = { __labels: {} };
  for (const part of String(value || "").split(/[,;]/)) {
    const match = part.trim().match(/^(.+?)\s*[:=]?\s*(\d+)\s*$/);
    if (!match) continue;
    const label = match[1].trim().replace(/[:=]$/, "").trim();
    const key = `count ${label.toLowerCase()}`;
    fields[key] = match[2];
    fields.__labels[key] = label;
  }
  return fields;
};

export const readReports = (reply, { date: today = "" } = {}) => {
  const lines = String(reply ?? "").replace(/\r/g, "").split("\n");
  const ops = [];
  let block = null;
  let woman = null;
  const close = () => {
    if (woman) {
      const { name, kindLine, acts, cheating, pregnant, chronicle } = woman;
      const date = block.date || today;
      const cheatingOn = cheatingFrom(cheating ?? (kindLine.match(/cheating[^|]*/i)?.[0] || ""));
      if (block.kind !== "FOR VELVET") {
        const rank = kindLine.match(/\b(Bud|Bloom|Rose)\b/)?.[1] || "";
        ops.push({ kind: "lover", op: "add", soft: true, fields: { name, firstNight: /first night|first time/i.test(kindLine) && !/\bnot\b[^|,]*first/i.test(kindLine) ? date : undefined, cheatingOn: cheatingOn || undefined, met: block.where || undefined, rank: rank || undefined } });
        ops.push({ kind: "night", op: "add", fields: { name, date, where: block.where, ...actsFrom(acts), __labels: actsFrom(acts).__labels } });
      }
      if (pregnant && !nothing(pregnant) && !/^no\b/i.test(pregnant.trim())) {
        const due = parseLooseDate(pregnant, date);
        ops.push({ kind: "pregnancy", op: "add", fields: { mother: name, conceived: date, ...(due ? { due } : {}) } });
      }
      if (chronicle && !nothing(chronicle)) ops.push({ kind: "chronicle", op: "add", fields: { date, text: `${name}: ${chronicle}` } });
    }
    woman = null;
  };
  for (const raw of lines) {
    const head = raw.match(REPORT_HEAD);
    if (head) {
      if (block) close();
      const [first, second] = head[2].split("|").map((part) => part.trim());
      block = { kind: head[1].toUpperCase(), date: parseLooseDate(first, today), where: "" };
      if (block.kind === "FOR VELVET") {
        if (second) woman = { name: oneLine(second, 80), kindLine: "" };
      } else block.where = oneLine(second, 120);
      continue;
    }
    if (!block) continue;
    if (ANY_HEAD.test(raw) && !REPORT_HEAD.test(raw)) {
      close();
      block = null;
      continue;
    }
    const line = raw.trim();
    if (!line) continue;
    // A bare "date | place" line under the head.
    if (!woman && !line.includes(":") && line.includes("|")) {
      const [first, second] = line.split("|").map((part) => part.trim());
      const date = parseLooseDate(first, today);
      if (date) {
        block.date = date;
        if (block.kind === "FOR VELVET") woman = { name: oneLine(second, 80), kindLine: "" };
        else block.where = oneLine(second, 120);
        continue;
      }
    }
    const field = line.match(FIELD_LINE);
    if (field) {
      const key = field[1].toLowerCase();
      if (woman && key === "acts") woman.acts = field[2];
      else if (woman && key === "cheating") woman.cheating = field[2];
      else if (woman && key === "pregnant") woman.pregnant = field[2];
      else if (woman && key === "chronicle") woman.chronicle = field[2];
      continue;
    }
    const person = line.match(/^([^:|[\]()]{2,60}):\s*(.*)$/);
    if (person) {
      close();
      woman = { name: oneLine(person[1], 80), kindLine: person[2] };
    }
  }
  if (block) close();
  return ops;
};

// --- Every change a reply carries ---------------------------------------------------------

// The records with a reply's [HOUSEHOLD] lines (and, with `reports`, its night and household reports) filed:
// { household, changed, notes, reply (without the lines) }.
export const fileReply = (household, reply, { date = "", reports = false } = {}) => {
  const ops = [...(reports ? readReports(reply, { date }) : []), ...readHouseholdLines(reply)];
  const done = applyOps(household, ops, { date });
  return { ...done, reply: withoutHouseholdLines(reply) };
};

// --- The calendar ---------------------------------------------------------------------------

// The pregnancies due on or before `date`, born: { household, births: [{ mother, born, secret }] }. The child is
// unnamed until the household names it.
export const birthsDue = (household, date) => {
  const h = normalizeHousehold(household);
  if (!isGameDate(date)) return { household: h, births: [] };
  const due = h.pregnancies.filter((entry) => entry.due && diffGameDays(entry.due, date) >= 0);
  if (!due.length) return { household: h, births: [] };
  const births = due.map((entry) => ({ mother: entry.mother, born: entry.due, secret: entry.kind === "secret", raisedBy: entry.raisedBy }));
  const next = {
    ...h,
    pregnancies: h.pregnancies.filter((entry) => !due.includes(entry)),
    children: [...h.children, ...births.map((birth) => ({ id: "", name: "", born: birth.born, mother: birth.mother, secret: birth.secret, raisedBy: birth.raisedBy, suspicion: 0, notes: "" }))],
    chronicle: [...h.chronicle, ...births.map((birth) => ({ id: "", date: birth.born, text: `Birth: a child to ${birth.mother}${birth.secret ? `, raised by ${birth.raisedBy || "her partner"} (secret)` : ""}; not yet named` }))],
  };
  return { household: normalizeHousehold(next), births };
};

// What is due within the reminder window from `date`: births, and chronicle lines dated ahead (a promised date or
// gift), and children still unnamed. [{ date, text }], soonest first.
export const dueSoon = (household, date) => {
  const h = normalizeHousehold(household);
  if (!isGameDate(date)) return [];
  const within = (at) => at && diffGameDays(date, at) >= 0 && diffGameDays(date, at) <= h.settings.reminderDays;
  return [
    ...h.pregnancies.filter((entry) => within(entry.due)).map((entry) => ({ date: entry.due, text: `${entry.mother}'s baby is due` })),
    ...h.chronicle.filter((entry) => within(entry.date) && diffGameDays(date, entry.date) > 0).map((entry) => ({ date: entry.date, text: entry.text })),
    ...h.children.filter((child) => !child.name).map((child) => ({ date: child.born, text: `${child.mother}'s child needs a name` })),
  ].sort((a, b) => String(a.date).localeCompare(String(b.date)));
};

// --- The world ------------------------------------------------------------------------------

// A chat with only the private channels on its other side (a keeper, the secret circle): read by nothing but that
// channel itself.
export const isPrivateChannelChat = (chat, household) => {
  const names = normalizeHousehold(household).settings.privateChannels.map(foldName);
  const sides = list(chat?.countries).map((country) => foldName(typeof country === "string" ? country : country?.name || country?.code));
  return names.length > 0 && sides.length > 0 && sides.every((side) => names.includes(side));
};
export const isPrivateChannel = (name, household) => normalizeHousehold(household).settings.privateChannels.map(foldName).includes(foldName(name));
export const keeperRole = (name, household) => {
  const { settings } = normalizeHousehold(household);
  if (same(name, settings.recordsKeeper)) return "records";
  if (same(name, settings.logKeeper)) return "log";
  return "";
};

// The figures the scenario's stats keep: Brides on the roster, and the children the household raises (secret ones
// are never on the stats).
export const statCounts = (household) => {
  const h = normalizeHousehold(household);
  return { brides: h.brides.length, children: h.children.filter((child) => !child.secret).length };
};
// The world with the player's stats following the records, where the scenario has those stats.
export const withHouseholdStats = (world, player) => {
  const h = normalizeHousehold(world?.household);
  const stats = world?.countryStats?.[player];
  if (!stats?.customStats) return world;
  const counts = statCounts(h);
  const custom = { ...stats.customStats };
  let moved = false;
  for (const [key, value] of [[h.settings.bridesStat, counts.brides], [h.settings.childrenStat, counts.children]]) {
    if (!key || !(key in custom) || custom[key] === value) continue;
    custom[key] = value;
    moved = true;
  }
  return moved ? { ...world, countryStats: { ...world.countryStats, [player]: { ...stats, customStats: custom } } } : world;
};

// --- As the keepers print them ------------------------------------------------------------------

const join = (parts) => parts.filter(Boolean).join(", ");
export const recordText = (household, which) => {
  const h = normalizeHousehold(household);
  const nameOrUnnamed = (child) => child.name || "(unnamed)";
  if (which === "roster") return [`HOUSEHOLD ROSTER`, `Brides (${h.brides.length}): ${h.brides.map((b) => join([b.name, b.age, b.job, b.looks, b.since && `Bride since ${b.since}`, b.rank && `rank ${b.rank}`, b.notes])).join(" | ") || "none"}`].join("\n");
  if (which === "ledger") return [
    `BLOODLINE LEDGER`,
    `Pregnant (${h.pregnancies.length}): ${h.pregnancies.map((p) => join([p.mother, p.kind, p.conceived && `conceived ${p.conceived}`, p.due && `due ${p.due}`, p.raisedBy && `to be raised by ${p.raisedBy}`])).join(" | ") || "none"}`,
    `Children (${h.children.length}): ${h.children.map((c) => join([nameOrUnnamed(c), c.born && `born ${c.born}`, c.mother && `mother ${c.mother}`, c.secret ? `secret (raised by ${c.raisedBy || "her partner"})` : "household", c.secret && c.suspicion ? `suspicion ${c.suspicion}/100` : ""])).join(" | ") || "none"}`,
  ].join("\n");
  if (which === "chronicle") return [`HOUSEHOLD CHRONICLE`, ...(h.chronicle.length ? h.chronicle.map((entry) => `[${entry.date || "undated"}] ${entry.text}`) : ["(empty)"])].join("\n");
  if (which === "lovers") return [`LOVERS`, `Lovers (${h.lovers.length}): ${h.lovers.map((l) => join([l.name, l.met && `met ${l.met}`, l.firstNight && `first night ${l.firstNight}`, l.cheatingOn ? `cheating on ${l.cheatingOn}` : "single", l.bride ? "Bride" : "", l.rank])).join(" | ") || "none"}`].join("\n");
  if (which === "log") {
    const total = totalTimes(h);
    const tier = tierAt(h.settings, total);
    return [
      `BEDROOM LOG`,
      `Him: ${total} times${tier ? ` (${tier})` : ""}`,
      ...h.log.rows.map((row) => `${row.name}: times ${row.times}${h.log.columns.map((column) => ` | ${column} ${row.counts[column] || 0}`).join("")}${(() => { const lover = h.lovers.find((l) => same(l.name, row.name)); return ` | cheating on: ${lover?.cheatingOn || "no"}`; })()}`),
    ].join("\n");
  }
  return "";
};

const GRAMMAR = [
  "How you change the records: the game keeps them, not your messages. When something changes, end your reply with one line per change, each on its own line, in exactly this form (the game files them and takes the lines out of what he reads):",
  "[HOUSEHOLD] <record> <add|update|remove> | field: value | field: value",
  "Records and their fields: bride (name, age, job, looks, since, rank, notes); pregnancy (mother, kind: Bride, lover or secret, conceived, due, raised by); child (name, born, mother, secret: yes or no, raised by, notes; to name a newborn: child update | mother: <her name> | name: <the name>); chronicle add (date, text); lover (name, met, first night, cheating on, rank, notes); night add (name, date, where, and each thing counted as its own field with a number); suspicion set (child, level 0 to 100, note).",
  "Dates as YYYY-MM-DD. Never write a line for something he did not tell you or that did not happen, and never repeat a change the records already show.",
  "You never reprint a whole record to keep it: it is kept. Print one only when he asks for it (by its name, RECORD, RECALL or TALLY), exactly as it stands below.",
].join("\n");

// What a keeper's channel is told with every message: the records she keeps, as they stand, how to change them and
// what is due. "" for anyone else.
export const keeperBlock = (household, speaker, { date = "" } = {}) => {
  const h = normalizeHousehold(household);
  const role = keeperRole(speaker, h);
  if (!role) return "";
  const soon = dueSoon(h, date);
  const records = role === "records" ? ["roster", "ledger", "chronicle"] : ["lovers", "log"];
  return [
    `[Your Records, Kept by the Game]`,
    `These are your records exactly as they stand${date ? ` on ${date}` : ""}. They are the truth: use these names, dates and counts and nothing else.`,
    ...records.map((which) => recordText(h, which)),
    role === "records" && soon.length ? `Due within ${h.settings.reminderDays} days (mention them in one line when he writes): ${soon.map((item) => `${item.date ? `${item.date}: ` : ""}${item.text}`).join("; ")}` : "",
    role === "records" ? `Secret children's suspicion is yours to judge: when someone around a secret child starts to suspect, set it with a suspicion line and tell him.` : "",
    role === "log" ? `The Advisor's night reports are filed into your log by the game as they are written; a report he pastes to you that is already in your log (same woman, same date) is not added again.` : "",
    GRAMMAR,
  ].filter(Boolean).join("\n\n");
};

// What the Advisor is told: one compact line of the household, and the same way to change it.
export const advisorHouseholdBlock = (household, { date = "" } = {}) => {
  const h = normalizeHousehold(household);
  const empty = !h.brides.length && !h.lovers.length && !h.pregnancies.length && !h.children.length;
  const total = totalTimes(h);
  const tier = tierAt(h.settings, total);
  const line = [
    `Times: ${total}${tier ? ` (${tier})` : ""}`,
    `Brides: ${h.brides.map((b) => `${b.name}${b.rank ? ` (${b.rank})` : ""}`).join(", ") || "none"}`,
    `Lovers: ${h.lovers.filter((l) => !l.bride).map((l) => `${l.name}${l.cheatingOn ? " (taken)" : ""}`).join(", ") || "none"}`,
    `Pregnant: ${h.pregnancies.map((p) => `${p.mother}${p.due ? `, due ${p.due}` : ""}`).join("; ") || "none"}`,
    `Children: ${h.children.map((c) => `${c.name || "unnamed"} (${c.mother}${c.secret ? ", secret" : ""})`).join(", ") || "none"}`,
  ].join(" | ");
  return [
    `[The Household, Kept by the Game]`,
    empty ? "Nobody is on the records yet." : line,
    `These are the household's records as they stand${date ? ` on ${date}` : ""}: use exactly these names. Your night and household report blocks are filed into the records by the game as you write them. For any other change to the household, add a line:`,
    "[HOUSEHOLD] <record> <add|update|remove> | field: value | field: value",
    "(records: bride, pregnancy, child, chronicle, lover, night, suspicion; dates as YYYY-MM-DD).",
  ].join("\n");
};

// --- The panel's own edits -----------------------------------------------------------------

export const HOUSEHOLD_COLLECTIONS = Object.freeze(["brides", "pregnancies", "children", "chronicle", "lovers"]);
// The records with one record of a collection added (no id, or one not there) or replaced (its id).
export const withRecord = (household, collection, record) => {
  const h = normalizeHousehold(household);
  if (!HOUSEHOLD_COLLECTIONS.includes(collection) || !record) return h;
  const at = record.id ? h[collection].findIndex((entry) => entry.id === record.id) : -1;
  const next = at < 0 ? [...h[collection], { ...record, id: record.id || "" }] : h[collection].map((entry, index) => (index === at ? { ...entry, ...record } : entry));
  return normalizeHousehold({ ...h, [collection]: next });
};
export const withoutRecord = (household, collection, id) => {
  const h = normalizeHousehold(household);
  if (!HOUSEHOLD_COLLECTIONS.includes(collection)) return h;
  return normalizeHousehold({ ...h, [collection]: h[collection].filter((entry) => entry.id !== id) });
};
// The log with one woman's line set as typed (times and counts), or taken off (times 0 and no counts).
export const withLogRow = (household, { name, times = 0, counts = {} }) => {
  const h = normalizeHousehold(household);
  const label = oneLine(name, 80);
  if (!label) return h;
  const columns = normalizeColumns([...h.log.columns, ...Object.keys(counts)]);
  const row = normalizeLogRow({ name: label, times, counts, lastNight: h.log.rows.find((entry) => same(entry.name, label))?.lastNight }, columns);
  const empty = !row.times && !Object.keys(row.counts).length;
  const rows = h.log.rows.some((entry) => same(entry.name, label))
    ? h.log.rows.flatMap((entry) => (same(entry.name, label) ? (empty ? [] : [row]) : [entry]))
    : empty ? h.log.rows : [...h.log.rows, row];
  return normalizeHousehold({ ...h, log: { ...h.log, columns, rows } });
};
export const withLogColumns = (household, columns) => {
  const h = normalizeHousehold(household);
  return normalizeHousehold({ ...h, log: { ...h.log, columns: normalizeColumns(columns) } });
};
export const withHouseholdSettings = (household, settings) => {
  const h = normalizeHousehold(household);
  return normalizeHousehold({ ...h, settings: { ...h.settings, ...settings } });
};

// Whether a game keeps a household: one with records, or whose world has a polity of a keeper's name.
export const keepsHousehold = (world) => {
  const h = normalizeHousehold(world?.household);
  if (h.brides.length || h.lovers.length || h.children.length || h.pregnancies.length || h.chronicle.length || h.log.rows.length) return true;
  return [h.settings.recordsKeeper, h.settings.logKeeper].some((name) => name && world?.polityOverrides?.[name]);
};
