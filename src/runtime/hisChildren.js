/*! Open Historia — whose ledger each of his children is in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Architect has the Shadow Ledger, "children raised by others". HazePURPLEx, 2026-12-24: "the paragon would want his own children and the
// warlord just wants bastards", so the Warlord counts his bastards, and "the paragon should also have a minor ledger, legitimate children, he
// wants kids with Sophie really and the other mirrors too". Nothing new is kept for it: the household's children and pregnancies are read as they
// stand, each in one ledger and no more, so claiming a child, hiding it or keeping out of it moves it by itself.
//
//   shadow       raised by another man as his, or kept from him: in one of the Architect's families (affairs.js shadowLedgerOf) or any other,
//                unless the affair is set to the Warlord's voice
//   legitimate   his, and known to be: by a wife or a girlfriend of his, or one he said was his or offered to be there for
//   bastards     every other child of his
//
// Nothing more is sent to the AI for it: it is told of the children already. The voices only want one or another of them. What he does with a child is his own choice, and hers. Pure.
import { shadowLedgerOf } from "./affairs.js";
import { mirrorsOf } from "./mirrors.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const keyOf = (row) => row.id || `${fold(row.mother)}|${fold(row.name)}|${row.born || row.due || ""}`;

// Hers is his home: a wife, or a girlfriend who is no other man's (as expecting.js has it).
const isHome = (h, mother) => list(h.brides).some((row) => same(row.name, mother))
  || (list(h.girlfriends).some((row) => same(row.name, mother)) && !list(h.lovers).some((row) => same(row.name, mother) && row.cheatingOn));
const isOpenlyHis = (h, row) => {
  if (row.secret || row.kind === "secret" || row.raisedBy) return false;
  const life = row.life || {};
  if (life.stance === "letgo") return false;
  return isHome(h, row.mother) || life.stance === "there" || life.thought === "you";
};

// { shadow, legitimate, bastards }: each { children, coming }, the oldest child first and the soonest due first. shadow.elsewhere: those in none of the Architect's families.
export const childrenByLedger = (household, { date = "", web = [] } = {}) => {
  const h = household && typeof household === "object" ? household : {};
  const families = shadowLedgerOf(h, { date, web }).families;
  const placed = new Set(families.flatMap((family) => family.seeded.map(keyOf)));
  const seeded = new Set(families.flatMap((family) => family.pregnancies.map(keyOf)));
  const out = { shadow: { children: [], coming: [] }, legitimate: { children: [], coming: [] }, bastards: { children: [], coming: [] } };
  const warlords = (row) => list(h.lovers).some((lover) => same(lover.name, row.mother) && lover.voice === "warlord");
  const raisedByAnother = (row) => (row.secret === true || row.kind === "secret" || Boolean(row.raisedBy)) && !isHome(h, row.mother) && !warlords(row);
  const ledgerOf = (row, his) => (his.has(keyOf(row)) || raisedByAnother(row) ? "shadow" : isOpenlyHis(h, row) ? "legitimate" : "bastards");
  for (const child of list(h.children)) out[ledgerOf(child, placed)].children.push(child);
  for (const pregnancy of list(h.pregnancies)) out[ledgerOf(pregnancy, seeded)].coming.push(pregnancy);
  for (const { children, coming } of Object.values(out)) {
    children.sort((a, b) => String(a.born || "9").localeCompare(String(b.born || "9")));
    coming.sort((a, b) => String(a.due || "9").localeCompare(String(b.due || "9")));
  }
  // Those the Architect's families have on their own cards already; the rest are shown under them.
  out.shadow.elsewhere = { children: out.shadow.children.filter((row) => !placed.has(keyOf(row))), coming: out.shadow.coming.filter((row) => !seeded.has(keyOf(row))) };
  return out;
};

// Who the Paragon wants a child with: the Mirrors he knows for what they are, Sophie (his own) first, each with how many she has given him his name to.
// One he doesn't know yet isn't named: finding her is his.
export const legacyWith = (world, { date = "" } = {}) => {
  const { legitimate } = childrenByLedger(world?.household, { date });
  return mirrorsOf(world).filter((mirror) => mirror.knows === "yes")
    .sort((a, b) => (b.form === "paragon") - (a.form === "paragon"))
    .map((mirror) => ({ name: mirror.name, children: legitimate.children.filter((child) => same(child.mother, mirror.name)).length, coming: legitimate.coming.some((row) => same(row.mother, mirror.name)) }));
};
