/*! Open Historia — the player's ventures © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "If the player wants to create say a mobile game or a online youtube channel" (HazePURPLEx, 2026-12-13): his
// creative and online ventures, each with the audience it has built, kept by the game so it is never made up twice.
//
// world.ventures: { ventures: [{ id, name, kind, platform, stage, audience, quality, momentum, rate, costs, team,
//   notes, started, earned, idle, releases: [{ id, date, what, status: "planned" | "out", result }], history: [{ date,
//   audience, earned }] }] }
//
// The AI says what happens: the Advisor starts and edits them ([VENTURE] lines), and a time skip moves their audience,
// quality and momentum and says how each release did ("venture" lines among its characterUpdates). The sums are the
// game's: each skip it pays a venture's money into his Fortune from its audience at its kind's going rate, takes its
// costs out, and lets one nobody worked on fade. Pure, and runs in bare node.
import { lineBody, taggedLine, wordLine } from "./recordLine.js";
import { addGameDays, diffGameDays, isGameDate, normalizeGameDate } from "./gameDates.js";

// Each kind: its audience as counted, and what one of it is worth a month (the money a venture of that size really
// takes in: ads, sponsors, purchases, royalties), in the game's money.
export const VENTURE_KINDS = Object.freeze({
  youtube: { label: "YouTube channel", unit: "subscribers", rate: 0.02 },
  stream: { label: "Live stream", unit: "followers", rate: 0.02 },
  social: { label: "Social media account", unit: "followers", rate: 0.005 },
  podcast: { label: "Podcast", unit: "listeners", rate: 0.03 },
  music: { label: "Music", unit: "monthly listeners", rate: 0.005 },
  game: { label: "Mobile or video game", unit: "active players", rate: 0.05 },
  app: { label: "App", unit: "active users", rate: 0.04 },
  book: { label: "Book", unit: "sales a month", rate: 2 },
  newsletter: { label: "Newsletter or blog", unit: "subscribers", rate: 0.05 },
  shop: { label: "Online shop", unit: "customers a month", rate: 8 },
  // A business that sells to its customers order by order (a delivery app, a café, a service): its money is worked
  // out from its orders (businessMonth), not from a rate a head.
  business: { label: "Business", unit: "customers", rate: 0 },
  other: { label: "Other", unit: "audience", rate: 0 },
});
export const VENTURE_STAGES = Object.freeze(["idea", "building", "launched", "growing", "big", "fading", "closed"]);
// The stages that earn: out in the world.
export const EARNING_STAGES = Object.freeze(["launched", "growing", "big", "fading"]);
export const MOMENTUMS = Object.freeze(["rising", "steady", "falling"]);
export const VENTURES_MOST = Object.freeze({ ventures: 30, releases: 40, history: 24 });
// What a venture nobody worked on, released or wrote of in a period loses a month of it.
export const IDLE_FADE_A_MONTH = 0.03;

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 200) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 120).toLowerCase();
const dateOf = (value) => (isGameDate(oneLine(value, 20)) ? normalizeGameDate(oneLine(value, 20)) : "");
const cents = (value) => Math.round((Number(value) || 0) * 100) / 100;
const whole = (value) => Math.max(0, Math.round(Number(value) || 0));
const slug = (value) => fold(value).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 40);
const newId = (prefix) => `${prefix}-${globalThis.crypto?.randomUUID?.().slice(0, 8) || Math.random().toString(36).slice(2, 10)}`;

// A kind as the record names it: its key ("youtube") or its label ("YouTube channel"), exactly; nothing guessed from
// words (HazePURPLEx's rule: exact ids and names only). "" for anything else.
export const kindOf = (value) => {
  const said = fold(value);
  if (VENTURE_KINDS[said]) return said;
  return Object.keys(VENTURE_KINDS).find((key) => VENTURE_KINDS[key].label.toLowerCase() === said) || "";
};
const stageOf = (value) => (VENTURE_STAGES.includes(fold(value)) ? fold(value) : "");
const momentumOf = (value) => (MOMENTUMS.includes(fold(value)) ? fold(value) : "");
const numberOf = (value) => {
  const said = String(value ?? "").replace(/[,£$€\s]/g, "").toLowerCase();
  const match = said.match(/^([+-]?\d+(?:\.\d+)?)(k|m)?$/);
  if (!match) return null;
  return Number(match[1]) * (match[2] === "k" ? 1000 : match[2] === "m" ? 1000000 : 1);
};

const normalizeRelease = (raw) => {
  const what = oneLine(raw?.what ?? raw?.name, 160);
  if (!what) return null;
  return { id: oneLine(raw.id, 60) || `rel-${slug(what)}`, date: dateOf(raw.date), what, status: raw.status === "out" ? "out" : "planned", result: oneLine(raw.result, 240) };
};
const normalizeVenture = (raw) => {
  const name = oneLine(raw?.name, 80);
  if (!name) return null;
  const kind = kindOf(raw.kind) || "other";
  const rate = Number(raw.rate);
  return {
    id: oneLine(raw.id, 60) || `venture-${slug(name)}`,
    name,
    kind,
    platform: oneLine(raw.platform, 60),
    stage: stageOf(raw.stage) || "idea",
    audience: whole(raw.audience),
    quality: Math.min(100, whole(raw.quality ?? 50)),
    momentum: momentumOf(raw.momentum) || "steady",
    // Money a month for one of its audience, where the kind's going rate is not right for it.
    rate: Number.isFinite(rate) && rate >= 0 && String(raw.rate ?? "").trim() !== "" ? rate : null,
    costs: cents(Math.max(0, Number(raw.costs) || 0)),
    team: oneLine(raw.team, 200),
    notes: oneLine(raw.notes, 400),
    started: dateOf(raw.started),
    // What the last time skip paid in (after its costs), and how many periods in a row nothing was done on it.
    earned: cents(Number(raw.earned) || 0),
    idle: Math.max(0, Math.trunc(Number(raw.idle) || 0)),
    releases: list(raw.releases).map(normalizeRelease).filter(Boolean).slice(-VENTURES_MOST.releases),
    history: list(raw.history).map((row) => ({ date: dateOf(row?.date), audience: whole(row?.audience), earned: cents(Number(row?.earned) || 0) })).filter((row) => row.date).slice(-VENTURES_MOST.history),
    ...(kind === "business" ? tradeOf(raw) : {}),
  };
};
// A business's trade ("Yeah do 1 … automate it to actually work and pick up more users", HazePURPLEx, 2026-12-14):
// how often each customer orders a week, what an order is worth and how much of it he keeps, how many orders a week it
// can serve (0: no limit), how many customers it can reach where it is (0: no limit), the offer it runs and what each
// week of it costs him (flyers, free orders, discounts), and the company that owns it. `last`: what the last time skip came to.
const tradeOf = (raw) => {
  const market = whole(raw.market);
  const number = (value, fallback = 0) => (Number.isFinite(Number(value)) && String(value ?? "").trim() !== "" ? Number(value) : fallback);
  const promo = oneLine(raw.promo, 160);
  const last = raw.last && typeof raw.last === "object" ? raw.last : null;
  return {
    audience: market > 0 ? Math.min(whole(raw.audience), market) : whole(raw.audience),
    orders: Math.max(0, Math.round(number(raw.orders, 1) * 100) / 100),
    price: cents(Math.max(0, number(raw.price))),
    cut: Math.min(100, Math.max(0, number(raw.cut, 100))),
    capacity: whole(raw.capacity),
    market,
    promo,
    promoSpend: cents(Math.max(0, number(raw.promoSpend))),
    // A price to buy it once (0: nothing to buy, only orders), and what each sale or order costs him to make or deliver.
    sale: cents(Math.max(0, number(raw.sale))),
    unitCost: cents(Math.max(0, number(raw.unitCost))),
    owner: oneLine(raw.owner, 100),
    // Paid in cash ("if you become a criminal makes no sense to be paid into your bank account", HazePURPLEx,
    // 2026-12-14): its takings go into his wallet or its identity's, and its costs come out of it, never a bank.
    ...(raw.cash === true || /^(yes|true|cash|on)$/i.test(String(raw.cash ?? "").trim()) ? { cash: true } : {}),
    // His share of it in percent; null: by who owns it (all of it when it is his, his company's or one of his
    // identities', none when it is someone else's: ownerOf).
    stake: String(raw.stake ?? "").trim() === "" || !Number.isFinite(Number(raw.stake)) ? null : Math.min(100, Math.max(0, Number(raw.stake))),
    last: last ? { orders: whole(last.orders), sales: whole(last.sales), lost: whole(last.lost), revenue: cents(Number(last.revenue) || 0), spent: cents(Number(last.spent) || 0), short: cents(Number(last.short) || 0), days: whole(last.days), share: Math.min(100, Math.max(0, Number(last.share ?? 100))) } : null,
  };
};
export const normalizeVentures = (raw) => {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const seen = new Set();
  const ventures = [];
  for (const entry of list(source.ventures)) {
    const venture = normalizeVenture(entry);
    if (!venture || seen.has(fold(venture.name))) continue;
    seen.add(fold(venture.name));
    ventures.push(venture);
    if (ventures.length >= VENTURES_MOST.ventures) break;
  }
  return { ventures };
};
export const keepsVentures = (world) => normalizeVentures(world?.ventures).ventures.length > 0;
export const findVenture = (record, name) => {
  const wanted = fold(name);
  if (!wanted) return null;
  const all = normalizeVentures(record).ventures;
  return all.find((venture) => fold(venture.name) === wanted) || null;
};

// What one of its audience is worth a month, and what the venture takes in a month at its size now (before costs).
export const rateOf = (venture) => (venture.rate !== null && venture.rate !== undefined ? venture.rate : VENTURE_KINDS[venture.kind]?.rate ?? 0);
// A business's trade for a stretch of days at `customers`: the orders they would make, those it can serve, those lost
// for want of capacity, what the served ones bring him (his cut) and what its offer cost him over those days.
// `gained`: new customers over those days, each of whom buys it once at its price to buy (a game, a gadget, a book:
// "launching a product at cost / sales", HazePURPLEx, 2026-12-14). Sales are served before repeat orders where it can
// serve only so many; each sale or order costs him its cost to make. { orders, sales, lost, revenue, promo, making }.
export const businessTrade = (venture, days, customers = venture.audience, { gained = 0 } = {}) => {
  const weeks = Math.max(0, days) / 7;
  const limit = venture.capacity > 0 ? venture.capacity * weeks : Infinity;
  const wantedSales = venture.sale > 0 ? Math.max(0, gained) : 0;
  const sales = Math.min(wantedSales, limit);
  const wanted = Math.max(0, customers) * (venture.orders ?? 1) * weeks;
  const served = Math.min(wanted, Math.max(0, limit - sales));
  return {
    orders: Math.round(served),
    sales: Math.round(sales),
    lost: Math.round(wanted - served + wantedSales - sales),
    revenue: cents((served * (venture.price || 0) + sales * (venture.sale || 0)) * ((venture.cut ?? 100) / 100)),
    promo: cents((venture.promoSpend || 0) * weeks),
    making: cents((served + sales) * (venture.unitCost || 0)),
  };
};
// Who owns a business ("if the player's partner / wife owns a business; can it be run under other identities",
// HazePURPLEx, 2026-12-14), from `owners`: { him: [his name, his companies], identities: [his identities' names] }.
// "him" for none named, him or one of his companies; "identity" for one of his identities (its money in and out of
// that identity's account); "joint" for him and someone else together (half his, unless his stake says otherwise);
// "other" for anyone else (his wife, a partner): theirs to run, his only by his share.
// A company's name the same however its ending is written ("Ltd", "Limited", "Ltd.").
const firm = (value) => fold(value).replace(/[.,]/g, "").replace(/\b(limited|ltd|plc|inc|llc|co)\b/g, "").replace(/\s+/g, " ").trim();
const words = (value) => firm(value).split(" ").filter(Boolean);
export const ownerOf = (venture, owners = null) => {
  const owner = fold(venture?.owner);
  if (!owner || !owners) return "him";
  if (list(owners.identities).some((name) => fold(name) === owner)) return "identity";
  if (/^(him|himself|me|myself|his|he|the player|mine)$/.test(owner)) return "him";
  const said = words(owner);
  const [player, ...companies] = list(owners.him);
  // His name, a part of it ("Zandar"), or anything carrying his whole name ("Zandar Zandarian Holdings"); one of
  // his companies however its ending is written.
  const his = words(player);
  // Him and someone else ("Zandar and Clem", "Clem & Zandar Zandarian Ltd"): theirs together.
  const together = /\s(?:and|&)\s|&|,/.test(owner);
  if (together && (his.some((word) => said.includes(word)) || companies.some((name) => firm(owner).includes(firm(name))))) return "joint";
  if (his.length && (said.every((word) => his.includes(word)) || his.every((word) => said.includes(word)))) return "him";
  if (companies.some((name) => firm(name) === firm(owner))) return "him";
  return "other";
};
// The owners ownerOf knows, from his records: him (the player's name), his companies (the businesses on his Character
// sheet not held by an identity) and his identities.
export const venturesOwners = (world, player = "") => {
  const character = world?.character && typeof world.character === "object" ? world.character : {};
  const identities = list(character.identities).map((entry) => oneLine(entry?.name, 100)).filter(Boolean);
  const companies = list(character.businesses).filter((entry) => !oneLine(entry?.heldBy, 100)).map((entry) => oneLine(entry?.name, 100)).filter(Boolean);
  return { him: [oneLine(player, 100), ...companies].filter(Boolean), identities };
};
// His share of a business, 0 to 1: as set, else by who owns it.
export const shareOf = (venture, owners = null) => {
  if (venture?.stake !== null && venture?.stake !== undefined) return venture.stake / 100;
  const owner = ownerOf(venture, owners);
  return owner === "other" ? 0 : owner === "joint" ? 0.5 : 1;
};
export const monthlyIncome = (venture) => {
  if (!EARNING_STAGES.includes(venture.stage)) return 0;
  if (venture.kind === "business") {
    const month = businessTrade(venture, 30);
    return cents(month.revenue - month.promo - month.making);
  }
  return cents(venture.audience * rateOf(venture));
};
export const unitOf = (venture) => VENTURE_KINDS[venture.kind]?.unit || "audience";

// --- The panel's own edits ------------------------------------------------------------------------------

export const withVenture = (record, values) => {
  const v = normalizeVentures(record);
  const made = normalizeVenture({ ...values, id: values?.id || newId("venture") });
  if (!made) return v;
  const at = v.ventures.findIndex((venture) => venture.id === made.id);
  // Another venture of that name already: refused, as normalizeVentures would drop one of the two.
  if (v.ventures.some((venture) => venture.id !== made.id && fold(venture.name) === fold(made.name))) return v;
  if (at < 0 && v.ventures.length >= VENTURES_MOST.ventures) return v;
  return normalizeVentures({ ventures: at < 0 ? [...v.ventures, made] : v.ventures.map((venture, index) => (index === at ? made : venture)) });
};
export const withoutVenture = (record, id) => normalizeVentures({ ventures: normalizeVentures(record).ventures.filter((venture) => venture.id !== id) });
export const withRelease = (record, ventureId, values) => {
  const v = normalizeVentures(record);
  const made = normalizeRelease({ ...values, id: values?.id || newId("rel") });
  if (!made) return v;
  return normalizeVentures({ ventures: v.ventures.map((venture) => (venture.id === ventureId ? { ...venture, releases: [...venture.releases.filter((rel) => rel.id !== made.id), made] } : venture)) });
};
export const withoutRelease = (record, ventureId, releaseId) => {
  const v = normalizeVentures(record);
  return normalizeVentures({ ventures: v.ventures.map((venture) => (venture.id === ventureId ? { ...venture, releases: venture.releases.filter((rel) => rel.id !== releaseId) } : venture)) });
};

// --- Lines from the Advisor and the time skip ------------------------------------------------------------
//
//   [VENTURE] add | name: Zandar Plays | kind: YouTube | platform: YouTube | stage: building | costs: 20
//   [VENTURE] update | name: Zandar Plays | stage: launched | quality: 60
//   [VENTURE] release | name: Zandar Plays | what: First video: Oxford in 60 seconds | date: 2016-01-20
//   [VENTURE] remove | name: Zandar Plays
// A time skip writes them untagged, starting "venture": "venture update | name: … | audience: +350 | release: … |
// result: …". Its audience may be a change (+350, -2%) or the new total (12,400).

const TAGGED = taggedLine("VENTURES?");
const SKIP_LINE = wordLine("ventures?");
const OPS = new Set(["add", "update", "remove", "release", "set"]);
const KEY_OF = { pricetobuy: "sale", saleprice: "sale", retailprice: "sale", rrp: "sale", sellsfor: "sale", costeach: "unitcost", costtomake: "unitcost", costperunit: "unitcost", costpersale: "unitcost", cogs: "unitcost", customers: "audience", average: "price", averageorder: "price", orderprice: "price", ordervalue: "price", margin: "cut", keeps: "cut", share: "stake", hisshare: "stake", ownership: "stake", owns: "stake", ordersaweek: "orders", perweek: "orders", promotion: "promo", offer: "promo", promocost: "promospend", promobudget: "promospend", promocosts: "promospend", marketing: "promospend", limit: "capacity", reach: "market", ownedby: "owner", company: "owner", title: "what", episode: "what", video: "what", upload: "what", type: "kind", subscribers: "audience", followers: "audience", players: "audience", users: "audience", listeners: "audience", downloads: "audience", sales: "audience", views: "audience", cost: "costs", spend: "costs", outcome: "result", how: "result", did: "result" };
const keyOf = (raw) => {
  const flat = String(raw || "").toLowerCase().replace(/[^a-z]/g, "");
  return KEY_OF[flat] || flat;
};
export const readVentureLines = (text, { tagged = true } = {}) => {
  const ops = [];
  for (const line of String(text ?? "").replace(/\r/g, "").split("\n")) {
    const match = line.match(tagged ? TAGGED : SKIP_LINE);
    if (!match) continue;
    const [head, ...parts] = lineBody(match[1]).replace(/[`*_]+\s*$/, "").split("|");
    const words = head.trim().split(/\s+/).filter(Boolean);
    const op = OPS.has(fold(words[0])) ? fold(words.shift()) : "update";
    const fields = {};
    for (const part of parts) {
      const colon = part.indexOf(":");
      if (colon < 0) continue;
      const key = keyOf(part.slice(0, colon));
      if (key) fields[key] = part.slice(colon + 1).trim();
    }
    if (!fields.name && words.length) fields.name = words.join(" ").replace(/^:\s*/, "");
    if (fields.name) ops.push({ op, fields });
  }
  return ops;
};
export const withoutVentureLines = (reply) => String(reply ?? "").replace(/\r/g, "").split("\n").filter((line) => !TAGGED.test(line)).join("\n").replace(/\n{3,}/g, "\n\n").trim();

