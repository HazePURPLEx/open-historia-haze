/*! Open Historia — an AI's slip about somebody's age © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A model may write 17 of somebody whose records have had them at 24 all along, on any record there is ("the advisor can lapse and confuse age",
// HazePURPLEx, 2026-12-28). Small models read no rule against it, so it is seen to here, by comparing the records before a reply was filed with those after.
//
//   withoutAgeSlips   what a reply, a skip or a text wrote that makes a child of a recorded adult is left out, and the rest of it stands.
//   withAgesPutBack   FIX >: a slip that got in before is undone, from what the history of changes keeps (recordChanges.js). It puts back what was recorded
//                     then, and takes nobody's word for an age, his message's included.
//
// ONLY FOR A RECORDED ADULT: a birth date or an age in years, 18 or over, on a card or in his records, and nothing anywhere that says otherwise. An Adult mark alone
// is no such record, and an age under 18 still beats it. Somebody whose records never had such an age and who is said to be under 18 stays under 18.
//
// Pure, and runs in bare node.
import { CARD_WORDS, ageNumber, ageOn, saysUnder } from "./ages.js";
import { findPerson, normalizeCircle } from "./circle.js";
import { adultByRecords, normalizeHousehold } from "./household.js";
import { markOf } from "./sceneGate.js";

const LISTS = Object.freeze(["brides", "girlfriends", "lovers", "contacts", "profiles"]);
const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLocaleLowerCase();
const recordsOf = (world, name) => LISTS.flatMap((key) => list(world?.household?.[key])).filter((record) => fold(record?.name) === fold(name));

// Whether `name` is an adult by an age in years that is written down, with nothing written down against it.
export const recordedAdult = (world, name, date) => {
  const years = [ageOn(findPerson(world?.circle, name, { loose: false })?.born, date), ...recordsOf(world, name).map((record) => ageNumber(record.age))];
  return years.some((age) => age !== null && age >= 18) && ["adult", "ageless"].includes(markOf(world, name, { date }));
};

// A record with what makes a child of an adult as it was in `was` (the same record before, or null for a new one).
const saysChild = (key, value, name) => (key === "age" ? ageNumber(value) !== null && ageNumber(value) < 18
  : typeof value === "string" && key !== "name" && key !== "id" && (saysUnder(value) || !adultByRecords({ profiles: [{ name, notes: value }] }, name)));
const mendedRecord = (now, was) => {
  const wrong = Object.keys(now).filter((key) => now[key] !== was?.[key] && saysChild(key, now[key], now.name));
  return wrong.length ? { ...now, ...Object.fromEntries(wrong.map((key) => [key, was?.[key] ?? ""])) } : now;
};
const mendedCard = (now, was) => {
  const { grown: _grown, ...rest } = now;
  return { ...rest, ...(was.grown ? { grown: was.grown } : {}), born: was.born, ...Object.fromEntries(CARD_WORDS.filter((key) => saysUnder(now[key])).map((key) => [key, saysUnder(was[key]) ? "" : was[key] ?? ""])) };
};
const mended = (before, after, name, date) => {
  const was = findPerson(before?.circle, name, { loose: false });
  // (Where the card itself still stands as an adult's, it is left alone.)
  const circle = after?.circle && was ? { ...after.circle, people: list(after.circle.people).map((card) => (fold(card?.name) === fold(name) ? mendedCard(card, was) : card)) } : after?.circle;
  const of = (key) => list(before?.household?.[key]).find((record) => fold(record?.name) === fold(name)) || null;
  const household = after?.household ? { ...after.household, ...Object.fromEntries(LISTS.filter((key) => list(after.household[key]).some((record) => fold(record?.name) === fold(name)))
    .map((key) => [key, after.household[key].map((record) => (fold(record?.name) === fold(name) ? mendedRecord(record, of(key)) : record))])) } : after?.household;
  // (And what a cult's roll says of a member, which is asked as well.)
  if (household?.cults) household.cults = list(household.cults).map((cult) => ({ ...cult, members: list(cult.members).map((member) => (fold(member?.name) !== fold(name) ? member
    : mendedRecord(member, list(list(before?.household?.cults).find((one) => fold(one?.name) === fold(cult.name))?.members).find((one) => fold(one?.name) === fold(name)) || null))) }));
  const next = { ...after, ...(circle ? { circle: normalizeCircle(circle) } : {}), ...(household ? { household: normalizeHousehold(household) } : {}) };
  // What still says a child after that (one of his own children, say) is no slip of these: everything stays as it was written.
  return recordedAdult(next, name, date) ? next : null;
};
const namesIn = (world) => [...new Map([...list(world?.circle?.people), ...LISTS.flatMap((key) => list(world?.household?.[key]))].filter((one) => one?.name).map((one) => [fold(one.name), one.name])).values()];

// `before`: the world as the reply found it; `after`: with the reply filed. { world, notes }: the same `after` where there was no slip.
export const withoutAgeSlips = (before, after, date) => {
  if (!after || after === before || (after.circle === before?.circle && after.household === before?.household)) return { world: after, notes: [] };
  let world = after;
  const notes = [];
  for (const name of namesIn(before)) {
    if (markOf(world, name, { date }) !== "child" || !recordedAdult(before, name, date)) continue;
    const next = mended(before, world, name, date);
    if (!next) continue;
    world = next;
    notes.push(`${name} is an adult on their records, so an age under 18 was left out`);
  }
  return { world, notes };
};

// What he writes after FIX >, by the command's exact form at the start of a line; "" where there is none.
export const fixSaid = (message) => [...String(message ?? "").matchAll(/^[ \t]*FIX[ \t]*>[ \t]*(\S.*)$/gim)].map((match) => match[1].trim()).join("\n");
const named = (said, name) => ` ${fold(said).replace(/[^\p{L}\p{N}]+/gu, " ")} `.includes(` ${fold(name).replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `);

// Somebody named in a FIX > who is under 18 now and was a recorded adult before a line made them so: { world, fixed: [name], left: [name] }. `left` are those with no such
// record to go back to. What he changed himself, on their page or by a line he typed, is no slip and is not undone by it.
export const withAgesPutBack = (world, message, date) => {
  const said = fixSaid(message), fixed = [], left = [];
  let next = world;
  if (!said) return { world, fixed, left };
  const entries = list(world?.recordChanges).filter((entry) => !entry?.undone).slice().reverse();
  for (const name of namesIn(world)) {
    if (!named(said, name) || markOf(next, name, { date }) !== "child") continue;
    let then = world, back = null;
    for (const entry of entries) {
      const parts = (key) => entry.snapshot?.[key]?.__parts ?? entry.snapshot?.[key];
      if (!parts("circle") && !parts("household")) continue;
      then = { ...then, ...(parts("circle") ? { circle: normalizeCircle({ ...then.circle, ...parts("circle") }) } : {}), ...(parts("household") ? { household: normalizeHousehold({ ...then.household, ...parts("household") }) } : {}) };
      if (!recordedAdult(then, name, entry.date || date)) continue;
      if (!String(entry.source || "").startsWith("You")) back = mended(then, next, name, date);
      break;
    }
    if (back) { next = back; fixed.push(name); } else left.push(name);
  }
  return { world: next, fixed, left };
};
