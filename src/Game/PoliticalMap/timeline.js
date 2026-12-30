/*! Open Historia — days gone by on the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the map plays: the days of a war, or any days since the game began, one after another, over the world as it was the day before
// the first (runtime/regions/, warFilm and worldOn). It is made from the save as it is, ends exactly where the save is, and changes
// nothing in it. Pure.
import { addGameDays, compareGameDates, diffGameDays, isGameDate } from "../../runtime/gameDates.js";
import { FILM_MOST, provinceAt, warFilm, worldOn } from "../../runtime/regions/index.js";
import { regionsOf } from "../../runtime/regions/kept.js";
import { normalizeFight } from "../../runtime/warFight.js";
import { leadsOf } from "../../runtime/wars.js";
import { warSaid } from "../../runtime/withThe.js";

const list = (value) => (Array.isArray(value) ? value : []);
const START = "2016-01-01";

// The wars of a world with days of their own in a stretch of time, the one with most going on first: [{ id, title, about, from, to }],
// `about` the side whose land it is on.
export const warsIn = (world, from, to) => list(world?.wars).flatMap((war) => {
  const fight = normalizeFight(war?.fight), end = war?.status === "ended" && isGameDate(war.endedDate) ? war.endedDate : fight?.on;
  if (!fight || !isGameDate(war.startedDate) || !isGameDate(end)) return [];
  const first = compareGameDates(war.startedDate, from) > 0 ? war.startedDate : from, last = compareGameDates(end, to) < 0 ? end : to;
  const going = fight.news.filter((one) => ["took", "freed"].includes(one.did) && compareGameDates(one.date, first) >= 0 && compareGameDates(one.date, last) <= 0).length;
  return compareGameDates(first, last) < 0 && (going || Object.keys(fight.going).length) ? [{ id: war.id, title: warSaid(war), about: leadsOf(war)[(fight.held?.[0]?.lost || 0) > (fight.held?.[1]?.lost || 0) ? 0 : 1], from: first, to: last, going }] : [];
}).sort((a, b) => b.going - a.going).map(({ going, ...war }) => war);

// A war's day as the map draws it: its record's own, with who is on each side and whose land it is on (`about`).
const sidesOf = (war) => { const fight = normalizeFight(war.fight), leads = leadsOf(war); return [0, 1].map((side) => new Set([leads[side], ...list(side ? war.sideB : war.sideA), ...fight.came.filter((one) => one.side === side).map((one) => one.who)].filter(Boolean))); };
const landOf = (war, frames, owners, lawful) => {
  const count = new Map(), put = (area) => { const who = lawful?.[area] || owners?.[area]; if (who) count.set(who, (count.get(who) || 0) + 1); };
  for (const frame of frames) { for (const { area } of frame.going) put(area); for (const area of Object.keys(frame.holders)) put(area); }
  const leads = leadsOf(war);
  return leads.reduce((best, who) => ((count.get(who) || 0) > (count.get(best) || 0) ? who : best), leads[1]);
};

// The wars going on now, as they stand on the last day worked out: [{ id, title, leads, ours, about, day, going, armies, over }].
export const warsStanding = (world) => list(world?.wars).flatMap((war) => {
  const fight = war?.status === "ended" ? null : normalizeFight(war?.fight), frame = fight && isGameDate(war.startedDate) ? warFilm(world, war.id, { from: fight.on }).at(-1) : null;
  return frame ? [{ id: war.id, title: warSaid(war), leads: leadsOf(war), ours: sidesOf(war), about: landOf(war, [frame], world.regionOwnershipOverrides, world.regionSovereigntyOverrides), day: frame.day, date: frame.date, going: frame.going, armies: frame.armies, over: false }] : [];
});

// The provinces fought over on a day by the wars whose ground is only named (warRecord.js, zones) and which have no days of their own.
const zonesOf = (world) => {
  const wars = list(world?.wars).filter((war) => list(war?.zones).length && isGameDate(war.startedDate)).map((war) => ({ from: war.startedDate, to: war.status === "ended" && isGameDate(war.endedDate) ? war.endedDate : "", provinces: [...new Set(war.zones.map((area) => provinceAt(area)).filter(Boolean))] }));
  return (date) => wars.filter(({ from, to }) => compareGameDates(from, date) <= 0 && (!to || compareGameDates(date, to) < 0)).flatMap(({ provinces }) => provinces);
};

// `from`, `to`: the first and last day. { base (the world the day before), dates, days: [{ date, holders, wars, zones }], heldAt(n) }.
export const timelineOf = (world, { from, to }) => {
  const long = diffGameDays(from, to);
  if (!isGameDate(from) || !isGameDate(to) || long === null || long < 0) return null;
  const first = long > FILM_MOST ? addGameDays(to, -FILM_MOST) : from, count = Math.min(long, FILM_MOST) + 1;
  const was = worldOn(world, addGameDays(first, -1)), owners = { ...was.regionOwnershipOverrides }, base = { ...was, regionOwnershipOverrides: owners };
  const films = list(world?.wars).flatMap((war) => { const frames = warFilm(world, war?.id, { from: first, to }); return frames.length ? [{ war, frames, leads: leadsOf(war), ours: sidesOf(war), about: landOf(war, frames, owners, world.regionSovereigntyOverrides), by: new Map(frames.map((frame) => [frame.date, frame])) }] : []; });
  // (A war from before who had what was kept: its ground goes back to whoever it lawfully is, or to the other side.)
  const undone = new Set();
  for (const { frames, leads, ours } of films) for (const { holders } of frames) for (const [area, who] of Object.entries(holders)) if (!undone.has(area)) { undone.add(area); if (owners[area] === who) { const lawful = world.regionSovereigntyOverrides?.[area]; owners[area] = lawful && lawful !== who ? lawful : leads[ours[0].has(who) ? 1 : 0]; } }
  // Land that changed hands in no war: by who had it next.
  const { held } = regionsOf(world), moved = new Map(), zones = zonesOf(world);
  held.forEach(([day, area], at) => { if (compareGameDates(day, first) >= 0) { const next = held.slice(at + 1).find((row) => row[1] === area)?.[2] || world.regionOwnershipOverrides?.[area] || ""; if (!moved.has(day)) moved.set(day, {}); moved.get(day)[area] = next; } });
  const days = Array.from({ length: count }, (_, n) => {
    const date = addGameDays(first, n), on = films.flatMap((film) => { const frame = film.by.get(date); return frame ? [{ ...film, frame }] : []; });
    return {
      date, holders: Object.assign({}, ...on.map(({ frame }) => frame.holders), moved.get(date)), zones: zones(date),
      wars: on.map(({ war, frame, frames, leads, ours, about }) => ({ id: war.id, title: warSaid(war), leads, ours, about, day: frame.day, date, going: frame.going, armies: frame.armies, strikes: frame.strikes, said: frame.said, over: war.status === "ended" && frame === frames[frames.length - 1] })),
    };
  });
  // Who has what by a day, where it is not as it was the day before the first: worked out once, a day on from the last one asked.
  let at = -1, kept = new Map();
  const heldAt = (n) => {
    if (n < at) { at = -1; kept = new Map(); }
    if (n > at) { kept = new Map(kept); for (; at < n; at += 1) for (const [area, who] of Object.entries(days[at + 1].holders)) if (who === owners[area]) kept.delete(area); else kept.set(area, who); }
    return kept;
  };
  return { base, from: first, to, days, heldAt };
};
// How far back the map can go: the day the game began, or January 2016 where that is not known.
export const beganOn = (game) => (isGameDate(game?.startDate) ? game.startDate : START);
