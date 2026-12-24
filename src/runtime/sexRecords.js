/*! Open Historia — his personal bests, and where it has happened © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// household.bests, kept by each scene as it ends: the most of everything in one night, with whom and when, and the places.
// Counted from the scene's own beats (scene.js sceneCounts), never guessed. One more of the features he asked for
// (HazePURPLEx, 2026-12-17). Import-free but for dates.
import { isGameDate, normalizeGameDate } from "./gameDates.js";

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 160).toLowerCase();
const dateOf = (value) => (isGameDate(oneLine(value, 20)) ? normalizeGameDate(oneLine(value, 20)) : "");
export const BESTS = Object.freeze([
  ["hers", "Most orgasms for one woman"], ["his", "Most times he finished"], ["positions", "Most positions"], ["women", "Most women at once"], ["held", "Most times held back"],
]);
export const normalizeBests = (raw) => ({
  records: Object.fromEntries(BESTS.map(([key]) => {
    const entry = raw?.records?.[key];
    const count = Math.max(0, Math.trunc(Number(entry?.count) || 0));
    return [key, count ? { count, with: oneLine(entry.with, 200), date: dateOf(entry.date) } : null];
  }).filter(([, entry]) => entry)),
  places: [...new Map(list(raw?.places).map((entry) => ({ place: oneLine(entry?.place, 160), count: Math.max(1, Math.trunc(Number(entry?.count) || 1)), first: oneLine(entry?.first, 200), date: dateOf(entry?.date) })).filter((entry) => entry.place).map((entry) => [fold(entry.place), entry])).values()].slice(-200),
});
// What a scene came to: { hers: { count, with }, his, positions, women, held }. `took`: who had a part in it, where not all of them had
// (scene.js tookPart): one who only watched has no night in the log, and is none of his women at once.
// The Bedroom's ways of finishing, which are no positions of the night.
export const finishesOf = (bedroom) => list(bedroom?.practices).filter((practice) => practice?.finish).map((practice) => practice.name);
export const tallyOf = (scene, { finishes = [], took = null } = {}) => {
  const ends = new Set(finishes.map(fold));
  const beats = list(scene?.beats);
  const came = {};
  for (const beat of beats) for (const who of list(beat.came)) came[who] = (came[who] || 0) + 1;
  const women = took || list(scene?.with), all = women.join(" and ");
  const [most, count] = Object.entries(came).filter(([who]) => who !== "Him").sort((a, b) => b[1] - a[1])[0] || ["", 0];
  return {
    hers: { count, with: most }, his: { count: came.Him || 0, with: all },
    positions: { count: new Set(beats.flatMap((beat) => list(beat.acts)).map(fold).filter((act) => act && !ends.has(act))).size, with: all },
    women: { count: women.length, with: all }, held: { count: beats.filter((beat) => beat.how?.held === true || fold(beat.asked).startsWith("hold back")).length, with: all },
  };
};
// The bests after a scene, and which it beat: { bests, beaten: [label] }. A first scene sets them and beats none.
export const withScene = (bests, scene, how = {}) => {
  const now = normalizeBests(bests);
  const first = !Object.keys(now.records).length;
  const tally = tallyOf(scene, how);
  const beaten = [];
  const records = { ...now.records };
  for (const [key, label] of BESTS) {
    if (!tally[key].count || tally[key].count <= (records[key]?.count || 0) || (key === "women" && tally[key].count < 2)) continue;
    if (!first) beaten.push(`${label}: ${tally[key].count}`);
    records[key] = { ...tally[key], date: scene?.started };
  }
  const place = oneLine(scene?.place, 160);
  const had = now.places.find((entry) => fold(entry.place) === fold(place));
  const places = !place ? now.places : had ? now.places.map((entry) => (entry === had ? { ...entry, count: entry.count + 1 } : entry)) : [...now.places, { place, count: 1, first: list(scene?.with).join(" and "), date: scene?.started }];
  return { bests: normalizeBests({ records, places }), beaten };
};
