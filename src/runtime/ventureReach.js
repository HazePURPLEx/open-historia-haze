/*! Open Historia — people brought to his ventures from outside their own growth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Do 1/2/3 and 4" (HazePURPLEx, 2026-12-17), of: deals that bring users, proper press, robots that matter, and apps that
// build on each other. A signed deal paid him and brought nobody; the Hackney Gazette helped as much as the BBC. Each of
// those adds people here, after the venture's own growth of the period (ventures.js settleVentures). Pure.
import { diffGameDays, isGameDate } from "./gameDates.js";
import { EARNING_STAGES, GROWING_STAGES, VENTURE_KINDS, normalizeVentures, payingUsers, priceHold, reachOf } from "./ventures.js";
import { BUZZ_MOST } from "./ventureTiers.js";

const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
// Who takes it up of those shown it, beside a free app at quality 100: by how good it is, what it costs to join, and what
// its kind finds beside an app (a café, a consultancy).
export const takeUp = (venture) => ((Number(venture?.quality) || 0) / 100) ** 2 * priceHold(venture) * ((VENTURE_KINDS[venture?.kind]?.seed || 0) / VENTURE_KINDS.app.seed);
export const canJoin = (venture) => GROWING_STAGES.includes(venture?.stage);
// `people` more (or fewer) on a venture, within all it can reach; `buzz` more said of it. { ventures, gained }
export const withJoined = (record, id, people, { buzz = 0, date = "" } = {}) => {
  const kept = normalizeVentures(record);
  let gained = 0;
  const ventures = kept.ventures.map((venture) => {
    if (venture.id !== id || !canJoin(venture)) return venture;
    const most = Math.max(venture.audience, reachOf(venture) || Infinity);
    const audience = Math.max(0, Math.min(most, venture.audience + Math.round(people)));
    gained = audience - venture.audience;
    const history = venture.history.map((row, index) => (date && index === venture.history.length - 1 && row.date === date ? { ...row, audience } : row));
    const flow = venture.last?.flow;
    const samePeriod = date && history.at(-1)?.date === date;
    const last = venture.last && gained && (!flow || samePeriod) ? {
      ...venture.last, gained: venture.last.gained + gained,
      ...(flow ? { flow: { ...flow, closing: audience, paying: payingUsers({ ...venture, audience }),
        referrals: flow.referrals + Math.max(0, gained), departures: flow.departures + Math.max(0, -gained) } } : {}),
    } : venture.last;
    return { ...venture, audience, history, last,
      ...(buzz ? { buzz: Math.max(-1, Math.min(BUZZ_MOST, (Number(venture.buzz) || 0) + buzz)) } : {}), ...(gained > 0 && gained >= venture.audience * 0.05 ? { momentum: "rising" } : {}) };
  });
  return { ventures: normalizeVentures({ ...kept, ventures }), gained };
};

// --- One built on another ------------------------------------------------------------------------------
// The part of the first one's people who take up the one built on it, at quality 100; and how much of those still to come
// over do in a month. They keep the first: a customer with both is a customer of both.
export const COMES_OVER = 0.4;
export const COMES_A_MONTH = 0.25;
export const settleBuiltOn = (record, from, to) => {
  let ventures = normalizeVentures(record);
  const notes = [];
  if (!isGameDate(from) || !isGameDate(to)) return { ventures, notes };
  const months = Math.max(0, diffGameDays(from, to) || 0) / 30;
  for (const venture of ventures.ventures) {
    const base = venture.builtOn ? ventures.ventures.find((one) => one.id !== venture.id && fold(one.name) === fold(venture.builtOn)) : null;
    if (!base || !canJoin(venture) || !EARNING_STAGES.includes(base.stage)) continue;
    const left = base.audience * COMES_OVER * (venture.quality / 100) * priceHold(venture) - venture.cameOver;
    if (!(left > 0)) continue;
    const done = withJoined(ventures, venture.id, left * (1 - (1 - COMES_A_MONTH) ** months), { date: to });
    if (!(done.gained > 0)) continue;
    ventures = { ...done.ventures, ventures: done.ventures.ventures.map((one) => (one.id === venture.id ? { ...one, cameOver: venture.cameOver + done.gained } : one)) };
    notes.push(`${venture.name}: ${done.gained.toLocaleString("en-GB")} came over from ${base.name}`);
  }
  return { ventures, notes };
};
