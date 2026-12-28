/*! Open Historia — those who grow no older © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// From No More Ageing on (techsMore.js), he and any grown-up he gives it to stay the age they are. All that is kept is the day it stopped, beside when
// they were born: `stopped` on his sheet, on a person's card, and on the record of a grown child of his, or of one who comes after his children. When
// they were born is never changed, and ages.js reads an age from the two. THE RULE IS STRICT: only somebody whose own records make them 21 or older on
// that day. Never a child, never anybody whose age isn't written down or is written down two ways, and never by a guess: a year alone counts as the
// youngest it can mean. No check on an age is ever told of it. It is not taken back: nobody is made older again. Nothing of it is told to the AI but the
// age they are, where it was told their age before. Pure.
import { ageNow, ageNumber, hasStopped, STOPS_FROM, surelyGrown } from "../../ages.js";
import { normalizeCharacter } from "../../character.js";
import { normalizeCircle } from "../../circle.js";
import { normalizeHousehold } from "../../household.js";
import { strangerToHim } from "../../phoneTexts.js";
import { ageSaid, isChild } from "../../sceneGate.js";
import { knows } from "./knows.js";

export const AGELESS = "No More Ageing", HIM = "him";
const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const RECORDS = ["brides", "girlfriends", "profiles", "lovers", "contacts"];
// (A child of his by a card's name, or by the day they were born where the card has them under another: sceneGate.js.)
const isTheirs = (card) => (child) => isChild(child, [card.name], card.born);
const cardOf = (world, id) => normalizeCircle(world?.circle).people.find((one) => one.id === id) || null;

// Whether everything written of them makes them 21 or older on a day: their card, a child's own record, and any age typed of them somewhere else.
const grownByAll = (world, card, date) => {
  if (!surelyGrown(card.born, date)) return false;
  const home = normalizeHousehold(world?.household), same = (one) => fold(one?.name) === fold(card.name), theirs = isTheirs(card);
  if (!normalizeCircle(world?.circle).people.filter(same).every((one) => surelyGrown(one.born, date))) return false;
  // (His own children, and those after them, are under age to every other check there is, however old: here a grown one goes by the day they were born, on
  // both their records.)
  if (ageSaid(world, card.name, { date, household: { ...home, children: home.children.filter((one) => !theirs(one)), family: list(home.family).filter((one) => !same(one)) } }) !== "adult") return false;
  return RECORDS.every((key) => list(home[key]).filter(same).every((one) => { const age = ageNumber(one.age); return age === null || age >= STOPS_FROM; }))
    && [...home.children.filter(theirs), ...list(home.family).filter(same)].every((one) => surelyGrown(one.born, date));
};
// Why somebody can't have it, or "" where they can. `who`: "him", or a card's id.
export const agelessNot = (world, who, date) => {
  if (!knows(world, AGELESS, date)) return `You need ${AGELESS} first.`;
  if (who === HIM) { const him = normalizeCharacter(world?.character); return hasStopped(him) ? "You have had it already." : !him.born ? "Put your date of birth on the You screen first." : surelyGrown(him.born, date) ? "" : `You have to be ${STOPS_FROM} first.`; }
  const card = cardOf(world, who);
  if (!card || card.status === "dead" || strangerToHim(world, card.name)) return "Choose somebody you know.";
  return hasStopped(card) ? `${card.name} has had it already.` : grownByAll(world, card, date) ? "" : `It is only for people who are ${STOPS_FROM} or older by what is written on their card.`;
};
// Everybody he could give it to, by name, himself apart; and everybody who has it: [{ id, name, age }].
const named = (world, date) => (one) => ({ id: one.id, name: one.name, age: ageNow(one, date) });
export const mayBeAgeless = (world, date) => (knows(world, AGELESS, date) ? normalizeCircle(world?.circle).people.filter((one) => !agelessNot(world, one.id, date)).map(named(world, date)).sort((a, b) => a.name.localeCompare(b.name)) : []);
export const agelessOnes = (world, date) => normalizeCircle(world?.circle).people.filter((one) => one.status !== "dead" && hasStopped(one, date)).map(named(world, date)).sort((a, b) => a.name.localeCompare(b.name));
// Given, from today: { world } or { world, problem }.
export const withAgeless = (world, who, { date }) => {
  const problem = agelessNot(world, who, date);
  if (problem) return { world, problem };
  if (who === HIM) return { world: { ...world, character: { ...world.character, stopped: date } } };
  const card = cardOf(world, who), same = (one) => fold(one?.name) === fold(card.name), theirs = isTheirs(card), children = list(world.household?.children), family = list(world.household?.family);
  return { world: {
    ...world, circle: { ...world.circle, people: list(world.circle?.people).map((one) => (same(one) ? { ...one, stopped: date } : one)) },
    ...(children.some(theirs) || family.some(same) ? { household: {
      ...world.household, children: children.map((one) => (theirs(one) ? { ...one, stopped: date } : one)),
      ...(family.length ? { family: family.map((one) => (same(one) ? { ...one, stopped: date } : one)) } : {}),
    } } : {}),
  } };
};
