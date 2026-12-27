/*! Open Historia — breaking into a country's systems: the sums, the presses and a skip's days © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "It should just be effort and risk" (HazePURPLEx, 2026-12-26). Effort is servers, the AIs he puts on the Net, and days; risk is each
// country's Notice, and being caught at 100. Nothing is by chance, and every number is in numbers.js.
//
//   a press   changes the record, and adds its Notice, the day he does it
//   a skip    settleNet: each day in turn, what was on its way is his, Notice moves, and they catch him, are held, take back or lose him
//
// What a system does for him, what a data centre costs him and what the AI is told are not here. Pure.
import { aisOf } from "../ais.js";
import { countryNow } from "../countryNow.js";
import { addGameDays, diffGameDays, isGameDate } from "../gameDates.js";
import { countriesHeLeads } from "../leadersChanged.js";
import { satellitesOn } from "../space/atWork.js";
import { ratedIntelligenceOf } from "../spycraft.js";
import { KEEPER, netAis } from "./ais.js";
import { siphonMonth } from "./banks.js";
import { clean, fold, going, hasNet, normalizeNet, pointed } from "./kept.js";
import { BANKS, BESIDE, BUSY, BY_THEMSELVES, CAUGHT, DATA_CENTRE, FROM_ABOVE, GUARDED, MONTH, NOTICE, ORDINARY, SECRETS, STRENGTH, SYSTEMS, USES } from "./numbers.js";

const list = (value) => (Array.isArray(value) ? value : []);
const has = (country, system) => Object.hasOwn(country.held, system);
const within = (value) => Math.max(0, Math.min(NOTICE.most, Math.round(value * 1e6) / 1e6)); // (a hair under 100, by the way numbers are kept, is 100)

// --- What he has to do it with ---------------------------------------------------------------------------------------------------------
// The strength of his AIs on the Net: those at work, by their tier. One that is paused, or gone, adds nothing.
export const strengthOf = (world) => netAis(world).filter((ai) => ai.on).reduce((sum, ai) => sum + ai.power, 0);
const stepOf = (world) => { const strength = strengthOf(world); return STRENGTH.find((one) => strength >= one.from) || null; };
// How well a country guards itself, 0 to 100: its intelligence service. Where nobody has rated it, a big spy country's is GUARDED, under whatever
// name it has now, and anybody else's is ORDINARY.
export const defenceOf = (world, country) => {
  const now = countryNow(world, country) || country;
  return ratedIntelligenceOf(world, now) ?? GUARDED[now] ?? GUARDED[Object.keys(GUARDED).find((name) => countryNow(world, name) === now)] ?? ORDINARY;
};
const harder = (world, country) => defenceOf(world, country) / ORDINARY;

// Whether he leads a country, whose people then never catch him ("yes", HazePURPLEx, 2026-12-26 20:08): one he holds the office of, has somebody in
// front of, or took by force (leadersChanged.js). What he does there is noticed all the same, for the day somebody else leads it.
const ledBy = (world, player) => { const his = new Set(countriesHeLeads(world, player).map((name) => fold(countryNow(world, name)))); return (country) => his.has(fold(countryNow(world, country))); };
export const leadsIt = (world, player, country) => ledBy(world, player)(country);

// Servers: { has, busy, free }: his data centres', and the few his AIs run by themselves while any of them is at work on the Net. A country that is no more keeps none busy. `free` is below nothing where he has fewer than he needs.
export const serversOf = (world, net = normalizeNet(world?.net)) => {
  const runs = net.sites.length * DATA_CENTRE.runs + (strengthOf({ ...world, net }) > 0 ? BY_THEMSELVES : 0);
  const busy = net.countries.filter((one) => countryNow(world, one.name)).reduce((sum, one) => sum + Object.keys(one.held).length * BUSY.held + one.coming.length * BUSY.coming + (one.caught?.how === "hold" ? BUSY.holding : 0), 0);
  return { has: runs, busy, free: runs - busy };
};

// --- What a press will do, for its button to say ----------------------------------------------------------------------------------------
export const allHis = (country) => Boolean(country) && SYSTEMS.every((system) => has(country, system));
const rowOf = (world, net, country) => { const now = countryNow(world, country); return now ? net.countries.find((one) => fold(countryNow(world, one.name)) === fold(now)) || null : null; };
// Whether a satellite of his is up there, one the story put up and he has given work to among them: every break-in takes FROM_ABOVE of its days.
export const seesFromAbove = (world) => Object.values(satellitesOn(world)).some(Boolean);
const daysAt = (world, step, times, beside = false, above = seesFromAbove(world)) => Math.max(1, Math.ceil(step.days * times * (beside ? BESIDE : 1) * (above ? FROM_ABOVE : 1)));
// The days for an ordinary country, beside none of his: what his network is worth. Null with no AI on the Net.
export const ordinaryDays = (world) => { const step = stepOf(world); return step && daysAt(world, step, 1); };
// The days to break into one system of a country, or null with no AI on the Net. `neighbours`: the countries it borders, which only the map knows. `above`: true for what it would
// be with a satellite up.
export const daysFor = (world, country, neighbours = [], above = undefined) => {
  const step = stepOf(world), net = normalizeNet(world?.net);
  if (!step) return null;
  const beside = list(neighbours).some((name) => fold(countryNow(world, name)) !== fold(countryNow(world, country)) && allHis(rowOf(world, net, name)));
  return daysAt(world, step, harder(world, country), beside, above);
};
// The Notice he adds: `what` is "breakIn", "control" or "chaos", the day he does it, to as many `systems` more; or "siphon", a
// month while one runs. Chaos is counted with what is in chaos there already, so six presses come to the same as one press for all six.
export const noticeFor = (world, country, what, systems = 1) => {
  const each = { breakIn: NOTICE.breakIn, control: NOTICE.control, siphon: NOTICE.siphonAMonth, chaos: NOTICE.chaos }[what] || 0;
  const already = what === "chaos" && Object.values(rowOf(world, normalizeNet(world?.net), country)?.held || {}).includes("chaos");
  const times = what !== "chaos" ? systems : already ? systems * NOTICE.chaosMore : 1 + (systems - 1) * NOTICE.chaosMore;
  return each * times * harder(world, country) * (stepOf(world) || STRENGTH.at(-1)).notice;
};

// What siphons in a country add a month, by which of its systems they are in: each as any other, and its banks more, by how much they pay him.
export const siphonsAdd = (world, country, systems) => {
  const pays = systems.includes("banks") ? Math.min(1, siphonMonth(world, countryNow(world, country) || country) / BANKS.big) : 0;
  return noticeFor(world, country, "siphon", systems.length) + BANKS.noticed * pays * (stepOf(world) || STRENGTH.at(-1)).notice;
};
const siphoned = (country) => SYSTEMS.filter((system) => country.held[system] === "siphon");

// --- The days ----------------------------------------------------------------------------------------------------------------------------
// What they go for in a country: one of his by what it is put to (CAUGHT.takes); where he holds none, the break-in that is done first.
const goesFor = (country) => CAUGHT.takes.map((use) => SYSTEMS.find((system) => has(country, system) && country.held[system] === use)).find(Boolean)
  || [...country.coming].sort((a, b) => diffGameDays(b.done, a.done) || SYSTEMS.indexOf(a.system) - SYSTEMS.indexOf(b.system))[0]?.system || "";
const caughtOn = (country, date) => { const system = goesFor(country); return system ? { ...country, caught: { system, since: date, on: addGameDays(date, CAUGHT.days), how: "" } } : country; };
// A country with its systems put to other things: what those are pointed at goes by what is still in use.
const holding = ({ at = {}, claimed = false, ...country }, held) => ({ ...country, held, ...pointed(at, held), ...(claimed && Object.keys(held).length ? { claimed } : {}) });
const without = (country, system) => ({ ...holding(country, Object.fromEntries(Object.entries(country.held).filter(([key]) => key !== system))), coming: country.coming.filter((one) => one.system !== system) });
// They have had their system, and stop looking.
const satisfied = (country) => ({ ...without(country, country.caught.system), caught: null, notice: Math.min(country.notice, CAUGHT.after) });

// Two that are one country by now are one here.
const joined = (world, countries) => countries.reduce((all, one) => {
  const now = fold(countryNow(world, one.name)), at = now ? all.findIndex((other) => fold(countryNow(world, other.name)) === now) : -1;
  if (at < 0) return [...all, one];
  const old = all[at], held = { ...one.held, ...old.held };
  const secrets = old.secrets && one.secrets ? { secrets: { days: old.secrets.days + one.secrets.days, used: old.secrets.used + one.secrets.used, over: [...list(old.secrets.over), ...list(one.secrets.over)] } } : old.secrets || one.secrets ? { secrets: old.secrets || one.secrets } : {};
  const both = { ...holding({ ...old, at: { ...one.at, ...old.at } }, held), ...secrets, coming: [...old.coming, ...one.coming.filter((each) => !old.coming.some((other) => other.system === each.system))].filter((each) => !Object.hasOwn(held, each.system)), notice: Math.max(old.notice, one.notice), caught: old.caught || one.caught };
  return all.map((other) => (other === old ? both : other));
}, []);

// His answer to one that has caught him, as it leaves that country. (Whether he has the servers to hold it is asked where he presses.)
const answered = (one, answer) => (answer === "hold" ? { ...one, caught: { ...one.caught, how: "hold" } }
  : answer === "quiet" ? { ...holding(one, Object.fromEntries(Object.keys(one.held).map((system) => [system, ""]))), coming: [], caught: { ...one.caught, how: "quiet" } }
    : answer === "let go" ? satisfied(one) : null);
// An Action of his on its day: the record with it done, as he wrote it, whatever the days and the servers say. What he doesn't hold and puts to a use
// is his first. Its Notice is a press's, but for one he does `unseen`. A country that is no more is left alone.
const carriedOut = (world, net, order, date, led) => {
  const now = { ...world, net }, name = countryNow(world, order.country), was = rowOf(world, net, name), one = was || { name, held: {}, coming: [], notice: 0, caught: null };
  if (!name) return net;
  if (one.caught && answered(one, order.do)) return { ...net, countries: net.countries.map((each) => (each === was ? answered(one, order.do) : each)) };
  const ends = order.do === "stop", use = USES.includes(order.do) ? order.do : ends ? "" : null;
  if (use === null && order.do !== "take") return net;
  const systems = order.systems.filter((system) => !ends || has(one, system)), fresh = systems.filter((system) => !has(one, system)), moved = use === null ? [] : systems.filter((system) => one.held[system] !== use);
  if (!systems.length) return net;
  const held = { ...one.held, ...Object.fromEntries(fresh.map((system) => [system, ""])), ...(use === null ? {} : Object.fromEntries(systems.map((system) => [system, use]))) };
  const at = { ...Object.fromEntries(Object.entries(one.at || {}).filter(([system]) => !moved.includes(system))), ...(order.at ? Object.fromEntries(systems.map((system) => [system, order.at])) : {}) };
  const adds = order.unseen ? 0 : (fresh.length ? noticeFor(now, name, "breakIn", fresh.length) : 0) + (moved.length && ["control", "chaos"].includes(use) ? noticeFor(now, name, use, moved.length) : 0);
  const done = { ...holding({ ...one, at, claimed: one.claimed || order.claimed }, held), coming: one.coming.filter((each) => !fresh.includes(each.system)) };
  return stirred(now, net, was, done, date, adds, led).world.net;
};

// The record as it stands on a day, worked out from the day it was kept at: { net, happened }, `happened` in order, a row each:
//   { date, country, what, system }   what: "in" (a system is his), "caught", "held" (JAX holds it, as he said nothing), "taken", "lost him"
// A country that is no more stands still, and goes on if it ever comes back. `stop(row)`: no further than the day something happens that it is true
// of. `unseen`: for a skip, all of which he sees at once at its end. Nothing goes back, and nobody answers for him, in one that he was caught in, and
// where that day would have been in it too it is as long again from the end: "nothing is ever lost without the warning and its day having been shown".
// (A skip ends on the day he is caught, netStop, so this is for one whose own story, or an Action of his, had them on to him.)
// `player`: whose countries never catch him, by the name his records have. `step(net, date)`: told of each day that something he uses began or ended.
export const netOn = (world, date, { player = world?.person?.name || "", stop = null, unseen = false, step = null } = {}) => {
  const { orders = [], ...kept } = normalizeNet(world?.net), days = kept.on && isGameDate(date) ? diffGameDays(kept.on, date) : 0, happened = [];
  if (!(days > 0) && !orders.length) return { net: normalizeNet(world?.net), happened };
  let net = { ...kept, countries: joined(world, kept.countries), ...(days > 0 ? { on: date } : {}) }, left = orders;
  const names = new Map(), siphon = new Map(), fresh = new Set(), his = new Set(), led = net.countries.length || orders.length ? ledBy(world, player) : null;
  const met = () => { for (const { name } of net.countries) if (!names.has(name)) { names.set(name, countryNow(world, name)); siphon.set(name, new Map()); if (led(name)) his.add(name); } };
  // (Whoever an Action of his had catch him is fresh as well.)
  const carry = (today) => {
    const due = left.filter((order) => diffGameDays(order.date, today) >= 0);
    if (!due.length) return;
    left = left.filter((order) => !due.includes(order));
    for (const order of due) {
      const had = net.countries;
      net = carriedOut(world, net, order, today, led(countryNow(world, order.country)));
      for (const one of net.countries) if (one.caught && one.caught.since === today && !had.find((old) => old.name === one.name)?.caught) { happened.push({ date: today, country: countryNow(world, one.name), what: "caught", system: one.caught.system }); if (unseen) fresh.add(one.name); }
    }
    met();
    step?.(net, today);
  };
  met();
  carry(kept.on);
  for (let n = 1; n <= days; n += 1) {
    const today = addGameDays(kept.on, n);
    let ended = false;
    // (With nothing on its way, nothing noticed and nothing running, every day left is the same.)
    if (!left.length && net.countries.every((one) => !names.get(one.name) || (!one.coming.length && !one.notice && !one.caught && !Object.values(one.held).includes("siphon")))) break;
    for (let at = 0; at < net.countries.length; at += 1) {
      const name = names.get(net.countries[at].name), tell = (what, system = "") => happened.push({ date: today, country: name, what, system });
      let one = net.countries[at];
      if (!name) continue;
      // (Counted before today's arrivals: a system that is his today is put to nothing yet.)
      const runs = siphoned(one), known = siphon.get(one.name), key = runs.join();
      if (!known.has(key)) known.set(key, runs.length ? siphonsAdd(world, one.name, runs) / MONTH : 0);
      const heard = SECRETS.from.filter((system) => one.held[system] === "siphon").length;
      if (heard) one = { ...one, secrets: { used: 0, ...one.secrets, days: (one.secrets?.days || 0) + heard } };
      const come = one.coming.filter((each) => diffGameDays(each.done, today) >= 0);
      if (come.length) {
        one = { ...one, held: { ...one.held, ...Object.fromEntries(come.map((each) => [each.system, ""])) }, coming: one.coming.filter((each) => !come.includes(each)) };
        for (const each of come) tell("in", each.system);
      }
      one = { ...one, notice: within(one.notice + known.get(key) - NOTICE.fallsAMonth / MONTH) };
      if (one.caught && (one.notice < CAUGHT.lost || his.has(one.name))) { one = { ...one, caught: null }; tell("lost him"); }
      else if (one.caught && !one.caught.how && !fresh.has(one.name) && diffGameDays(one.caught.on, today) >= 0) {
        const { system } = one.caught;
        if (serversOf(world, net).free >= BUSY.holding) { one = { ...one, caught: { ...one.caught, how: "hold" } }; tell("held", system); }
        else { one = satisfied(one); tell("taken", system); ended = true; }
      } else if (!one.caught && !his.has(one.name) && one.notice >= CAUGHT.at) { one = caughtOn(one, today); if (one.caught) { tell("caught", one.caught.system); if (unseen) fresh.add(one.name); } }
      net = { ...net, countries: net.countries.map((other, index) => (index === at ? one : other)) };
    }
    if (ended) step?.(net, today);
    carry(today);
    if (stop && happened.some(stop)) return { net: { ...net, on: today }, happened };
  }
  if (fresh.size) net = { ...net, countries: net.countries.map((one) => (fresh.has(one.name) && one.caught && diffGameDays(one.caught.on, date) >= 0 ? { ...one, caught: { ...one.caught, on: addGameDays(date, CAUGHT.days) } } : one)) };
  return { net: { ...net, countries: net.countries.filter(going), ...(left.length ? { orders: left } : {}) }, happened };
};
// A skip's days: { world, happened }. A game with nothing on the Net is left as it is. (`player`: whose countries they are, that never catch him.)
export const settleNet = (world, player, from, to, { unseen = false } = {}) => {
  if (!hasNet(world) || !isGameDate(from) || !isGameDate(to) || !(diffGameDays(from, to) > 0 || normalizeNet(world.net).orders)) return { world, happened: [] };
  // (A record that never had its day stands at the skip's first.)
  const { net, happened } = netOn(normalizeNet(world.net).on ? world : { ...world, net: { ...world.net, on: from } }, to, { player, unseen });
  return { world: { ...world, net }, happened };
};
// The day a skip from `from` stops, as a country catches him on it and he is to have his answer ("a long skip stops on the day a country catches him":
// HazePURPLEx, 2026-12-26 17:06): { date, country }, or null. With no `to`, as far on as anybody skips.
const AS_FAR = 1100;
export const netStop = (world, { from = "", to = "", player = "" } = {}) => {
  if (!hasNet(world) || !isGameDate(from)) return null;
  // (Only a siphon adds to Notice by the day, and none is begun in a skip: where none outruns the fall there is nothing to work out.)
  const kept = normalizeNet(world.net), rises = kept.countries.some((one) => siphonsAdd(world, one.name, siphoned(one)) > NOTICE.fallsAMonth);
  if (!rises) return null;
  const his = (row) => row.what === "caught" && diffGameDays(from, row.date) > 0;
  const row = netOn(kept.on ? world : { ...world, net: { ...world.net, on: from } }, to || addGameDays(from, AS_FAR), { player, stop: his }).happened.find(his);
  return row ? { date: row.date, country: row.country } : null;
};

// --- A press: { world } or { world, problem } ---------------------------------------------------------------------------------------------
// The record as it is today, for a press to change.
const asOf = (world, date, player = "") => { const net = normalizeNet(world?.net); return net.on ? netOn(world, date, { player }).net : { ...net, on: date }; };
const put = (world, net) => ({ world: { ...world, net } });
// A country with something done there: its Notice, and whether that is what gives him away; if he was quiet, they are after him again.
const stirred = (world, net, was, one, date, adds, led) => {
  const next = { ...one, notice: within(one.notice + adds) };
  const done = led ? { ...next, caught: null } : next.caught ? (next.caught.how === "quiet" ? caughtOn({ ...next, caught: null }, date) : next) : next.notice >= CAUGHT.at ? caughtOn(next, date) : next;
  return put(world, { ...net, countries: was ? net.countries.map((each) => (each === was ? done : each)) : [...net.countries, done] });
};
const asked = (systems) => { const names = [systems].flat(); return SYSTEMS.filter((system) => names.includes(system)); };

// A data centre standing on the map. (What he pays for it is his money's.)
export const withSite = (world, { name = "", town = "", country = "", lng = null, lat = null } = {}, { date, player = "" }) => {
  const net = asOf(world, date, player);
  let turn = 1;
  while (net.sites.some((one) => one.id === `site-${turn}`)) turn += 1;
  const next = normalizeNet({ ...net, sites: [...net.sites, { id: `site-${turn}`, name, town, country, lng, lat, since: date }] });
  return next.sites.length > net.sites.length ? put(world, next) : { world, problem: "Choose where it stands." };
};
// Which of his AIs are on the Net, JAX (KEEPER) among them.
export const withAisOnNet = (world, ids, { date, player = "" }) => {
  const { keeperOff, ...net } = asOf(world, date, player), asked = list(ids), named = netAis(world).some((ai) => ai.id === KEEPER);
  return put(world, { ...net, ais: aisOf(world?.character).map((ai) => ai.id).filter((id) => asked.includes(id)), ...((named ? !asked.includes(KEEPER) : keeperOff) ? { keeperOff: true } : {}) });
};
// Into one system of a country, or several at once: each takes a server and the same days.
export const withBreakIn = (world, { country = "", systems = [], neighbours = [] } = {}, { date, player = "" }) => {
  const net = asOf(world, date, player), next = { ...world, net }, name = countryNow(world, clean(country)), was = rowOf(world, net, name), one = was || { name, held: {}, coming: [], notice: 0, caught: null };
  const into = asked(systems).filter((system) => !has(one, system) && !one.coming.some((each) => each.system === system)), days = daysFor(next, name, neighbours), { free } = serversOf(world, net);
  if (!name) return { world, problem: "Choose a country." };
  if (!into.length) return { world, problem: "It is yours, or on its way to be." };
  if (days === null) return { world, problem: "Put one of your AIs on the Net first." };
  if (free < into.length * BUSY.coming) return { world, problem: "You need more servers." };
  const done = addGameDays(date, days);
  return { ...stirred(next, net, was, { ...one, coming: [...one.coming, ...into.map((system) => ({ system, from: date, done }))] }, date, noticeFor(next, name, "breakIn", into.length), leadsIt(world, player, name)), days, done };
};
// What he holds put to a use, or to none (""): one system, or several at once. One that is put to it already adds nothing.
// `at`: the names it is pointed at from now on (kept.js); left out, it stays pointed at what it was while the use is the same.
export const withUse = (world, { country = "", systems = [], use = "", at = null } = {}, { date, player = "" }) => {
  const net = asOf(world, date, player), next = { ...world, net }, one = rowOf(world, net, country), moved = one ? asked(systems).filter((system) => has(one, system) && one.held[system] !== use) : [];
  if (use && !USES.includes(use)) return { world, problem: "Choose what to do with it." };
  if (!one || !asked(systems).some((system) => has(one, system))) return { world, problem: "You don't hold that." };
  const used = one ? asked(systems).filter((system) => has(one, system)) : [], kept = Object.fromEntries(Object.entries(one?.at || {}).filter(([system]) => !moved.includes(system)));
  const changed = holding({ ...one, at: { ...kept, ...(at ? Object.fromEntries(used.map((system) => [system, at])) : {}) } }, { ...one.held, ...Object.fromEntries(moved.map((system) => [system, use])) });
  if (!moved.length) return at && JSON.stringify(changed.at) !== JSON.stringify(one.at) ? put(world, { ...net, countries: net.countries.map((each) => (each === one ? changed : each)) }) : { world };
  // (Ending a use stirs nobody. A siphon's Notice comes by the day.)
  return use ? stirred(next, net, one, changed, date, use === "siphon" ? 0 : noticeFor(next, one.name, use, moved.length), leadsIt(world, player, one.name)) : put(world, { ...net, countries: net.countries.map((each) => (each === one ? changed : each)) });
};
// His answer to a country that has caught him: "hold", "quiet" or "let go".
export const withAnswer = (world, { country = "", answer = "" } = {}, { date, player = "" }) => {
  const net = asOf(world, date, player), one = rowOf(world, net, country), as = (next) => put(world, { ...net, countries: net.countries.map((each) => (each === one ? next : each)).filter(going) });
  if (!one?.caught) return { world, problem: "They aren't after you there." };
  if (answer === "hold" && one.caught.how === "hold") return { world };
  if (answer === "hold" && serversOf(world, net).free < BUSY.holding) return { world, problem: `You need ${BUSY.holding} servers free.` };
  const done = answered(one, answer);
  return done ? as(done) : { world, problem: "Choose what to do." };
};
