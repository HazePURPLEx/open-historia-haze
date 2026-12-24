/*! Open Historia — what his companies are to a country © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The last step of the business plan, "Owning it" (docs/integration/business-rework/plan.md, "What it does to a country"; HazePURPLEx said
// yes to it): a company that sells cheap and leads its trade eases prices for everybody, one that is good to work for lifts pay, one sold
// widely abroad brings its country trade, and one he owns from end to end is something they can't do without.
//
// What a company is known for is his word (firmKnown.js), or read here from how he runs it. Worked out from his records each time: nothing
// is stored but his word. Pure.
import { jobsFrom } from "./countryParts.js";
import { KNOWN } from "./firmKnown.js";
import { landOf, shareIn, standingOf, tradeKey } from "./ventureAbroad.js";
import { GROWING_STAGES, VENTURE_KINDS, askedPrice, suppliersOf } from "./ventures.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase().replace(/^the /, "");
// Read from how it is run: what it pays its people and what it asks, beside the usual for its kind.
const PAYS = 1.2, ASKS_LITTLE = 0.85, ASKS_MUCH = 1.2, GOOD = 80;
// { key, said } — `said` where it is his word — or null.
export const knownFor = (venture) => {
  if (KNOWN[venture?.known]) return { key: venture.known, said: true };
  const kind = VENTURE_KINDS[venture?.kind], usual = kind?.usual?.price || kind?.usual?.subscription || 0, asks = usual ? askedPrice(venture) / usual : 0;
  if (!GROWING_STAGES.includes(venture?.stage)) return null;
  const key = Number(venture.staff) > 0 && kind?.wage > 0 && venture.wage >= PAYS * kind.wage ? "good" : asks > 0 && asks <= ASKS_LITTLE ? "cheap" : asks >= ASKS_MUCH && venture.quality >= GOOD ? "best" : "";
  return key ? { key, said: false } : null;
};
const BIG = 2, LEADS = 3, OWNS = 4; // places in STANDINGS (ventureAbroad.js)
const liveIn = (record, country, home) => list(record?.ventures).filter((one) => GROWING_STAGES.includes(one?.stage) && fold(landOf(one, home)) === fold(country));
const known = (key) => (venture) => knownFor(venture)?.key === key;

// What they do for a country beside the work they give: { "<part>": points }, small or medium as the plan has it (countryParts.js).
const SMALL = 2, MEDIUM = 5, ABROAD = 2;
export const companyParts = (record, country, home) => {
  const here = liveIn(record, country, home), parts = {};
  if (!here.length) return parts;
  const best = (part, value) => { if (value > (parts[part] || 0)) parts[part] = value; };
  for (const venture of here.filter(known("cheap"))) { const at = standingOf(record, venture, home); if (at >= LEADS) best("prices", at >= OWNS ? MEDIUM : SMALL); }
  const good = here.filter((one) => !one.aiRun && known("good")(one)), staff = good.reduce((sum, one) => sum + (Number(one.staff) || 0), 0);
  if (jobsFrom(country, staff) >= 1) best("pay", good.some((one) => standingOf(record, one, home) >= OWNS) ? MEDIUM : SMALL);
  if (fold(country) === fold(home)) {
    const abroad = new Set(list(record?.ventures).filter((one) => GROWING_STAGES.includes(one?.stage) && fold(landOf(one, home)) !== fold(home) && standingOf(record, one, home) >= BIG).map((one) => fold(landOf(one, home))));
    if (abroad.size >= ABROAD) best("trade", SMALL);
  }
  return parts;
};
// Every country they do something for.
export const companyDoes = (record, home) => Object.fromEntries([...new Set(list(record?.ventures).filter((one) => GROWING_STAGES.includes(one?.stage)).map((one) => landOf(one, home)).filter(Boolean))].map((country) => [country, companyParts(record, country, home)]).filter(([, parts]) => Object.keys(parts).length));

// --- What he holds over a country by them, for his standing there (grip.js) -------------------------------------------------------
// He has the whole of it: a company that leads its trade there, with two of his own or more behind it. And one nobody dares to cross.
// And by the trade itself: one he leads they would miss, and one that is more than half his they can't easily do without ("How much of the
// trade is yours … decides how hard it would be to do without you", the same plan; a man with every online shop in Britain had no say there).
const LINKS = 2, WHOLE = Object.freeze({ [LEADS]: 4, [OWNS]: 8 }), CAREFUL = 3, TRADE = Object.freeze({ [LEADS]: 2, [OWNS]: 5 });
const headOf = (record, venture) => list(record?.ventures).find((one) => one.id === venture.branchOf) || venture;
export const ownsWhole = (record, venture, home) => suppliersOf(record, headOf(record, venture)).length >= LINKS && standingOf(record, venture, home) >= LEADS;
export const industryHold = (record, country, home) => {
  // (Each trade once, by his biggest in it: two of his in one lead it together.)
  const here = liveIn(record, country, home).sort((a, b) => (Number(b.audience) || 0) - (Number(a.audience) || 0)), first = new Map();
  for (const venture of here) { const key = tradeKey(venture), had = first.get(key); if (!had || (!ownsWhole(record, had, home) && ownsWhole(record, venture, home))) first.set(key, venture); }
  return here.flatMap((venture) => {
    const at = Math.min(standingOf(record, venture, home), OWNS), whole = ownsWhole(record, venture, home);
    return [
      ...(first.get(tradeKey(venture)) !== venture || at < LEADS ? [] : [whole ? { what: `They can't do without ${venture.name}: you own it from end to end`, worth: WHOLE[at] } : { what: at >= OWNS ? `${venture.name} has over half of its trade` : `${venture.name} leads its trade`, worth: TRADE[at] }]),
      ...(at >= BIG && known("feared")(venture) ? [{ what: `They're careful of ${venture.name}`, worth: CAREFUL }] : []),
    ];
  }).sort((a, b) => b.worth - a.worth);
};
// How much more the people he employs there count for: loved where he hires.
const LOVED = 1.5;
export const lovedIn = (record, country, home) => {
  const here = liveIn(record, country, home).filter((one) => !one.aiRun && Number(one.staff) > 0), all = here.reduce((sum, one) => sum + Number(one.staff), 0), good = here.filter(known("good")).reduce((sum, one) => sum + Number(one.staff), 0);
  return all ? 1 + (LOVED - 1) * (good / all) : 1;
};
export { shareIn };
