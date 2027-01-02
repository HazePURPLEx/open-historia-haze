/*! Open Historia — going back to earlier today © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "We should play around the whole time travel aspect" (HazePURPLEx, 2026-12-16): Rewind takes him back to an earlier
// moment of the same day, and only he remembers what came after. As he sends each message to his Advisor the game keeps
// how his records stood (world.moments), today's alone: the newest whole, each before it only where it differs from the
// next, so a dozen cost little more than one. Going back puts the records as they stood; the chat's side is
// GameUI/advisor.jsx. Never past a scene on the scene screen (AI/gameplay.js endScene clears them). Pure.

import { normalizeCharacter } from "./character.js";
import { withSumsWoundBack } from "./countrySums.js";
import { hisOffices, officesKept, withOfficesKept } from "./leadersChanged.js";

export const MOMENT_SECTIONS = Object.freeze(["household", "character", "science", "schedule", "circle", "person", "ventures", "deals", "phone", "government", "advisorOrders", "nativeEvents",
  // What a chat can move the same day: a side in a vote, his country's numbers, and the laws (HazePURPLEx said yes to THE-PLAN.md,
  // 2026-12-22, "Records in the save"). Left out, going back took back what he said and left the vote where he had pushed it.
  "votes", "countrySums", "regions", "laws",
  // What he has told a war to do, which nothing has carried out yet (hisPart.js).
  "warOrders",
  // The units he has made (units.js), and his formations (formations.js).
  "hisUnits", "hisFormations",
  // What he has sent up (space/atWork.js).
  "hisSpace",
  // What he has on the Net (net/kept.js).
  "net",
  // The Architect's web (theWeb.js): who is on it, and how each stands.
  "web",
  // Who of it sits in a house, and what is voted on there (theHouse.js).
  "house",
  // Religions he founded, and who joined or left the others (religions/kept.js).
  "religions",
  // The plots he has on the Atlas (plots.js).
  "plots",
  // The markers he put on the map (ownMarkers.js).
  "ownMarkers",
  // The cards that come to him without the AI (lifeCards/).
  "lifeCards",
  // What is on its way to a rocket (freight.js).
  "freight",
  // What people are like (nature/).
  "nature",
  // What people are up to (schemes/).
  "schemes"]);
// (In a game with others in space, what they have goes back too: owners/books.js.)
const OTHERS = Object.freeze([...MOMENT_SECTIONS, "spaceOwners", "spaceShared"]), keptOf = (world) => (world?.spaceOwners ? OTHERS : MOMENT_SECTIONS);
export const MOMENTS_MOST = 12;
const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const alike = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

// Whether he can go back at all: a power of his that does (character.js POWER_ACTS).
export const canGoBack = (world) => normalizeCharacter(world?.character).powers.some((power) => power.act === "back");
export const momentsToday = (world, date) => (world?.scene ? [] : list(world?.moments).filter((moment) => moment?.id && moment.date === date));

// The world with this moment kept: `id` the message he is about to send, its `text`, and the ids of the actions queued.
export const withMoment = (world, { id, text = "", date = "", actions = [] }) => {
  if (!canGoBack(world)) return world;
  const sections = Object.fromEntries(keptOf(world).map((key) => [key, world[key] ?? null]));
  // An office of his, which a chat can end ("I resign").
  const his = hisOffices(world, world.person?.name).map((one) => one.country);
  const offices = his.length ? { offices: officesKept(world, his) } : {};
  const before = list(world.moments).filter((moment) => moment.date === date && moment.id !== id);
  const last = before.at(-1);
  const trimmed = last ? [...before.slice(0, -1), { ...last, sections: Object.fromEntries(Object.entries(last.sections).filter(([key, value]) => !alike(value, sections[key]))) }] : [];
  return { ...world, moments: [...trimmed, { id, date, text: clean(text).slice(0, 160), actions: list(actions), ...offices, sections }].slice(-MOMENTS_MOST) };
};
// The world as it stood at a moment: { world, moment }, or null for one that is not kept. The moments after it go.
export const backTo = (world, id) => {
  const moments = list(world?.moments);
  const at = moments.findIndex((moment) => moment.id === id);
  if (at < 0) return null;
  const next = { ...world, moments: moments.slice(0, at) };
  for (const key of keptOf(next)) {
    const from = moments.slice(at).find((moment) => Object.hasOwn(moment.sections, key));
    if (!from) continue;
    if (from.sections[key] === null) delete next[key]; else next[key] = from.sections[key];
  }
  // The moment kept before this one is whole again, as the newest must be.
  const last = next.moments.at(-1);
  if (last) next.moments = [...next.moments.slice(0, -1), { ...last, sections: Object.fromEntries(keptOf(next).map((key) => [key, Object.hasOwn(last.sections, key) ? last.sections[key] : next[key] ?? null])) }];
  // (The country's own record holds the same numbers, and is not one of the records kept.)
  Object.assign(next, withSumsWoundBack(moments[at].offices ? withOfficesKept(next, moments[at].offices) : next, world));
  // The power's use is his to keep: he remembers.
  const sheet = normalizeCharacter(next.character);
  next.character = { ...sheet, powers: sheet.powers.map((power) => (power.act === "back" ? { ...power, uses: [...power.uses, { date: moments[at].date, note: `back to before "${moments[at].text.slice(0, 80)}"` }], lastUsed: "" } : power)) };
  return { world: next, moment: moments[at] };
};
// What stands in the chat in place of what never happened: for him to read, and for the story to go on from.
// i18n-ignore: chat text the Advisor reads.
export const rewindNote = (moment, gone) => {
  const told = list(gone).filter((message) => message?.role === "user" || message?.role === "advisor").map((message) => {
    const text = clean(String(message.text ?? "").split("\n").filter((line) => !/^\s*(?:\[[A-Z]|\*\*\[|\d{1,2}[.)]\s|---)/.test(line)).join(" ").replace(/\*\*/g, ""));
    return text ? `- ${message.role === "user" ? "You: " : ""}${text.length > 320 ? `${text.slice(0, 317)}…` : text}` : "";
  }).filter(Boolean).slice(0, 14);
  return [
    `**You went back to the moment before "${moment.text}".** None of what came after has happened, and nobody remembers it but you.`,
    told.length ? `What only you remember:\n${told.join("\n")}` : "",
    "Everyone is as they were at that moment: they know, want and feel what they did then. What you know now changes what you do, not what they are.",
  ].filter(Boolean).join("\n\n");
};
