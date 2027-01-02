/*! Open Historia — an evening with somebody © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// An ordinary evening: a table in the bar, the sofa at home, a dance. Where it is, what somebody says yes to by how close the two are, and whether "Go to my
// place" is there. It is asked of the game's own records; the AI is not asked, and only answers what he says aloud (talk/told.js). Pure.
import { findPerson } from "../circle.js";
import { keepsBedroom } from "../bedroom.js";
import { knownWomen, normalizeHousehold } from "../household.js";
import { trulyLives } from "../inPower/leaders.js";
import { mirrorsOf } from "../mirrors.js";
import { withoutFamily } from "../people.js";
import { homeOf } from "../person.js";
import { apartOn, normalizeSchedule, upThere, withPlan } from "../schedule.js";
import { sceneGate } from "../sceneGate.js";
import { AWAY, CLOSE_AT, TEMPTED_AT, womenOf } from "../theWeb.js";
import { partOfDay } from "./where.js";

const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const list = (value) => (Array.isArray(value) ? value : []);
const together = (world, name, card) => { const home = normalizeHousehold(world?.household), her = (one) => fold(one?.name) === fold(name); return ["dating", "girlfriend", "wife"].includes(card?.stage) || home.brides.some(her) || home.girlfriends.some(her) || home.lovers.some((one) => her(one) && one.status === "ongoing"); };

// Where he can be with somebody besides an evening in a bar or at home: a place on the map (GameUI, PoliticalMap/places), by day as well. None has a room of its own but work.
const OUT = Object.freeze({ gym: "withgym", shop: "withshop", work: "withwork", street: "withstreet" });
/** Where an evening is, and what they are doing there, as talk/told.js spotTold knows it. */
export const spotOf = (at, doing) => (OUT[at] ? OUT[at] : at === "pub" && doing !== "dance" ? "pub" : at === "park" ? "walk" : at === "mess" ? "messtable" : `${doing === "dance" ? "dance" : ""}${at === "home" ? "sofa" : "table"}`);
/** Which of the scene maker's rooms it is played in; "" on a walk, which is where he walks already. Aboard it is the lounge of the ship and no other. */
export const roomOf = (at) => ({ bar: { place: "cafe" }, pub: { place: "cafe" }, work: { place: "office" }, gym: { place: "plain" }, shop: { place: "plain" }, street: { place: "plain" }, home: { place: "living" }, mess: { place: "lounge", stay: true } })[at] || null;
/** Where it begins when nothing says so: at home with his wife, else out. */
export const beginsAt = (world, name) => { const card = findPerson(world?.circle, name, { loose: false }), her = (one) => fold(one?.name) === fold(name); return card?.stage === "wife" || normalizeHousehold(world?.household).brides.some(her) ? "home" : "bar"; };
/** The town it is in, for what they are told: where he is up there, else his home. */
export const townOf = (world, date) => upThere(world, date)?.where || homeOf(world) || "town";
/** An evening is an evening: by day the hour of it is seven. Anywhere else it is what the clock says. */
export const hourOf = (hour, at = "") => (partOfDay(hour) === "day" && !OUT[at] ? 19 : hour);

// How close they are: 0 they can't stand him, 1 they know him, 2 a friend or fond of him, 3 together with him, or as good as.
export const closeness = (world, name) => {
  const card = findPerson(world?.circle, name, { loose: false }), web = womenOf(world).find((one) => fold(one.name) === fold(name)), fond = ["warm", "close"].includes(card?.standing);
  if (card?.standing === "hostile") return 0;
  const is = together(world, name, card) || web?.warmth >= TEMPTED_AT || (card?.stage === "talking" && fond) ? 3 : fond || web?.warmth >= CLOSE_AT || ["talking", "friend", "family"].includes(card?.stage) || ["friend", "circle"].includes(card?.group) ? 2 : 1;
  return card?.standing === "cold" ? 1 : is;
};
const NEEDS = Object.freeze({ sit: 1, dance: 2, hug: 2, kiss: 3 });
const YES = Object.freeze({ sit: "You sit down together.", dance: "You dance.", hug: "You hold each other.", kiss: "You kiss." });
const NO = Object.freeze({ sit: "They would rather not sit down with you.", dance: "They shake their head. You aren't close enough for a dance yet.", hug: "They step back. You aren't close enough for a hug yet.", kiss: "They turn their face away. You aren't close enough for a kiss yet." });
/** What comes of it when he asks for one of them: { yes, says }. */
export const askedFor = (step, world, name) => { const yes = closeness(world, name) >= NEEDS[step]; return { yes, says: yes ? YES[step] : ["cold", "hostile"].includes(findPerson(world?.circle, name, { loose: false })?.standing) ? "They would rather not. You don't get on well at the moment." : NO[step] }; };

/** Whether there can be one: { ok, problem, needsAge }, by the scene's own check of ages (sceneGate.js); `away`: he is on another world than they are (never asked where he stands before them, `there`). */
export const mayMeet = (world, name, date, { there: with_ = false } = {}) => {
  const card = findPerson(world?.circle, name, { loose: false }), there = upThere(world, date);
  if (card && AWAY.has(card.status)) return { ok: false, problem: "They can't come.", needsAge: [] };
  if (!with_ && apartOn(world)?.(date, name) && fold(card?.where) !== fold(there?.where)) return { ok: false, away: true, problem: "", needsAge: [] };
  return sceneGate(world, [name], { date, ageOnly: true });
};
/** The things there are to do. `drawn`: "her" or "him", as they are drawn. Nobody dances, hugs or kisses on the walk itself, nor where the two can't be shown doing it; nobody who truly lives is drawn at all. */
export const stepsFor = (world, name, { date, at, drawn }) => {
  if (OUT[at] || trulyLives(world, name)) return [];
  if (at === "park" || drawn !== "her") return ["sit"];
  return ["sit", "dance", "hug", ...(!sceneGate(world, [name], { date }).ok ? [] : ["kiss"])];
};
const SEEING = new Set(["talking", "dating", "girlfriend", "wife", "ex"]);
/** Whether "Go to my place" is there: for those the page it opens offers already (GameUI/advisor.jsx selectPickable), and nobody else. That page checks everything itself. */
export const goesHome = (world, name) => keepsBedroom(world?.household?.bedroom) && !trulyLives(world, name)
  && withoutFamily([...knownWomen(world?.household), ...list(world?.circle?.people).filter((one) => one?.name && one.status !== "dead" && SEEING.has(one.stage)).map((one) => one.name), ...mirrorsOf(world).filter((one) => one.knows === "yes").map((one) => one.name)], world?.circle).some((one) => fold(one) === fold(name));

/** The date in his week that this was, over and done. */
export const withDateDone = (world, id) => { const plan = id && normalizeSchedule(world?.schedule).plans.find((one) => one.id === id && one.status === "planned"); return plan ? { ...world, schedule: withPlan(world.schedule, { ...plan, status: "done" }) } : world; };
