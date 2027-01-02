/*! Open Historia — firms he can buy, with the people who work in them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "A firm you buy comes with its people, its places and its share of the trade, and you run it like your own. In bad times firms are cheap:
// half price when a country's growth is under 25" (docs/integration/business-rework/plan.md, step 3; HazePURPLEx said yes to it).
//
// In every country there is a small one, a middling one and a large one for sale in each trade, always the same three until he buys one, and
// then another comes up. Each is a company like any other of his (ventures.js): so many places or clients, so many staff, a manager who stays,
// and a price that is what the game says such a company is worth. A listed one he takes over (enterprise.js) is made the same way, from its
// own sales and earnings.
//
//   firmsFor(world, { country, kind })               [{ size, venture, price, makes, cheap }]
//   withFirmBought(world, player, order, { date })   { world, venture, cost, note } or { world, problem }
//   fileFirmLines(world, reply, …)                   his Advisor's "[VENTURE] buy | kind: gym | in: Germany | size: large | owner: …"
//
// Every size is a first guess. No chance in it: the same firm for the same country, trade and size. Pure.
import { mostOf } from "./rules/numbers.js";
import { businessOwner, fortuneOf, normalizeCharacter, companyAccountOf, withMoneyOut } from "./character.js";
import { sumsOf } from "./countrySums.js";
import { addGameDays } from "./gameDates.js";
import { isHisOrder } from "./hisActionLines.js";
import { SECTORS } from "./marketRegistry.js";
import { taggedLine } from "./recordLine.js";
import { citiesIn, provinceTable } from "./regions/provinces.js";
import { realCountry } from "./regions/real.js";
import { countryNamed, whereSaid } from "./regions/whereSaid.js";
import { industryHold } from "./industry.js";
import { STANDINGS, landOf, peopleOf, shareIn, standingOf, tradeKey, tradeOf } from "./ventureAbroad.js";
import { USUAL_TIERS, withPaid } from "./ventureTiers.js";
import { GROWING_STAGES, VENTURES_MOST, VENTURE_KINDS, WORTH_YEARS, businessTrade, isClientWork, isPlace, kindOf, monthlyIncome, normalizeVentures, ownerOf, payerOf, readVentureLines, staffNeeded, streetOf, usualOf, venturesOwners, withVenture } from "./ventures.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
const slug = (value) => fold(value).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
const hash = (text) => { let h = 7; for (const c of String(text)) h = (Math.imul(h, 31) + c.codePointAt(0)) >>> 0; h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; };
const unit = (text) => (hash(text) % 10000) / 10000;
const between = (value, least, most) => Math.min(most, Math.max(least, value));
export const three = (value) => (value > 0 ? Number(value.toPrecision(3)) : 0);

// --- The trades there are, and the three sizes ----------------------------------------------------------------------------------
// What a firm in each is called, after the town it began in: "Leeds Coffee", "Lyon Hotels". Makers and suppliers are of a listed sector.
const CALLED = Object.freeze({ cafe: "Coffee", restaurant: "Kitchens", bar: "Taverns", nightclub: "Nights", gym: "Gyms", salon: "Barbers", hotel: "Hotels", store: "Stores", consultancy: "Partners", agency: "Creative", studio: "Software", practice: "Legal", security: "Security", construction: "Builders", trades: "Services", shop: "Direct", app: "Mobile", game: "Games" });
const MAKERS = Object.freeze({ food: "Farms", logistics: "Freight", energy: "Energy", pharma: "Pharma", robotics: "Machines", semiconductors: "Chips", telecoms: "Telecom", aerospace: "Air", media: "Media", banking: "Finance", property: "Estates" });
export const TRADES = Object.freeze([...Object.keys(CALLED).map((key) => ({ key, label: VENTURE_KINDS[key].label, group: isPlace({ kind: key }) ? "Places" : isClientWork({ kind: key }) ? "Client work" : "Online and media" })), ...Object.keys(MAKERS).map((key) => ({ key, label: SECTORS.find((one) => one.key === key).label, group: "Makers and suppliers" }))]);
export const FIRM_SIZES = Object.freeze({ small: 0.0012, medium: 0.03, large: 0.12 });
// A trade as somebody says it: one of the kinds, or a sector by its key or its label. "" for neither.
export const tradeSaid = (value) => { const kind = kindOf(value); return Object.hasOwn(CALLED, kind) ? kind : TRADES.find((one) => one.key === fold(value) || fold(one.label) === fold(value))?.key || ""; };

// --- A company with everything it has -------------------------------------------------------------------------------------------
const YEAR = 12, OPEN_YEARS = 3; // (going for years already: worth all of what it makes)
const PAY_PART = 0.28, MARKETING = 0.1, SECTOR_SALES = 2.7e9, WAGE = 32000;
const ofRecord = (raw) => normalizeVentures({ ventures: [raw] }).ventures[0];
export const makesAYear = (venture) => (monthlyIncome(venture) - venture.costs) * YEAR;
const going = (venture, date) => ofRecord({ stage: "growing", momentum: "steady", auto: true, crowd: true, releases: [], history: [], ...venture, ...(date ? { bought: date, updated: date, started: addGameDays(date, -365 * OPEN_YEARS) } : {}) });
// The marketing its manager would choose at what it takes a year (ventures.js managed).
const marketingFor = (sales) => (sales * 0.1 >= 300 * 52 ? "standard" : sales * 0.1 >= 100 * 52 ? "light" : "none");
// One of a sector, by what it sells and earns a year: a maker, a carrier, a bank. Its people stay however few its orders need. It has nearly
// all the customers it can reach as it is: its price is for what it makes, not for what it might.
const ROOM = 1.15;
const maker = ({ sector, sales, margin, customers, ...venture }, date) => {
  const price = sales / (customers * 52), staff = Math.max(3, Math.round((sales * PAY_PART) / WAGE)), made = Math.max(0, Math.min(0.4, 1 - PAY_PART - MARKETING - margin - 0.02));
  const raw = { ...venture, kind: "business", platform: SECTORS.find((one) => one.key === sector)?.label || "", audience: customers, market: Math.ceil(customers * ROOM), orders: 1, price, unitCost: price * made, staff, staffOrder: staff, wage: WAGE, autoMarketing: marketingFor(sales) };
  const whole = going(raw, date);
  return going({ ...raw, costs: Math.max(0, (makesAYear(whole) - sales * margin) / YEAR) }, date);
};
// A listed company as one of his to run (enterprise.js): the shops of a retailer, or a maker of its sector.
export const listedAsVenture = ({ name, sector, revenue, margin, location, owner }, id, date) => {
  const where = whereSaid(location) || { country: "", place: "" }, base = { id, name, owner, ...where, quality: 70 };
  if (sector !== "retail") return maker({ ...base, sector, sales: revenue, margin, customers: Math.max(20, Math.round((revenue / SECTOR_SALES) * tradeOf("business", where.country || "United Kingdom"))) }, date);
  const kind = VENTURE_KINDS.store, usual = kind.usual, visits = kind.holds * usual.orders * 52, sites = Math.round(between(revenue / (visits * usual.price), 1, kind.most)), price = revenue / (sites * visits);
  const raw = { ...base, kind: "store", ...usualOf("store"), sites, audience: sites * kind.holds, staff: sites * kind.siteStaff, price, unitCost: (usual.unitCost / usual.price) * price, autoMarketing: "standard", quality: between(Math.ceil((50 * price) / usual.price), 70, 100) };
  return going({ ...raw, costs: Math.max(0, (makesAYear(going(raw, date)) - revenue * margin) / YEAR) }, date);
};

// Where it began: one of the country's towns, a bigger one for a bigger firm.
const townOf = (country, size, seed) => {
  // (The country itself, not its islands on the other side of the world.)
  const real = realCountry(country)?.provinces, towns = provinceTable().filter((one) => one.from === country && (!real || real[one.name])).flatMap((one) => citiesIn(one.id).slice(0, 3).map((town) => ({ ...town, place: one.name }))).sort((a, b) => (b.people || 0) - (a.people || 0));
  const from = { small: [0, 40], medium: [0, 12], large: [0, 4] }[size], some = towns.slice(...from);
  if (some.length) return some[Math.floor(unit(`${seed}|town`) * some.length)];
  const first = provinceTable().find((one) => one.from === country);
  return first ? { name: first.name, place: first.name } : { name: country, place: "" };
};
// As its manager would run it, with marketing it can afford (ventures.js managed), and never one that loses money: a little more asked, for
// the trades where that is needed.
const LEAST_MARGIN = 0.05;
export const paying = (raw, date) => {
  const run = (one) => going({ ...one, autoMarketing: marketingFor(businessTrade(going(one, date), 30).revenue * YEAR) }, date);
  let venture = run(raw);
  for (let turn = 0; turn < 30; turn += 1) {
    const short = LEAST_MARGIN * businessTrade(venture, 30).revenue * YEAR - makesAYear(venture);
    if (short <= 0) break;
    const asks = raw.price ? "price" : raw.subscription ? "subscription" : "rate";
    raw = { ...raw, [asks]: (raw[asks] ?? VENTURE_KINDS[raw.kind].rate) * 1.05 };
    venture = run(raw);
  }
  return venture;
};
const firmOf = ({ country, trade, size, turn }, date) => {
  const seed = `${country}|${trade}|${size}|${turn}`, town = townOf(country, size, seed), part = FIRM_SIZES[size] * (0.7 + 0.6 * unit(`${seed}|size`));
  const base = { id: `firm-${slug(country)}-${trade}-${size}-${turn}`.slice(0, 60), name: `${town.name} ${CALLED[trade] || MAKERS[trade]}`, country, place: town.place, quality: 50 + Math.round(30 * unit(`${seed}|good`)) };
  if (Object.hasOwn(MAKERS, trade)) {
    const all = tradeOf("business", country), sector = SECTORS.find((one) => one.key === trade);
    return maker({ ...base, sector: trade, customers: Math.max(5, Math.round(all * part)), sales: SECTOR_SALES * (all / VENTURE_KINDS.business.reach) * part, margin: sector.margin * (0.7 + 0.6 * unit(`${seed}|margin`)) }, date);
  }
  const kind = VENTURE_KINDS[trade], all = tradeOf(trade, country), market = Math.max(kind.holds || 1, all), usual = usualOf(trade), asks = 0.94 + 0.16 * unit(`${seed}|asks`), raw = { ...base, kind: trade, ...usual, ...(usual.price ? { price: usual.price * asks } : usual.subscription ? { subscription: usual.subscription * asks } : {}) };
  if (kind.type === "place") { const sites = Math.max(1, Math.min(kind.most, Math.round((all * part) / kind.holds))); return paying({ ...raw, sites, audience: sites * kind.holds, staff: sites * kind.siteStaff, market }, date); }
  const customers = Math.max(1, Math.min(kind.reach, Math.round(all * part)));
  // (An app or a game, for one of his that has rivals: paid as they usually are, with the people it can pay.)
  if (["app", "game"].includes(trade)) { const users = Math.max(customers, Math.min(all, 30000)), online = { ...raw, audience: users, market: Math.ceil(users * ROOM), ...(trade === "app" ? { tiers: USUAL_TIERS.map((tier) => ({ ...tier })) } : {}) }; return paying({ ...online, staff: Math.max(1, staffNeeded(going(online, date))) }, date); }
  return paying({ ...raw, audience: customers, staff: kind.type === "client" ? Math.max(1, Math.ceil(customers / kind.perStaff)) : Math.max(1, Math.ceil(customers / (kind.perStaff || customers))), market: kind.type ? market : Math.ceil(customers * ROOM) }, date);
};

// --- What is for sale, and what it costs ----------------------------------------------------------------------------------------
// Bad times: a country whose growth is this low sells its firms at half what they are worth.
export const BAD_TIMES = 25, BARGAIN = 0.5;
export const badTimes = (world, country) => { const growth = sumsOf(world, country)?.now?.growth; return Number.isFinite(growth) && growth < BAD_TIMES; };
const LEAST_PART = 0.25; // (one that hardly pays still costs a quarter of what it sells in a year)
export const priceOf = (venture) => three(Math.max(makesAYear(venture) * WORTH_YEARS, businessTrade(venture, 30).revenue * YEAR * LEAST_PART));
// His businesses put in order once for as long as the save has them so: every card of his asks what is for sale. (Only ever read.)
const orders = new WeakMap();
const recordOf = (world) => { const raw = world?.ventures; if (!raw || typeof raw !== "object") return normalizeVentures(raw); if (!orders.has(raw)) orders.set(raw, normalizeVentures(raw)); return orders.get(raw); };
export const firmsFor = (world, { country: said, trade: wanted, date = "" }) => {
  const country = countryNamed(said), trade = tradeSaid(wanted), record = recordOf(world), home = clean(world?.person?.home), cheap = badTimes(world, country);
  if (!country || !trade || !peopleOf(country)) return [];
  const had = new Set(record.ventures.map((one) => one.id)), names = new Set(record.ventures.map((one) => fold(one.name)));
  return Object.keys(FIRM_SIZES).flatMap((size) => {
    let turn = 1, venture = firmOf({ country, trade, size, turn }, date);
    while (turn < 40 && (had.has(venture.id) || names.has(fold(venture.name)))) { turn += 1; venture = firmOf({ country, trade, size, turn }, date); }
    // (Nobody is left to buy once the whole trade is his.)
    if (shareIn(record, { ...venture, audience: 0 }, home) >= 0.98) return [];
    names.add(fold(venture.name));
    return [{ size, venture, price: three(priceOf(venture) * (cheap ? BARGAIN : 1)), makes: makesAYear(venture) / YEAR, cheap }];
  });
};

// --- Buying one -------------------------------------------------------------------------------------------------------------------
const pounds = (value) => `£${Math.round(value).toLocaleString("en-GB")}`;
// `order`: { country, trade, size, owner } — `owner`, a company of his with an account or an identity, pays and has it; "him": he does himself. With nobody
// named, it is whoever he is out as: the identity he wears, or himself (character.js businessOwner).
// Where `owner` is instead one of his own businesses in that very trade and country, the firm is bought by whoever owns that one and becomes
// part of it (joined, below).
// `his`: an Action of his said so. It is his whatever he can pay, and nothing he hasn't got is taken.
export const withFirmBought = (world, player, { country: said, trade, size = "medium", owner: named = "" } = {}, { date = "", his = false } = {}) => {
  const owner = businessOwner(world?.character, named);
  const where = whereSaid(said) || (clean(said) ? null : { country: clean(world?.person?.home) }), wanted = tradeSaid(trade), record = normalizeVentures(world?.ventures);
  if (!where?.country || !countryNamed(where.country)) return { world, problem: `No country called "${clean(said) || "?"}" is on the map, so nothing was bought.` };
  if (!wanted) return { world, problem: `"${clean(trade) || "?"}" isn't a trade with firms for sale, so nothing was bought.` };
  const firm = firmsFor(world, { country: where.country, trade: wanted, date }).find((one) => one.size === (Object.hasOwn(FIRM_SIZES, fold(size)) ? fold(size) : "medium"));
  if (!firm) return { world, problem: `There is nobody left to buy in that trade in ${where.country}: it's yours.` };
  if (record.ventures.length >= mostOf("m-ventures")) return { world, problem: `You have ${mostOf("m-ventures")} companies already, the most there can be. Close one first.` };
  const owners = venturesOwners(world, player), into = [...owners.him.slice(1), ...owners.identities, ...Object.keys(owners.held)].some((name) => fold(name) === fold(owner)) ? null : record.ventures.find((one) => fold(one.name) === fold(owner)) || null;
  const venture = { ...firm.venture, owner: clean(into ? into.owner : owner) }, payer = payerOf(venture, owners), sheet = normalizeCharacter(world?.character);
  const holds = payer.company ? companyAccountOf(sheet, payer.company)?.bank ?? 0 : payer.identity ? sheet.identities.find((one) => fold(one.name) === fold(payer.identity))?.fortune ?? 0 : fortuneOf(world, player);
  const known = Number.isFinite(holds) && holds !== null, short = known && holds < firm.price;
  if (short && !his) return { world, problem: `${firm.venture.name} costs ${pounds(firm.price)}, and ${payer.company || payer.identity || "you"} ${payer.company || payer.identity ? "has" : "have"} ${pounds(holds)}. Nothing was bought.` };
  const paid = short ? { world, paid: 0 } : withMoneyOut(world, player, { amount: firm.price, text: `Bought ${venture.name}`, date, company: payer.company || "", from: payer.identity || "" });
  const joins = into && joinsInto(world, into, venture), next = { ...paid.world, ventures: { ...(joins ? joined(record, into, venture) : withVenture(record, venture)), ...(record.books ? { books: record.books } : {}) } };
  return { world: next, venture, cost: paid.paid || 0, note: `Bought ${venture.name}, ${where.country}: ${(Number(venture.staff) || 0).toLocaleString("en-GB")} people${isPlace(venture) ? `, ${venture.sites.toLocaleString("en-GB")} place${venture.sites === 1 ? "" : "s"}` : ""}${paid.paid ? `, for ${pounds(paid.paid)}` : ""}${joins ? `. It is ${into.name} now` : ""}` };
};

// --- Buying out a rival -----------------------------------------------------------------------------------------------------------
// A business of his that is full, or has most of its country, grew by nothing he could see to do. Those in its way are for sale: the
// biggest he can pay for in its own trade and country, and what it would make of him there ("Two of his in the one trade there count
// together"). Bought from his business's own card, it takes his name over the door: its places, its people and its customers are his
// business's from that day. A maker or a carrier stays a company of its own beside his.
const JOINING = new Set(["shop", "app", "game"]);
export const tradeOfHis = (venture) => (Object.hasOwn(CALLED, venture?.kind) ? venture.kind : venture?.kind === "business" ? tradeSaid(venture.platform) : "");
export const joinsInto = (world, his, firm) => tradeOfHis(his) === firm.kind && (Boolean(VENTURE_KINDS[his.kind].type) || JOINING.has(his.kind)) && fold(countryNamed(landOf(his, world?.person?.home))) === fold(firm.country)
  && (!isPlace(his) || his.sites + firm.sites <= VENTURE_KINDS[his.kind].most);
const joined = (record, his, firm) => {
  const all = his.audience + firm.audience, by = (a, b) => (all > 0 ? (a * his.audience + b * firm.audience) / all : a), staff = (Number(his.staff) || 0) + (Number(firm.staff) || 0);
  const next = { ...his, audience: all, staff, quality: Math.round(by(his.quality, firm.quality)), costs: his.costs + firm.costs, momentum: "rising", ...(his.stage === "launched" ? { stage: "growing" } : {}),
    ...(isPlace(his) ? { sites: his.sites + firm.sites, ...(his.street ? { street: (his.sites * streetOf(his) + firm.sites * streetOf(firm)) / (his.sites + firm.sites) } : {}), siteRent: (his.sites * his.siteRent + firm.sites * firm.siteRent) / (his.sites + firm.sites) } : {}),
    ...(his.market > 0 ? { market: his.market + firm.audience } : {}),
    // (Those who paid there pay here, where his has people who don't.)
    ...(his.tiers?.length && his.tiers[0].price === 0 ? { tiers: withPaid(his.tiers, { paying: by(his.paying, firm.paying) }) } : {}) };
  return normalizeVentures({ ...record, ventures: record.ventures.map((one) => (one.id === his.id ? next : one)) });
};
// { size, venture, price, makes, cheap, now, then, hold, joins, short } — `now` and `then`: where he stands in the trade there without it and
// with it (ventureAbroad.js STANDINGS); `hold`: how much more they would need him for (industry.js); `short`: what he hasn't got of the price.
export const rivalOf = (world, player, saved, { date = "" } = {}) => {
  const record = recordOf(world), his = record.ventures.find((one) => one.id === saved?.id), trade = tradeOfHis(his), home = clean(world?.person?.home), owners = venturesOwners(world, player);
  const country = his && countryNamed(landOf(his, home));
  if (!his || !trade || !country || !GROWING_STAGES.includes(his.stage) || ownerOf(his, owners) === "other") return null;
  const payer = payerOf(his, owners), sheet = normalizeCharacter(world?.character);
  const holds = payer.company ? companyAccountOf(sheet, payer.company)?.bank ?? 0 : payer.identity ? sheet.identities.find((one) => fold(one.name) === fold(payer.identity))?.fortune ?? 0 : fortuneOf(world, player), known = Number.isFinite(holds) && holds !== null;
  const firms = firmsFor(world, { country, trade, date }).sort((a, b) => a.price - b.price), firm = firms.filter((one) => !known || one.price <= holds).at(-1) || firms[0];
  if (!firm) return null;
  // (Only his in this trade, and those that supply them: nothing else of his changes by it, and there may be sixty.)
  const trades = record.ventures.filter((one) => tradeKey(one) === tradeKey(his)), beside = new Set(trades.flatMap((one) => [one.id, one.branchOf, ...list(one.suppliedBy)])), near = { ventures: record.ventures.filter((one) => beside.has(one.id)) };
  const after = { ventures: [...near.ventures, firm.venture] }, held = (all) => industryHold(all, country, home).reduce((sum, one) => sum + one.worth, 0);
  return { ...firm, country, now: standingOf(near, his, home), then: standingOf(after, his, home), hold: Math.max(0, held(after) - held(near)), joins: joinsInto(world, his, firm.venture), short: known ? Math.max(0, firm.price - holds) : 0, payer: payer.company || payer.identity || "" };
};
export const standingWord = (at) => STANDINGS[at]?.[1] || "";

// --- By a line ----------------------------------------------------------------------------------------------------------------------
const isBuy = ({ op }) => op === "buy";
const orderOf = ({ fields }) => ({ country: fields.country, trade: fields.kind, size: fields.size, owner: fields.owner });
// His Advisor's reply: its buying lines carried out and taken out, every other venture line left for ventures.js.
const TAGGED = taggedLine("VENTURES?");
export const fileFirmLines = (world, reply, { date = "", player = "" } = {}) => {
  const text = String(reply ?? "").replace(/\r/g, ""), notes = [];
  if (!readVentureLines(text).some(isBuy)) return { world, changed: false, notes, reply: text };
  let next = world;
  const kept = text.split("\n").filter((line) => {
    const op = TAGGED.test(line) ? readVentureLines(line).find(isBuy) : null;
    if (!op) return true;
    const done = withFirmBought(next, player, orderOf(op), { date });
    next = done.world;
    notes.push(done.problem || done.note);
    return false;
  });
  return { world: next, changed: next !== world, notes, reply: kept.join("\n").replace(/\n{3,}/g, "\n\n").trim() };
};
// A skip's lines: only what an Action of his bought.
export const settleFirmsBought = (world, player, lines, { date = "", orders = [] } = {}) => readVentureLines(list(lines).map(String).join("\n"), { tagged: false }).filter((op) => isBuy(op) && isHisOrder(op.fields.action, orders))
  .reduce((state, op) => { const done = withFirmBought(state.world, player, orderOf(op), { date, his: true }); return { world: done.world, notes: [...state.notes, done.problem || done.note] }; }, { world, notes: [] });
