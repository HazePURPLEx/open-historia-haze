/*! Open Historia — the relatives a card names © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The family of somebody in his life, as their scenario gives it: a row each on their card, drawn on the family tree (tree.js) and told with the card
// (circle.js personLine). A relative has no card of their own till the story gives them one, so they are on no list of people to meet, text or be with.
//
//   relatives: [{ id, name, is, born, died, does, until, with, to }]
//     is      what they are to whoever's card it is, one of RELATIONS
//     does    their work or school, in a few words; `until`: the day that stops being so (a school, a university)
//     with    of a child, their other parent; of a stepchild, the parent they are the child of
//     to      of a child or a stepchild, what whoever's card it is is to them, one of OVER
//
// Nothing here is worked out from anybody's words but bornUnder's, which reads a name as he typed it. Pure.
import { ageOn } from "../ages.js";
import { isGameDate, normalizeGameDate } from "../gameDates.js";
import { settledRows } from "../settledRows.js";

export const RELATIONS = Object.freeze({
  mother: "girl", father: "boy", sister: "girl", brother: "boy", daughter: "girl", son: "boy", stepdaughter: "girl", stepson: "boy", wife: "girl", husband: "boy", girlfriend: "girl", boyfriend: "boy",
});
export const OVER = Object.freeze({ mother: "girl", stepmother: "girl", father: "boy", stepfather: "boy" });
export const PARTNERS = Object.freeze(["wife", "husband", "girlfriend", "boyfriend"]);
const MOST = 20;
const list = (value) => (Array.isArray(value) ? value : []);
const line = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const dateOf = (value) => (isGameDate(line(value, 20)) ? normalizeGameDate(line(value, 20)) : "");

const normalizeRelative = (raw) => {
  const name = line(raw?.name, 60), is = line(raw?.is, 20).toLowerCase();
  if (!name || !Object.hasOwn(RELATIONS, is)) return null;
  const facts = { born: dateOf(raw.born), died: dateOf(raw.died), does: line(raw.does, 120), until: dateOf(raw.until), with: line(raw.with, 60), to: Object.hasOwn(OVER, line(raw.to, 20)) ? line(raw.to, 20) : "" };
  return { id: line(raw.id, 60), name, is, ...Object.fromEntries(Object.entries(facts).filter(([, value]) => value)) };
};
const settled = settledRows(normalizeRelative);
export const relativesIn = (card) => list(card?.relatives).map((row) => settled(row)).filter(Boolean).slice(0, MOST);

// What they do on a day: nothing any more once it has ended, or they have died.
export const doesNow = (row, date = "") => (!row.does || row.died || (row.until && date && date >= row.until) ? "" : row.does);
// A card's relatives as the AI is told of them. (Whom somebody is with is told by the card's `partner`.)
export const relativesTold = (card, date = "") => relativesIn(card).filter((row) => !PARTNERS.includes(row.is) && !(row.born && date && row.born > date)).map((row) => {
  const age = row.died ? null : ageOn(row.born, date), does = doesNow(row, date);
  const facts = [row.died ? `died ${row.died}` : age === null ? "" : String(age), does].filter(Boolean).join(", ");
  return `${row.is} ${row.name}${facts ? ` (${facts})` : ""}`;
}).join(", ");

// --- Whether a name he typed is one of them who is under 18 (sceneGate.js markOf) ------------------------------------------------------------------------
// By their whole name, by their first name alone, or as somebody's child ("her daughter", "Delphine's little boy"). It never says that anybody is an adult.
// (Somebody he has a card or a record of by just that name is who he means: a grown-up called Beatrix isn't a child for sharing her first name.)
const words = (value) => line(value, 200).toLocaleLowerCase().replace(/[’']s?(?=\s|$)/g, "").replace(/step[\s-]+/g, "step").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const CHILD = Object.freeze({ girl: ["daughter", "stepdaughter", "girl", "sister"], boy: ["son", "stepson", "boy", "brother"], either: ["child", "children", "kid", "kids", "baby", "toddler", "stepchild", "stepchildren", "sibling", "siblings"] });
const WHOSE = Object.freeze(["her", "his", "their", "my", "your", "the"]);
const TITLES = Object.freeze(["sir", "lady", "lord", "dame", "dr", "mr", "mrs", "ms", "miss", "master"]);
export const bornUnder = (world, name, date = "") => {
  const said = words(name).filter((word) => !TITLES.includes(word)), whole = said.join(" ");
  if (!whole) return false;
  const known = [world?.circle?.people, ...["brides", "girlfriends", "lovers", "contacts", "profiles"].map((rows) => world?.household?.[rows])].some((rows) => list(rows).some((one) => words(one?.name).join(" ") === whole));
  return list(world?.circle?.people).some((card) => relativesIn(card).some((row) => {
    const age = row.born ? ageOn(row.born, date) : null;
    if (age === null || age >= 18) return false;
    const own = words(row.name);
    if (own.join(" ") === whole) return true;
    if (known) return false;
    if (said.length === 1 && own[0] === said[0]) return true;
    const kin = said.some((word) => CHILD[RELATIONS[row.is]].includes(word) || CHILD.either.includes(word)), whose = new Set([...WHOSE, ...words(card.name), ...words(row.with)]);
    return kin && (said.some((word) => whose.has(word)) || said.includes(own[0]));
  }));
};
