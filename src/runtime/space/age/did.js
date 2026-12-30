/*! Open Historia — what his governors did for him, on their card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In three to six lines, for a world, a star or a region: what they built, what it cost and what is better since he last looked. What a skip reports stays one
// line a world (reports.js).
//
//   age.did: { <post>: { on, was, n, spent } }     on      the day they first did something there        was    how it stood that day: [people, thousandths of a credit a month, and of each line how many hundredths of the need are made]
//                                                  n       a district's key, or one of DEEDS, to how many    spent  thousandths of a credit
//
// It only ever adds up, so looking at it changes nothing in the game: what he saw when he last looked is remembered by his own screen (src/Game/Space/looks.js),
// and a card shows the difference. Nothing is told to the AI. Pure.
import { credited } from "../coins.js";
import { isGameDate } from "../../gameDates.js";
import { moneyOf } from "./colony.js";
import { districtOf } from "./districts.js";
import { flowOf } from "./economy.js";
import { filledTo, regionBrings, regionOf } from "./galaxy.js";
import { chainOf, rankOf } from "./governed.js";
import { homesUnder } from "./governors.js";
import { LINES } from "./lines.js";
import { ageOf, withAge } from "./record.js";

// What they do besides districts, in the order it is said. (`people`: sent for from the Earth.)
export const DEEDS = Object.freeze({
  colony: (many) => (many === 1 ? "began a new colony" : `began ${many} new colonies`), land: (many) => (many === 1 ? "went on to another land" : `went on to ${many} other lands`),
  ship: (many) => (many === 1 ? "had a Cruiser built" : `had ${many} Cruisers built`), route: (many) => (many === 1 ? "opened a route for what ran short" : `opened ${many} routes for what ran short`), pirates: (many) => (many === 1 ? "sent a Cruiser against the pirates" : `sent a Cruiser against the pirates ${many} times`),
  find: (many) => (many === 1 ? "chose which find was dug first" : `chose ${many} times which find was dug first`), people: (many) => `sent for ${count(many)} people from the Earth`,
});
const count = (value) => Math.round(value).toLocaleString("en-GB"), cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const money = credited((value) => { const size = Math.abs(value); return size >= 1e12 ? `${Number((size / 1e12).toPrecision(3))}tn` : size >= 1e9 ? `${Number((size / 1e9).toPrecision(3))}bn` : size >= 1e6 ? `${Number((size / 1e6).toPrecision(3))}m` : `${count(size)}`; });
const heads = (value) => (value >= 1e9 ? `${Number((value / 1e9).toPrecision(3))} billion` : value >= 1e6 ? `${Number((value / 1e6).toPrecision(3))} million` : count(value));
const listed = (all) => (all.length > 1 ? `${all.slice(0, -1).join(", ")} and ${all.at(-1)}` : all[0] || "");
const daySaid = (date) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** How it stands under a post on a day, small enough to keep: [people, thousandths of a credit a month, hundredths of each line's need made, and of a region how much of it is his]. */
export const standsAt = (world, post, date) => {
  const homes = homesUnder(world, post, date), region = rankOf(post) === "sector" ? regionOf(world, post.slice(1)) : null, sums = LINES.map(() => ({ made: 0, need: 0 })); let people = 0, brings = region ? regionBrings(world, region, date) : 0;
  for (const one of homes) { const flow = flowOf(world, one, date), { makes, costs } = moneyOf(world, one, date); people += one.people; brings += makes - costs; LINES.forEach(({ key }, n) => { sums[n].made += flow[key].made; sums[n].need += flow[key].need; }); }
  return [people, Math.round(brings), ...sums.map(({ made, need }) => (need ? Math.min(999, Math.round((made / need) * 100)) : 100)), Math.round((region?.share || 0) * 100)];
};
const rowOf = (raw) => (raw && isGameDate(raw.on) && Array.isArray(raw.was) ? { on: raw.on, was: raw.was, n: raw.n || {}, spent: raw.spent || 0 } : null);
export const didAt = (world, post) => rowOf(ageOf(world).did[post]);
/** Puts what was done on a day with the rest, on the card of each place's world, star and region. `rows`: [{ place, what, many, spent }]. `before`: the world as it was, for the first of all, and
 * `from` the day it was last worked out to: its regions have filled up since (they are only looked at after the governors, parts.js). */
