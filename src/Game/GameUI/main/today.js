/*! Open Historia — what is still for him to decide, as the cards of Today © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one new list of the main screen (Today.jsx). Everything in it is asked and answered where it always was: this only says that it waits, and a press goes there. It is never written anywhere,
// so nothing counts it as asked. With nothing to decide it is one card for somebody without work, or one quiet line. Pure.
import { askedOnEarth } from "../../Space/openSpace.js";
import { jobBegun } from "../../../runtime/character.js";
import { asksOf, askSaid } from "../../../runtime/space/age/programmes.js";
import { himOn } from "../../../runtime/space/age/him.js";
import { choicesOf, choiceSaid } from "../../../runtime/space/age/waits.js";
import { rivalsWaiting } from "../../../runtime/space/owners/waits.js";
import { dueToday } from "../../../runtime/dueStops.js";
import { stillTrades } from "../business/model.js";

/** [{ key, icon, title, note, go }], what stopped the clock before everything else, whatever it is: Today shows only the first few. `cards`: the cards of daily life that wait (runtime/lifeCards/deal.js lifeCardsShown); `offered`: an event he may play himself; `date`: today, for what falls due on it (runtime/dueStops.js); `died`: the day he died of old age, until somebody carries on (runtime/heirs/end.js). */
export const decisionsOf = (world, { cards = [], offered = null, date = "", died = "" } = {}) => {
  const open = world?.hisSpace?.age ? choicesOf(world).open : [], later = (one) => (one.stops ? 0 : 1);
  return [
    ...(died ? [{ key: "died", icon: "you", title: "Who carries on for you?", stops: true, go: { heir: true } }] : []),
    ...dueToday(world, date).map((one) => ({ key: one.id, icon: one.go.space ? "ship" : one.go.tab === "deals" ? "business" : "you", title: one.name, stops: true, go: one.go })),
    ...cards.filter((one) => one.status === "pending").map((one) => ({ key: `life:${one.occurrenceId}`, icon: "you", title: one.title, note: "", go: { events: true } })),
    ...rivalsWaiting(world).map((one) => ({ key: `rival:${one.id}`, icon: "ship", title: one.says, stops: one.stops, go: { space: askedOnEarth(one.id) } })),
    ...open.map((one) => ({ key: `space:${one.id}`, icon: one.kind === "ship" || one.kind === "raid" || one.kind === "leader" ? "ship" : one.kind === "faction" ? "flag" : "dome", title: choiceSaid(one), stops: Boolean(one.stops), go: one.kind === "faction" ? { space: { factions: true, craft: one.about } } : { space: askedOnEarth(one.id) } })),
    ...(world?.hisSpace?.age ? asksOf(world) : []).map((one) => ({ key: `ask:${one.id}`, icon: "flag", title: askSaid(one), go: { space: { others: true, craft: one.country } } })),
    ...(offered ? [{ key: "event", icon: "events", title: offered.title || offered.headline || "", go: { event: true } }] : []),
  ].filter((one) => one.title).sort((a, b) => later(a) - later(b));
};

const A_YEAR = 12;
/** What Today says with nothing to decide: { kind: "find", months } for somebody without work whose money runs out within a year (`months` is null while it isn't known), { kind: "work", left } once he has some ({ starts } in place of `left` until the first of his jobs begins), or null. Jobs are on the Earth: away in space himself he is offered none (as on the page of them, WorkAndStudy.jsx). */
export const quietOf = (world, money = null, date = "") => {
  const sheet = world?.character; if (!sheet) return null;
  const working = (sheet.jobs || []).filter((one) => one?.status === "working"), begun = working.find((one) => jobBegun(one, date)), earns = working.length || stillTrades(world) || (world.hisSpace?.age?.colonies || []).length, { months = null, monthly = 0 } = money || {}, looks = !earns && !(date && himOn(world, date));
  if (looks && !money) return { kind: "find", months: null, cost: 0 };
  if (looks && months !== null && months < A_YEAR) return { kind: "find", months: Math.max(0, Math.floor(months)), cost: Math.round(-monthly) };
  if (working.length && !begun) return { kind: "work", name: working[0].role || working[0].name, starts: working[0].started };
  return begun && money ? { kind: "work", name: begun.role || begun.name, left: Math.round(monthly) } : null;
};