// The audience a line gives: "+350", "-2%", "12,400", "12.4k". null for none.
const audienceAfter = (now, said) => {
  const text = String(said ?? "").trim();
  if (!text) return null;
  const percent = text.replace(/\s+/g, "").match(/^([+-]\d+(?:\.\d+)?)%$/);
  if (percent) return whole(now * (1 + Number(percent[1]) / 100));
  const number = numberOf(text);
  if (number === null) return null;
  return /^[+-]/.test(text) ? whole(now + number) : whole(number);
};

// `skip`: the lines come from a time skip, which moves only ventures already kept (their audience, quality, momentum,
// stage and releases) and adds or removes none. { ventures, changed, notes, touched: [ids] }
export const applyVentureOps = (record, ops, { date = "", skip = false } = {}) => {
  let v = normalizeVentures(record);
  const notes = [];
  const touched = new Set();
  for (const { op, fields } of list(ops)) {
    const found = findVenture(v, fields.name);
    if (op === "remove") {
      if (skip || !found) continue;
      v = withoutVenture(v, found.id);
      notes.push(`${found.name} closed down`);
      continue;
    }
    if (!found && (skip || op !== "add")) continue;
    const base = found || { name: fields.name, started: date, releases: [], history: [] };
    const next = { ...base };
    if (!skip) for (const key of ["platform", "team", "notes"]) if (fields[key] !== undefined) next[key] = fields[key];
    // A new name ("new name: …"), where no other venture has it.
    if (!skip && found && oneLine(fields.newname, 80) && !findVenture(v, fields.newname)) next.name = oneLine(fields.newname, 80);
    if (!skip && fields.kind !== undefined && kindOf(fields.kind)) next.kind = kindOf(fields.kind);
    if (!skip && fields.costs !== undefined && numberOf(fields.costs) !== null) next.costs = Math.max(0, numberOf(fields.costs));
    if (!skip && fields.rate !== undefined && numberOf(fields.rate) !== null) next.rate = Math.max(0, numberOf(fields.rate));
    // A business's trade: his choices from the Advisor or the panel; what it can serve and how often people order
    // also from the time skip (riders who quit, a kitchen that burned down, a habit that caught on).
    for (const key of skip ? ["capacity", "orders"] : ["price", "cut", "capacity", "market", "orders", "promospend", "stake", "sale", "unitcost"]) {
      const said = String(fields[key] ?? "").replace(/%$/, "");
      if (fields[key] === undefined || numberOf(said) === null) continue;
      const field = { promospend: "promoSpend", unitcost: "unitCost" }[key] || key;
      next[field] = Math.max(0, /^[+-]/.test(said.trim()) ? (Number(base[field]) || 0) + numberOf(said) : numberOf(said));
    }
    if (!skip && fields.owner !== undefined) next.owner = fields.owner;
    // "cash: yes" / "cash: no" (or paid in: cash / bank).
    const paidIn = fields.cash ?? fields.paidin;
    if (!skip && paidIn !== undefined) {
      if (/^(yes|true|cash|on)$/i.test(String(paidIn).trim())) next.cash = true;
      else delete next.cash;
    }
    // "stake: none"/"by owner": back to the share its owner gives.
    if (!skip && fields.stake !== undefined && /^(by owner|default|-)$/i.test(String(fields.stake).trim())) next.stake = null;
    // "promo: none" ends it, and what was spent on it a week with it.
    if (!skip && fields.promo !== undefined) {
      const ended = /^(none|off|no|stopped|ended|-)$/i.test(String(fields.promo).trim());
      next.promo = ended ? "" : fields.promo;
      if (ended && fields.promospend === undefined) next.promoSpend = 0;
    }
    if (fields.stage !== undefined && stageOf(fields.stage)) next.stage = stageOf(fields.stage);
    if (fields.momentum !== undefined && momentumOf(fields.momentum)) next.momentum = momentumOf(fields.momentum);
    if (fields.quality !== undefined && numberOf(fields.quality) !== null) next.quality = Math.min(100, whole(/^[+-]/.test(String(fields.quality).trim()) ? (base.quality ?? 50) + numberOf(fields.quality) : numberOf(fields.quality)));
    if (fields.audience !== undefined) {
      const after = audienceAfter(base.audience ?? 0, fields.audience);
      if (after !== null) next.audience = after;
    }
    // A release: planned by the Advisor or the panel ("release | what: …"), told by the skip with how it did.
    const what = oneLine(fields.release ?? (op === "release" ? fields.what : ""), 160);
    if (what) {
      const releases = list(next.releases);
      const at = releases.findIndex((rel) => fold(rel.what) === fold(what));
      const result = oneLine(fields.result, 240);
      const told = skip || Boolean(result);
      const made = normalizeRelease({ ...(at >= 0 ? releases[at] : {}), what, date: dateOf(fields.date) || (at >= 0 ? releases[at].date : "") || date, status: told ? "out" : at >= 0 ? releases[at].status : "planned", result: result || (at >= 0 ? releases[at].result : "") });
      next.releases = at >= 0 ? releases.map((rel, index) => (index === at ? made : rel)) : [...releases, made];
    }
    const made = normalizeVenture(next);
    if (!made) continue;
    const before = JSON.stringify(found ? normalizeVenture(found) : null);
    v = found ? normalizeVentures({ ventures: v.ventures.map((venture) => (venture.id === found.id ? { ...made, id: found.id } : venture)) }) : withVenture(v, made);
    if (JSON.stringify(findVenture(v, made.name)) === before) continue;
    touched.add(found ? found.id : findVenture(v, made.name)?.id);
    notes.push(found
      ? `${found.name}${made.audience !== found.audience ? `: ${found.audience.toLocaleString("en-GB")} → ${made.audience.toLocaleString("en-GB")} ${unitOf(made)}` : " updated"}${what ? ` (${what})` : ""}`
      : `${made.name} started (${VENTURE_KINDS[made.kind].label})`);
  }
  return { ventures: v, changed: notes.length > 0, notes, touched: [...touched].filter(Boolean) };
};

