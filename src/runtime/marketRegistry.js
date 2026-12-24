/*! Open Historia — a persistent registry of investable companies and their dated, driver-based simulated prices © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Roboticist sprint, 9X. The fixed pair of issuers (enterprise.js marketAt) is no longer the only opportunity:
//
//   registry   enterprise.registry: { version, seed, issuers: [{ id, name, ticker, sector, location, currency, shares,
//              float, base, listed, delisted, revenue, margin, debt, growth, payout, exposed, provenance, simulated,
//              aliases }], shocks: [{ id, sector, from, to, effect, text }] }. Generated once per campaign from its seed:
//              a demonstration universe of twelve sectors with four competitors each, clearly simulated. Scenario
//              firms (advisorQuotes), the legacy Northstar and Linden (by their own ids, prices unchanged), and
//              companies the campaign lists (a [MARKET] list line, a float of his) are added by data, never by name.
//   prices     priceOn: by date only, from the issuer's earnings (its sector's demand that month, its growth), its debt,
//              the shocks it is exposed to, and a small seeded variation. The same date always gives the same price,
//              and nothing dated after it counts: a reroll changes nothing, an early stop sees no later event.
//   drivers    the two biggest reasons for the price, in plain words.
//   dividends  paid each quarter from earnings at the issuer's payout, once per date (enterprise.js settleMarket).
// One quote (quoteOf) serves the panel and the Advisor. Pure, and runs in bare node.
import { addGameDays, diffGameDays, isGameDate } from "./gameDates.js";
import { lineBody, taggedLine } from "./recordLine.js";
import { countryNamed } from "./regions/whereSaid.js";

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value).toLowerCase().replace(/[.,]/g, "").replace(/\b(limited|ltd|plc|inc|llc|co|group)\b/g, "").replace(/\s+/g, " ").trim();
// A well-mixed hash (murmur's finaliser): two keys a character apart ("2016-01" and "2016-07") land far apart.
const hash = (text) => {
  let h = Array.from(String(text)).reduce((n, c) => (Math.imul(n, 31) + c.codePointAt(0)) >>> 0, 7);
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return h >>> 0;
};
const unit = (text) => (hash(text) % 10000) / 10000;

export const SECTORS = Object.freeze([
  { key: "robotics", label: "Robotics and automation", exposed: true, growth: 0.12, margin: 0.12, words: ["Automata", "Servo", "Kinetix", "Mechanica"], at: ["Osaka, Japan", "Stuttgart, Germany", "Boston, United States", "Birmingham, United Kingdom"] },
  { key: "semiconductors", label: "Semiconductors", exposed: true, growth: 0.1, margin: 0.18, words: ["Silicon", "Wafer", "Photon", "Lattice"], at: ["San Francisco, United States", "Taipei, Taiwan", "Shenzhen, China", "Cambridge, United Kingdom"] },
  { key: "energy", label: "Energy", exposed: false, growth: 0.03, margin: 0.1, words: ["Northsea", "Solent", "Ember", "Gridline"], at: ["Aberdeen, United Kingdom", "Southampton, United Kingdom", "Riyadh, Saudi Arabia", "Lyon, France"] },
  { key: "pharma", label: "Pharmaceuticals", exposed: false, growth: 0.05, margin: 0.2, words: ["Helix", "Meridian Bio", "Cellwright", "Apothec"], at: ["Zurich, Switzerland", "San Diego, United States", "Cambridge, United Kingdom", "Copenhagen, Denmark"] },
  { key: "retail", label: "Retail", exposed: true, growth: 0.02, margin: 0.05, words: ["Marchmont", "Highbury", "Tillman", "Basket"], at: ["Edinburgh, United Kingdom", "London, United Kingdom", "Chicago, United States", "Madrid, Spain"] },
  { key: "banking", label: "Banking", exposed: false, growth: 0.03, margin: 0.25, words: ["Threadneedle", "Lombard", "Guildhall", "Sterling"], at: ["London, United Kingdom", "Milan, Italy", "London, United Kingdom", "Edinburgh, United Kingdom"] },
  { key: "telecoms", label: "Telecoms", exposed: false, growth: 0.04, margin: 0.15, words: ["Relay", "Beacon", "Signal", "Arcwave"], at: ["Paris, France", "London, United Kingdom", "Montreal, Canada", "Stockholm, Sweden"] },
  { key: "aerospace", label: "Aerospace", exposed: true, growth: 0.06, margin: 0.09, words: ["Skyward", "Contrail", "Avonair", "Stratos"], at: ["Seattle, United States", "Toulouse, France", "Bristol, United Kingdom", "Moscow, Russia"] },
  { key: "logistics", label: "Shipping and logistics", exposed: true, growth: 0.04, margin: 0.07, words: ["Harbourline", "Tideway", "Cargonaut", "Mercia Freight"], at: ["Rotterdam, Netherlands", "Singapore", "Hamburg, Germany", "Birmingham, United Kingdom"] },
  { key: "media", label: "Media and entertainment", exposed: false, growth: 0.05, margin: 0.14, words: ["Limelight", "Broadcast", "Pinewood", "Encore"], at: ["Los Angeles, United States", "Manchester, United Kingdom", "London, United Kingdom", "Paris, France"] },
  { key: "property", label: "Property", exposed: false, growth: 0.04, margin: 0.3, words: ["Belgravia", "Cornerstone", "Ashlar", "Kensal"], at: ["London, United Kingdom", "New York, United States", "Dubai, United Arab Emirates", "London, United Kingdom"] },
  { key: "food", label: "Food and drink", exposed: true, growth: 0.03, margin: 0.08, words: ["Harvest", "Larder", "Brewhouse", "Orchard"], at: ["Sao Paulo, Brazil", "Leeds, United Kingdom", "Munich, Germany", "Auckland, New Zealand"] },
]);
// (`at`: where a firm of each name is, for one of them; the firms are made up, so the game says. A second of the same name is in a British
// town, as all of them were before 23 December, and as those of a market already made stay.)
const ENDINGS = ["plc", "Holdings", "Group", "Systems"];
const PLACES = ["London, United Kingdom", "Manchester, United Kingdom", "Leeds, United Kingdom", "Bristol, United Kingdom", "Edinburgh, United Kingdom", "Cambridge, United Kingdom", "Birmingham, United Kingdom", "Glasgow, United Kingdom"];
export const COMPETITORS = 4;
// How much of a sector's demand moves in a month, either way, and how much the seeded noise may add.
const DEMAND_SWING = 0.12;
const NOISE = 0.03;

// The legacy instruments, by their own ids: priced as they always were (enterprise.js), shown in the registry.
const LEGACY = Object.freeze([
  { id: "northstar", name: "Northstar", ticker: "NSTR", sector: "robotics", base: 1000 },
  { id: "linden", name: "Linden Systems", ticker: "LNDN", sector: "semiconductors", base: 1600 },
]);

const tickerOf = (name, taken) => {
  const letters = name.replace(/[^A-Za-z]/g, "").toUpperCase();
  for (const candidate of [letters.slice(0, 4), letters.slice(0, 3) + letters.slice(-1), letters.slice(0, 2) + letters.slice(-2)]) if (candidate.length >= 3 && !taken.has(candidate)) return candidate;
  let n = 1;
  while (taken.has(letters.slice(0, 3) + n)) n += 1;
  return letters.slice(0, 3) + n;
};

// The campaign's universe, from its seed: the same seed always gives the same companies.
export const seededUniverse = (seed, date) => {
  const taken = new Set(LEGACY.map((row) => row.ticker));
  const issuers = [];
  for (const sector of SECTORS) {
    for (let at = 0; at < COMPETITORS; at += 1) {
      const pick = hash(`${seed}|${sector.key}|${at}`);
      // The first name of its word and ending not already taken: every sector gets all its competitors.
      let name = "", word = 0;
      for (let k = 0; k < sector.words.length * ENDINGS.length && !name; k += 1) {
        const candidate = `${sector.words[(pick + at + k) % sector.words.length]} ${ENDINGS[(pick + Math.floor(k / sector.words.length)) % ENDINGS.length]}`;
        if (!issuers.some((row) => fold(row.name) === fold(candidate))) { name = candidate; word = (pick + at + k) % sector.words.length; }
      }
      if (!name) continue;
      const ticker = tickerOf(name, taken);
      taken.add(ticker);
      const size = 0.4 + unit(`${seed}|size|${sector.key}|${at}`) * 2.6;
      issuers.push({
        id: `sim-${sector.key}-${at + 1}`, name, ticker, sector: sector.key, location: issuers.some((row) => row.location === sector.at[word] && row.sector === sector.key) ? PLACES[pick % PLACES.length] : sector.at[word], currency: "GBP",
        shares: Math.round(size * 50) * 1e6, float: 0.4, base: Math.round(150 + unit(`${seed}|price|${sector.key}|${at}`) * 3850),
        listed: date, delisted: "", revenue: Math.round(size * 400) * 1e6, margin: sector.margin * (0.7 + unit(`${seed}|m|${sector.key}|${at}`) * 0.6),
        debt: Math.round(unit(`${seed}|d|${sector.key}|${at}`) * 60) / 100, growth: sector.growth * (0.5 + unit(`${seed}|g|${sector.key}|${at}`)),
        payout: 0.3 + Math.round(unit(`${seed}|p|${sector.key}|${at}`) * 30) / 100, exposed: sector.exposed, provenance: "seeded", simulated: true, aliases: [],
      });
    }
  }
  return issuers;
};

export const registryOf = (enterprise) => (enterprise?.registry?.version === 1 ? enterprise.registry : null);
// The registry for a campaign: made once (its seed fixed then), and every other source added by id.
export const withRegistry = (enterprise, { seed = "", date = "", world = null } = {}) => {
  const e = enterprise;
  if (!registryOf(e)) e.registry = { version: 1, seed: String(seed || "campaign"), created: date, issuers: seededUniverse(String(seed || "campaign"), date), shocks: [] };
  const r = e.registry;
  const have = new Set(r.issuers.map((row) => row.id));
  for (const legacy of LEGACY) {
    if (have.has(legacy.id)) continue;
    r.issuers.push({ ...legacy, location: "London", currency: "GBP", shares: 1000000, float: 1, listed: "", delisted: "", revenue: 0, margin: 0, debt: 0, growth: 0, payout: 0, exposed: false, provenance: "legacy", simulated: true, model: "legacy", aliases: [] });
  }
  // The firms a scenario names (world.scenarioFirms: { name, sector, price, shares, float, location }): listed from the market's first day and
  // traded, bought into and taken over as any other. Once each: one he has taken over or broken isn't listed again.
  for (const firm of list(world?.scenarioFirms)) addIssuer(e, { ...firm, id: "", listed: date, provenance: "scenario" }, { date });
  // A scenario's own firms (its dated quotes): mapped by their own ids, researchable, traded on the scenario's path.
  for (const quote of list(world?.advisorQuotes)) {
    const id = `scenario-${oneLine(quote?.id, 60)}`;
    if (!oneLine(quote?.id) || !oneLine(quote?.name) || have.has(id) || r.issuers.some((row) => row.id === id)) continue;
    r.issuers.push({ id, name: oneLine(quote.name, 80), ticker: tickerOf(oneLine(quote.name, 80), new Set(r.issuers.map((row) => row.ticker))), sector: "", location: "", currency: oneLine(quote.currency, 3) || "GBP", shares: 0, float: 0, base: Number(quote.priceMinor) || 0, listed: oneLine(quote.date, 10), delisted: "", revenue: 0, margin: 0, debt: 0, growth: 0, payout: 0, exposed: false, provenance: "scenario", simulated: false, model: "scenario", quoteId: oneLine(quote.id, 60), aliases: [] });
  }
  return e;
};

// A company added by data (a [MARKET] list line, a float, a scenario author): { id } of it, or "" when refused.
export const addIssuer = (enterprise, spec, { date = "" } = {}) => {
  const r = registryOf(enterprise);
  const name = oneLine(spec?.name, 80);
  const sector = SECTORS.find((row) => row.key === fold(spec?.sector) || fold(row.label) === fold(spec?.sector) || fold(row.label).startsWith(fold(spec?.sector)));
  const price = Math.round(Number(spec?.price) * 100);
  if (!r || !name || !sector || !(price > 0) || r.issuers.some((row) => fold(row.name) === fold(name) && !row.delisted)) return "";
  const id = oneLine(spec.id, 60) || `listed-${fold(name).replace(/ /g, "-").slice(0, 40)}`;
  if (r.issuers.some((row) => row.id === id)) return "";
  const shares = Math.max(1000, Math.round(Number(spec.shares) || 10e6));
  r.issuers.push({ id, name, ticker: tickerOf(name, new Set(r.issuers.map((row) => row.ticker))), sector: sector.key, location: oneLine(spec.location, 60), currency: "GBP", shares, float: Math.min(1, Math.max(0.05, Number(spec.float) || 0.25)), base: price, listed: isGameDate(spec.listed) ? spec.listed : date, delisted: "", revenue: Math.round((price / 100) * shares * 0.6), margin: sector.margin, debt: 0.2, growth: sector.growth, payout: 0.3, exposed: sector.exposed, provenance: oneLine(spec.provenance, 20) || "campaign", simulated: true, aliases: [] });
  return id;
};
// A rename keeps the id (and holdings); the old name stays findable.
export const renameIssuer = (enterprise, id, name) => {
  const issuer = registryOf(enterprise)?.issuers.find((row) => row.id === id);
  if (!issuer || !oneLine(name)) return false;
  issuer.aliases = [...new Set([...list(issuer.aliases), issuer.name])];
  issuer.name = oneLine(name, 80);
  return true;
};

// Listed and tradable on `date`: listed by then, not delisted, priced in a currency the game can settle (GBP).
export const isListedOn = (issuer, date) => Boolean(issuer) && issuer.model !== "scenario" && issuer.currency === "GBP" && (!issuer.listed || !isGameDate(date) || diffGameDays(issuer.listed, date) >= 0) && (!issuer.delisted || diffGameDays(date, issuer.delisted) > 0);

// Searching by company, ticker, sector or place. Only what exists: an invented name finds nothing.
export const searchIssuers = (enterprise, query, { date = "" } = {}) => {
  const r = registryOf(enterprise);
  const want = fold(query);
  if (!r || !want) return [];
  // (A country by any name the game knows: "USA", "Britain".)
  const land = fold(countryNamed(query));
  return r.issuers.filter((row) => {
    const sector = SECTORS.find((one) => one.key === row.sector);
    const hay = [row.name, row.ticker, row.sector, sector?.label, row.location, ...list(row.aliases)].map(fold).join(" | ");
    return hay.includes(want) || Boolean(land && hay.includes(land));
  }).map((row) => ({ ...row, listedNow: isListedOn(row, date) }));
};
export const findIssuer = (enterprise, said) => {
  const r = registryOf(enterprise);
  const want = fold(said);
  if (!r || !want) return null;
  const exact = r.issuers.filter((row) => fold(row.name) === want || fold(row.ticker) === want || list(row.aliases).some((alias) => fold(alias) === want));
  return exact.length === 1 ? exact[0] : null;
};

// --- Prices ----------------------------------------------------------------------------------------------------------
const monthOf = (date) => String(date).slice(0, 7);
// The sector's demand that month: 1 ± DEMAND_SWING, the same for every company in it, by the month alone.
export const sectorDemand = (seed, sector, date) => 1 + (unit(`${seed}|demand|${sector}|${monthOf(date)}`) * 2 - 1) * DEMAND_SWING;
// What a company's price is on `date`, and why: { price (minor units), drivers: [{ label, effect }] }.
export const priceOn = (registry, issuer, date) => {
  if (!issuer || issuer.model === "legacy" || issuer.model === "scenario") return { price: issuer?.base || 0, drivers: [] };
  const years = issuer.listed && isGameDate(date) ? Math.max(0, diffGameDays(issuer.listed, date)) / 365 : 0;
  const demand = sectorDemand(registry.seed, issuer.sector, date);
  const growth = Math.pow(1 + issuer.growth, years);
  const debt = 1 - Math.max(0, issuer.debt - 0.3) * 0.25;
  const shock = list(registry.shocks).filter((row) => issuer.exposed && row.sector === issuer.sector && isGameDate(row.from) && diffGameDays(row.from, date) >= 0 && (!row.to || diffGameDays(date, row.to) >= 0))
    .reduce((factor, row) => factor * (1 + Number(row.effect || 0)), 1);
  const noise = 1 + (unit(`${registry.seed}|noise|${issuer.id}|${date}`) * 2 - 1) * NOISE;
  const price = Math.max(1, Math.round(issuer.base * demand * growth * debt * shock * noise));
  const sector = SECTORS.find((row) => row.key === issuer.sector)?.label.toLowerCase() || "its sector";
  const drivers = [
    { label: demand >= 1 ? `demand in ${sector} is up this month` : `demand in ${sector} is down this month`, effect: demand - 1 },
    { label: `earnings growth since listing`, effect: growth - 1 },
    { label: `its debt`, effect: debt - 1 },
    { label: list(registry.shocks).find((row) => row.sector === issuer.sector)?.text || "a supply disruption", effect: shock - 1 },
    { label: "day-to-day trading", effect: noise - 1 },
  ].filter((row) => Math.abs(row.effect) > 0.001).sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect)).slice(0, 2)
    .map((row) => ({ label: row.label, effect: Math.round(row.effect * 1000) / 10 }));
  return { price, drivers };
};
// A quarter's dividend a share, from its earnings at its payout (minor units), on dates a quarter apart from listing.
export const dividendPerShare = (registry, issuer, date) => {
  if (!issuer || issuer.model || !issuer.shares) return 0;
  const { price } = priceOn(registry, issuer, date);
  const earningsPerShare = (issuer.revenue * issuer.margin * sectorDemand(registry.seed, issuer.sector, date)) / issuer.shares;
  return Math.max(0, Math.min(Math.round(price * 0.03), Math.round((earningsPerShare * issuer.payout * 100) / 4)));
};
export const isDividendDate = (issuer, date) => Boolean(issuer?.listed) && isGameDate(date) && diffGameDays(issuer.listed, date) > 0 && diffGameDays(issuer.listed, date) % 91 === 0;
export const nextDividendDate = (issuer, after) => {
  if (!issuer?.listed || !isGameDate(after)) return "";
  const passed = Math.max(0, diffGameDays(issuer.listed, after));
  return addGameDays(issuer.listed, (Math.floor(passed / 91) + 1) * 91);
};

// --- From a time skip's story: "[MARKET] list | name: Halden Robotics | sector: robotics | price: 4.20 | shares: 20000000"
// and "[MARKET] shock | sector: robotics | effect: -12% | until: 2016-04-01 | text: a supplier fire in Shenzhen".
const MARKET_TAG = taggedLine("MARKET");
export const readMarketLines = (lines) => list(lines).map(String).flatMap((line) => line.split("\n")).map((line) => {
  const body = lineBody(MARKET_TAG.exec(line)?.[1]);
  const match = body.match(/^(list|shock|delist|rename)\s*\|(.*)$/i);
  if (!match) return null;
  const fields = Object.fromEntries(match[2].split("|").map((part) => part.split(":")).filter((bits) => bits.length > 1).map(([k, ...rest]) => [k.trim().toLowerCase(), rest.join(":").trim()]));
  return { op: match[1].toLowerCase(), fields };
}).filter(Boolean);
// Applies them to the registry once (by a key of the line): { enterprise, notes }.
export const applyMarketLines = (enterprise, ops, { date = "" } = {}) => {
  const r = registryOf(enterprise);
  const notes = [];
  if (!r) return { enterprise, notes };
  r.applied ||= [];
  for (const { op, fields } of ops) {
    const key = `${date}|${op}|${fold(fields.name || fields.sector)}|${fields.effect || fields.price || fields.to || ""}`;
    if (r.applied.includes(key)) continue;
    if (op === "list") { const id = addIssuer(enterprise, { ...fields, provenance: "campaign", listed: date }, { date }); if (id) notes.push(`${fields.name} listed`); }
    if (op === "shock") {
      const sector = SECTORS.find((row) => row.key === fold(fields.sector) || fold(row.label).startsWith(fold(fields.sector)));
      const effect = Number(String(fields.effect || "").replace("%", "")) / 100;
      if (sector && Number.isFinite(effect) && effect > -0.9 && effect < 1) {
        r.shocks.push({ id: key, sector: sector.key, from: date, to: isGameDate(fields.until) ? fields.until : addGameDays(date, 90), effect, text: oneLine(fields.text, 120) || "a supply disruption" });
        notes.push(`${sector.label}: ${Math.round(effect * 100)}% for exposed manufacturers`);
      }
    }
    if (op === "delist") { const issuer = findIssuer(enterprise, fields.name); if (issuer && issuer.model !== "legacy") { issuer.delisted = date; notes.push(`${issuer.name} delisted`); } }
    if (op === "rename") { const issuer = findIssuer(enterprise, fields.name); if (issuer && renameIssuer(enterprise, issuer.id, fields.to)) notes.push(`${fields.name} is now ${fields.to}`); }
    r.applied.push(key);
  }
  r.applied = r.applied.slice(-200);
  return { enterprise, notes };
};

// --- What he knows is coming ---------------------------------------------------------------------------------------
// The expected change in a company's price from `date` to `horizon` days on, from what the registry's own history holds
// for those months (its sector's demand, its growth, the shocks already on record): what he remembers of how it went.
// No noise, and no shock not yet on record. A ratio (1.1 is 10% up).
export const outlookOf = (registry, issuer, date, horizon = 180) => {
  if (!registry || !issuer || issuer.model || !isGameDate(date)) return 1;
  const later = addGameDays(date, horizon);
  const steady = (day) => {
    const years = issuer.listed ? Math.max(0, diffGameDays(issuer.listed, day)) / 365 : 0;
    return sectorDemand(registry.seed, issuer.sector, day) * Math.pow(1 + issuer.growth, years);
  };
  return Math.round((steady(later) / steady(date)) * 1000) / 1000;
};
// Without foresight, only what anyone could see: the last `days` of its price.
export const momentumOf = (registry, issuer, date, days = 90) => {
  if (!registry || !issuer || issuer.model || !isGameDate(date)) return 1;
  const before = priceOn(registry, issuer, addGameDays(date, -days)).price;
  return before > 0 ? Math.round((priceOn(registry, issuer, date).price / before) * 1000) / 1000 : 1;
};
// The best companies to hold for the coming `horizon`, by foresight where he has it, else by momentum. [{ issuer, score }]
export const picksOf = (enterprise, date, { foresight = false, sectors = [], horizon = 180, top = 5 } = {}) => {
  const r = registryOf(enterprise);
  if (!r) return [];
  const wanted = list(sectors).map((sector) => fold(sector)).filter(Boolean);
  return r.issuers.filter((row) => isListedOn(row, date) && !row.model && (!wanted.length || wanted.some((want) => row.sector === want || fold(SECTORS.find((one) => one.key === row.sector)?.label).startsWith(want))))
    .map((issuer) => ({ issuer, score: foresight ? outlookOf(r, issuer, date, horizon) : momentumOf(r, issuer, date) }))
    .sort((a, b) => b.score - a.score || a.issuer.id.localeCompare(b.issuer.id)).slice(0, top);
};
// Each sector's coming months as he remembers them: [{ sector, label, change }] best first (change in percent).
export const sectorOutlook = (enterprise, date, horizon = 180) => {
  const r = registryOf(enterprise);
  if (!r || !isGameDate(date)) return [];
  const later = addGameDays(date, horizon);
  return SECTORS.map((sector) => ({ sector: sector.key, label: sector.label, change: Math.round((sectorDemand(r.seed, sector.key, later) / sectorDemand(r.seed, sector.key, date) - 1) * 1000) / 10 }))
    .sort((a, b) => b.change - a.change);
};
