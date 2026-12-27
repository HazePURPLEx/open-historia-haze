/*! Open Historia — his Corporation page: his companies together, as a tree, and who owns them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Yeah do 1-2-3 first" (HazePURPLEx, 2026-12-17), of: (1) his empire at a glance, all his companies together; (2) the
// company tree, the companies under each and the products each owns, a product moved between them with a tap; (3) who
// owns how much of each. Read off what the game keeps already: his businesses (character.js), his ventures and who owns
// each (ventures.js), and the investors and the stock market (investors.js). Only `parent` is new: the company of his a
// company sits under, set by him. It is how the page shows them, never who is paid: each keeps its own account. Pure.
import { normalizeCharacter, parentsAmong, withGroupWorths, withHoldingWorths } from "./character.js";
import { companiesOf, normalizeInvestors } from "./investors.js";
import { EARNING_STAGES, boostOf, companyVentures, hisOwnBusinesses, monthlyIncome, normalizeVentures, ownerOf, venturesOwners } from "./ventures.js";

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 200).toLowerCase();
const cents = (value) => Math.round((Number(value) || 0) * 100) / 100;
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const isHim = (director, player = "") => director?.name === "him" || (Boolean(player) && same(director?.name, player));
const LIVE = (venture) => venture.stage !== "closed";
// The ones whose income is coming in (as character.js pays it): one still setting up has its income only set ahead.
const EARNS = new Set(["running", "growing", "struggling"]);

// What one of his products makes a year after its running costs, with what its company's people do for it.
const yearOf = (venture, owners) => cents(((EARNING_STAGES.includes(venture.stage) ? monthlyIncome(venture, boostOf(venture, owners)) : 0) - (venture.costs || 0) * (boostOf(venture, owners)?.costs || 1)) * 12);
const productOf = (venture, owners) => ({ id: venture.id, name: venture.name, kind: venture.kind, stage: venture.stage, staff: Math.max(0, Number(venture.staff) || 0), year: yearOf(venture, owners) });

// His products no company of his owns: his own, by name or none ("Yours directly" on the page).
const ownProducts = (record, owners) => normalizeVentures(record).ventures.filter(LIVE).filter((venture) => ownerOf(venture, owners) === "him" && ![...owners.him.slice(1), ...Object.keys(owners.held || {})].some((name) => companyVentures({ ventures: [venture] }, name).length));

// The company each sits under, by the one rule their worth goes by (character.js parentsAmong); "" for the rest.
const parentsOf = (companies) => Object.fromEntries([...parentsAmong(companies)].map(([b, parent]) => [b.name, parent?.name || ""]));

// One company of his, as the page shows it.
const companyRow = (world, b, owners, player) => {
  const products = companyVentures(world?.ventures, b.name).map((venture) => productOf(venture, owners));
  const directors = list(b.directors).filter((d) => !isHim(d, player)).length;
  return { name: b.name, kind: b.kind, status: b.status, stake: b.stake, value: b.value, bank: b.account ? cents(b.bank) : 0, account: Boolean(b.account), income: b.income, year: cents((EARNS.has(b.status) ? b.income : 0) + products.reduce((sum, p) => sum + p.year, 0)), staff: products.reduce((sum, p) => sum + p.staff, 0) + directors, products };
};

// (2) His companies as a tree: { roots: [row with children], own: [products of his no company owns] }.
export const companyTree = (world, player = "") => {
  const owners = venturesOwners(world, player);
  const companies = companiesOf(world);
  const parents = parentsOf(companies);
  const rows = Object.fromEntries(companies.map((b) => [b.name, { ...companyRow(world, b, owners, player), parent: parents[b.name], children: [] }]));
  for (const row of Object.values(rows)) if (row.parent) rows[row.parent].children.push(row);
  return { roots: Object.values(rows).filter((row) => !row.parent), own: ownProducts(world?.ventures, owners).map((venture) => productOf(venture, owners)) };
};

// (1) All of it together. What it is worth, and his part of that, by his top companies alone: a holding's worth already
// holds its share of the companies under it (character.js withHoldingWorths), so they are never counted twice.
// (With what he owns himself: the page lists it, and said it was worth nothing. `date`: today, which its worth goes by.)
export const empireOf = (world, player = "", { date = "" } = {}) => {
  const owners = venturesOwners(world, player), { worth: owned } = hisOwnBusinesses(world, player, { date });
  world = withGroupWorths(world);
  const parents = parentsOf(companiesOf(world));
  const companies = companiesOf(world).map((b) => companyRow(world, b, owners, player));
  const tops = companies.filter((row) => !parents[row.name]);
  const own = ownProducts(world?.ventures, owners).map((venture) => productOf(venture, owners));
  const { floats } = normalizeInvestors(world?.deals);
  return {
    companies: companies.length,
    worth: cents(tops.reduce((sum, row) => sum + row.value, 0) + owned),
    yours: cents(tops.reduce((sum, row) => sum + (row.value * row.stake) / 100, 0) + owned),
    year: cents(companies.reduce((sum, row) => sum + row.year, 0) + own.reduce((sum, p) => sum + p.year, 0)),
    bank: cents(companies.reduce((sum, row) => sum + row.bank, 0)),
    staff: companies.reduce((sum, row) => sum + row.staff, 0) + own.reduce((sum, p) => sum + p.staff, 0),
    products: companies.reduce((sum, row) => sum + row.products.length, 0) + own.length,
    listed: floats.filter((one) => companies.some((row) => same(row.name, one.company))).map((one) => { const before = one.history.at(-2)?.price || one.price; return { company: one.company, price: one.price, change: before > 0 ? Math.round(((one.price - before) / before) * 1000) / 10 : 0 }; }),
  };
};

// (3) Who owns how much of a company: him, each investor who bought a slice, the public where it is on the stock market,
// and anyone else for what is left. [{ who, kind: him | gift | investor | public | other, percent, money? }], biggest first
// after him; a gift: one he gave shares to, by name. An investor's part is what the slice gave them of the whole (its `share`), or for one taken before that
// was kept, the slice's percent; never more than is left.
export const shareholdersOf = (world, name, player = "") => {
  const company = companiesOf(world).find((b) => same(b.name, name));
  if (!company) return [];
  const { offers, floats, gifts } = normalizeInvestors(world?.deals);
  let left = Math.max(0, 100 - company.stake);
  const investors = [];
  // Those he gave a part to (investors.js giveShares), first: what they hold is kept exactly.
  for (const gift of gifts.filter((one) => same(one.company, company.name))) {
    const percent = Math.min(left, gift.percent);
    if (percent <= 0) continue;
    investors.push({ who: gift.who, kind: "gift", percent });
    left -= percent;
  }
  for (const offer of offers.filter((one) => one.kind === "slice" && one.status === "accepted" && same(one.what, company.name))) {
    const percent = Math.min(left, offer.share || offer.percent);
    if (percent <= 0) continue;
    const had = investors.find((one) => same(one.who, offer.who));
    if (had) { had.percent += percent; had.money = cents(had.money + offer.money); } else investors.push({ who: offer.who, kind: "investor", percent, money: offer.money });
    left -= percent;
  }
  const round = (row) => ({ ...row, percent: Math.round(row.percent * 100) / 100 });
  const rest = left > 0.005 ? [{ who: floats.some((one) => same(one.company, company.name)) ? "The public, on the stock market" : "Other owners", kind: floats.some((one) => same(one.company, company.name)) ? "public" : "other", percent: left }] : [];
  // A company under another of his is that one's: its stake is the holding's share (character.js withHoldingWorths).
  const holding = parentsOf(companiesOf(world))[company.name];
  return [{ who: holding || player || "You", kind: "him", percent: company.stake, ...(holding ? { via: holding } : {}) }, ...[...investors, ...rest].sort((a, b) => b.percent - a.percent)].filter((row) => row.percent > 0).map(round);
};

// --- His changes on the page -----------------------------------------------------------------------------
// A company of his set under another, or under none (""). One that would sit under itself, or under one of its own
// companies, is left as it was.
export const withCompanyParent = (character, name, parent = "") => {
  const c = normalizeCharacter(character);
  const under = oneLine(parent, 100);
  if (under && !c.businesses.some((b) => same(b.name, under))) return c;
  const loops = (from) => { const seen = new Set(); for (let at = from; at; at = c.businesses.find((b) => same(b.name, at))?.parent) { if (same(at, name)) return true; if (seen.has(fold(at))) return false; seen.add(fold(at)); } return false; };
  if (under && loops(under)) return c;
  // Its worth moves with it: the holding it joins counts its share of it, the one it leaves no longer does.
  return withHoldingWorths({ ...c, businesses: c.businesses.map((b) => { if (!same(b.name, name)) return b; const { parent: _gone, ...rest } = b; return under ? { ...rest, parent: under } : rest; }) });
};
// A product of his moved to one of his companies, or to him ("").
export const withProductOwner = (record, id, owner = "") => {
  const v = normalizeVentures(record);
  return { ...v, ventures: v.ventures.map((venture) => (venture.id === id ? { ...venture, owner: oneLine(owner, 100) } : venture)) };
};