// The Advisor's reply: its [VENTURE] lines filed and taken out. { world, changed, notes, reply }
export const fileVentureReply = (world, reply, { date = "" } = {}) => {
  const ops = readVentureLines(reply, { tagged: true });
  if (!ops.length) return { world, changed: false, notes: [], reply: String(reply ?? "") };
  const done = applyVentureOps(world?.ventures, ops, { date });
  return { world: done.changed ? { ...world, ventures: done.ventures } : world, changed: done.changed, notes: done.notes, reply: withoutVentureLines(reply) };
};

// --- A time skip ----------------------------------------------------------------------------------------

// Whether a plan of his (the Week Planner, runtime/schedule.js) was work on a venture: its name in the plan's words.
// The name as a whole: "X" is not in "Explore the city".
const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
const workedOn = (venture, plans) => {
  const name = new RegExp(`(?<![\\p{L}\\p{N}])${escaped(fold(venture.name))}(?![\\p{L}\\p{N}])`, "u");
  return list(plans).filter((plan) => plan?.status !== "missed" && name.test(fold(plan?.what)));
};
// His plans (world.schedule.plans) on the days a period covers: after its first day, to its last, as the schedule
// counts a period (schedule.js settleSchedule), so a plan on the day between two skips counts in one.
export const plansOfPeriod = (world, from, to) => (isGameDate(from) && isGameDate(to)
  ? list(world?.schedule?.plans).filter((plan) => isGameDate(plan?.date) && diffGameDays(from, plan.date) > 0 && diffGameDays(plan.date, to) >= 0)
  : []);
