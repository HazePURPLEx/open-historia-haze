/*! Open Historia — the nights a time skip's story has him spend with a woman of his © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A night played on the scene screen and a standing arrangement's night were logged; one the skip's own story told was
// not, so after a month with his girlfriend Dick's page read "In mourning" and his numbers stood still ("yeah do it",
// HazePURPLEx, 2026-12-21). The skip names each in a record line, her name and the days and nothing else:
//
//   night | with: <her name> | dates: 2016-01-09, 2016-01-16
//
// Only with a woman he has had a night with before: a first one waits for a scene she says yes to (powersInPlay.js), so
// a skip never logs one, a girlfriend's neither; and only adults (sceneGate.js), both of them
// on the day of the night itself, never as of the day the skip ends. One a woman a day, inside the period,
// beside what the scenes and the arrangements logged. Marked as an arrangement's night is, so his stage, which goes by
// the scenes he played (household.js scenesByPartner), never moves by it. Pure.
import { diffGameDays, isGameDate, normalizeGameDate } from "./gameDates.js";
import { applyOps, FROM_SKIP, keepsHousehold, nightWith, normalizeHousehold } from "./household.js";
import { lineBody, wordLine } from "./recordLine.js";
import { soberGate } from "./mayOffer.js";
import { sceneGate } from "./sceneGate.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLocaleLowerCase();
const TOLD_MOST = 12;

// Whom a night of the period may be with, by the log: [names], the latest night first.
export const nightsMayBeWith = (world, { date = "" } = {}) => {
  if (!keepsHousehold(world)) return [];
  const h = normalizeHousehold(world.household);
  const dead = new Set(list(world?.circle?.people).filter((person) => person?.status === "dead").map((person) => fold(person.name)));
  return h.log.rows.filter((row) => row.times > 0).sort((a, b) => String(b.lastNight).localeCompare(String(a.lastNight))).map((row) => row.name)
    .filter((name) => !dead.has(fold(name)) && sceneGate(world, [name], { date }).ok);
};

// What the skip is told; "" where there is nobody it could be. i18n-ignore: the model's instructions, never shown.
export const skipNightsBlock = (world, { player = "he", date = "" } = {}) => {
  const names = nightsMayBeWith(world, { date }).slice(0, TOLD_MOST);
  if (!names.length) return "";
  return `[Nights Together]\nWhere the period's story, his plans or his orders have ${player} spend the night as lovers with ${names.join(", ")}, add one characterUpdates line for her: night | with: <her name> | dates: <YYYY-MM-DD, YYYY-MM-DD…>. Her name and the days only, no detail there or in the events. Never one the story did not have, and never anyone else: a first night waits for its own scene.`;
};

const LINE = wordLine("night");
const readNightLines = (lines) => list(lines).flatMap((entry) => String(entry ?? "").split("\n")).flatMap((line) => {
  const match = line.match(LINE);
  if (!match) return [];
  const fields = {};
  for (const part of lineBody(match[1]).split("|")) { const at = part.indexOf(":"); if (at > 0) fields[fold(part.slice(0, at)).replace(/[^a-z]/g, "")] = clean(part.slice(at + 1)); }
  const dates = String(fields.dates || fields.date || "").split(/[,;]/).map(clean).filter(isGameDate).map(normalizeGameDate);
  return fields.with && dates.length ? [{ name: fields.with, dates }] : [];
});

// The world after the period with its story's nights logged: { world, nights: [{ name, date }] }.
export const withSkipNights = (world, lines, { from = "", to = "" } = {}) => {
  const said = readNightLines(lines);
  if (!said.length || !isGameDate(from) || !isGameDate(to)) return { world, nights: [] };
  const may = new Map(nightsMayBeWith(world, { date: to }).map((name) => [fold(name), name]));
  let household = normalizeHousehold(world.household);
  const nights = [];
  // (One line for two of them, "Ava and Mia", is a night they shared: it was nobody's, and lost.)
  const each = said.flatMap(({ name: written, dates }) => {
    const names = may.has(fold(written)) ? [may.get(fold(written))] : [...new Set(nightWith(written).map((one) => may.get(fold(one))).filter(Boolean))];
    return names.map((name) => ({ name, dates, others: names.filter((other) => other !== name) }));
  });
  for (const { name, dates, others } of each) {
    for (const date of [...new Set(dates)]) {
      // (The day it lands on too, as an arrangement's is: a day's skip has every event on it, and lost each of its nights. Played as a scene that
      // evening, the scene takes its place: household.js.)
      if (diffGameDays(from, date) < 0 || diffGameDays(date, to) < 0) continue;
      const had = household.log.nights.some((night) => night.date === date && (fold(night.name) === fold(name) || (!others.length && list(night.with).some((who) => fold(who) === fold(name)))));
      if (had || !sceneGate(world, [name], { date }).ok || !soberGate(world, [name, ...others], date).ok) continue;
      const done = applyOps(household, [{ kind: "night", op: "add", resolved: true, fields: { name, date, __arrangement: FROM_SKIP, ...(others.length ? { with: others } : {}) } }], { date });
      if (!done.changed) continue;
      household = done.household;
      nights.push({ name, date });
    }
  }
  return nights.length ? { world: { ...world, household }, nights } : { world, nights };
};
