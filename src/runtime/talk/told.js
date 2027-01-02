/*! Open Historia — what somebody he talks to face to face is told © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He is standing in front of them in a city of his. They answer as they do on the phone, out of the same memory and in the same request (AI/gameplay.js
// answerPhoneText); only how they speak, and where they are, is said here. Pure.
//   here   { aboard: true, place: "the Bastion", spot, hour }, where it is somebody of his crew on his ship (space/age/crewed.js crewLine says who they are); or
//          (an evening with somebody, talk/evening.js, has six places of its own, and needs no colony); or
//          (`does: true`: the screen shows what they do and their face too (GameUI/evening), so they are asked for both; a talk in a street of a city of his asks for what they say, as ever); or
//          { colony: its id, place: "Mars Base, on Mars", spot: { at, what }, hour, stranger, dealer, lives: they live there, opened: what the game had them say as he went by }
import { addGameDays } from "../gameDates.js";
import { districtOf } from "../space/age/districts.js";
import { giftsAt } from "../space/age/green.js";
import { runsShort, shortSaid } from "../space/age/runsShort.js";
import { TALK_FACES } from "./faces.js";
import { partOfDay } from "./where.js";

// i18n-ignore: the model's own data, never shown.
export const spotTold = ({ at, what = "" } = {}) => ({ home: "outside your home", work: `at your work, by the ${(districtOf(what)?.name || "works").toLowerCase()}`, bar: "in the bar", park: "in the park", alley: "in a back alley", street: "in the street", bridge: "on the bridge", mess: "in the mess", bay: "in the medical bay", engines: "in the engine room", cockpit: "in the cockpit",
  table: "at a table with him in the bar", sofa: "on the sofa with him at his home", dancetable: "dancing with him in the bar", dancesofa: "dancing with him at his home", walk: "on a walk with him in the park", messtable: "at a table with him in the mess",
  pub: "at a table with him in the pub", withgym: "in the gym with him", withshop: "in a shop with him", withwork: "at work with him", withstreet: "in the street with him" })[at] || "in the street";
// i18n-ignore: the model's instructions, never shown.
const ONLY_SAID = "No emojis and nothing you do, only what you say.", SAID_AND_DONE = `No emojis. "text" is only what you say. "does" is what you do while you say it, as somebody watching would see it, in one short sentence, or empty. "face" is how you look: ${TALK_FACES.slice(0, -1).join(", ")} or ${TALK_FACES.at(-1)}.`;
// What he has just done in front of them instead of saying it, answered. i18n-ignore: the model's instructions, never shown.
export const answerWhatHeDid = (author) => `He is in front of you. His last line above is what he has just done, not said. It has happened, exactly as it is written. Answer it as ${author} would, in what you do, what you say, or both. "from" is your own name.`;
// i18n-ignore: the model's instructions, never shown.
export const faceToFace = (here, { him = "him" } = {}) => `HOW YOU SPEAK: you are face to face with ${him}, ${spotTold(here.spot)} in ${here.place}. It is ${{ day: "daytime", evening: "evening", night: "late at night" }[partOfDay(here.hour)]}. You are talking, not texting. Say what you say aloud, one to three short sentences, as people really talk. ${here.does ? SAID_AND_DONE : ONLY_SAID} "more" and "photo" stay empty. "endsCall" is true only when you say goodbye or walk away with this.${here.stranger ? ` ${him} ${{ bar: "has just come up to you in the bar", park: "has just stopped you in the park" }[here.spot?.at] || "has just stopped you in the street"}. You have never spoken before; you know his face, as everybody here does.${here.opened ? ` As he went by you had said: "${here.opened}"` : ""}` : ""} You can't give him money, things or anything else by saying so.`;
// What whoever lives there knows of it, from the game's records. i18n-ignore: the model's own data, never shown.
export const cityTold = (world, colony, date) => {
  const since = addGameDays(date, -365), built = [...new Set(colony.plots.filter((one) => !one.was && !one.lost && one.on <= date && one.on > since).map((one) => districtOf(one.what)?.name.toLowerCase()))], short = runsShort(world, date).find((one) => one.out);
  return `You live in ${colony.name}, his city: ${colony.people.toLocaleString("en-GB")} people, begun in ${colony.since.split("-")[0]}. ${giftsAt(world, colony.place, date).open ? "You can breathe outside." : "You live under domes; outside you need a mask."}${built.length ? ` New this last year: ${built.join(", ")}.` : ""}${short ? ` ${shortSaid(short).replace(/^Your people/, "The people")}.` : ""}`;
};
