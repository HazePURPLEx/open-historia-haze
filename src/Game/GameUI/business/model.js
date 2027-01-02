/*! Open Historia — what is on the Business screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything he has that trades, as one list: his companies (runtime/character.js, corporation.js) and what they or he sell (ventures.js).
// They are two records and stay two: here they only stand together, each opened by its own key. Read, never written. Pure.
import { normalizeCharacter } from "../../../runtime/character.js";
import { companySummary } from "../../../runtime/companyDesk.js";
import { companyTree, shareholdersOf } from "../../../runtime/corporation.js";
import { normalizeDeals } from "../../../runtime/deals.js";
import { firmAsks } from "../../../runtime/enterprise.js";
import { businessesOf } from "../../../runtime/phoneLife.js";
import { DIRECTOR_ROLES, VENTURE_KINDS, directorRoleOf, normalizeVentures, ownerOf, payerOf, venturesOwners } from "../../../runtime/ventures.js";
import { companyKey, ventureKey } from "./keys.js";

const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const list = (value) => (Array.isArray(value) ? value : []);
const GONE = ["closed", "sold"];
// Whether a company, or something he sells, is over (the one test of it: main/yours.js and main/today.js ask it too).
const firmGone = (business) => GONE.includes(business?.status), ventureGone = (venture) => venture?.stage === "closed";
/** Whether anything of his still trades. */
export const stillTrades = (world) => list(world?.character?.businesses).some((one) => !firmGone(one)) || list(world?.ventures?.ventures).some((one) => !ventureGone(one));
export const COMPANY_COLOUR = "#d6a54b";
const STAGE_COLOUR = { idea: "#94a3b8", building: "#fbbf24", launched: "#38bdf8", growing: "#4ade80", big: "#f472b6", shrinking: "#fb923c", fading: "#fb923c", closed: "#64748b" };
export const STAGE_SAID = { idea: "An idea", building: "Being built", launched: "Out", growing: "Growing", big: "Big", shrinking: "Shrinking", fading: "Fading", closed: "Closed" };

// What one of his companies waits for his word on.
const asksOf = (world, player, business) => [firmAsks(world, business?.id)].filter(Boolean).concat(business.account && !firmGone(business) ? (companySummary(world, player, business.name)?.decisions || []).filter((one) => one.status === "approval").map((one) => one.text) : []);

// [{ key, kind: "company"|"venture", name, what, colour, under, year, month, worth, stake, staff, needs, short, gone }]: a company before those under it (`short`: which of its needs is that it lacks staff).
export const holdingsOf = (world, player = "") => {
  const sheet = normalizeCharacter(world?.character), tree = companyTree(world, player), owners = venturesOwners(world, player);
  const running = new Map(businessesOf(world, player).map((row) => [row.venture.id, row]));
  const rows = [];
  const add = (row) => {
    const business = sheet.businesses.find((one) => same(one.name, row.name));
    rows.push({ key: companyKey(row.name), kind: "company", name: row.name, what: row.kind || "", colour: COMPANY_COLOUR, under: row.parent || "", stake: row.stake, worth: row.value, year: row.year, staff: row.staff, business, row, needs: business ? asksOf(world, player, business) : [], asks: firmAsks(world, business?.id), gone: false });
    row.children.forEach(add);
  };
  tree.roots.forEach(add);
  // (Every one there is: two of one name, from a save where that could be kept, each have their own.)
  for (const business of sheet.businesses) if (!rows.some((row) => row.business === business)) rows.push({ key: rows.some((row) => row.key === companyKey(business.name)) ? companyKey(`${business.name}#${business.id}`) : companyKey(business.name), kind: "company", name: business.name, what: business.kind || "", colour: firmGone(business) ? STAGE_COLOUR.closed : COMPANY_COLOUR, under: "", stake: business.stake, worth: business.value, year: business.income || 0, staff: 0, business, row: null, needs: [], gone: firmGone(business) });
  for (const venture of normalizeVentures(world?.ventures).ventures) {
    const now = running.get(venture.id), payer = payerOf(venture, owners);
    rows.push({ key: ventureKey(venture.id), kind: "venture", name: venture.name, what: [VENTURE_KINDS[venture.kind]?.label, venture.platform].filter(Boolean).join(" · "), colour: STAGE_COLOUR[now?.stage || venture.stage] || COMPANY_COLOUR, under: payer.company || (ownerOf(venture, owners) === "him" ? "" : venture.owner), month: now ? now.month : 0, people: venture.audience, unit: now?.unit || "", stage: now?.stage || venture.stage, venture, needs: now ? now.alerts : [], short: now?.short || "", gone: ventureGone(venture) });
  }
  return rows;
};
// The one a key opens, or a name he has just given one.
export const holdingOf = (rows, key) => rows.find((row) => row.key === key) || rows.find((row) => same(row.name, key)) || null;

