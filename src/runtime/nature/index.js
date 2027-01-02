/*! Open Historia — what people are like: one trait system for everybody © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "make a trait system and give it to everyone, no extra rules" (HazePURPLEx, 2027-01-01). Him, whoever has a card, his family, leaders, governors: all the same.
//
// world.nature: { seed, you, start, people: { <key>: { dice, genes, was, life, hand } } }
//   seed    the game's own number, made with the game and never later. Without it nobody has any, and the game plays as it did
//   you     his own name, as the family tree asks for it
//   start   what a scenario says its people are like as it begins, by name: { "Sir Julian Marchbank": { mind: 8, looks: 6, …, life: ["greedy"] } }. Any of it may
//           be left out, and the dice give that, as they give everything of whoever isn't there. Not for the player, nor for a child of the family's records
//   people  only those of whom something has to be kept: whoever was born in the game and their parents, whoever he set something of, and whoever got
//           another name. By the key of the family tree (family/tree.js: "you", "c:<card>", "r:<record>", "n:<name>"):
//     name  what they go by, for when their card goes
//     dice  what their rolls come from      genes  { mind: [from the mother, from the father], … }      life  ["greedy"]
//     was   for one born in the game: who the father was and whether adopted, so that only a correction of those works the genes out anew
//     hand  { mind: { n, on }, …, life: { keys, on } }: set by him. The game's own stay beside it
//
// Everybody else is worked out from the game's number and who they are when somebody looks, the same each time. Nothing runs by the day or the month.
// LOOKS of somebody under 18, or whose age nobody knows, is kept and passed on but never leaves this file: natureOf is the one way out.
// Nothing here is told to the AI, and nothing that decides about scenes, evenings or dates reads it. Pure.
import { ageOn, childByCard } from "../ages.js";
import { normalizeCircle, plainName } from "../circle.js";
import { YOU, familyOf, parentsIn } from "../family/tree.js";
import { foldName } from "../household.js";
import { officeOf } from "../inPower/leaders.js";
import { realPolitician } from "../inPower/index.js";
import { ruleNumber } from "../rules/numbers.js";
import { markOf } from "../sceneGate.js";
import { GENES, fittedTo, geneWord, genesOfChild, halvesOf, rolledGenes, shownOf, stepOf } from "./genes.js";
import { LIFE, LIFE_LABEL, lifeKeys, rolledLife } from "./life.js";

const marked = (value) => Number(value) >= 1 && Number(value) <= 10;
const list = (value) => (Array.isArray(value) ? value : []);
const isRecord = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
export const hasNatures = (world) => typeof world?.nature?.seed === "string" && world.nature.seed !== "";

// --- Who is who -----------------------------------------------------------------------------------------------------------------------------
// By blood: nobody's parents are those who adopted them, or a step-parent. The mother first.
const bloodOf = (tree, key) => {
  const one = tree.people.get(key); if (!one || one.adopted) return [null, null];
  const both = parentsIn(tree, key).filter((parent) => parent !== one.step), sexOf = (parent) => tree.people.get(parent).sex || (parent === YOU ? "boy" : ""), out = [null, null];
  for (const parent of both) { const at = { girl: 0, boy: 1 }[sexOf(parent)]; if (at !== undefined && !out[at]) out[at] = parent; }
  for (const parent of both) if (!out.includes(parent)) out[out[0] ? 1 : 0] = parent;
  return out;
};
// What they are kept under: a card's own id, which stays whatever they are called.
const keptAs = (one) => (one.card && !one.record ? `c:${one.card.id}` : one.key);
const wasOf = (one) => (one.record ? `${one.adopted ? "adopted" : ""}|${foldName(one.record.father || "")}` : "");
const clean = (raw) => {
  if (!isRecord(raw)) return null;
  const genes = Object.fromEntries(GENES.map((gene) => [gene, halvesOf(raw.genes?.[gene])])); if (GENES.some((gene) => !genes[gene])) return null;
  return { dice: String(raw.dice || ""), name: String(raw.name || ""), ...(raw.shown ? { shown: String(raw.shown) } : {}), genes, ...(raw.was ? { was: String(raw.was) } : {}), ...(Array.isArray(raw.life) ? { life: lifeKeys(raw.life) } : {}), ...(isRecord(raw.hand) ? { hand: raw.hand } : {}) };
};
// What somebody passes on: what he set by hand counts for whoever is born on that day or later.
const passesOn = (row, born) => Object.fromEntries(GENES.map((gene) => { const set = row.hand?.[gene]; return [gene, set && (!born || !set.on || set.on <= born) ? [set.n, set.n] : row.genes[gene]]; }));
const livesBy = (row) => (row.hand?.life ? lifeKeys(row.hand.life.keys) : row.life || []);

// What the scenario says of somebody, in place of the dice. Found with a title in front of the name or without it.
const starts = new WeakMap();
const startOf = (nature, name) => {
  const { start } = nature; if (!isRecord(start)) return null;
  if (!starts.has(start)) { const all = new Map(Object.entries(start).filter(([, row]) => isRecord(row)).map(([one, row]) => [foldName(one), row])); for (const [one, row] of Object.entries(start)) { const bare = foldName(plainName(one)); if (isRecord(row) && !all.has(bare)) all.set(bare, row); } starts.set(start, all); }
  return starts.get(start).get(foldName(name)) || starts.get(start).get(foldName(plainName(name))) || null;
};
const genesWith = (start, dice, genes, over = []) => (start ? Object.fromEntries(GENES.map((gene) => [gene, marked(start[gene]) ? fittedTo(dice, gene, Math.trunc(Number(start[gene])), over.map((parent) => parent?.[gene])) : genes[gene]])) : genes);
const lifeWith = (start) => (lifeKeys(start?.life).length ? lifeKeys(start.life) : null);

// His own Looks is one number in one place, `character.looks`, which everything else that asks how he looks goes by. Where it isn't what he was born with, he set it.
const sheetLooks = (row, character) => {
  const { looks: set, ...others } = row.hand || {}, { hand: _hand, ...rest } = row, n = Math.trunc(Number(character?.looks));
  const hand = !marked(n) || n === shownOf(row.genes.looks) ? others : { ...others, looks: set?.n === n ? set : { n, on: "" } };
  return Object.keys(hand).length ? { ...rest, hand } : rest;
};

// --- Everybody, worked out ------------------------------------------------------------------------------------------------------------------
// (Asked for every month of every company and colony: kept for as long as none of what it goes by changes.)
const books = new WeakMap();
const bookOf = (world) => {
  const { nature, circle, household, character } = world, had = books.get(nature);
  if (had && had.circle === circle && had.household === household && had.character === character) return had;
  const tree = familyOf(world, "", nature.you || character?.name || ""), kept = isRecord(nature.people) ? nature.people : {}, people = new Map(), cards = new Map(), alone = new Map();
  for (const one of tree.people.values()) if (one.card) cards.set(one.card.id, one.key);
  // (Whoever has a card and no family the game knows of isn't in the tree.)
  for (const card of normalizeCircle(circle).people) if (!cards.has(card.id)) { const key = `c:${card.id}`; tree.people.set(key, { key, name: card.name, card, born: card.born || "", died: card.died || "", sex: "" }); cards.set(card.id, key); alone.set(foldName(card.name), key); }
  const marks = new Map((isRecord(nature.people) ? [] : list(household?.profiles)).map((row) => [foldName(row?.name), Math.trunc(Number(row?.attraction))]).filter(([, mark]) => marked(mark))), changes = ruleNumber(world, "n-changes");
  // What is kept of them, also under the key they had before they got a card or a record of their own.
  const keptOf = (one) => [keptAs(one), ...(one.card ? [`c:${one.card.id}`] : []), ...(one.name ? [`n:${foldName(one.name)}`] : [])].map((key) => clean(kept[key])).find(Boolean) || null;
  const before = new Map([...tree.people.values()].filter((one) => !one.coming).map((one) => [one.key, keptOf(one)])), names = new Set();
  const stands = (key) => { const row = before.get(key); return row && (!row.was || row.was === wasOf(tree.people.get(key))) ? row : null; };
  const make = (key) => {
    if (people.has(key)) return people.get(key);
    const one = tree.people.get(key), stood = stands(key), fold = foldName(one.name), had = before.get(key);
    const dice = had?.dice || (key === YOU ? `${nature.seed}|you` : one.record ? `${nature.seed}|${one.record.life?.seed || one.record.id}|${one.born || ""}` : `${nature.seed}|${fold}${names.has(fold) ? `|${key}` : ""}`);
    if (!one.record) names.add(fold);
    const blood = bloodOf(tree, key), parents = blood.map((parent) => parent && make(parent)), start = key === YOU || one.record ? null : startOf(nature, one.name); let row = stood;
    if (!row) {
      const over = parents.map((parent) => parent && passesOn(parent, one.born)), genes = genesWith(start, dice, parents.some(Boolean) ? genesOfChild(dice, over, changes) : rolledGenes(dice), over);
      // (Whoever has a mark out of ten as the game begins starts at that, and after that neither moves the other. His own Looks IS the one on his sheet: see below.)
      const mark = key === YOU ? Math.trunc(Number(character?.looks)) : marks.get(fold);
      if (!had && marked(mark) && !marked(start?.looks)) genes.looks = fittedTo(dice, "looks", mark);
      row = { dice, name: fold, genes, ...(wasOf(one) ? { was: wasOf(one) } : {}), ...(had?.hand ? { hand: had.hand } : {}) };
    }
    if (!row.life) row = { ...row, life: had?.life || lifeWith(start) || rolledLife(dice, parents.filter(Boolean).map(livesBy)) };
    if (key === YOU) row = sheetLooks(row, character);
    people.set(key, row); return row;
  };
  for (const one of tree.people.values()) if (!one.coming) make(one.key);
  const book = { circle, household, character, tree, people, cards, alone, marks, kept, seed: nature.seed, nature }; books.set(nature, book); return book;
};
// Somebody by the id of their card, YOU, or their name. Whoever has no card and is in no family (a leader, a governor) goes by their name alone.
const findIn = (book, who) => {
  const { tree, cards, alone } = book, id = isRecord(who) ? who.id : who, name = isRecord(who) ? who.name : who;
  const key = who === YOU ? YOU : tree.people.has(id) ? id : cards.get(id) || tree.key(name || "") || alone.get(foldName(name)) || (foldName(name) ? `n:${foldName(name)}` : ""); if (!key) return null;
  if (!book.people.has(key)) { const dice = `${book.seed}|${foldName(name)}`, start = startOf(book.nature, name); book.people.set(key, clean(book.kept[key]) || { dice, name: foldName(name), genes: genesWith(start, dice, rolledGenes(dice)) }); const row = book.people.get(key); if (!row.life) book.people.set(key, { ...row, life: lifeWith(start) || rolledLife(dice) }); }
  return { key, row: book.people.get(key), one: tree.people.get(key) || { key, name, sex: "", card: null, born: "" } };
};

/** What is kept of somebody, whole, for when they are kept under another key (heirs/succession.js). */
export const keptRowOf = (world, who) => { const found = hasNatures(world) && findIn(bookOf(world), who); return found ? { ...found.row, name: foldName(found.one.name) } : null; };
/** Keeps what was settled at a birth, so that nothing that changes later changes it. The same world where there is nothing new. */
export const withNatures = (world, { player = "", keep = "" } = {}) => {
  if (!hasNatures(world)) return world;
  const from = player && world.nature.you !== player ? { ...world, nature: { ...world.nature, you: player } } : world, { people, kept, tree, cards, marks } = bookOf(from), { character } = from, next = {};
  // (The id of a card that is gone is given to the next one: what is kept of them goes on under their name.)
  const held = new Map([...tree.people.values()].filter((one) => !one.coming).map((one) => [keptAs(one), one]));
  for (const [key, row] of Object.entries(kept)) if (!key.startsWith("c:") || cards.has(key.slice(2))) next[key] = row; else if (row?.name) next[`n:${row.name}`] ??= row;
  const now = new Set([...held.keys()].filter((key) => kept[key])); if (marked(character?.looks)) now.add(YOU); for (const one of held.values()) if (marks.has(foldName(one.name))) now.add(keptAs(one)); if (keep && cards.has(keep)) now.add(keptAs(tree.people.get(cards.get(keep))));
  for (const one of held.values()) if (one.record) for (const key of [one.key, ...bloodOf(tree, one.key)]) if (key) now.add(keptAs(tree.people.get(key)));
  for (const key of now) { const one = held.get(key), row = { ...people.get(one.key), name: foldName(one.name) }; if (JSON.stringify(next[key]) !== JSON.stringify(row)) next[key] = row; const under = `n:${row.name}`; if (key !== under && !held.has(under)) delete next[under]; }
  const same = from === world && Object.keys(next).length === Object.keys(kept).length && Object.keys(next).every((key) => next[key] === kept[key]);
  return same ? world : { ...from, nature: { ...from.nature, people: next } };
};

