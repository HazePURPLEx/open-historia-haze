/*! Open Historia — lines about one place of a country © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "country | part: jobs | in: Yorkshire | way: down | size: large | why: the steelworks shut" (powerLines.js): what one province alone
// feels. It moves there by its size, and in the country's own number by how many of its people live there. From a skip's
// characterUpdates, or his Advisor's reply with the tag. By a line's exact form alone. Pure.
import { PARTS } from "../countryParts.js";
import { statPushOf } from "../countrySums.js";
import { isGameDate } from "../gameDates.js";
import { isPowerLine, readPowerLine } from "../powerLines.js";
import { regionPushOf, shareOf } from "./days.js";
import { mapKnown, tableProvince } from "./provinces.js";
import { clean, list } from "./words.js";

const NEWS_MOST = 3; // of the news' own lines about one province in a skip
const isOne = (world, row) => row?.kind === "country" && clean(row.in) && mapKnown(world);
// { region, stat }: the province's push, and the country's share of it where it is one of the country's own numbers; or { problem }.
const both = (world, row, { country, date, his = false, chat = false }) => {
  const { push, problem } = regionPushOf(world, row, { country, his, date });
  if (!push) return { problem };
  const known = Object.hasOwn(PARTS, row.part) && !Number.isFinite(push.to), stat = known ? statPushOf({ ...row, place: country, to: "" }, { places: [country], home: country, date, his, chat }).push : null;
  return { region: push, stat: stat ? { ...stat, share: Math.round(shareOf(world, push.region, date) * 1000) / 1000, what: stat.what || `In ${tableProvince(push.region).name}` } : null };
};
// A skip's: { regions, stats, rest, refused: [{ line, why, his }] }.
export const splitRegionLines = (world, lines, { events = [], orders = [], country = "" } = {}) => {
  const dates = new Map(list(events).flatMap((event) => list(event?.impacts?.actionIds).map((id) => [clean(id), clean(event.date)]))), ordered = new Set(list(orders).map(clean));
  const regions = [], stats = [], rest = [], refused = [], told = new Map();
  for (const line of list(lines).map(String)) {
    const row = readPowerLine(line);
    if (!isOne(world, row)) { rest.push(line); continue; }
    const his = Boolean(row.action) && ordered.has(row.action) && dates.has(row.action), date = his ? dates.get(row.action) : isGameDate(row.on) ? row.on : "";
    const done = both(world, row, { country, date, his });
    const n = done.region ? told.get(done.region.region) || 0 : 0;
    if (done.problem || (!his && n >= NEWS_MOST)) { refused.push({ line, why: done.problem || "That place had moved enough already.", his }); continue; }
    if (!his) told.set(done.region.region, n + 1);
    regions.push({ ...done.region, ...(his ? { his: true } : {}) });
    if (done.stat) stats.push({ ...done.stat, ...(his ? { his: true } : {}) });
  }
  return { regions, stats, rest, refused };
};
// His Advisor's reply: { regions, stats, notes, reply }, the lines taken out of it.
export const fileRegionReply = (world, reply, { country = "", date = "" } = {}) => {
  const kept = [], regions = [], stats = [], notes = [], missed = [];
  for (const line of String(reply ?? "").split("\n")) {
    const row = isPowerLine(line) ? readPowerLine(line) : null;
    if (!isOne(world, row)) { kept.push(line); continue; }
    const done = both(world, row, { country, date, his: true, chat: true });
    if (done.problem) { missed.push(done.problem); continue; }
    regions.push(done.region);
    if (done.stat) stats.push(done.stat);
    notes.push(`${tableProvince(done.region.region).name}: ${done.region.what || done.region.stat}`);
  }
  if (!regions.length && !missed.length) return { regions, stats, notes, reply };
  const left = kept.join("\n").trimEnd();
  return { regions, stats, notes, reply: missed.length ? `${left}${left ? "\n\n" : ""}${[...new Set(missed)].join(" ")}` : left };
};
