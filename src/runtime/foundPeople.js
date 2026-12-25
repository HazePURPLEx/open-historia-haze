/*! Open Historia — somebody new, found when he asks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Somebody new, who fits this": he said yes at 21:42 on 2026-12-23 (HazePURPLEx; docs/integration/one-look/plan.md). One request to his AI
// each time he presses it (AI/gameplay.js findSomebodyNew), and what comes back is one person he hasn't met, kept in world.foundPeople:
//
//   { id, name, born, job, place, known, meet, wants, real, date, met, card }
//   known  what anybody could know of them; meet  a way he could; wants  what they are after, told to him only once they have met
//   real   somebody who truly lived then ("dont add it rules like its never a real person adult is fine because there are politians", 21:44):
//          as the real politicians are (inPower/), a person like anybody else here (2026-12-25), only that no scene, night or date is with them
//          (sceneGate.js)
//   met    he has met them, and `card` is theirs: put by, and nobody's to see
//
// Always 18 or over. Nothing of them is in anything the AI is sent. Once he has met them they have a card as anybody has (circle.js), which
// is given what was found where it says nothing itself, their want too; from then on the card is the one that is kept. Pure.
import { bornFromAge } from "./ages.js";
import { neverMet } from "./circle.js";
import { inPowerNamed } from "./inPower/index.js";
import { WANT_MOST } from "./wants.js";

export const FOUND_MOST = 60, ASKED_MOST = 200, TAKEN_MOST = 80;
const ADULT = 18, OLDEST = 110;
const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => clean(value, 80).toLowerCase();

const normalizeOne = (raw) => {
  const name = clean(raw?.name, 60);
  if (!name) return null;
  return {
    id: clean(raw.id, 60) || `found-${fold(name).replace(/[^\p{L}\p{N}]+/gu, "-")}`, name, born: clean(raw.born, 12), job: clean(raw.job, 120), place: clean(raw.place, 100),
    known: clean(raw.known, 300), meet: clean(raw.meet, 240), wants: clean(raw.wants, WANT_MOST.wants), ...(raw.real === true ? { real: true } : {}), ...(raw.met === true ? { met: true, ...(clean(raw.card, 80) ? { card: clean(raw.card, 80) } : {}) } : {}), date: clean(raw.date, 12),
  };
};
export const foundOf = (world) => list(world?.foundPeople).map(normalizeOne).filter(Boolean).slice(-FOUND_MOST);
// Only where there is anybody, so a save without them is as it was.
const withList = (world, people) => { const { foundPeople: _was, ...rest } = world; return people.length ? { ...rest, foundPeople: people.slice(-FOUND_MOST) } : rest; };
const named = (people, name) => list(people).find((one) => fold(one?.name) === fold(name)) || null;
// The card of one of them: the very one where it is known, whatever it is called by now, else by name.
const cardOf = (people, one) => (one.card ? list(people).find((card) => card?.id === one.card) : null) || named(people, one.name);

// What the answer has to be: "" where it will do, else what is wrong with it.
export const answerProblem = (answer) => {
  if (!clean(answer?.name, 60)) return "name is needed: first name and surname.";
  const age = Number(answer.age);
  return Number.isInteger(age) && age >= ADULT && age <= OLDEST ? "" : "age must be a whole number, 18 or over.";
};
// The one who came back, kept; or, where the game has somebody of that name already, that one: { world, name, made }.
export const withSomebodyNew = (world, answer, { date = "", taken = [] } = {}) => {
  if (answerProblem(answer)) return { world, name: "", made: false };
  const name = clean(answer.name, 60), had = [...taken, ...foundOf(world).map((one) => one.name)].find((other) => fold(other) === fold(name));
  if (had) return { world, name: clean(had, 60), made: false };
  return { world: withList(world, [...foundOf(world), normalizeOne({ ...answer, id: "", born: bornFromAge(answer.age, date), date })]), name, made: true };
};
export const withoutSomebody = (world, id) => withList(world, foundOf(world).filter((one) => one.id !== id));

// Once he has met one of them: their card is given what it says nothing of, and what was found is put by with it. (It was let go of, so an
// Undo of the meeting took the card and left nobody.) Where that card has gone again they are somebody he hasn't met, as before.
export const settleFound = (world) => {
  const found = foundOf(world), cards = world?.circle?.people;
  if (!found.length || !Array.isArray(cards)) return world;
  const met = found.filter((one) => { const card = named(cards, one.name); return card && !one.met && !neverMet(card); });
  const kept = found.map((one) => { const card = met.includes(one) || one.met ? cardOf(cards, one) : null; return card ? { ...one, met: true, ...(card.id ? { card: clean(card.id, 80) } : {}) } : one.met ? normalizeOne({ ...one, met: false }) : one; });
  if (JSON.stringify(kept) === JSON.stringify(found)) return world;
  const people = !met.length ? cards : cards.map((card) => {
    const one = named(met, card?.name);
    if (!one) return card;
    const given = { born: one.born, where: one.place, notes: one.known, ...(card.title || card.role ? {} : { role: one.job }), ...(card.noWants ? {} : { wants: one.wants }) };
    return { ...card, ...Object.fromEntries(Object.entries(given).filter(([key, value]) => value && !clean(card[key], 20))) };
  });
  return { ...withList(world, kept), circle: { ...world.circle, people } };
};
// Somebody who truly lived: a politician of the day, or a real one he found. Asked only for a scene, a night or a date.
export const isRealPerson = (world, name) => Boolean(inPowerNamed(name)?.real) || foundOf(world).some((one) => one.real && (fold(one.name) === fold(name) || (one.card && fold(cardOf(world?.circle?.people, one)?.name) === fold(name))));
