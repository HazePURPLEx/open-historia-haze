/*! Open Historia — the nights a time skip's story has him spend with a woman of his © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A night played on the scene screen and a standing arrangement's night were logged; one the skip's own story told was
// not, so after a month with his girlfriend Dick's page read "In mourning" and his numbers stood still ("yeah do it",
// HazePURPLEx, 2026-12-21). The skip names each in a record line, her name and the days and nothing else:
//
//   night | with: <her name> | dates: 2016-01-09, 2016-01-16
//
// Somebody he has had no night with yet counts the same, a first one too (his word, 2026-12-25: that it waited for a scene was a rule of ours).
// Whoever a scene may be with, and nobody else (sceneGate.js); only adults, both of them
// on the day of the night itself, never as of the day the skip ends. One a woman a day, inside the period,
// beside what the scenes and the arrangements logged. Marked as an arrangement's night is, so his stage, which goes by
// the scenes he played (household.js scenesByPartner), never moves by it. Pure.
import { diffGameDays, isGameDate, normalizeGameDate } from "./gameDates.js";
import { applyOps, FROM_SKIP, keepsHousehold, nightWith, normalizeHousehold } from "./household.js";
import { lineBody, wordLine } from "./recordLine.js";
import { partnerOnCard } from "./onBoard.js";
import { sceneGate } from "./sceneGate.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLocaleLowerCase();

// Whom a night of the period may be with: [names], those he has had one with first, the latest night first, then whoever else is his or on his cards.
export const nightsMayBeWith = (world, { date = "" } = {}) => {
  if (!keepsHousehold(world)) return [];
  const h = normalizeHousehold(world.household);
  const dead = new Set(list(world?.circle?.people).filter((person) => person?.status === "dead").map((person) => fold(person.name)));
  const had = h.log.rows.filter((row) => row.times > 0).sort((a, b) => String(b.lastNight).localeCompare(String(a.lastNight))).map((row) => row.name);
  const all = [...had, ...[...h.brides, ...h.girlfriends, ...h.lovers, ...list(world?.circle?.people)].map((one) => clean(one?.name)).filter(Boolean)];
  return all.filter((name, at) => all.findIndex((other) => fold(other) === fold(name)) === at)
    .filter((name) => !dead.has(fold(name)) && sceneGate(world, [name], { date }).ok);
};

// What the skip is told; "" where there is nobody it could be. i18n-ignore: the model's instructions, never shown.
export const skipNightsBlock = (world, { player = "he", date = "" } = {}) => {
  if (!nightsMayBeWith(world, { date }).length) return "";
  return `[Nights Together]\nWhere the period's story, his plans or his orders have ${player} spend the night as lovers with somebody known to be 18 or over, a first night too, add one characterUpdates line for her: night | with: <her name> | dates: <YYYY-MM-DD, YYYY-MM-DD…>. Her name and the days only, no detail there or in the events. Never one the story did not have, never his family, never a real person, never a robot, and never with somebody who said no.`;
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
      if (had || !sceneGate(world, [name], { date }).ok) continue;
      const done = applyOps(household, [{ kind: "night", op: "add", resolved: true, fields: { name, date, __arrangement: FROM_SKIP, ...(household.lovers.some((one) => fold(one.name) === fold(name)) ? {} : { cheatingOn: partnerOnCard(world, name)?.cheatingOn || "" }), ...(others.length ? { with: others } : {}) } }], { date });
      if (!done.changed) continue;
      household = done.household;
      nights.push({ name, date });
    }
  }
  return nights.length ? { world: { ...world, household }, nights } : { world, nights };
};