// "Work on <venture>": what the Week Planner offers for each one still going.
export const ventureSuggestions = (record) => normalizeVentures(record).ventures.filter((venture) => venture.stage !== "closed").map((venture) => `Work on ${venture.name}`);

// The ventures after a period: the skip's lines filed, then for each out in the world its money for the days of the
// period worked out from its audience (the average of where it started and ended) at its rate, less its costs; and
// one nobody worked on, released or wrote of loses IDLE_FADE_A_MONTH a month of its audience and starts to fall.
// `plans`: his plans of the period. { ventures, notes, payments: [{ name, amount }], costs: [{ name, amount }] } —
// the money is paid by the caller (character.js withMoneyIn), as wages are.
// `owners` (ownerOf): a business someone else owns is theirs to run, so it does not fade for want of his work, and his
// money from any business is his share of it, paid into (and its costs taken from) the identity's account where one
// of his identities owns it: { identity } on its payment and cost.
export const settleVentures = (record, from, to, { lines = [], plans = [], owners = null } = {}) => {
  const days = isGameDate(from) && isGameDate(to) ? Math.max(0, diffGameDays(from, to) ?? 0) : 0;
  const before = normalizeVentures(record);
  const filed = applyVentureOps(before, readVentureLines(list(lines).map(String).join("\n"), { tagged: false }), { date: to, skip: true });
  if (!days) return { ventures: filed.ventures, notes: filed.notes, payments: [], costs: [] };
  const months = days / 30;
  const notes = [...filed.notes];
  const payments = [];
  const costs = [];
  const ventures = filed.ventures.ventures.map((venture) => {
    const was = before.ventures.find((row) => row.id === venture.id) || venture;
    const work = workedOn(venture, plans).length;
    let next = { ...venture };
    // A release planned for a day of the period that the skip did not tell of came out on its day all the same (the
    // skip is told it does unless an event stops it), so it is not "due" for ever.
    const passed = venture.stage === "closed" ? [] : venture.releases.filter((rel) => rel.status === "planned" && isGameDate(rel.date) && diffGameDays(rel.date, to) >= 0);
    if (passed.length) {
      next.releases = venture.releases.map((rel) => (passed.includes(rel) ? { ...rel, status: "out" } : rel));
      notes.push(...passed.map((rel) => `${venture.name}: ${rel.what} out`));
    }
    // A release out this period launches one still being made: its launch is its first release.
    const launchedNow = ["idea", "building"].includes(next.stage) && list(next.releases).some((rel) => rel.status === "out" && (!isGameDate(rel.date) || (diffGameDays(from, rel.date) > 0 && diffGameDays(rel.date, to) >= 0)));
    if (launchedNow) {
      next.stage = "launched";
      notes.push(`${venture.name}: launched`);
    }
    const live = EARNING_STAGES.includes(next.stage);
    const owner = venture.kind === "business" ? ownerOf(venture, owners) : "him";
    // A business trades with its staff and its regulars whether he works on it or not ("why does the player need to
    // work on it for the business to work", HazePURPLEx, 2026-12-14): his work grows it, his absence never fades it.
    const touched = filed.touched.includes(venture.id) || work > 0 || passed.length > 0 || venture.kind === "business";
    if (live && !touched) {
      next.audience = whole(venture.audience * Math.max(0, 1 - IDLE_FADE_A_MONTH * months));
      next.momentum = "falling";
      next.idle = venture.idle + 1;
      if (next.idle >= 3 && venture.stage !== "fading") next.stage = "fading";
      if (next.audience !== venture.audience) notes.push(`${venture.name}: nothing done on it, ${venture.audience - next.audience} ${unitOf(venture)} lost`);
    } else if (touched) {
      next.idle = 0;
    }
    const average = (was.audience + next.audience) / 2;
    // Its new customers this period are its sales, for one with a price to buy.
    const trade = next.kind === "business" && live ? businessTrade(next, days, average, { gained: next.audience - was.audience }) : null;
    const gross = trade ? trade.revenue : live ? cents(average * rateOf(next) * months) : 0;
    const wholeCost = venture.stage === "closed" ? 0 : cents(next.costs * months + (trade?.promo || 0) + (trade?.making || 0));
    // His part of it: all of a venture of his own, his share of a business.
    const share = next.kind === "business" ? shareOf(next, owners) : 1;
    const income = cents(gross * share);
    const cost = cents(wholeCost * share);
    const identity = owner === "identity" ? next.owner : "";
    if (next.kind === "business") {
      next.last = trade ? { orders: trade.orders, sales: trade.sales, lost: trade.lost, revenue: gross, spent: wholeCost, short: 0, days, share: Math.round(share * 100) } : null;
      if (trade?.lost) notes.push(`${venture.name}: ${trade.lost} orders lost, more than it can serve`);
      if (next.market > 0 && next.audience >= next.market && was.audience < next.market) notes.push(`${venture.name}: has reached everyone it can where it is`);
    }
    const how = { ...(identity ? { identity } : {}), ...(next.cash ? { cash: true } : {}) };
    if (income > 0) payments.push({ name: venture.name, amount: income, days, ...how });
    if (cost > 0) costs.push({ name: venture.name, amount: cost, days, ...how });
    next.earned = cents(income - cost);
    next.history = [...next.history, { date: to, audience: next.audience, earned: next.earned }].slice(-VENTURES_MOST.history);
    return next;
  });
  return { ventures: normalizeVentures({ ventures }), notes, payments, costs };
};