// --- What is shown --------------------------------------------------------------------------------------------------------------------------
// "adult", "child", or "" where nothing says. Somebody who died is as old as they were then. (sceneGate.js markOf calls a child of his a child at any age,
// as it must; here his grown children go by the day they were born, on every record of it.)
const grownOf = (world, { key, one }, date) => {
  const day = one.died && (!date || one.died < date) ? one.died : date, { card } = one, ages = [one.born, card?.born].filter(Boolean).map((born) => [ageOn(born, day), /-\d\d-\d\d$/.test(born)]).filter(([age]) => age !== null);
  if (ages.some(([age]) => age < 18) || childByCard(card)) return "child";
  const grown = ages.length > 0 && ages.every(([age, whole]) => age >= (whole ? 18 : 19));
  if (key === YOU) return "adult"; if (one.record) return grown ? "adult" : "";
  const said = one.name ? markOf(world, one.name, { date: day }) : "";
  return said === "child" ? "child" : said || grown || realPolitician(one.name) || officeOf(world, one.name) ? "adult" : "";
};
/**
 * What somebody is like, or null in a game without traits: { key, grown, genes: { mind: { n, word, step, from: [mother, father], byHand } }, life: [keys], lifeByHand }.
 * `looks` is only there for somebody known to be 18 or over, and nothing says so where it is missing; `life` is empty for a child.
 */
