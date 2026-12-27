/*! Open Historia — dirty texting: winding her up between nights © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Do 1 and 3 from your suggested" (HazePURPLEx, 2026-12-17). 1: dirty texting. A grown woman who has had him, or whom he
// is seeing, can be wound up by text, and may start it herself; how worked up she is stays on their conversation (`heat`,
// and `heatOn`, its day), fades by half a day, and the next night with her starts from there. Who may be texted so is what
// a scene may be played with (sceneGate.js): both known to be 18 or over. What she answers is hers. Pure.
import { findPerson } from "./circle.js";
import { diffGameDays, isGameDate } from "./gameDates.js";
import { leftWith } from "./afterHim.js";
import { normalizeHousehold, togetherWith } from "./household.js";
import { mirrorsOf } from "./mirrors.js";
import { textThreadWith, withThreadKept } from "./phoneTexts.js";
import { sceneGate } from "./sceneGate.js";
import { easeOf } from "./sceneEase.js";
import { hasSize, profileOf, takesOf, takesWord } from "./sizeImpact.js";

const list = (value) => (Array.isArray(value) ? value : []);
const same = (a, b) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();
const bounded = (value) => Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
const SEEING = ["dating", "girlfriend", "wife"];

// Whether the two of them text like that: somebody he has had, is seeing, or is married to, and a scene could be had with.
export const canTextDirty = (world, name, date) => {
  const card = findPerson(world?.circle, name, { loose: false });
  const close = SEEING.includes(card?.stage) || Boolean(togetherWith(world?.household, name)) || mirrorsOf(world).some((mirror) => mirror.knows === "yes" && same(mirror.name, name));
  return close && card?.status !== "dead" && sceneGate(world, [name], { date }).ok;
};

// --- How worked up she is --------------------------------------------------------------------------
export const heatNow = (thread, date) => {
  if (!thread?.heat || !isGameDate(thread.heatOn) || !isGameDate(date)) return 0;
  const days = diffGameDays(thread.heatOn, date);
  return days < 0 ? 0 : bounded(thread.heat / 2 ** days);
};
export const heatOf = (world, name, date) => heatNow(textThreadWith(world?.phone, name), date);
export const HEAT_WORDS = Object.freeze([["Not thinking about it", 0], ["Thinking about it", 10], ["Squirming", 35], ["Can't sit still", 60], ["Desperate for you", 85]]);
export const heatWord = (heat) => HEAT_WORDS.filter(([, from]) => heat >= from).at(-1)[0];
// After her text: where she says she is now. One text moves her at most 30 up, so it takes a few.
export const HEAT_STEP = 30;
export const withHeat = (world, name, said, date) => {
  // (0 is nothing said of it: a first text of hers, or an answer that left it out. It fades by itself.)
  if (!(Number(said) > 0) || !isGameDate(date) || !canTextDirty(world, name, date)) return world;
  const heat = Math.min(bounded(said), heatOf(world, name, date) + HEAT_STEP);
  return { ...world, phone: withThreadKept(world.phone, name, { heat, heatOn: date }) };
};
// Where her bar starts on the night: part of the way there already.
export const startsAt = (heat) => Math.round(heat * 0.6);
// And after a night with her it is out of her system.
export const withHeatSpent = (world, names) => list(names).reduce((now, name) => (textThreadWith(now?.phone, name)?.heat ? { ...now, phone: withThreadKept(now.phone, name, { heat: 0 }) } : now), world);

// --- What he can send ------------------------------------------------------------------------------
// Each fills the box for him to send, or change first. `had`: only for one who has had him.
export const DIRTY_LINES = Object.freeze([
  { label: "Still feel me?", text: "Can you still feel me?", had: true },
  { label: "Last time", text: "Can't stop thinking about the noise you made last time", had: true },
  { label: "Good for her?", text: "Be honest, how good was it for you last time? What do you want more of?", had: true },
  { label: "All of it", text: "Next time you're taking all of it", had: true, size: true },
  { label: "Missing you", text: "I'm hard and it's your fault" },
  { label: "What she wants", text: "Tell me exactly what you want me to do to you" },
  { label: "Where is she", text: "Where are you right now? Who's with you?" },
  { label: "Make her wait", text: "Don't touch yourself. Wait for me." },
  { label: "Come over", text: "Come over. Now. Don't bother with underwear." },
]);
export const dirtyLines = (household, name) => { const had = Boolean(togetherWith(household, name)); return DIRTY_LINES.filter((line) => (!line.had || had) && (!line.size || hasSize(household))); };

// --- What whoever writes is told -------------------------------------------------------------------
// i18n-ignore: the model's instructions, never shown.
export const dirtyTextRule = (world, name, date, { call = false } = {}) => {
  if (!canTextDirty(world, name, date)) return "\"heat\": 0.";
  const h = normalizeHousehold(world?.household);
  const had = Boolean(togetherWith(h, name));
  const profile = profileOf(h, name);
  const heat = heatOf(world, name, date);
  return [
    `DIRTY ${call ? "TALK" : "TEXTS"}: the two of you are grown and close enough to ${call ? "say filthy things on the phone" : "text filthy things"}. When he starts it, or you feel like it, you may: short, as you would really ${call ? "say" : "type"} it, explicit if that is you, shy or teasing or bossy if that is. Where you are and who is near you can make it better. You never have to: not in the mood, busy or cross is an answer too, and an everyday text of his gets an everyday answer.`,
    had && hasSize(h) ? `His size may come into it, in your own words, never as a number: you take ${takesWord(takesOf(profile))}${easeOf(profile) >= 70 ? ", and know exactly what you are missing" : ", and remember what it did to you"}.` : "",
    `"heat": how worked up these texts have you now, 0 to 100. You are at ${heat}. An everyday text leaves it about there; a good one takes it up by 10 to 30.${heat >= 60 ? " You are finding it hard to think about anything else, and it shows." : ""}`,
  ].filter(Boolean).join(" ");
};
// One who has left him, or is cold to him, does not write to say she wants him.
const cooled = (world, name) => { const card = findPerson(world?.circle, name, { loose: false }); return card?.stage === "ex" || ["hostile", "cold"].includes(card?.standing); };
// One their last night left hooked (afterHim.js).
const hooked = (world, name, date) => Number(leftWith(world, name, date)?.after === "hooked");
// For a time skip, and for whoever texts him first: the ones who may write for no better reason than wanting him.
export const mayTextDirty = (world, date, most = 6) => {
  const names = [...new Set([...normalizeHousehold(world?.household).log.rows.map((row) => row.name), ...list(world?.circle?.people).filter((person) => SEEING.includes(person?.stage)).map((person) => person.name), ...mirrorsOf(world).filter((mirror) => mirror.knows === "yes").map((mirror) => mirror.name)])]
    .filter((name) => canTextDirty(world, name, date) && !cooled(world, name)).sort((a, b) => heatOf(world, b, date) - heatOf(world, a, date) || hooked(world, b, date) - hooked(world, a, date)).slice(0, most);
  return names.length ? `Wanting him is reason enough for these to text him, and such a text may be as dirty as she is (his size and what it did to her, what she is doing about it right now), short and in her own way of texting: ${names.map((name) => { const heat = heatOf(world, name, date); return heat >= 35 ? `${name} (${heatWord(heat).replace("you", "him").toLowerCase()})` : hooked(world, name, date) ? `${name} (can't stop thinking about their last night)` : name; }).join(", ")}.` : "";
};
// For the night itself.
export const heatText = (world, names, date) => list(names).map((name) => [name, heatOf(world, name, date)]).filter(([, heat]) => heat >= 10)
  .map(([name, heat]) => `${name} comes to it already worked up from their texts (${heatWord(heat).replace("you", "him").toLowerCase()}): what was said in them is on her mind, and her bar starts at about ${startsAt(heat)}.`).join(" ");
