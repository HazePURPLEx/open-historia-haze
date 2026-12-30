/*! Open Historia — what he does builds him: business, streets and politics © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "we don't want the player to manually have to update stats" (HazePURPLEx, 2026-12-25; docs/integration/your-stats/plan.md, "He never sets one by
// hand"). What he has done is on the game's own records already: a deal signed, a borough his, a push in a vote. This reads what is new on them,
// from the world before to the world after, and counts each on the day it happened (yourStats.js `counted`), with the reason he reads.
//
// It is asked in two places: when something of his is put on record at once (recordChanges.js withRecordChange, whose Undo takes back what it
// built with it), and as a time skip is finished (gameplay.js). What is new between two worlds is new once, so nothing is counted twice. What has
// no day of its own (a business grown a stage, staff doubled, a movement doubled) goes by the most it has ever been, kept in person.yours.most,
// so that it is the same however the time was cut, and never counted again when it falls and comes back.
//
// Records, never words: nobody and nothing is found by what it is called. Only in a game with the new bars. Pure; nothing of it is told to the AI.
import { normalizeMirrors } from "./mirrorsRecords.js";
import { armyIn, countriesHeLeads, frontedFor } from "./leadersChanged.js";
import { compareGameDates, isGameDate } from "./gameDates.js";
import { monthlyOf, normalizeDeals } from "./deals.js";
import { backersOf, movementsOf } from "./movements.js";
import { seatsOf } from "./races.js";
import { cityGangs, foughtFor, menWithHim } from "./turf/ground.js";
import { crewsOf } from "./space/age/aloft.js";
import { CITIES } from "./turf/areas.js";
import { customersOf, followersOfHis, formGrown, lifeGrown, lifeReached, PUTS_ON_FORM, withEased } from "./growingLife.js";
import { EARNING_STAGES } from "./ventures.js";
import { religionsOf } from "./religions/kept.js";
import { ruleNumber } from "./rules/numbers.js";
import { withSameMap } from "./polityIdentity.js";
import { counted, hasYourStats, onForm, withMost, withNameKnown } from "./yourStats.js";
import { workedMonths } from "./workAndStudy.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 80) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
// Those of `after` that `before` hasn't, by what tells them apart.
const fresh = (before, after, idOf = (one) => one.id) => { const had = new Set(list(before).map(idOf)); return list(after).filter((one) => !had.has(idOf(one))); };

// How big a deal is, by what it is worth in its first year; and how many he leads.
const DEAL_SIZES = [[250000, "large"], [10000, "medium"], [0, "small"]], LED_SIZES = [[100, "large"], [10, "medium"], [1, "small"]];
const sizeOf = (value, sizes) => sizes.find(([least]) => value >= least)?.[1] || "";
const TEN = 10;
const PUSHES = { small: "small", medium: "medium", large: "large", huge: "large", wins: "large" };
const STAGE = { launched: 1, growing: 2, big: 3 };

const venturesOf = (world) => list(world?.ventures?.ventures);
const running = (world) => venturesOf(world).filter((one) => EARNING_STAGES.includes(one?.stage));
const boroughsOf = (world) => list(world?.character?.turf).filter((one) => one?.area && one.status !== "lost");
const staffOf = (world) => venturesOf(world).reduce((sum, one) => sum + (one.stage === "closed" || one.aiRun ? 0 : Math.max(0, Number(one.staff) || 0)), 0);
const gangsOfAll = (world) => CITIES.flatMap((city) => cityGangs(world, city));
const managersOf = (world) => list(world?.advisorOrders?.companyPolicies).filter((row) => row?.manager?.kind === "ceo");
const lower = (value) => clean(value).toLowerCase();
// (From a vote's own card, stepIn.js, more of the same goes onto the line it was: one deed however many presses it took, and one more where it grows into a bigger size.)
const pushesOf = (world) => list(world?.votes).flatMap((vote) => { const seen = {}; return list(vote?.pushes).filter((push) => !push?.net).map((push) => { const own = JSON.stringify(push.how ? [push.how, push.side, push.size, Boolean(push.secret)] : [push.date, push.side, push.size, push.what]), nth = (seen[own] = (seen[own] || 0) + 1); return { ...push, id: `${vote.id}|${own}|${nth}` }; }); });

const businessGrown = (before, after) => {
  const facts = [], had = new Map(list(normalizeDeals(before?.deals).deals).map((deal) => [deal.id, deal]));
  for (const deal of normalizeDeals(after?.deals).deals) {
    const was = had.get(deal.id);
    if (deal.signed && !was?.signed) facts.push({ what: "dealSigned", size: sizeOf((deal.pay?.once || 0) + 12 * monthlyOf(deal.pay), DEAL_SIZES), date: deal.signed, why: `A deal signed with ${deal.with}` });
    if (deal.kept && !was?.kept) facts.push({ what: "dealKept", date: deal.ends, why: `The deal with ${deal.with}, kept to its end` });
  }
  const were = new Map(venturesOf(before).map((one) => [one.id, one]));
  for (const venture of venturesOf(after)) {
    const was = were.get(venture.id);
    if (!was && venture.branchOf) facts.push({ what: "businessUp", date: venture.started, why: `${venture.name} opened abroad` });
    else if (!was && venture.bought) facts.push({ what: "businessUp", date: venture.bought, why: `${venture.name} bought` });
    if (venture.soldTo && !was?.soldTo) facts.push({ what: "businessSold", why: `${venture.name} sold` });
  }
  for (const float of fresh(before?.deals?.floats, after?.deals?.floats, (one) => one.company)) facts.push({ what: "businessSold", date: float.since, why: `${float.company} on the stock market` });
  return facts;
};
const streetsGrown = (before, after) => {
  const last = (one) => one.stages?.at(-1) || {}, taken = fresh(boroughsOf(before), boroughsOf(after), (one) => one.area);
  // (One fight, however many boroughs it was for: they are his of the same day, by the same fight.)
  const won = new Map(taken.map(last).filter((stage) => foughtFor(stage.why)).map((stage) => [`${stage.date}|${stage.why}`, stage]));
  return [
    ...taken.map((one) => ({ what: "borough", date: last(one).date, why: `${one.name} is yours` })),
    ...[...won.values()].map((stage) => ({ what: "fightWon", date: stage.date, why: "A street fight won" })),
    ...fresh(before?.gangs?.dealers, after?.gangs?.dealers).map((dealer) => ({ what: "dealer", date: dealer.since, why: `${dealer.name || "A dealer"} deals for you` })),
  ];
};
// What a Mirror put at his disposal and he used, by her own line (mirrors.js, `helped`): it builds her life.
const mirrorsGrown = (before, after) => {
  const keyOf = (form, one) => `${form}|${one.date}|${one.what}`, had = new Set(normalizeMirrors(before?.household?.mirrors).flatMap((mirror) => list(mirror.helped).map((one) => keyOf(mirror.form, one))));
  return normalizeMirrors(after?.household?.mirrors).flatMap((mirror) => list(mirror.helped).filter((one) => !had.has(keyOf(mirror.form, one))).map((one) => ({ stat: mirror.form, by: 3, date: one.date, why: `${mirror.name}: ${one.what}` })));
};
// A name of his that nobody has found out to be him, by its id, or "": what is done under it makes that name known and not his own.
const maskOf = (world, name) => list(world?.character?.identities).find((one) => clean(name) && lower(one?.name) === lower(name) && one.status !== "burned")?.id || "";
// Of the countries he leads, those anybody knows he does; and the name he took one under, "" for his own.
const openly = (world, leads) => { const behind = frontedFor(world).filter((one) => one.behind); return leads.filter((country) => !behind.some((one) => one.country === country)); };
const tookAs = (world, country) => (frontedFor(world).some((one) => one.country === country) && list(world?.votes).findLast((vote) => vote?.race?.kind === "rule" && vote.race.him === true && vote.race.country === country && vote.result?.side === vote.race.who)?.race.as) || armyIn(world, country);
const politicsGrown = (before, after, player, wars) => {
  const facts = fresh(pushesOf(before), pushesOf(after)).map((push) => ({ what: "votePush", size: PUSHES[push.size] || "small", date: push.date, why: clean(push.what) || "What you did in a vote" }));
  for (const seat of fresh(seatsOf(before), seatsOf(after)).filter((one) => one.him)) facts.push({ what: seat.kind === "party" ? "partyLed" : "seatWon", date: seat.since, why: clean(seat.title) || "A seat won" });
  const led = countriesHeLeads(before, player), leads = countriesHeLeads(after, player);
  // (One that only goes by another name now is no new one.)
  const newly = (was, now) => (now.length > was.length ? now.filter((one) => !was.includes(one)).slice(was.length - now.length) : []);
  for (const country of newly(led, leads)) facts.push({ what: "seatWon", why: `You lead ${country}` });
  for (const country of newly(openly(before, led), openly(after, leads))) facts.push({ fame: "l-country", why: `You lead ${country}`, as: maskOf(after, tookAs(after, country)) });
  // A law of his own: from his own screen, or one the story told of in a country he leads.
  for (const law of fresh(before?.laws, after?.laws).filter((one) => one.source !== "story" || leads.includes(one.country))) facts.push({ what: "lawPassed", date: law.enacted, why: `${law.title} is law` });
  // A war of his own, or of a country he leads, that the other side lost.
  if (!wars) return facts;
  const his = new Set(leads), was = new Map(list(before?.wars).map((war) => [war.id, war]));
  for (const war of list(after?.wars)) {
    const lost = list(war?.outcome?.lost), ours = war?.own === true ? list(war.sideA).slice(0, 1) : [...list(war?.sideA), ...list(war?.sideB)].filter((name) => his.has(name));
    if (war?.status === "ended" && was.get(war.id)?.status !== "ended" && lost.length && ours.length && !ours.some((name) => lost.includes(name))) { const won = { date: war.endedDate, why: clean(war.name) ? `${war.name} won` : "A war won" }; facts.push({ what: "warWon", ...won }, { fame: "l-war", ...won, ...(war.own === true ? { as: maskOf(after, ours[0]) } : {}) }); }
  }
  return facts;
};

// What makes him known besides the press, Rostra and space (rules/numbers.js LINKS): a religion of his begun, and a big find.
const BIG_FIND = 4, KNOWN_FROM = Object.freeze([[1e6, "a million"], [1e7, "10 million"], [1e8, "100 million"], [1e9, "a billion"]]);
// What that has made of his name so far, and what it takes for more: { got, next, by }, `next` "" once he is past the last.
export const knownNext = (world, now, key, rule) => { const by = ruleNumber(world, rule), at = world?.person?.yours?.most?.[key] || 0; return { got: at * by, next: KNOWN_FROM[at]?.[1] || "", by }; };
const nameGrown = (before, after) => [
  ...fresh(religionsOf(before).founded, religionsOf(after).founded).map((one) => ({ fame: "l-founded", date: one.began, why: `${one.name}, founded` })),
  ...(before?.science === after?.science ? [] : fresh(before?.science?.discoveries, after?.science?.discoveries, (one) => lower(one.name)).filter((one) => !one.known && one.tier >= BIG_FIND).map((one) => ({ fame: "l-found", times: one.tier, date: one.date, why: `${one.name}, found` }))),
];
// What has doubled, grown a stage or joined him, since the most it has ever been: { facts, most }. `most`: { "v:<business>": the stage it reached,
// "k:<life>": its Mirror knows him, 2 she is his,
// "b:<company>": it has had a manager, "g:<gang>": 1 it stood with him, 2 it is his, "staff", "men" and "m:<movement>": how many, doubled }.
const mostGrown = (after, had, date) => {
  const facts = [], most = { ...had };
  const reach = (key, at, fact, from = 0) => { for (let step = (most[key] ?? from) + 1; step <= at; step += 1) facts.push({ date, ...fact(step) }); if (at > (most[key] || 0)) most[key] = at; };
  // (From ten up, and a leap of several doublings is one: a few hires in a week, or a big firm bought, is no month of building.)
  const doubled = (key, now, fact) => { if (!(now > 0)) return; if (!most[key]) { most[key] = now; return; } if (now >= Math.max(TEN, most[key]) * 2) { facts.push({ date, ...fact }); most[key] = now; } };
  for (const venture of venturesOf(after)) {
    const at = STAGE[venture.stage] || 0;
    // (One bought, or opened abroad, is counted as that, as it stands.)
    reach(`v:${venture.id}`, at, (step) => ({ what: "businessUp", why: `${venture.name} is ${["", "open", "growing", "big"][step]}` }), venture.branchOf || venture.bought ? at : 0);
  }
  for (const { company, manager } of managersOf(after)) reach(`b:${lower(company)}`, 1, () => ({ what: "manager", why: clean(manager.name) ? `${manager.name} runs ${company}` : `A manager for ${company}` }));
  for (const gang of gangsOfAll(after)) {
    // His: bought out, or every one of its streets is.
    const his = gang.how === "his" || (gang.areas.length === 0 && !gang.how), at = his ? 2 : gang.how === "allied" ? 1 : 0;
    if (at && !(most[`g:${gang.id}`] >= at)) { facts.push({ date, what: his ? "gangTaken" : "gangWithHim", why: his ? `${gang.name} is yours` : `${gang.name} stands with you` }); most[`g:${gang.id}`] = at; }
  }
  for (const [key, now, rule, who] of [["known:customers", customersOf(after), "l-customers", "customers"], ["known:followers", followersOfHis(after), "l-followers", "followers"]]) reach(key, KNOWN_FROM.filter(([from]) => now >= from).length, (step) => ({ fame: rule, why: `${KNOWN_FROM[step - 1][1].replace(/^a /, "A ")} ${who}` }));
  lifeReached(after, (key, fact) => { if (!most[key]) { most[key] = 1; facts.push({ date, ...fact }); } });
  const staff = staffOf(after);
  if (staff && !most.staff) facts.push({ date, what: "manager", why: "The first people who work for you" });
  doubled("staff", staff, { what: "doubled", why: "Twice as many people work for you" });
  doubled("men", menWithHim(after), { what: "doubled", why: "Twice as many men stand with you" });
  // The women from his past lives: she knows him, and she is his again, each once (plan.md, "Each life and its Mirror").
  for (const mirror of normalizeMirrors(after?.household?.mirrors)) reach(`k:${mirror.form}`, mirror.back ? 2 : mirror.knows === "yes" ? 1 : 0, (step) => ({ stat: mirror.form, herself: true, by: step === 2 ? 15 : 5, why: step === 2 ? `${mirror.name} is yours again` : `${mirror.name} knows it is you`, ...(mirror[step === 2 ? "since" : "knownSince"] ? { date: mirror[step === 2 ? "since" : "knownSince"] } : {}) }));
  for (const movement of movementsOf(after)) doubled(`m:${lower(movement.name)}`, backersOf(movement), { what: "movementDoubled", why: `${movement.name} has twice the people` });
  return { facts, most };
};

// The first of each month since `from`, to `to`: what a whole month of something is counted on.
const monthsIn = (from, to) => {
  const all = []; let [year, month] = [Number(from.slice(0, -6)), Number(from.slice(-5, -3))];
  for (let n = 0; n < 1200; n += 1) { month += 1; if (month > 12) { month = 1; year += 1; } const day = `${year}-${String(month).padStart(2, "0")}-01`; if (compareGameDates(day, to) > 0) break; all.push(day); }
  return all;
};
const monthBefore = (day) => { const year = Number(day.slice(0, -6)), month = Number(day.slice(-5, -3)); return month === 1 ? `${year - 1}-12-01` : `${year}-${String(month - 1).padStart(2, "0")}-01`; };
const monthsGrown = (after, from, to, bills) => monthsIn(from, to).flatMap((date) => {
  const begun = monthBefore(date), whole = (since) => !isGameDate(since) || compareGameDates(since, begun) <= 0, led = sizeOf(staffOf(after) + menWithHim(after) + crewsOf(after), LED_SIZES), { unpaid } = after.person.yours;
  return [
    ...(bills && whole(unpaid) ? [{ what: "monthPaid", date, why: "Your own bills paid, a month" }, { form: PUTS_ON_FORM.monthPaid, date }] : []),
    ...(running(after).some((one) => whole(one.bought || one.started)) ? [{ what: "companyMonth", date, why: "Your companies, a month" }] : []),
    ...(led ? [{ what: "leadingMonth", size: led, date, why: "Leading your people, a month" }] : []),
    // (A job he took on Work and study: workAndStudy.js.)
    ...workedMonths(after, begun, date),
  ];
});

// `after` with what is new on his records counted, and what that did, for an Undo: { world, grew: [{ stat, by, on, why }], most: { key: what it was } }.
// `from` and `to`: a time skip's days, whose whole months count too (`bills`: he had some and none went unpaid); at once, `to` alone.
// A skip also eases what was left alone, but not the days he was `away` in space. `wars` off: they are gone through later in the same skip, and counted then.
export const grown = (before, after, options) => withSameMap(() => grownNow(before, after, options));
const grownNow = (before, after, { from = "", to = "", player = "", bills = false, wars = true, away = false } = {}) => {
  if (!hasYourStats(after) || !isGameDate(to)) return { world: after, grew: [], most: {} };
  const had = after.person.yours.most || mostGrown(before, {}, to).most, { facts, most } = mostGrown(after, had, to);
  const all = [...mirrorsGrown(before, after), ...businessGrown(before, after), ...streetsGrown(before, after), ...politicsGrown(before, after, player, wars), ...nameGrown(before, after), ...lifeGrown(before, after), ...formGrown(before, after, { from, to }), ...facts, ...(isGameDate(from) ? monthsGrown(after, from, to, bills) : [])]
    .map(({ fame, times = 1, ...fact }) => (fame ? { ...fact, stat: "publicProfile", by: ruleNumber(after, fame) * times } : fact)).map((fact) => ({ ...fact, date: isGameDate(fact.date) && compareGameDates(fact.date, to) <= 0 ? fact.date : to })).sort((a, b) => compareGameDates(a.date, b.date) || Boolean(a.form) - Boolean(b.form));
  const changed = Object.keys(most).filter((key) => most[key] !== had[key]);
  const last = (world) => (isGameDate(from) ? withEased(world, { from, to, player, away }) : world);
  if (!all.length && !changed.length) return { world: last(after), grew: [], most: {} };
  const grew = [];
  const world = all.reduce((now, { date, why, form, as, ...fact }) => {
    if (form) return onForm(now, { by: form, date });
    if (as) { const known = withNameKnown(now, as, fact.by); if (known.by) grew.push({ as, by: known.by, on: date, why }); return known.world; }
    const done = counted(now, { ...fact, date, why });
    grew.push(...done.moved.filter((row) => row.after !== row.before).map((row) => ({ stat: row.stat, by: Math.round((row.after - row.before) * 100) / 100, on: date, why })));
    return done.world;
  }, withMost(after, most));
  return { world: last(world), grew, most: Object.fromEntries(changed.map((key) => [key, had[key] || 0])) };
};