export const natureOf = (world, who, date = "") => {
  if (!hasNatures(world) || !who) return null;
  const found = findIn(bookOf(world), who); if (!found) return null;
  const { key, row, one } = found, grown = grownOf(world, found, date), { tree } = bookOf(world), over = tree.people.has(key) ? bloodOf(tree, key).map((parent) => (parent ? tree.people.get(parent).name || "" : "")) : ["", ""];
  const genes = Object.fromEntries(GENES.filter((gene) => gene !== "looks" || grown === "adult").map((gene) => { const set = row.hand?.[gene], n = set ? set.n : shownOf(row.genes[gene]); return [gene, { n, word: geneWord(gene, n, one.sex || { her: "girl", him: "boy" }[one.card?.drawn]), step: stepOf(n), ...(set ? { byHand: set.on || true, own: shownOf(row.genes[gene]) } : over.some(Boolean) ? { from: row.genes[gene].map((half, at) => ({ half, name: over[at] })) } : {}) }]; }));
  return { key, grown, genes, life: grown === "child" ? [] : livesBy(row), ...(row.hand?.life && grown !== "child" ? { lifeByHand: row.hand.life.on || true } : {}) };
};
export const isLike = (world, who, trait) => Boolean(natureOf(world, who)?.life.includes(trait));
/** How strong somebody is in one of the five, 0 to 3. */
export const geneStep = (world, who, gene, date = "") => natureOf(world, who, date)?.genes[gene]?.step || 0;
export const looksOf = (world, who, date = "") => natureOf(world, who, date)?.genes.looks || null;

