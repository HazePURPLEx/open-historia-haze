/*! Open Historia — old day-to-day entries of a life kept short © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Clean up all the places where multiple data is stored so it makes better" (HazePURPLEx, 2026-12-17). Run at the end
// of each time skip of one person's life sim. What is older than KEPT_DAYS and was only routine is put into totals:
//
//   nights by a standing arrangement   counted, by woman and in all (household.js log.earlier, rows' `earlier`)
//   the schedule's diary               one line a month: where he was and for how many days
//   money lines                        one line in and one out a month, each way of paying apart, the sums the same
//   deeds on people's cards            the latest DEEDS_KEPT of the old ones
//   the history of changes             each entry's first notes
//
// Scenes played, the chronicle, texts, children, gifts, releases and everything from the last months stay whole. The
// politics of the world keep all but the notes of how each country was first written.
//
// Pure.
import { addGameDays, diffGameDays, isGameDate } from "./gameDates.js";
import { FROM_SKIP } from "./household.js";

export const KEPT_DAYS = 92;
const DEEDS_KEPT = 6;
const NOTES_KEPT = 3;

const list = (value) => (Array.isArray(value) ? value : []);
const cents = (value) => Math.round(value * 100) / 100;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const monthOf = (date) => date.slice(0, 7);
export const monthSaid = (month) => `${MONTHS[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}`;
// Only whole months are put together, so the same month is never split over two lines.
const grouped = (rows, isOld, join) => {
  const months = new Map();
  const kept = [];
  for (const row of rows) {
    if (!isOld(row)) { kept.push(row); continue; }
    const month = monthOf(row.date);
    if (!months.has(month)) months.set(month, []);
    months.get(month).push(row);
  }
  return months.size ? [...kept.filter((row) => row.month), ...[...months].flatMap(([month, entries]) => join(month, entries)), ...kept.filter((row) => !row.month)] : rows;
};

const tidyNights = (household, old) => {
  const nights = list(household?.log?.nights);
  const gone = nights.filter((night) => night.arrangement && !night.report && old(night));
  if (!gone.length) return household;
  // (As household.js nightsOf counts them: an arrangement's day is one night, however many share it; one a skip told, by who was there.)
  const key = (night) => `${night.date}|${night.arrangement}|${night.arrangement === FROM_SKIP ? [night.name, ...list(night.with)].map((name) => String(name).toLowerCase()).sort().join("+") : ""}`;
  const fold = (name) => String(name ?? "").trim().toLowerCase();
  const by = new Map();
  for (const night of gone) by.set(fold(night.name), (by.get(fold(night.name)) || 0) + 1);
  return { ...household, log: { ...household.log, nights: nights.filter((night) => !gone.includes(night)), earlier: (Number(household.log.earlier) || 0) + new Set(gone.map(key)).size,
    rows: list(household.log.rows).map((row) => (by.has(fold(row.name)) ? { ...row, earlier: (Number(row.earlier) || 0) + by.get(fold(row.name)) } : row)) } };
};

// Used before the schedule trims its oldest rows as well as at end of turn.
// Use the same whole-month boundary in both places.
const oldBefore = (date) => {
  const first = `${monthOf(addGameDays(date, -KEPT_DAYS))}-01`;
  return (entry) => isGameDate(entry?.date) && diffGameDays(entry.date, first) > 0;
};

export const tidyDiary = (schedule, date) => {
  const old = oldBefore(date);
  const diary = grouped(list(schedule?.diary), (day) => old(day) && !day.month, (month, days) => {
    const places = new Map();
    for (const day of days) places.set(day.where || "no place set", (places.get(day.where || "no place set") || 0) + 1);
    return [{ date: days.at(-1).date, month, where: [...places].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([where, count]) => `${where} ${count} day${count === 1 ? "" : "s"}`).join(", "), items: [], nights: [], status: "done", note: "" }];
  });
  return diary === schedule?.diary ? schedule : { ...schedule, diary };
};

const tidyMoney = (character, old) => {
  const ledger = grouped(list(character?.ledger), (line) => old(line) && !line.month, (month, lines) => {
    const date = lines.at(-1).date;
    return [["amount", 1, "in"], ["amount", -1, "out"], ["cash", 1, "in, cash"], ["cash", -1, "out, cash"]].flatMap(([field, sign, said]) => {
      const some = lines.filter((line) => (Number(line[field]) || 0) * sign > 0);
      if (!some.length) return [];
      if (some.length === 1) return some;
      return [{ date, month, text: `${monthSaid(month)}, ${some.length} payments ${said}`, amount: 0, [field]: cents(some.reduce((sum, line) => sum + Number(line[field]), 0)) }];
    });
  });
  return ledger === character?.ledger ? character : { ...character, ledger };
};

const tidyDeeds = (circle, old) => {
  let changed = false;
  const people = list(circle?.people).map((person) => {
    const before = list(person.deeds).filter((deed) => old(deed));
    if (before.length <= DEEDS_KEPT) return person;
    changed = true;
    const gone = new Set(before.slice(0, -DEEDS_KEPT));
    return { ...person, deeds: person.deeds.filter((deed) => !gone.has(deed)) };
  });
  return changed ? { ...circle, people } : circle;
};

const tidyHistory = (entries, old) => list(entries).map((entry) => {
  if (!old(entry) || list(entry.notes).length <= NOTES_KEPT + 1 || entry.snapshot) return entry;
  return { ...entry, notes: [...entry.notes.slice(0, NOTES_KEPT), `and ${entry.notes.length - NOTES_KEPT} more`], stats: {} };
});

// How a country's politics were first written down (which model, which source, field by field): a third of what a save
// holds of them, read only while a world is being made (politicalAuthoringReview.js).
const tidyPolitics = (politics) => {
  const byPolity = politics?.byPolity;
  if (!byPolity || typeof byPolity !== "object" || !Object.values(byPolity).some((actor) => actor?.generationProvenance)) return politics;
  return { ...politics, byPolity: Object.fromEntries(Object.entries(byPolity).map(([key, actor]) => {
    if (!actor?.generationProvenance) return [key, actor];
    const { generationProvenance, ...rest } = actor;
    return [key, rest];
  })) };
};

export const tidyLife = (world, date) => {
  if (!world || typeof world !== "object" || !isGameDate(date)) return world;
  const old = oldBefore(date);
  const next = { ...world };
  const set = (key, value) => { if (value !== world[key]) next[key] = value; };
  if (world.household) set("household", tidyNights(world.household, old));
  if (world.schedule) set("schedule", tidyDiary(world.schedule, date));
  if (world.character) set("character", tidyMoney(world.character, old));
  if (world.circle) set("circle", tidyDeeds(world.circle, old));
  if (world.recordChanges) set("recordChanges", tidyHistory(world.recordChanges, old));
  if (world.politicalActors) set("politicalActors", tidyPolitics(world.politicalActors));
  return next;
};
