/*! Open Historia — the drugs of the black market, and who is on one now © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "illegal stuff even like drugs from black market. that should impact you and NPC's … maybe on your speach" (HazePURPLEx, 2026-12-25,
// docs/integration/shop/README.md). His word at 02:37: no downsides, no addiction, no police. So a drug changes how somebody talks and
// feels till the day is over, and nothing else: no number moves, and nothing he types is touched.
//
// What anybody has had, and the list of the drugs, are in taking.js, with drink and tobacco. Here: his own, offering, and what the AI is told.
//
// What he has bought is an ordinary thing of his (character.js possessions), told by its id, `drug-<id>`: never by its name.
// An NPC takes something only when he has offered it, saying what it is, and they said yes (tookIt); a grown-up on his records, and nobody
// else, can be offered any (mayOffer.js). Nothing here is told to a scene. Pure.
import { normalizeCharacter } from "./character.js";
import { canOffer } from "./mayOffer.js";
import { DRUGS, FOOD, drugById, drugWord, drunkNow, highNow, hungover, itemIdOf, smokedOn, takenRows, takesOf, usedUp, withTaken } from "./taking.js";

export { DRUGS, drugById, drugOfItem, drugWord, itemIdOf } from "./taking.js";
export { canOffer } from "./mayOffer.js";

const clean = (value, most = 80) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => clean(value).toLowerCase();
// What somebody ("" for him) is on today: the drugs, each once.
export const onNow = (world, who, date) => (date ? highNow(world, who, date).map((one) => one.drug) : []);

// What he has of them: [{ drug, item }], in the list's order.
export const hisDrugs = (world) => {
  const items = normalizeCharacter(world?.character).possessions;
  return DRUGS.map((drug) => ({ drug, item: items.find((item) => item.id === itemIdOf(drug)) })).filter((row) => row.item);
};
// A thing of his that can be taken or offered, by a drug's id or its own: a drug, a bottle, a packet. { item, what } or null.
export const takeable = (world, id) => {
  const item = normalizeCharacter(world?.character).possessions.find((one) => one.id === id || (drugById(id) && one.id === itemIdOf(drugById(id)))), what = item ? takesOf(item) : "";
  return what ? { item, what } : null;
};
// One of it taken off what he has: a pill, a glass, a cigarette.
const oneLess = (world, item) => {
  const character = normalizeCharacter(world?.character);
  return { ...world, character: { ...character, possessions: character.possessions.flatMap((one) => (one.id === item.id ? [usedUp(one).item].filter(Boolean) : [one])) } };
};
// He takes one. { world, problem }
export const takeOne = (world, id, date) => {
  const had = takeable(world, id);
  return had ? { world: withTaken(oneLess(world, had.item), "", had.what, 1, date), problem: "" } : { world, problem: "You haven't got any." };
};
// They said yes to what he offered: one of his is gone, and they have had it till the day is over.
export const tookIt = (world, name, id, date) => {
  const had = takeable(world, id);
  return had && canOffer(world, name, date) ? withTaken(oneLess(world, had.item), name, had.what, 1, date) : world;
};

// --- What the AI is told, only while somebody is on something ---------------------------------------------------------
// "drunk (…) and on weed (…) and cocaine (…)"; with a second one of the same that day, "very high on weed (…)".
const how = (world, who, date) => { const drunk = date ? drunkNow(world, who, date) : null, on = date ? highNow(world, who, date) : [], one = ({ drug }) => `${drugWord(drug)} (talks ${drug.talk}; ${drug.feel})`, plain = on.filter((entry) => !entry.very), very = on.filter((entry) => entry.very); return [drunk ? `${drunk.id} (${drunk.talk})` : "", plain.length ? `on ${plain.map(one).join(" and ")}` : "", very.length ? `very high on ${very.map(one).join(" and ")}` : ""].filter(Boolean).join(" and "); };
// (Him alone: for somebody on the phone with him, who can hear it.)
export const hisHighText = (world, date, him = "he") => (how(world, "", date) ? `Today, till the day is over, ${him} is ${how(world, "", date)}. Whoever is with him may see it, and hear it. It never changes his own words or stops anything he does.` : "");
// (The morning after, that day alone: taking.js hungover.)
const hungoverText = (world, date, him) => (hungover(world, date) ? `${him.replace(/^./, (c) => c.toUpperCase())} drank far too much yesterday, and today ${him} looks and sounds it: people may make fun of it. It changes nothing ${him} says or does.` : "");
// (For whoever is with him: that, and that he has smoked today.)
export const besideHimText = (world, date, him = "he") => [hisHighText(world, date, him), hungoverText(world, date, him), smokedOn(world, "", date) ? `${him.replace(/^./, (c) => c.toUpperCase())} has smoked today. Most people take no notice of it; a few find it cool and a few think it a bad habit, whichever fits who they are, and they stay the same about him.` : ""].filter(Boolean).join(" ");
// (For whoever he is texting, who can't see him.)
export const textedHighText = (world, date, him = "he") => (how(world, "", date) ? `Today, till the day is over, ${him} is ${how(world, "", date)}. You can't see it: you know it only if he tells you or his own words show it.` : "");
// (For a time skip: as it begins.)
export const startsHighText = (world, date, him = "he") => (how(world, "", date) ? `As the period begins ${him} is ${how(world, "", date)}. People there may see it. It is gone by the next day, and it changes no order of his.` : hungoverText(world, date, him));
// (For the Advisor: him, and whoever took something he offered today.)
export const highText = (world, date, him = "he") => {
  const names = [...new Set(takenRows(world).filter((row) => row.who && row.date === date).map((row) => row.who))].filter((name) => how(world, name, date));
  return [
    hisHighText(world, date, him),
    hungoverText(world, date, him),
    names.length ? `On something today, by their own choice: ${names.map((name) => `${name}, ${how(world, name, date).replace(/^on /, "")}`).join("; ")}.` : "",
  ].filter(Boolean).join(" ");
};
export const theirHighText = (world, name, date) => (how(world, name, date) ? `You chose to take something today and are ${how(world, name, date)}. Write as yourself like that. It wears off by tomorrow.` : "");
// He offers one, by text or on a call: the answer's own line says whether they took it.
const OFFERED = { drink: "a drink", smoke: "a smoke" };
export const offerText = (drug, him = "He") => `${him} is offering you ${drug.id ? drugWord(drug) : drug.name.toLowerCase()}, and you know what it is. Say yes or no as you truly would. If you take it, "records" holds exactly one line, TAKES > yes; if not, TAKES > no.`;
// (By what is offered, a drug's id or a thing of his: "a drink (Bottle of gin)".) "" where he has none of it.
export const offerSaid = (world, id, him = "He") => { const had = takeable(world, id); return had && had.what !== FOOD ? offerText({ name: drugById(had.what)?.name || `${OFFERED[had.what]} (${had.item.name})` }, him) : ""; };
const TAKES = /^\s*TAKES\s*>\s*(yes|no)\s*$/i;
export const saidYes = (records) => (Array.isArray(records) ? records : []).some((line) => TAKES.exec(String(line))?.[1]?.toLowerCase() === "yes");
export const withoutTakes = (records) => (Array.isArray(records) ? records : []).filter((line) => !TAKES.test(String(line)));
