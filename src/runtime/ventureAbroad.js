/*! Open Historia — his companies in other countries © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Can your companies open in other countries, each as its own market? Yes. It's what lets them keep growing" (docs/integration/
// business-rework/plan.md, step 1, which HazePURPLEx said yes to; built with the map that shows them, 2026-12-23).
//
// A company abroad is a company of its own kind there, run by a manager who was sent, so its sums are every other's (ventures.js). What is
// its own is `country`, `place` (a province of it) and `branchOf`, the one it came from. He says "open in Germany" to his Advisor or presses
// it on the company's card (`openIn`, on the one at home); at the next count it is paid for and opens. Each country has only so many
// customers, by how many people it has and what they earn (tradeOf), and how much of them it has is told in five words (standingOf).
//
// Pure. Nothing here knows how a day's money is worked out, and nothing in ventures.js knows this file.
import { mostOf } from "./rules/numbers.js";
import { COUNTRY_FACTS } from "./regions/countryFacts.js";
import { placeNamed, provinceTable } from "./regions/provinces.js";
import { realCountry } from "./regions/real.js";
import { countriesOfMap, countryNamed, whereSaid } from "./regions/whereSaid.js";
import { GROWING_STAGES, VENTURE_KINDS, isClientWork, isPlace, normalizeVentures } from "./ventures.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase().replace(/^the /, "");
const slug = (value) => fold(value).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 40);
const BRITAIN = "United Kingdom";
export const peopleOf = (country) => countriesOfMap().get(country) || 0;
// Which province it opens in where he named none: the capital's, or the one with most people.
const firstPlace = (country) => realCountry(country)?.capital || provinceTable().filter((one) => one.from === country).sort((a, b) => b.people - a.people)[0]?.name || "";
export const provinceOfBranch = (venture) => { const country = clean(venture?.country); return country ? placeNamed(clean(venture.place), country)?.id || (firstPlace(country) ? `${country}|${firstPlace(country)}` : "") : ""; };

// The country a company trades in: its own, or his home.
export const landOf = (venture, home) => clean(venture?.country) || clean(home);
export const staffIn = (record, country, home) => list(record?.ventures).filter((venture) => venture?.stage !== "closed" && !venture?.aiRun && fold(landOf(venture, home)) === fold(country)).reduce((sum, venture) => sum + Math.max(0, Number(venture?.staff) || 0), 0);
// Whether a business of his is out and finding people in a country.
export const tradesIn = (record, country, home) => list(record?.ventures).some((venture) => GROWING_STAGES.includes(venture?.stage) && fold(landOf(venture, home)) === fold(country));
// Who works for him in each country but his home: { "<country>": how many }.
export const staffAbroad = (record, home) => Object.fromEntries([...new Set(list(record?.ventures).map((venture) => clean(venture?.country)).filter((country) => country && fold(country) !== fold(home)))].map((country) => [country, staffIn(record, country, home)]).filter(([, n]) => n > 0));

// --- How big a trade is there ---------------------------------------------------------------------------------------------------
// How many customers a kind of business could have in a country in all: what it could at home in Britain, by its people and what they earn.
const PER_HEAD = Object.freeze([0.25, 1.4]);
export const tradeOf = (kindName, country) => {
  const kind = VENTURE_KINDS[kindName], people = peopleOf(country);
  if (!kind || !people) return 0;
  const made = COUNTRY_FACTS[country]?.made, rich = Math.min(PER_HEAD[1], Math.max(PER_HEAD[0], Math.sqrt((made || 6000) / (COUNTRY_FACTS[BRITAIN]?.made || 41000))));
  const most = kind.type === "place" ? kind.most * kind.holds : kind.reach;
  return Math.max(1, Math.round((most * rich * people) / peopleOf(BRITAIN)));
};
export const STANDINGS = Object.freeze([[0, "new"], [0.005, "known"], [0.05, "big"], [0.2, "a leader"], [0.5, "a giant"]]);
// Two of his in the one trade there count together. (What one of no kind of its own is in, a maker or a supplier, is said by where it lives.)
export const tradeKey = (venture) => `${venture?.kind}|${venture?.kind === "business" ? fold(venture.platform) : ""}`;
export const shareIn = (record, venture, home) => {
  const land = countryNamed(landOf(venture, home)) || landOf(venture, home), all = tradeOf(venture?.kind, land), key = tradeKey(venture);
  if (!all) return 0;
  const his = list(record?.ventures).filter((one) => one?.id !== venture?.id && GROWING_STAGES.includes(one?.stage) && tradeKey(one) === key && fold(countryNamed(landOf(one, home)) || landOf(one, home)) === fold(land));
  return [venture, ...his].reduce((sum, one) => sum + (Number(one?.audience) || 0), 0) / all;
};
export const standingOf = (record, venture, home) => { const part = shareIn(record, venture, home); return STANDINGS.findLastIndex(([from]) => part >= from); };

// Those of a company: itself, and what came from it, the one with most customers first.
export const branchesOf = (record, venture) => list(record?.ventures).filter((one) => one.branchOf === venture?.id && one.stage !== "closed").sort((a, b) => b.audience - a.audience);
// "A giant in Britain, known in France, new in Germany": [{ word, country }], for the card to say.
export const whereItIs = (record, venture, home) => {
  const all = [venture, ...branchesOf(record, venture)].filter((one) => GROWING_STAGES.includes(one.stage));
  return all.map((one) => { const at = standingOf(record, one, home); return { word: STANDINGS[at][1], at, country: countryNamed(landOf(one, home)) || landOf(one, home) }; }).filter((one) => one.country && peopleOf(one.country)).sort((a, b) => b.at - a.at);
};

// --- Opening there --------------------------------------------------------------------------------------------------------------
export const openCostOf = (venture) => (isPlace(venture) ? VENTURE_KINDS[venture.kind].siteCost : 0);
// Whether a company can go to a country: out in the world, one of those that stay where they are put, and not there yet or on its way.
export const canOpenIn = (record, venture, country, home) => Boolean(venture) && GROWING_STAGES.includes(venture.stage) && !venture.branchOf && peopleOf(country) > 0 && fold(country) !== fold(countryNamed(landOf(venture, home)) || landOf(venture, home))
  && !branchesOf(record, venture).some((one) => fold(one.country) === fold(country)) && !list(venture.openIn).some((one) => fold(whereSaid(one)?.country) === fold(country));
// The countries it could open in, by how much trade there is.
export const countriesFor = (record, venture, home) => [...countriesOfMap().keys()].filter((country) => canOpenIn(record, venture, country, home)).map((country) => ({ country, trade: tradeOf(venture.kind, country) })).sort((a, b) => b.trade - a.trade || (a.country < b.country ? -1 : 1)).map(({ country }) => country);
const edited = (record, id, change) => { const v = normalizeVentures(record); return normalizeVentures({ ...v, ventures: v.ventures.map((one) => (one.id === id ? { ...one, ...change(one) } : one)) }); };
export const withOpenIn = (record, id, said) => edited(record, id, (one) => (list(one.openIn).length >= mostOf("m-openin") ? one : { openIn: [...list(one.openIn), clean(said)] }));
export const withoutOpenIn = (record, id, said) => edited(record, id, (one) => ({ openIn: list(one.openIn).filter((other) => fold(other) !== fold(said)) }));

// What goes with it from the one at home: what it is, whose it is, what it charges and what it pays.
const TAKES = ["kind", "platform", "about", "owner", "stake", "cash", "price", "cut", "orders", "sale", "unitCost", "subscription", "paying", "tiers", "rate", "wage", "siteRent", "marketing", "known"];
const LESS = 5, LEAST = 40; // a little less good than home as it opens, never poor
const branch = (record, parent, { country, place }, date) => {
  const kind = VENTURE_KINDS[parent.kind], best = parent.known === "best", id = `abroad-${slug(country)}-${parent.id}`.slice(0, 60), known = 1 + STANDINGS.findLastIndex(([from]) => (Number(parent.audience) || 0) / Math.max(1, tradeOf(parent.kind, BRITAIN)) >= from) + (best ? 1 : 0);
  const names = new Set(record.ventures.map((one) => fold(one.name))), wanted = clean(`${parent.name} ${country}`).slice(0, 78), name = names.has(fold(wanted)) ? `${wanted} 2` : wanted;
  // (A name people know already draws more on the first day, and one known as the best more again: it opens as good as home.)
  // (One he bought that has its part of its trade at home, a maker or a carrier, can have as large a part of it there, not all of it.)
  const part = parent.bought && parent.market > 0 && !kind.type ? Math.min(1, parent.market / Math.max(1, tradeOf(parent.kind, countryNamed(parent.country) || BRITAIN))) : 1;
  const first = Math.round((kind.seed || 1) * known), room = isPlace(parent) ? kind.holds : tradeOf(parent.kind, country) * part;
  return {
    ...Object.fromEntries(TAKES.filter((key) => parent[key] !== undefined).map((key) => [key, parent[key]])),
    id, name, country, place: place || firstPlace(country), branchOf: parent.id, started: date, stage: "launched", momentum: "rising", quality: Math.max(LEAST, (Number(parent.quality) || 50) - (best ? 0 : LESS)),
    auto: true, audience: Math.max(1, Math.min(room, first)), market: Math.max(1, Math.round(tradeOf(parent.kind, country) * part)), costs: 0, ...(isPlace(parent) || isClientWork(parent) ? { crowd: true } : {}), releases: [], history: [],
    ...(isPlace(parent) ? { sites: 1, staff: kind.siteStaff, openedOn: date } : isClientWork(parent) ? { staff: 1 } : parent.staff ? { staff: 1 } : {}),
  };
};
// A count's openings. `payer(venture)`: what the one who pays for it holds now, or null where nothing is ever taken; `most`: how many
// companies he may have. { ventures, notes, costs: [{ venture, name, amount }] }: the money is the caller's to take. One he cannot pay for
// yet waits.
export const settleAbroad = (record, date, { payer = () => null, home = "", most = Infinity, share = () => 1 } = {}) => {
  let v = normalizeVentures(record);
  const notes = [], costs = [], spent = new Map();
  // (One that isn't out itself yet keeps where it is to go, and goes once it is.)
  for (const parent of v.ventures.filter((one) => list(one.openIn).length && GROWING_STAGES.includes(one.stage))) {
    const waiting = [];
    for (const said of parent.openIn) {
      const where = whereSaid(said), now = v.ventures.find((one) => one.id === parent.id);
      if (!where || !canOpenIn(v, { ...now, openIn: [] }, where.country, home)) continue;
      const { held = null, key = "" } = payer(parent) || {}, cost = openCostOf(parent) * share(parent);
      if (v.ventures.length >= most || (held !== null && held - (spent.get(key) || 0) < cost)) { waiting.push(said); if (held !== null) notes.push(`${parent.name}: ${where.country} is waiting for the money to open`); continue; }
      const made = branch(v, parent, where, date);
      v = normalizeVentures({ ...v, ventures: [...v.ventures, made] });
      spent.set(key, (spent.get(key) || 0) + cost);
      if (cost > 0) costs.push({ venture: parent, name: made.name, amount: cost });
      notes.push(`${parent.name}: opened in ${where.country}, with a manager of its own`);
    }
    v = edited(v, parent.id, () => ({ openIn: waiting }));
  }
  return { ventures: v, notes, costs };
};
