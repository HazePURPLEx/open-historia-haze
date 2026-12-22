/*! Open Historia — who catches his eye © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "should we edit prompts so the players advisor / perhaps dick also notices people that are a 8/9/10 on the
// attractiveness scale automatically" (HazePURPLEx, 2026-12-21). By the rating on each profile (household.js
// `attraction`, 1 to 10, set by the Advisor when she first comes into the story, or by him on her card), never by
// guessing from words. Only someone whose age is known to be 18 or over (sceneGate, as a scene asks). Pure.
import { bookOwner } from "./dicksBook.js";
import { normalizeHousehold } from "./household.js";
import { sceneGate } from "./sceneGate.js";

const STRIKING = 8;
const MOST = 12;
// [{ name, attraction }], the most striking first: adults on his records rated 8 to 10.
export const strikingPeople = (world, { date = "" } = {}) => {
  const h = normalizeHousehold(world?.household);
  return h.profiles.filter((profile) => profile.name && profile.attraction >= STRIKING && sceneGate(world, [profile.name], { date }).ok)
    .sort((a, b) => b.attraction - a.attraction || a.name.localeCompare(b.name)).slice(0, MOST)
    .map((profile) => ({ name: profile.name, attraction: profile.attraction }));
};
const listed = (people) => people.map((person) => `${person.name} (${person.attraction})`).join(", ");

// For the Advisor. i18n-ignore: the model's instructions, never shown.
export const strikingBlock = (world, { date = "" } = {}) => {
  const h = normalizeHousehold(world?.household);
  const voice = bookOwner(world);
  const people = strikingPeople(world, { date });
  if (!people.length && !h.profiles.length && !voice) return "";
  return [
    "[Who Catches His Eye]",
    people.length ? `On his records, the ones he finds striking (out of 10): ${listed(people)}.` : "",
    `When one of them is in the scene, the narration lets him notice her: what catches his eye, and how he takes it in${voice ? `; and ${voice}, heard in every reply, says so out loud in his own way` : ""}. More for a 10 than an 8.`,
    `When a woman first comes into the story, her profile line rates her as the household's rules say; an 8 to 10 is striking, and he notices her on sight${voice ? `, and so does ${voice}` : ""}. Most people are not: keep it for those who are.`,
    // The scenario's own rule: a woman is never described by a score (Fate 6.5: "never as a study, with no symmetry,
    // ratios, rankings, metrics or scores").
    "The numbers are for you alone: never say or show one. Say what catches his eye in words: her face, her hair, how she moves.",
    "Only someone whose age is known to be 18 or over is rated, noticed this way or remarked on.",
  ].filter(Boolean).join("\n");
};

// For a time skip. i18n-ignore: the model's instructions, never shown.
export const strikingSkipText = (world, { date = "" } = {}) => {
  const people = strikingPeople(world, { date });
  return people.length ? `Who catches his eye (out of 10): ${listed(people)}. An event that has him with one of them lets him notice her, in words, never by the number.` : "";
};
