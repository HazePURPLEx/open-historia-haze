/*! Open Historia — stepping in to a vote from its card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// HazePURPLEx's yes to "Brexit you can change", 28 December 2026: "buttons on its card say what they do before you press them". What he can do in a vote, what
// each of it costs and does, and the doing of it. Into the EU referendum and any vote its scenario wrote (votes.js `stepIn`, scenarioVotes.js); every figure
// is one of STEP_IN (rules/numbers.js), his to change.
//
// Where the country votes, money and what his companies say move points of a hundred, and his movements and religions take a side as they do elsewhere.
// Where MPs vote it is so many of them who change sides. With enough behind him to demand the country (takeover.js), or as who leads it, he says how it
// goes. What a button shows is what pressing it does: both ask `offers`. Nothing of it asks the AI. Pure.
import { ownFunds, withMoneyOut } from "./character.js";
import { withThe } from "./hisOffice.js";
import { isChannel, mayAgain } from "./links/channels.js";
import { countriesHeLeads } from "./leadersChanged.js";
import { movementsOf, sideTaken, withMovementSide } from "./movements.js";
import { religionsOf } from "./religions/kept.js";
import { shareIn, withReligionSide } from "./religions/religions.js";
import { ruleHolds, ruleNumber } from "./rules/numbers.js";
import { behindHim } from "./takeover.js";
import { housesOf, membersOf } from "./theHouse.js";
import { landOf } from "./ventureAbroad.js";
import { EARNING_STAGES } from "./ventures.js";
import { homeNow, mpsNow, mpsText, mpsToTurn, openVotes, withStep } from "./votes.js";
import { statsAtWork } from "./yourStats.js";

const list = (value) => (Array.isArray(value) ? value : []);
const MILLION = 1e6, SPENDS = [1, 5, 20], MINDS = [1, 3, 10], CUSTOMERS = [["v-firm3", 100 * MILLION], ["v-firm2", 10 * MILLION], ["v-firm1", MILLION], ["v-firm", 0]];
const tidy = (n) => Math.round(n * 100) / 100;
export const poundsText = (sum) => { const at = [[1e9, "bn"], [1e6, "m"], [1e3, "k"]].find(([size]) => sum >= size); return at ? `£${tidy(sum / at[0])}${at[1]}` : `£${tidy(sum)}`; };
const gained = (before, after, id, side) => { const sum = (world) => list(list(world?.votes).find((one) => one?.id === id)?.pushes).reduce((all, push) => all + (push.side === side ? push.points : 0), 0); return tidy(sum(after) - sum(before)); };
const openOf = (world, { date, beats }) => openVotes(world, { date, beats, mps: true });
// (A channel may speak again in another month: links/channels.js.)
const spoke = (world, vote, venture, date) => { const last = vote.pushes.filter((push) => push.how === `company:${venture.id}`).at(-1); return Boolean(last) && !mayAgain(world, venture, last.date, date); };

// Everything he can do for `side` of vote `id`: { sides, need, money, companies, people, politicians, force }, or null where it isn't there to step in to.
// Each a list of { key, name, says, points, mps, cost, off, step }, `off` why it can't be done now, `step` what withStepIn does.
export const offers = (world, id, { side = "", secret = false, date = "", beats = [], player = "" } = {}) => {
  const open = openOf(world, { date, beats }), vote = open.find((one) => one.id === id);
  if (!vote || !(vote.written || vote.stepIn)) return null;
  const sides = vote.sides.map(({ name }) => name), chosen = sides.includes(side) ? side : sides[0], count = mpsNow(vote, world)?.count, funds = ownFunds(world, player), leads = countriesHeLeads(world, player).includes(vote.country);
  const starts = count || vote.pushes.some((push) => !push.net) ? 0 : statsAtWork(world).sideStarts, off = (cost) => (cost > 0 && cost > (funds ?? 0) ? "You don't have that much" : "");
  const others = count ? sides.filter((name) => name !== chosen).reduce((sum, name) => sum + count[name], 0) : 0, moved = (n) => ({ mps: n, points: (100 * n) / vote.seats });
  const spend = (cost, does, what) => ({ cost, off: off(cost), step: { ...does, pounds: cost, grows: true, what } });

  const money = funds === null ? [] : count
    ? (Number.isFinite(ruleNumber(world, "v-mp")) ? [...new Set(MINDS.map((n) => Math.min(n, others)))].filter(Boolean).map((n) => ({ key: `mps-${n}`, name: mpsText(n), price: n * ruleNumber(world, "v-mp") > 0 ? poundsText(n * ruleNumber(world, "v-mp") * MILLION) : "free", mps: n, ...spend(n * ruleNumber(world, "v-mp") * MILLION, { how: "mps", ...moved(n) }, ({ mps, pounds }) => `${mpsText(mps)} won over${pounds ? `, ${poundsText(pounds)}` : ""}`) })) : [])
    : (ruleNumber(world, "v-point") > 0 && Number.isFinite(ruleNumber(world, "v-point")) ? SPENDS.map((n) => ({ key: `money-${n}`, name: poundsText(n * MILLION), points: tidy(n / ruleNumber(world, "v-point") + starts), ...spend(n * MILLION, { how: "money", points: n / ruleNumber(world, "v-point") }, ({ pounds }) => `${poundsText(pounds)} for the campaign`) })) : []);

  const home = homeNow(world);
  const companies = count ? [] : list(world?.ventures?.ventures).filter((one) => EARNING_STAGES.includes(one?.stage) && !one.aiRun && landOf(one, home) === vote.country).flatMap((one) => {
    const customers = Math.max(0, Number(one.audience) || 0), points = ruleNumber(world, CUSTOMERS.find(([, from]) => customers >= from)[0]);
    return points > 0 ? [{ key: one.id, name: one.name, customers, points: tidy(points + starts), off: spoke(world, vote, one, date) ? (isChannel(one) && ruleHolds(world, "l-monthly") ? "It has spoken this month" : "It has spoken up") : "", step: { how: `company:${one.id}`, points, what: () => `${one.name} spoke up for it` } }] : [];
  }).sort((a, b) => b.customers - a.customers);

  const asTheyDo = (key, name, does, taken) => { const done = taken ? null : does(world); return done?.problem ? [] : [{ key, name, points: done ? gained(world, done.world, id, chosen) : 0, off: taken ? "It has taken a side" : "", does }]; };
  const people = count ? [] : [
    ...movementsOf(world).filter((one) => one.countries.some((at) => at.name === vote.country)).flatMap((one) => asTheyDo(`movement-${one.name}`, one.name, (now) => withMovementSide(now, { name: one.name, vote: id, side: chosen }, { date, open: openOf(now, { date, beats }) }), sideTaken(one, vote))),
    ...religionsOf(world).founded.filter((one) => shareIn(world, one.id, vote.country, date) > 0).flatMap((one) => asTheyDo(`religion-${one.id}`, one.name, (now) => withReligionSide(now, { key: one.id, vote: id, side: chosen }, { date, open: openOf(now, { date, beats }) }), false)),
  ];

  const house = count && ruleHolds(world, "v-politicians") ? housesOf(world, vote.country)[0] : "", votes = house ? membersOf(world, vote.country, { date }).filter((one) => one.house === house).reduce((sum, one) => sum + one.votes, 0) : 0, follow = Math.min(votes, others);
  const politicians = votes ? [{ key: "politicians", house, votes, mps: follow, off: vote.pushes.some((push) => push.how === "politicians") ? "They vote as you asked" : follow ? "" : "They all vote that way already", step: { how: "politicians", ...moved(follow), what: () => `${mpsText(follow)} of yours voted as you asked` } }] : [];

  const ordered = vote.pushes.filter((push) => push.size === "wins").at(-1)?.side || "", behind = leads || !ruleHolds(world, "v-force") ? null : behindHim(world, vote.country, { date, player });
  const force = ruleHolds(world, "v-force") ? [{ key: "force", leads, country: withThe(vote.country), behind: behind?.sum ?? 0, takes: behind?.takes ?? 0, ordered: ordered === chosen, off: ordered === chosen ? "It goes as you said" : leads || behind.sum >= behind.takes ? "" : "You need more behind you", step: { how: "force", points: 0, wins: true, what: () => (leads ? "You decided it" : "You ordered it") } }] : [];
  return { side: chosen, sides, of: vote.of || "", secret: !count && secret, need: mpsToTurn(vote, world), money, companies, people, politicians, force };
};

// One of them done, by its key: { world, note } or { world, problem }.
export const withStepIn = (world, id, key, about) => {
  const all = offers(world, id, about), one = all && [...all.money, ...all.companies, ...all.people, ...all.politicians, ...all.force].find((offer) => offer.key === key), { date = "", beats = [], player = "" } = about;
  if (!one) return { world, problem: "That can't be done in this vote any more." };
  if (one.off) return { world, problem: `${one.off}.` };
  if (one.does) return one.does(world);
  const name = openOf(world, { date, beats }).find((vote) => vote.id === id).name, paid = one.cost > 0 ? withMoneyOut(world, player, { amount: one.cost, text: `${name}, for ${all.side}`, date }) : { world, paid: 0 };
  if (paid.paid < (one.cost || 0)) { const cash = withMoneyOut(paid.world, player, { amount: one.cost - paid.paid, text: `${name}, for ${all.side}`, date, cash: true }); paid.world = cash.world; paid.paid += cash.paid; }
  if (paid.paid < (one.cost || 0) - 0.01) return { world, problem: "You don't have that much." };
  return withStep(paid.world, id, { ...one.step, side: all.side, secret: all.secret }, { date, open: openOf(paid.world, { date, beats }) });
};
