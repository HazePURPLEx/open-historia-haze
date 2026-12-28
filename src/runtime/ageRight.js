/*! Open Historia — a wrong age put right © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "the advisor should be able to just [change] ages if its incorrect, this was always possible before" (HazePURPLEx, 2026-12-28). An age that is wrong is put
// right by telling the Advisor, or by hand on their page, on their card and every other record at once.
//
// WHO IT IS FOR is told by the save's own history, never by what he or the AI says of it. `adultBefore` on a card, { name, born }, is what the game itself
// saw there while sceneGate.js markOf had them as an adult by a written age: their birth date then, and the name it was theirs under. A mark alone is no age
// and counts for nothing. It is put on the card before anything of a reply, a skip or his own edit is filed, and goes nowhere but with that card: one made
// anew has none, whatever its name or number, and one renamed has it no more until it is seen again. No line, form or reply can write it (circle.js
// withPerson keeps the card's own). Somebody under 18 from the start of their record has none, and nothing here changes their age: that is their 18th
// birthday's alone. Pure.
import { CARD_WORDS, ageNumber, ageOn, bornFromAge, normalizeBorn, saysUnder } from "./ages.js";
import { findPerson, readCircleLines } from "./circle.js";
import { inShape } from "./household.js";
import { markOf } from "./sceneGate.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const RECORDS = ["brides", "girlfriends", "profiles", "lovers", "contacts"];
const isAdult = (mark) => mark === "adult" || mark === "ageless";
// The birth date on their card, or the year the youngest age on his other records of them gives. "" where none has one.
const bornOf = (card, household, date) => {
  const ages = card.born ? [] : RECORDS.flatMap((key) => list(household[key])).filter((one) => fold(one?.name) === fold(card.name)).map((one) => ageNumber(one.age)).filter((age) => age !== null);
  return normalizeBorn(card.born) || (ages.length ? bornFromAge(String(Math.min(...ages)), date) : "");
};
// `world` with everybody who is an adult in it by a written age noted so on their card: asked for before anything is filed.
export const withAdultsNoted = (world, date) => {
  const people = list(world?.circle?.people);
  if (!people.length || !date) return world;
  const household = inShape(world.household);
  let moved = false;
  const next = people.map((card) => {
    if (!card?.name || card.status === "dead") return card;
    const born = bornOf(card, household, date), had = card.adultBefore;
    if (!born || (had?.born === born && had.name === card.name) || !isAdult(markOf(world, card.name, { date, household }))) return card;
    moved = true;
    return { ...card, adultBefore: { name: card.name, born } };
  });
  return moved ? { ...world, circle: { ...world.circle, people: next } } : world;
};
// The birth date the save had them down with as an adult, where it is this same person's and makes them one on `date` too; or "".
const bornBefore = (card, date) => {
  const had = card.adultBefore;
  return had?.born && fold(had.name) === fold(card.name) && markOf({ circle: { people: [{ id: "then", name: "then", born: had.born }] } }, "then", { date }) === "adult" ? had.born : "";
};

// What was written of them with the slip goes with it, sentence by sentence.
const UNDER = /\b(minor|under ?age|under 18)\b/i;
const cleared = (said) => {
  if (typeof said !== "string" || !(saysUnder(said) || UNDER.test(said))) return said;
  const left = said.split(/(?<=[.!?;])\s+|\n+/).filter((part) => !saysUnder(part) && !UNDER.test(part)).join(" ").trim();
  return saysUnder(left) ? "" : left;
};
const TEXTS = [...CARD_WORDS, "status", "met", "personality", "life", "likes", "limits"];
export const withoutUnderWords = (record, keys = TEXTS) => ({ ...record, ...Object.fromEntries(keys.filter((key) => typeof record?.[key] === "string").map((key) => [key, cleared(record[key])])) });

// Their age put right: { world, done, problem }. `born`: the birth date or year it gives; `grown`: "adult" where only that was said, and what they had before
// comes back. `done` false with no problem: nothing here for this to do, and it goes on as it always has.
export const withAgeRight = (world, id, { born = "", grown = "" } = {}, date = "") => {
  const no = (problem = "") => ({ world, done: false, problem }), card = list(world?.circle?.people).find((one) => one.id === id);
  let to = normalizeBorn(born);
  if (!card || !date || (to ? (ageOn(to, date) ?? 0) < 18 : grown !== "adult")) return no();
  const mark = markOf(world, card.name, { date }), slipped = mark === "child", had = slipped ? bornBefore(card, date) : "";
  if (slipped && !had) return no(`${card.name} has been under 18 since their record began, so their age stays as it is until their 18th birthday`);
  // (Somebody whose birth year may still make them 17 is neither: that is asked, as it always was.)
  if (!slipped && (!isAdult(mark) || !to || !card.born || to === card.born)) return no();
  // (The very birth date they had, where it gives that same age, or where he gave none.)
  if (slipped && (!to || (/^-?\d+$/.test(to) && ageOn(had, date) === ageOn(to, date)))) to = had;
  const { grown: _was, ...rest } = slipped ? withoutUnderWords(card, CARD_WORDS) : card;
  const righted = { ...rest, born: to, ...(card.grown === "adult" ? { grown: "adult" } : {}) };
  const age = String(ageOn(to, date)), same = (record) => fold(record?.name) === fold(card.name);
  const record = (one) => (same(one) ? { ...(slipped ? withoutUnderWords(one) : one), ...(one.age ? { age } : {}) } : one);
  const home = world.household && typeof world.household === "object" ? { ...world.household } : null;
  if (home) {
    for (const key of RECORDS) if (list(home[key]).some(same)) home[key] = home[key].map(record);
    if (slipped && list(home.cults).some((cult) => list(cult?.members).some(same))) home.cults = home.cults.map((cult) => ({ ...cult, members: list(cult.members).map(record) }));
  }
  const next = { ...world, circle: { ...world.circle, people: world.circle.people.map((one) => (one === card ? righted : one)) }, ...(home ? { household: home } : {}) };
  // (A child of his stays one, and whatever else still says under 18 is not talked away.)
  return markOf(next, card.name, { date }) === "child" ? no(slipped ? `${card.name}: another record still says they are under 18, so their age stays as it is` : "") : { world: next, done: true, problem: "" };
};

// The same for the [CIRCLE] lines of an Advisor's reply, before anything else in it is filed: { world, lines: which of them, notes, refused }. An add line
// gives an age in passing, so it changes no age of somebody who is an adult.
export const agesRightedBy = (world, reply, date) => {
  const out = { world, lines: new Set(), notes: [], refused: [] };
  readCircleLines(reply, { tagged: true }).forEach(({ op, fields }, index) => {
    const card = ["add", "update"].includes(op) ? findPerson(out.world?.circle, fields.name, { loose: op !== "add" }) : null;
    const born = normalizeBorn(fields.born) || (fields.age !== undefined ? bornFromAge(fields.age, date) : ""), grown = fold(fields.grown) === "adult" ? "adult" : "";
    if (!card || (!born && !grown) || (op === "add" && markOf(out.world, card.name, { date }) !== "child")) return;
    const right = withAgeRight(out.world, card.id, { born, grown }, date);
    if (!right.done && !right.problem) return;
    out.world = right.world;
    out.lines.add(index);
    if (right.done) out.notes.push(`${card.name}: age put right`);
    else out.refused.push(right.problem);
  });
  return out;
};
