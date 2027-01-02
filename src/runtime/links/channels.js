/*! Open Historia — his channels speak for what he began © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A channel of his (a YouTube channel, a live stream, a social media account or a podcast) can speak for a movement or a religion of his in the country it is
// made in, once a month for each: 1 in so many of those who follow it joins (rules/numbers.js, "l-listeners"). In a vote it speaks as his other companies do
// (stepIn.js), and may again the next month. When it last did is kept on the movement and the religion, `spoke` { "<channel's id>": "YYYY-MM" }. Pure; nothing
// of it is told to the AI.
import { movementsOf, withJoinedMovement } from "../movements.js";
import { religionsOf } from "../religions/kept.js";
import { withJoinedReligion } from "../religions/religions.js";
import { ruleHolds, ruleNumber } from "../rules/numbers.js";
import { landOf } from "../ventureAbroad.js";
import { EARNING_STAGES } from "../ventures.js";

const KINDS = new Set(["youtube", "stream", "social", "podcast"]), list = (value) => (Array.isArray(value) ? value : []);
export const isChannel = (venture) => KINDS.has(venture?.kind);
export const monthOfDay = (date) => String(date || "").slice(0, 7);
// Whether one that has spoken up in a vote may again: a channel in another month.
export const mayAgain = (world, venture, last, date) => isChannel(venture) && ruleHolds(world, "l-monthly") && monthOfDay(last) < monthOfDay(date);
const causeOf = (world, { movement = "", religion = "" }) => (movement ? movementsOf(world).find((one) => one.name === movement) : religionsOf(world).founded.find((one) => one.id === religion)) || null;
const spokeOf = (cause) => cause?.backers?.spoke || cause?.spoke || {};

// Those that can speak for one of his in a country, the biggest first: [{ id, name, brings, off }], `off` why not now.
export const channelsFor = (world, cause, country, date) => {
  const each = ruleNumber(world, "l-listeners"), home = world?.person?.home, one = causeOf(world, cause); if (!one || !(each > 0) || !Number.isFinite(each)) return [];
  return list(world?.ventures?.ventures).filter((row) => isChannel(row) && EARNING_STAGES.includes(row.stage) && !row.aiRun && landOf(row, home) === country)
    .map((row) => ({ id: row.id, name: row.name, brings: Math.floor(Math.max(0, Number(row.audience) || 0) / Math.max(1, each)), off: spokeOf(one)[row.id] >= monthOfDay(date) ? "It has spoken this month" : "" })).filter((row) => row.brings > 0).sort((a, b) => b.brings - a.brings);
};
// It speaks: { world, note } or { world, problem }.
export const withChannel = (world, { channel = "", country = "", ...cause } = {}, { date = "" } = {}) => {
  const one = channelsFor(world, cause, country, date).find((row) => row.id === channel); if (!one) return { world, problem: "It can't speak for it here." }; if (one.off) return { world, problem: `${one.off}.` };
  const by = { channel, month: monthOfDay(date), n: one.brings, country }, next = cause.movement ? withJoinedMovement(world, cause.movement, by, date) : withJoinedReligion(world, cause.religion, by, date);
  return next === world ? { world, problem: "It can't speak for it here." } : { world: next, note: `${causeOf(world, cause).name}: ${one.name} spoke for it, ${one.brings.toLocaleString("en-GB")} more people` };
};