// What its page leads to: [{ label, text, to, rest }], `to` a link (window/spots.js). `place`: where a property of his is based.
export const leadsFrom = (world, one, rows, { player = "", manager = "" } = {}) => {
  const out = [], add = (label, text, to, rest = "") => { if (text && !out.some((row) => row.label === label && row.text === text)) out.push({ label, text, to, rest }); };
  const company = (name) => ({ kind: "company", of: "company", name }), venture = (row) => ({ kind: "company", id: row.venture.id, name: row.name }), person = (name) => ({ kind: "person", name });
  if (one.kind === "company") {
    const { business } = one, directors = business?.directors || [];
    const runs = business?.account ? companySummary(world, player, one.name)?.manager : null;
    if (runs && !["none", "directors"].includes(runs.kind) && runs.name) add("Run day to day by", runs.name, person(runs.name));
    for (const each of directors) if (each.name !== "him" && !same(each.name, player)) add(DIRECTOR_ROLES[directorRoleOf(each.role)]?.label || each.role || "Director", each.name, person(each.name));
    if (one.under) add("Owned by", one.under, company(one.under));
    for (const row of rows) if (row.kind === "company" && same(row.under, one.name)) add("Owns", row.name, company(row.name));
    for (const row of rows) if (row.kind === "venture" && !row.gone && same(row.under, one.name)) add("Sells", row.name, venture(row), STAGE_SAID[row.stage]);
    for (const each of shareholdersOf(world, one.name, player)) if (["investor", "gift"].includes(each.kind)) add("Owns a part", each.who, person(each.who), `${Math.round(each.percent * 100) / 100}%`);
    if (business?.heldBy) add("In whose name", business.heldBy, { kind: "identity", name: business.heldBy });
  } else {
    const kept = one.venture;
    if (one.under) add("Owned by", one.under, company(one.under));
    if (kept.auto && manager) add("Run by", manager, person(manager));
    // (One he bought on the map of a city: there, with its card open.)
    if (kept.street && Number.isFinite(kept.lng)) add("On the map", kept.place || kept.country, { kind: "place", lng: kept.lng, lat: kept.lat, zoom: 16, spot: true });
    const from = kept.branchOf && rows.find((row) => row.venture?.id === kept.branchOf);
    if (from) add("Came from", from.name, venture(from));
    for (const row of rows) if (row.venture?.branchOf === kept.id && !row.gone) add("Abroad", row.name, venture(row));
    const base = kept.builtOn && rows.find((row) => row.kind === "venture" && same(row.name, kept.builtOn));
    if (base) add("Built on", base.name, venture(base));
    for (const row of rows) if (row.kind === "venture" && !row.gone && same(row.venture.builtOn, one.name)) add("Built on it", row.name, venture(row));
  }
  for (const deal of normalizeDeals(world?.deals).deals) if (deal.status !== "off" && (same(deal.venture, one.name) || same(deal.into, one.name))) add("Deal with", deal.with, { kind: "deal", id: deal.id }, deal.about);
  for (const item of normalizeCharacter(world?.character).possessions) if (same(item.usedBy, one.name)) add(item.use ? `${item.use[0].toUpperCase()}${item.use.slice(1)}` : "Based at", item.name, { kind: "property", name: item.name }, item.location || "");
  return out;
};
