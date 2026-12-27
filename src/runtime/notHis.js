/*! Open Historia — who is never on his private records, by any way in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A scene asks who it may be with (sceneGate.js): a grown person, none of his family, nobody who truly lived. The log didn't: a night written by
// hand, or a line of the Advisor's, was filed with anybody, his mother among them (B-101, 24 December 2026). The same check, asked by both. It
// decides nothing more than the scene's does; whose age isn't known is let through, as it was.
import { sceneGate, saidUnderAge } from "./sceneGate.js";

const list = (value) => (Array.isArray(value) ? value : []);
// Why somebody can't be, in words for him to read; "" where they can. `them`: asked of them alone, not of his own age (who is what to him).
export const notHis = (world, name, date = "", { them = false } = {}) => {
  const sheet = world?.character, asked = { ...world, character: sheet?.born && !them ? sheet : { ...sheet, born: "1980-01-01" }, household: { ...world?.household, personal: [] } };
  const gate = sceneGate(asked, [name], { date });
  return gate.ok || gate.needsAge.length ? "" : gate.problem;
};
const parts = (text) => String(text ?? "").split(/,|&|\band\b|\+/i).map((one) => one.trim()).filter(Boolean);
const namesOf = (household) => [
  ...["brides", "girlfriends", "lovers"].flatMap((key) => list(household?.[key]).map((row) => row.name)), ...list(household?.log?.rows).map((row) => row.name),
  ...list(household?.pregnancies).map((row) => row.mother), ...list(household?.arrangements).flatMap((row) => parts(row.with)),
];
// Whom he gives what is for adults alone: his black card, a band, how attractive he finds them (household.js withoutAdultRecords). Asked of their age and nothing else.
const newlyRated = (before, after) => {
  const was = (key, name) => list(before?.[key]).find((row) => row.name === name);
  return [...list(after?.contacts).filter((row) => row.card && !was("contacts", row.name)?.card),
    ...list(after?.profiles).filter((row) => ["band", "attraction", "experience", "size"].some((key) => row[key] && row[key] !== was("profiles", row.name)?.[key]))].map((row) => row.name);
};
// The first reason why a change he made to the records by hand can't stand, or "": somebody new on them who is never his, or a night of a day to come.
export const refusedByHand = (world, before, after, date = "") => {
  const had = new Set(namesOf(before)), fresh = [...new Set(namesOf(after))].filter((name) => name && !had.has(name));
  for (const name of fresh) { const why = notHis(world, name, date); if (why) return why; }
  const child = [...new Set(newlyRated(before, after))].find((name) => name && saidUnderAge({ ...world, household: after }, name, date));
  if (child) return `${child} is under 18.`;
  const ahead = (household) => list(household?.log?.nights).filter((night) => date && night.date > date).length;
  return ahead(after) > ahead(before) ? "That day hasn't come yet." : "";
};
