/*! Open Historia — the drugs of the black market, and who is on one now © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "illegal stuff even like drugs from black market. that should impact you and NPC's … maybe on your speach" (HazePURPLEx, 2026-12-25,
// docs/integration/shop/README.md). His word at 02:37: no downsides, no addiction, no police. So a drug changes how somebody talks and
// feels till the day is over, and nothing else: no number moves, and nothing he types is touched.
//
//   DRUGS       the list: what the black market sells (shop.js), and what anybody who deals can sell
//   world.high  [{ who, drug, date }]: `who` "" for him, else a name. It is true on its date alone: no clearing up, it wears off by itself
//
// What he has bought is an ordinary thing of his (character.js possessions), told by its id, `drug-<id>`: never by its name.
// An NPC takes something only when he has offered it, saying what it is, and they said yes (tookIt); a grown-up on his records, and nobody
// else, can be offered any. Nothing here is told to a scene. Pure.
import { normalizeCharacter } from "./character.js";
import { findPerson } from "./circle.js";
import { isRealPerson } from "./foundPeople.js";
import { sceneGate } from "./sceneGate.js";

//   unit   what one is; price  what one costs, in the game's money; talk  how they talk on it; feel  how they are on it
export const DRUGS = Object.freeze([
  { id: "weed", name: "Weed", unit: "a bag", price: 25, talk: "slow and giggly, drifting off halfway through a thought", feel: "relaxed and hungry" },
  { id: "cocaine", name: "Cocaine", unit: "a wrap", price: 60, talk: "fast and cocky, talking over people", feel: "fearless, and up all night" },
  { id: "ecstasy", name: "Ecstasy", unit: "a pill", price: 10, talk: "warm, saying what they feel", feel: "loving everyone, wanting to dance" },
  { id: "mushrooms", name: "Magic mushrooms", unit: "a bag", price: 20, talk: "strange, deep and funny", feel: "dreamy, seeing things that aren't there" },
  { id: "lsd", name: "LSD", unit: "a tab", price: 10, talk: "strange, deep and funny", feel: "wide open, seeing things that aren't there" },
  { id: "ketamine", name: "Ketamine", unit: "a wrap", price: 25, talk: "slurred, in few words", feel: "floaty, distant and out of it" },
].map(Object.freeze));

const clean = (value, most = 80) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => clean(value).toLowerCase();
export const drugById = (id) => DRUGS.find((drug) => drug.id === id) || null;
export const itemIdOf = (drug) => `drug-${drug.id}`;
export const drugOfItem = (item) => DRUGS.find((drug) => itemIdOf(drug) === item?.id) || null;

const rows = (world) => (Array.isArray(world?.high) ? world.high : []).map((row) => ({ who: clean(row?.who), drug: clean(row?.drug, 20), date: clean(row?.date, 12) })).filter((row) => drugById(row.drug) && row.date);
// For the history of changes (runtime/recordChanges.js): who is on what, so that an Undo gives back the drug and takes away what it did; and a change to it in plain words.
export const highKept = (value) => rows({ high: value });
export const highMoved = (before, after) => { const was = highKept(before), now = highKept(after), same = (a, b) => fold(a.who) === fold(b.who) && a.drug === b.drug && a.date === b.date; return now.filter((row) => !was.some((old) => same(old, row))).map((row) => `${row.who || "You"}: ${drugById(row.drug).name}, till the day is over`); };
// What somebody ("" for him) is on today: the drugs, each once.
export const onNow = (world, who, date) => (date ? rows(world).filter((row) => fold(row.who) === fold(who) && row.date === date).map((row) => drugById(row.drug)) : []);
// Only today's are kept: yesterday's have worn off.
const withRow = (world, who, drug, date) => {
  const today = rows(world).filter((row) => row.date === date && !(fold(row.who) === fold(who) && row.drug === drug.id));
  return { ...world, high: [...today, { who: clean(who), drug: drug.id, date }] };
};

// What he has of them: [{ drug, item }], in the list's order.
export const hisDrugs = (world) => {
  const items = normalizeCharacter(world?.character).possessions;
  return DRUGS.map((drug) => ({ drug, item: items.find((item) => item.id === itemIdOf(drug)) })).filter((row) => row.item);
};
// One taken off what he has.
const oneLess = (world, drug) => {
  const character = normalizeCharacter(world?.character);
  return { ...world, character: { ...character, possessions: character.possessions.flatMap((item) => (item.id !== itemIdOf(drug) ? [item] : item.quantity > 1 ? [{ ...item, quantity: item.quantity - 1 }] : [])) } };
};
// He takes one. { world, problem }
export const takeOne = (world, id, date) => {
  const drug = drugById(id);
  if (!drug || !hisDrugs(world).some((row) => row.drug === drug)) return { world, problem: "You haven't got any." };
  return { world: withRow(oneLess(world, drug), "", drug, date), problem: "" };
};
// They said yes to what he offered: one of his is gone, and they are on it till the day is over.
export const tookIt = (world, name, id, date) => {
  const drug = drugById(id);
  return drug && hisDrugs(world).some((row) => row.drug === drug) && canOffer(world, name, date) ? withRow(oneLess(world, drug), name, drug, date) : world;
};
// Whom he can offer any: a person on his cards whose age is known to be 18 or over; not a robot, nor somebody who truly lived.
export const canOffer = (world, name, date) => {
  const card = findPerson(world?.circle, name, { loose: false });
  return Boolean(card) && card.status !== "dead" && !isRealPerson(world, card.name) && sceneGate(world, [card.name], { date, ageOnly: true }).ok;
};

// --- What the AI is told, only while somebody is on something ---------------------------------------------------------
const said = (drugs) => drugs.filter((drug) => drug.talk).map((drug) => `${drug.name.toLowerCase()} (talks ${drug.talk}; ${drug.feel})`).join(" and ");
// (Him alone: for somebody on the phone with him, who can hear it.)
export const hisHighText = (world, date, him = "he") => (said(onNow(world, "", date)) ? `Today, till the day is over, ${him} is on ${said(onNow(world, "", date))}. Whoever is with him may see it, and hear it. It never changes his own words or stops anything he does.` : "");
// (For the Advisor: him, and whoever took something he offered today.)
export const highText = (world, date, him = "he") => {
  const names = [...new Set(rows(world).filter((row) => row.who && row.date === date).map((row) => row.who))].filter((name) => said(onNow(world, name, date)));
  return [
    hisHighText(world, date, him),
    names.length ? `On something today, by their own choice: ${names.map((name) => `${name}, ${said(onNow(world, name, date))}`).join("; ")}.` : "",
  ].filter(Boolean).join(" ");
};
export const theirHighText = (world, name, date) => (said(onNow(world, name, date)) ? `You chose to take something today and are on ${said(onNow(world, name, date))}. Write as yourself like that. It wears off by tomorrow.` : "");
// He offers one, by text or on a call: the answer's own line says whether they took it.
export const offerText = (drug, him = "He") => `${him} is offering you ${drug.name.toLowerCase()}, and you know what it is. Say yes or no as you truly would. If you take it, "records" holds exactly one line, TAKES > yes; if not, TAKES > no.`;
const TAKES = /^\s*TAKES\s*>\s*(yes|no)\s*$/i;
export const saidYes = (records) => (Array.isArray(records) ? records : []).some((line) => TAKES.exec(String(line))?.[1]?.toLowerCase() === "yes");
export const withoutTakes = (records) => (Array.isArray(records) ? records : []).filter((line) => !TAKES.test(String(line)));