// --- By hand --------------------------------------------------------------------------------------------------------------------------------
/** Sets one of the five (`n` 1 to 10, or 0 for the game's own again) or the whole list of life traits (`life`, or null for the game's own). */
export const withNatureSet = (world, who, { gene = "", n = 0, life }, { date = "", player = "" } = {}) => {
  const now = withNatures(world, { player }); if (!hasNatures(now)) return world;
  const found = findIn(bookOf(now), who); if (!found) return world;
  const { key, row } = found, grown = grownOf(now, found, date), hand = { ...row.hand };
  if (gene) {
    if (!GENES.includes(gene) || (gene === "looks" && grown !== "adult")) return world;
    const number = Math.trunc(Number(n)); if (number >= 1 && number <= 10) hand[gene] = { n: number, on: date }; else delete hand[gene];
  } else if (grown === "child") return world;
  else if (Array.isArray(life)) hand.life = { keys: LIFE.filter((one) => life.includes(one)), on: date }; else delete hand.life;
  // (His own Looks goes on his sheet. `unset`: nothing stood there before he set one, and putting it back leaves it so again.)
  const sheet = {};
  if (key === YOU && gene === "looks") {
    const { looks: was, ...others } = now.character || {}, own = shownOf(row.genes.looks);
    if (hand.looks) { if (!marked(Math.trunc(Number(was))) || row.hand?.looks?.unset) hand.looks.unset = true; sheet.character = { ...others, looks: hand.looks.n }; }
    else sheet.character = row.hand?.looks?.unset || !marked(Math.trunc(Number(was))) ? others : { ...others, looks: own };
  }
  const { hand: _was, ...rest } = row, next = Object.keys(hand).length ? { ...rest, hand } : rest;
  return { ...now, ...sheet, nature: { ...now.nature, people: { ...now.nature.people, [keptAs(found.one)]: { ...next, name: foldName(found.one.name), shown: found.one.name } } } };
};

/** Just the numbers and words that stand out, for a line in a list: "Genius, Greedy"; "" where there is nothing. */
export const natureSaid = (world, who, date) => { const one = natureOf(world, who, date); return one ? [...GENES.map((gene) => one.genes[gene]?.word), ...one.life.map((key) => LIFE_LABEL[key])].filter(Boolean).join(", ") : ""; };
