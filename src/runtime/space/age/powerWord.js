/*! Open Historia — what he can do between two great peoples: a word for a treaty or for peace, and what one of them lacks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He speaks to both on one day, and both say yes or no the same day. Each goes by what it thinks of the other (powerMinds.js), by what it thinks of him, by hunger where it is a treaty, and by the
// warships it has lost where it is peace. Whoever listens to him is there to see before he asks: `sides` of wordOf.
//
//   age.powers.asked   { "a|b": the day he last spoke between them }        age.powers.given   { <id>: the day he last sent one of them what it lacked }
//
// The numbers: rules/numbers.js, "o-far-word…" and "o-far-help…". Nothing is told to the AI. Pure.
import { formatGameDateReadable } from "../../gameDates.js";
import { ruleNumber } from "../../rules/numbers.js";
import { payCredits } from "./credits.js";
import { goodsFor, withGoods } from "./economy.js";
import { thinksOf } from "./governments.js";
import { lissOn } from "./liss.js";
import { hasMet, monthsOn, withMark } from "./others.js";
import { mindOf, pairOf, treatyOf, warOf } from "./powerMinds.js";
import { GOOD_NAMES, POWER_ROWS } from "./powerRows.js";
import { needsOf, shipsOfPower } from "./powerGoods.js";
import { powerDials, powersOn, withPowerPeace, withPowers, withPowerTreaty } from "./powers.js";
import { told, withAge } from "./record.js";
import { throneOn } from "./throneHurn.js";

const n = (world, id) => ruleNumber(world, `o-far-${id}`), day = (date) => formatGameDateReadable(date, "D MMMM YYYY");
const ofHim = (world, id, date) => ({ liss: lissOn, hurn: throneOn }[id] || ((has, day) => thinksOf(has, id, day)))(world, date)?.mood ?? 50;
const keptIn = (world, key, value) => withAge(world, ({ powers }) => ({ powers: { ...powers, [key]: { ...powers[key], ...value } } }));

/** What a word of his between two of them would come to today: { what: "treaty" or "peace", sides: [{ id, name, rows: [{ kind, worth }], sum, yes }], from, again, no } or null where he can't. `no`: why there is nothing to ask. */
export const wordOf = (world, a, b, date) => {
  const state = powersOn(world, date); if (![a, b].every((id) => state.who[id] && !POWER_ROWS[id].alone && hasMet(world, id, date))) return null; const dials = powerDials(world), war = warOf(state, a, b), from = n(world, "word-from"), last = state.asked?.[pairOf(a, b)], next = last ? monthsOn(last, Math.round(n(world, "word-waits"))) : "";
  const no = war ? "" : treatyOf(state, a, b) ? "treaty" : state.truces[pairOf(a, b)] > date ? "truce" : !dials.lasts ? "none" : "";
  const sides = [[a, b], [b, a]].map(([id, other]) => {
    const lost = war ? Math.max(0, Math.round(100 - (shipsOfPower(state.who[id]) * 100) / Math.max(1, war.began[id]))) : 0, short = Object.keys(state.who[id].short).length > 0;
    const rows = [{ kind: "them", worth: mindOf(state, id, other, date, dials).mood }, { kind: "you", worth: Math.round((ofHim(world, id, date) - 50) * n(world, "word")) }, { kind: "lost", worth: Math.round(lost * n(world, "word-lost")) }, { kind: "hunger", worth: !war && short ? dials.wants : 0 }].filter(({ kind, worth }) => kind === "them" || worth), sum = Math.max(0, Math.min(100, rows.reduce((all, { worth }) => all + worth, 0)));
    return { id, name: POWER_ROWS[id].name, rows, sum, yes: sum >= from };
  });
  return { what: war ? "peace" : "treaty", sides, from, again: next > date ? next : "", no };
};
const thanks = (world, ids, date) => ids.reduce((next, id) => (n(world, "word-thanks") && n(world, "both") ? withMark(next, id, "word", n(world, "word-thanks"), date, Math.round(n(world, "both") * 12)) : next), world);
/** He speaks between them. { world, yes } or { world, problem }. */
export const withWord = (was, a, b, { date }) => {
  const it = wordOf(was, a, b, date); if (!it) return { world: was, problem: "You haven't met both of them." }; if (it.no) return { world: was, problem: "There is nothing to ask of them now." }; if (it.again) return { world: was, problem: `You spoke between them not long ago. You can again from ${day(it.again)}.` };
  const world = keptIn(withPowers(was, date), "asked", { [pairOf(a, b)]: date }), [one, two] = [a, b].map((id) => POWER_ROWS[id].in), no = it.sides.filter(({ yes }) => !yes).map(({ id }) => POWER_ROWS[id].in);
  const tells = (next, says) => withAge(next, (age) => told(age, { on: date, what: "powers", id: `word-${pairOf(a, b)}`, says }));
  if (no.length) return { world: tells(world, `You asked ${one} and ${two} ${it.what === "peace" ? "to make peace" : "to sign a treaty"}, and ${no.length > 1 ? "both" : no[0]} said no`), yes: false };
  const done = (it.what === "peace" ? withPowerPeace : withPowerTreaty)(world, a, b, date); return { world: tells(thanks(done.world, [a, b], date), `You spoke between them: ${done.says}`), yes: true };
};