export const withDid = (world, rows, date, before = world, from = date) => {
  if (!rows.length) return world;
  const { did } = ageOf(world), next = { ...did };
  for (const { place, what, many = 1, spent = 0 } of rows) for (const post of chainOf(place)) {
    const old = next[post] || { on: date, was: standsAt(filledTo(before, from, date), post, date) }; next[post] = { ...old, n: { ...old.n, [what]: (old.n?.[what] || 0) + many }, ...(old.spent || spent ? { spent: Math.round((old.spent || 0) + spent) } : {}) };
  }
  return withAge(world, () => ({ did: next }));
};

// --- As he reads it -------------------------------------------------------------------------------------------------------------------------------------
/** What his screen keeps of a look: the day, how it stood and how much was done by then. */
export const lookOf = (world, post, date) => { const did = didAt(world, post); return { on: date, was: standsAt(world, post, date), n: did?.n || {}, spent: did?.spent || 0 }; };
/** The look to tell from, and what to remember now, out of what was remembered: { from, keep }. Looking twice on one day changes nothing, and what was seen on a day that was undone is forgotten. */
export const sinceLook = (kept, now) => { const last = [kept, kept?.before].find((one) => isGameDate(one?.on) && one.on < now.on && Array.isArray(one.was) && (one.spent || 0) <= now.spent) || null, { before: _before, ...from } = last || {}; return { from: last ? from : null, keep: { ...now, ...(last ? { before: from } : {}) } }; };
const WORDS = Object.freeze({ people: "food", building: "metal", ships: "fuel", energy: "power" }), wordOf = (line) => WORDS[line.key] || line.name.toLowerCase();
/** { since, lines: [text] }: what they did since `from` (sinceLook), or since they began. null where nobody has done anything there yet. */
export const didLines = (world, post, date, from = null) => {
  const did = didAt(world, post); if (!did) return null;
  const start = from && from.on >= did.on ? from : { on: did.on, was: did.was, n: {}, spent: 0 }, now = standsAt(world, post, date), many = (key) => Math.max(0, (did.n[key] || 0) - (start.n?.[key] || 0)), spent = Math.max(0, did.spent - (start.spent || 0)), lines = [];
  const built = Object.keys(did.n).filter((key) => !DEEDS[key] && many(key)).sort((a, b) => many(b) - many(a)), all = built.reduce((sum, key) => sum + many(key), 0), deeds = Object.keys(DEEDS).filter(many).map((key) => DEEDS[key](many(key))), cost = spent ? `, for ${money(spent)}` : "";
  if (all) lines.push(`They built ${count(all)} ${all === 1 ? "district" : "districts"}${deeds.length ? "" : cost}: ${listed([...built.slice(0, 4).map((key) => `${many(key)} ${districtOf(key).name}`), ...(built.length > 4 ? [`${count(built.slice(4).reduce((sum, key) => sum + many(key), 0))} more`] : [])])}.`);
  if (deeds.length) lines.push(`${all ? "They also" : "They"} ${listed(deeds)}${all && cost ? `. All of it cost ${money(spent)}` : cost}.`);
  if (!lines.length) lines.push("They built nothing new: nothing was needed, or it cost more than they may spend.");
  const [people, brings] = now, lived = people - start.was[0], more = brings - start.was[1], share = now.at(-1), had = start.was.length === now.length ? start.was.at(-1) : share;
  if (people || lived) lines.push(`${heads(people)} people live there${lived ? `, ${heads(Math.abs(lived))} ${lived > 0 ? "more" : "fewer"}` : ", as before"}.`);
  if (share > had) lines.push(`${share}% of the region is yours, from ${had}%.`);
  // (Of the four lines what got most better, and what got most worse where less is made than is needed.)
  const moved = LINES.map((line, n) => ({ line, now: now[n + 2], was: start.was[n + 2] ?? now[n + 2] })), better = moved.filter((one) => one.now > one.was && one.was < 100).sort((a, b) => Math.min(100, b.now) - b.was - (Math.min(100, a.now) - a.was))[0], worse = moved.filter((one) => one.now < one.was && one.now < 100).sort((a, b) => a.now - Math.min(100, a.was) - (b.now - Math.min(100, b.was)))[0];
  if (better) lines.push(`Better: they make ${better.now}% of the ${wordOf(better.line)} they need, from ${better.was}%.`);
  if (worse) lines.push(`Worse: they make ${worse.now}% of the ${wordOf(worse.line)} they need, from ${worse.was}%.`);
  if (more) lines.push(`${cap(brings < 0 ? `it costs you ${money(brings)}` : `it brings you ${money(brings)}`)} a month, ${money(more)} ${(more > 0) === (brings >= 0) ? "more" : "less"} than then.`);
  return { since: start.on, sinceSaid: daySaid(start.on), looked: start === from, lines: lines.slice(0, 6) };
};
