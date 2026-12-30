/*! Open Historia — what he does on the Net by chat and by an Action © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (docs/integration/the-net/plan.md, "By chat, and what the AI is sent".) One line says it, by its form alone (powerLines.js); nothing here reads his
// words or the story's:
//
//   [NET] do: take | where: France | what: banks, power                     from his Advisor, as a press on the country's card would do it
//   net | do: chaos | where: Egypt | what: all | claimed | action: a12      in a skip, for an Action of his
//
//   do      take, control, siphon, chaos, stop; and to a country that has caught him: hold, quiet, let go
//   what    its systems, or all
//   at      what a control is pointed at: who is frozen, the cities that are dark or blank, or what the headlines are for
//   claimed he says that it was him       unseen  an Action that says nobody notices: it adds no Notice
//
// By chat it takes his servers and the days, and is refused where the card would refuse it. An Action happens exactly as he wrote it, on the day of
// its event (program.js carriedOut). Pure.
import { countryNow } from "../countryNow.js";
import { compareGameDates, isGameDate } from "../gameDates.js";
import { withThe } from "../hisOffice.js";
import { isPowerLine, readPowerLine } from "../powerLines.js";
import { votesToCome } from "../votes.js";
import { bordering } from "./borders.js";
import { and, clean, fold, netMoved, normalizeNet } from "./kept.js";
import { forSide } from "./headlines.js";
import { AGAINST, FOR } from "./news.js";
import { SYSTEMS, USES } from "./numbers.js";
import { citiesOf } from "./power.js";
import { withAnswer, withBreakIn, withUse } from "./program.js";

const list = (value) => (Array.isArray(value) ? value : []);
const ANSWERS = ["hold", "quiet", "let go"], DOES = ["take", ...USES, "stop", ...ANSWERS];
const parted = (said, by = ",") => String(said ?? "").split(by).map((one) => clean(one)).filter(Boolean);
const AND = /,|\band\b/i;
const isNet = (line) => isPowerLine(line) && readPowerLine(line).kind === "net";

// What a control is pointed at, by the names the card has for them: { at } (null where the line says nothing of it), and `missed`, those it hasn't.
const pointedAt = (world, country, system, said, { date, beats }) => {
  if (said === undefined) return { at: null, missed: [] };
  if (system === "banks") return { at: parted(said), missed: [] };
  if (system === "cameras" || system === "power") {
    const cities = citiesOf(world, country).map((one) => one.name), found = parted(said, AND).map((name) => [name, cities.find((city) => fold(city) === fold(name))]);
    return { at: found.map(([, city]) => city).filter(Boolean), missed: found.filter(([, city]) => !city).map(([name]) => name) };
  }
  if (system !== "news") return { at: null, missed: [] };
  const sides = votesToCome(world, country, { date, beats }).flatMap((vote) => vote.sides.map((side) => ({ name: forSide(vote, side), side: side.name })));
  const wanted = fold(said), one = wanted === "for" ? FOR : wanted === "against" ? AGAINST : [FOR, AGAINST].find((each) => fold(each) === wanted) || sides.find((each) => fold(each.name) === wanted || fold(each.side) === wanted)?.name;
  return { at: one ? [one] : [], missed: one || !wanted ? [] : [clean(said)] };
};
// A line as it is to be done: { orders: [{ do, country, systems, at, claimed, unseen }], missed } or { problem }. A control that is pointed at
// something is one for each of its systems, as each is pointed at its own.
const readOrder = (world, row, when) => {
  const does = fold(row.do), country = countryNow(world, clean(row.where)), asked = parted(row.what, AND).map((one) => fold(one).replace(/^the |[.;]$/g, ""));
  if (!DOES.includes(does)) return { problem: `"${clean(row.do)}" is nothing to do on the Net.` };
  if (!country) return { problem: `"${clean(row.where)}" isn't a country on the map.` };
  const more = { ...(row.claimed ? { claimed: true } : {}), ...(row.unseen ? { unseen: true } : {}) };
  if (ANSWERS.includes(does)) return { orders: [{ do: does, country, systems: [], at: null, ...more }], missed: [] };
  const systems = !asked.length || asked.includes("all") ? [...SYSTEMS] : SYSTEMS.filter((system) => asked.includes(system)), odd = asked.filter((one) => one !== "all" && !SYSTEMS.includes(one));
  if (!systems.length) return { problem: `"${clean(row.what)}" is none of a country's six systems.` };
  if (does !== "control" || row.at === undefined) return { orders: [{ do: does, country, systems, at: null, ...more }], missed: odd };
  const each = systems.map((system) => ({ system, ...pointedAt(world, country, system, row.at, when) }));
  return { orders: each.map(({ system, at }) => ({ do: does, country, systems: [system], at, ...more })), missed: [...odd, ...new Set(each.flatMap((one) => one.missed))] };
};
const missedSaid = (names, country) => (names.length ? `Nothing in ${withThe(country)} on the Net is called ${and(names)}.` : "");

// One order done now, as its button would do it: { world } or { world, problem }.
const pressed = (world, order, when) => {
  if (order.do === "take") return withBreakIn(world, { country: order.country, systems: order.systems, neighbours: bordering(order.country) }, when);
  if (ANSWERS.includes(order.do)) return withAnswer(world, { country: order.country, answer: order.do }, when);
  return withUse(world, { country: order.country, systems: order.systems, use: order.do === "stop" ? "" : order.do, at: order.at }, when);
};
const said = (world, country) => {
  const net = normalizeNet(world.net), now = fold(country);
  return net.countries.some((one) => fold(countryNow(world, one.name)) === now && Object.keys(one.held).length) ? { ...world, net: { ...net, countries: net.countries.map((one) => (fold(countryNow(world, one.name)) === now ? { ...one, claimed: true } : one)) } } : world;
};
// The chief Advisor's reply: its [NET] lines done and taken out. What can't be done is said in the reply.
export const fileNetReply = (world, reply, { date = "", player = "", beats = [] } = {}) => {
  const text = String(reply ?? ""), lines = text.split("\n");
  if (!lines.some(isNet) || !isGameDate(date)) return { world, changed: false, notes: [], reply: text };
  const missed = [];
  let next = world;
  for (const line of lines.filter(isNet)) {
    const read = readOrder(next, readPowerLine(line), { date, beats });
    if (read.problem) { missed.push(read.problem); continue; }
    const country = read.orders[0].country, problems = [];
    missed.push(missedSaid(read.missed, country));
    for (const order of read.orders) {
      const done = pressed(next, order, { date, player });
      if (done.problem) problems.push(done.problem);
      else next = order.claimed ? said(done.world, country) : done.world;
    }
    if (problems.length === read.orders.length) missed.push(`${withThe(country).replace(/^./, (first) => first.toUpperCase())}, on the Net: ${problems[0]}`);
  }
  const left = lines.filter((line) => !isNet(line)).join("\n").trimEnd(), changed = next !== world;
  return { world: next, changed, notes: changed ? netMoved(world.net, next.net) : [], reply: [left, [...new Set(missed)].filter(Boolean).join(" ")].filter(Boolean).join("\n\n") };
};

// A skip's record lines with those of the Net taken out: { orders (kept.js withNetOrders), rest, refused: [{ line, why, his }] }. Only an Action of
// his that the period carried out does anything there, on the day of the event that tells it.
export const splitNetLines = (world, lines, { events = [], orders = [], from = "", to = "", beats = [] } = {}) => {
  const dates = new Map(list(events).flatMap((event) => list(event?.impacts?.actionIds).map((id) => [clean(id), clean(event.date)]))), his = new Set(list(orders).map((id) => clean(id)));
  const does = [], rest = [], refused = [], had = new Set();
  for (const line of list(lines).map(String)) {
    const row = readPowerLine(line);
    if (row?.kind !== "net") { rest.push(line); continue; }
    if (!his.has(row.action) || !dates.has(row.action)) { refused.push({ line, why: "It names no Action of his that was carried out.", his: false }); continue; }
    if (had.has(line)) continue;
    had.add(line);
    const day = dates.get(row.action), date = !isGameDate(day) || compareGameDates(day, to) > 0 ? to : compareGameDates(day, from) < 0 ? from : day, read = readOrder(world, row, { date: from, beats });
    if (read.problem || read.missed.length) refused.push({ line, why: read.problem || missedSaid(read.missed, read.orders[0].country), his: true });
    if (read.orders) does.push(...read.orders.map((order) => ({ ...order, date })));
  }
  return { orders: does.map((order, at) => ({ order, at })).sort((a, b) => compareGameDates(a.order.date, b.order.date) || a.at - b.at).map(({ order }) => order), rest, refused };
};