/** What one of them goes short of, or has least of, and what it would take to send it: { good, name, loads, has, price, short, again } or null. */
export const helpOf = (world, id, date) => {
  if (!POWER_ROWS[id] || POWER_ROWS[id].alone || !hasMet(world, id, date) || !n(world, "help")) return null; const state = powersOn(world, date), now = state.who[id], needs = needsOf(now, powerDials(world)), months = (good) => (now.store[good] || 0) / Math.max(1, needs[good]), good = Object.keys(needs).sort((a, b) => (now.short[b] || 0) - (now.short[a] || 0) || months(a) - months(b))[0];
  const loads = Math.ceil(n(world, "help") * needs[good]), { has, price } = goodsFor(world, "sun", good, loads, date), last = state.given?.[id], next = last ? monthsOn(last, Math.round(n(world, "help-waits"))) : ""; return { good, name: GOOD_NAMES[good], loads, has, price, short: now.short[good] || 0, again: next > date ? next : "" };
};
/** He sends it: out of what he has in store by the Sun, and the rest bought on the Earth. */
export const withHelp = (was, player, id, { date }) => {
  const it = helpOf(was, id, date); if (!it) return { world: was, problem: "You haven't met them yet." }; if (it.again) return { world: was, problem: `You sent them something not long ago. You can again from ${day(it.again)}.` };
  const named = `${it.loads.toLocaleString("en-GB")} loads of ${it.name.toLowerCase()}`, paid = it.price ? payCredits(was, player, it.price, `${named}, for ${POWER_ROWS[id].in}`, date) : { world: was }; if (paid.problem) return { world: was, problem: paid.problem };
  let next = keptIn(withPowers(withGoods(paid.world, "sun", it.good, it.loads, date), date), "given", { [id]: date });
  next = withAge(next, ({ powers }) => { const { [it.good]: _over, ...short } = powers.who[id].short; return { powers: { ...powers, who: { ...powers.who, [id]: { ...powers.who[id], store: { ...powers.who[id].store, [it.good]: (powers.who[id].store[it.good] || 0) + it.loads }, short } } } }; });
  const worth = n(was, "help-worth") + (it.short ? n(was, "help-short") : 0); if (worth && n(was, "both")) next = withMark(next, id, "help", worth, date, Math.round(n(was, "both") * 12));
  return { world: withAge(next, (age) => told(age, { on: date, what: "powers", id: `help-${id}`, says: `You sent ${POWER_ROWS[id].in} ${named}${it.short ? ", which they went short of" : ""}` })) };
};