// --- What the AI is told --------------------------------------------------------------------------------

// In his Fortune's money, whatever it is called in the scenario.
const money = (value) => Number(value || 0).toLocaleString("en-GB", { maximumFractionDigits: 0 });
// A price, with its pence where it has any (2.99).
const priceOf = (value) => Number(value || 0).toLocaleString("en-GB", { maximumFractionDigits: 2 });
const ventureLine = (venture, { plans = [], owners = null } = {}) => {
  const latest = venture.releases.filter((rel) => rel.status === "out").slice(-2).map((rel) => `"${rel.what}"${rel.result ? ` (${rel.result})` : ""}`);
  const planned = venture.releases.filter((rel) => rel.status === "planned").map((rel) => `"${rel.what}"${rel.date ? ` on ${rel.date}` : ""}`);
  const work = workedOn(venture, plans).length;
  if (venture.kind === "business") return businessLine(venture, work, owners);
  return `- ${venture.name} (${VENTURE_KINDS[venture.kind].label}${venture.platform ? ` on ${venture.platform}` : ""}): ${venture.stage}; ${venture.audience.toLocaleString("en-GB")} ${unitOf(venture)}; quality ${venture.quality}/100; momentum ${venture.momentum}${monthlyIncome(venture) ? `; brings in about ${money(monthlyIncome(venture))} a month at this size (in his Fortune's money)` : ""}${venture.costs ? `; costs ${money(venture.costs)} a month` : ""}${venture.team ? `; team: ${venture.team}` : ""}${latest.length ? `; latest: ${latest.join(", ")}` : ""}${planned.length ? `; RELEASES DUE: ${planned.join(", ")}` : ""}${work ? `; he planned ${work} session${work === 1 ? "" : "s"} of work on it this period` : ""}${venture.idle ? `; nothing done on it for ${venture.idle} period${venture.idle === 1 ? "" : "s"}` : ""}`;
};

// A business, by its numbers: what the story says it makes, loses or owes comes from these.
const businessLine = (venture, work = 0, owners = null) => {
  const last = venture.last;
  const owner = ownerOf(venture, owners);
  const share = Math.round(shareOf(venture, owners) * 100);
  const whose = owner === "joint"
    ? `${venture.owner}'s together, run by them both; his share ${share}%`
    : owner === "other"
    ? `${venture.owner}'s, run by them${share ? `; his share ${share}%` : "; none of it his"}`
    : owner === "identity"
      ? `held under his identity ${venture.owner}: its money goes to that identity's ${venture.cash ? "pocket, in cash" : "account"}, and in public it is ${venture.owner}'s, never his${share < 100 ? `; his share ${share}%` : ""}`
      : `${venture.owner ? `owned by ${venture.owner}` : "his"}${share < 100 ? `; his share ${share}%` : ""}`;
  const parts = [
    `${venture.stage}`,
    venture.cash && owner !== "identity" ? "paid in cash: its takings go into the owner's pocket and its costs come out of it, never through a bank" : "",
    `${venture.audience.toLocaleString("en-GB")} customers${venture.market ? ` of about ${venture.market.toLocaleString("en-GB")} it can reach where it is` : ""}`,
    venture.sale ? `sells for ${priceOf(venture.sale)} to each new customer, once` : "",
    venture.orders ? `each orders ${venture.orders} time${venture.orders === 1 ? "" : "s"} a week${venture.sale ? " after that" : ""}, about ${priceOf(venture.price)} an order` : venture.sale ? "" : "nothing to buy or order yet",
    `he keeps ${venture.cut}% of what customers pay`,
    venture.unitCost ? `each sale or order costs ${priceOf(venture.unitCost)} to make or deliver` : "",
    venture.capacity ? `it can serve ${venture.capacity.toLocaleString("en-GB")} orders a week` : "",
    venture.promo || venture.promoSpend ? `running: ${venture.promo || "marketing"} (${money(venture.promoSpend)} a week)` : "",
    venture.costs ? `running costs ${money(venture.costs)} a month` : "",
    venture.sale && !venture.orders
      ? `it earns from new customers only: each one brings ${priceOf(venture.sale * venture.cut / 100 - venture.unitCost)}${venture.costs ? `, less running costs of ${money(venture.costs)} a month` : ""}`
      : `about ${money(monthlyIncome(venture) - venture.costs)} a month at this size, after its costs${share < 100 ? ` (${money((monthlyIncome(venture) - venture.costs) * share / 100)} of it his)` : ""}`,
    last ? `last time skip: ${[last.sales ? `${last.sales.toLocaleString("en-GB")} sold` : "", last.orders || !last.sales ? `${last.orders.toLocaleString("en-GB")} orders served` : ""].filter(Boolean).join(", ")}${last.lost ? `, ${last.lost.toLocaleString("en-GB")} lost for want of capacity` : ""}, took in ${money(last.revenue)}, spent ${money(last.spent)}${last.short ? `, ${money(last.short)} of it he could not pay` : ""}` : "",
    venture.team ? `team: ${venture.team}` : "",
    work ? `he planned ${work} session${work === 1 ? "" : "s"} ${owner === "other" ? "helping with" : "of work on"} it this period` : "",
    venture.idle ? `nothing done on it for ${venture.idle} period${venture.idle === 1 ? "" : "s"}` : "",
  ].filter(Boolean);
  return `- ${venture.name} (Business${venture.platform ? `, ${venture.platform}` : ""}; ${whose}): ${parts.join("; ")}`;
};

const ADVISOR_GRAMMAR = [
  "To start or change one, add a line at the end of the reply (the game files it and takes it out of what is shown):",
  "[VENTURE] add | name: <its name> | kind: <youtube, stream, social, podcast, music, game, app, book, newsletter, shop, business or other> | platform: <where it lives> | stage: <idea, building, launched, growing, big, fading or closed> | costs: <money a month, if any> | team: <who helps> | notes: …",
  "[VENTURE] update | name: … | field: value   (stage, quality 0-100, momentum: rising, steady or falling, platform, costs, team, notes, new name)",
  "A business that sells to customers (a delivery app, a café, a shop, a service, a game or app sold on the stores, a product) is kind business, with its trade: [VENTURE] add | name: … | kind: business | stage: … | orders: <how often a customer orders a week, e.g. 0.5; 0 for something bought once> | price: <an average order> | price to buy: <what something bought once sells for: a game, a gadget, a book> | cost to make: <what each sale or order costs him to make or deliver> | cut: <% of what customers pay that he keeps: 70 on an app store> | capacity: <orders a week it can serve, 0 for no limit> | market: <customers it can reach where it is> | promo: <an offer or campaign, or none> | promo spend: <money a week on it> | costs: <running costs a month> | owner: <who owns it: his company, one of his identities, or someone else, such as his wife> | stake: <his share in percent, where it is not all his or all theirs> | cash: yes <where it is paid in cash, as crime and cash trades are: its takings go into the owner's pocket and its costs come out of it, never through a bank>. Update any of them as he decides (more riders: a higher capacity; a new city: a bigger market). The game takes its money from these each time skip, and the story keeps to them: what it makes, loses or owes comes from its numbers. A business someone else owns (his wife's café) is theirs: it grows by their work, its money is theirs but for his stake, and it is told as theirs. One owned by one of his identities pays that identity, and in public belongs to it. Never also file it as a business with an income on his Character sheet: it would be paid twice (the company that owns it stays there, with no income of its own from it).",
  "[VENTURE] release | name: … | what: <the video, episode, update, single, book…> | date: <YYYY-MM-DD>   (a release he plans: the next time skip says how it did)",
  "[VENTURE] remove | name: …   (he shuts it down for good)",
  "Add one the moment he starts something (an idea he means to build counts), with audience 0. Its audience, quality and momentum then move only at time skips, by what he puts in: never give it subscribers, players or sales yourself, and never make a release take off by deciding it, unless the player declares it outright (an EVENT > of his): then it happens as he says, and you write the line that files it. Nobody in the story explains or lectures on what cannot happen: the time skip shows how it does. The game works out its money from its audience and pays it each time skip: never pay it, or write its income anywhere else.",
  "Commands: VENTURE > <name>, <kind>: starts one. RELEASE > <name>: <what> [on <date>]: plans a release.",
].join("\n");

// `date`: today's, so one whose numbers the time skip just brought is marked new, for the story to tell him how it did.
export const advisorVenturesBlock = (record, { player = "", owners = null, date = "" } = {}) => {
  const v = normalizeVentures(record);
  // With none yet, only how to start one: every game's Advisor carries this, so it is kept short.
  if (!v.ventures.length) return `[${player || "His"} Ventures, Kept by the Game]\nNone yet. When he starts a channel, game, app, podcast, music, book, shop or a business that sells to customers, add at the end of the reply: [VENTURE] add | name: <its name> | kind: <youtube, stream, social, podcast, music, game, app, book, newsletter, shop, business or other> | platform: … | stage: idea or building (a business also: orders, price, cut, capacity, market). The game then keeps its audience and pays its money: never give it either yourself.`;
  return [
    `[${player || "His"} Ventures, Kept by the Game]`,
    v.ventures.length ? v.ventures.map((venture) => `${ventureLine(venture, { owners })}${date && venture.history.at(-1)?.date === date && venture.stage !== "closed" ? " — NEW from the time skip just past: tell him once, in a line, how it did, through the world (a sales email, a chart, a call), by these numbers" : ""}`).join("\n") : "None yet: his creative and online projects (a YouTube channel, a mobile game, a podcast, an app, music, a book, a shop) are kept here once he starts one.",
    ADVISOR_GRAMMAR,
  ].join("\n");
};

export const skipVenturesBlock = (record, { player = "", plans = [], owners = null } = {}) => {
  const v = normalizeVentures(record);
  const going = v.ventures.filter((venture) => venture.stage !== "closed");
  if (!going.length) return "";
  const who = player || "the player";
  return [
    `[${who}'s Ventures This Period]`,
    ...going.map((venture) => ventureLine(venture, { plans, owners })),
    `Each one's audience moves this period by what ${who} puts into it and how good it is: the work he planned on it, its releases, its offers, his skills (Intellect, Charm, Business and the rest), and luck. An ordinary newcomer grows slowly (tens to a few hundred a week) unless something takes off; a release can flop, do steadily or, rarely, break out; quality rises with steady work and skill. One building nothing is released from stays where it is.`,
    `Where ${who} has knowledge or powers beyond his time (his Character sheet and the scenario say so: what is coming, ideas and playbooks proven later, tools far ahead of the world's), they count in full: what he builds with them can be far better and grow far faster than an ordinary founder's, even many times over in one period. What holds it back is the world, not him: what a business can serve, the people it can reach where it is, the money to pay for it, and people saying yes (restaurants, staff, landlords, rivals who fight back).`,
    `A business's customers move the same way; its new customers this period are its sales where it has a price to buy (a game, a gadget), and the game works out its orders, sales and money from them, its capacity (orders past it are lost) and the customers it can reach. Its numbers above are true: tell its period by them (a promo that costs more than it brings, orders lost for want of riders). A business runs on its own with its staff and regulars: work he puts in, a promo and its quality grow it; without them it carries on, kept by how good it is and what the world does to it (rivals, word of mouth, a bad review). One someone else owns moves by their work and skill.`,
    `For each one that changed, write a characterUpdates line: venture update | name: <its name> | audience: <+N, -N or the new total> | quality: <0-100> | momentum: <rising, steady or falling> | stage: <building, launched, growing, big or fading, if it changed> | release: <a release that came out this period> | result: <how it did, a few words>; a business may also give capacity: <orders a week it can now serve> (staff who quit or joined) and orders: <how often a customer orders a week, if that changed>. A release listed as due comes out on its day unless an event stops it. The game works out its money from these and pays it: never write its income.`,
    `What grows big shows in the world: a following raises his Public profile with its stat line; sponsors, collaborators, fans, critics and the press may come to him.`,
  ].join("\n");
};
