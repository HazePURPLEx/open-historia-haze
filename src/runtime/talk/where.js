/*! Open Historia — who is in a city of his, and where at what hour © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He goes out to find them: his partner at home or at work, friends in the bar of an evening, his dealer in an alley once it is dark. Worked out from who they
// are, the day and the hour, so it is the same whenever it is asked and a save keeps nothing of it. The AI is not asked. Pure.
import { normalizeCircle } from "../circle.js";
import { diffGameDays, isGameDate } from "../gameDates.js";
import { normalizeHousehold } from "../household.js";
import { ageSaid } from "../sceneGate.js";
import { upThere } from "../schedule.js";
import { spotSaid } from "../space/age/him.js";
import { pickOf } from "../space/age/waits.js";
import { dealerIn } from "./dealer.js";

const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
/** "day" from seven in the morning, "evening" from six, "night" from eleven. */
export const partOfDay = (hour) => (hour >= 7 && hour < 18 ? "day" : hour >= 18 && hour < 23 ? "evening" : "night");
const weekend = (date) => isGameDate(date) && ((diffGameDays("2001-01-01", date) % 7) + 7) % 7 > 4;
const PARTNER = new Set(["dating", "girlfriend", "wife"]);
/** What somebody on his cards is to him here: "partner", "friend" or "known". */
export const kindOf = (card) => (PARTNER.has(card?.stage) ? "partner" : card?.stage === "friend" || ["friend", "circle"].includes(card?.group) ? "friend" : "known");

/** Whether somebody he knows can be set down in the city: about still, and grown up by the game's own check (sceneGate.js). Nobody else is: every body and head it draws is an adult's. */
export const mayStand = (world, card, date, household) => (card.status === "active" || card.status === "wounded") && ageSaid(world, card.name, { date, ...(household ? { household } : {}) }) === "adult";
/** Those he knows who are in a city: whoever came with him, whoever's card says they live there, and his dealer there once met. [{ name, card, kind, lives, hers }], `hers`: a woman who is his by his records, whatever her card calls her. */
export const knownIn = (world, colony, date) => {
  const place = spotSaid(world, colony.id, date), there = upThere(world, date), along = there && fold(there.where) === fold(place) ? there.with.map(fold) : [], dealer = fold(dealerIn(world, colony, date)?.name), household = normalizeHousehold(world?.household), his = new Set([...household.brides, ...household.girlfriends, ...household.lovers].map((one) => fold(one.name)));
  return normalizeCircle(world?.circle).people.flatMap((card) => {
    const with_ = along.includes(fold(card.name)), lives = fold(card.where) === fold(place);
    return (with_ || (lives && card.stage)) && mayStand(world, card, date, household) ? [{ name: card.name, card, kind: fold(card.name) === dealer ? "dealer" : kindOf(card), lives, hers: his.has(fold(card.name)) }] : [];
  });
};
// Which kind of district somebody who lives there works in, by what they are good at (governed.js skillsOf).
const WORKS = Object.freeze({ people: "farm", building: "mine", ships: "shipyard", energy: "power", money: "works" });
const NO_WORK = new Set(["homes", "park"]);
/** Where somebody is at an hour: { at: "home" | "work" | "bar" | "park" | "alley", what: the kind of district they work in }; null where they aren't about. */
export const whereAt = ({ name, kind, good = "", lives = false }, { hour, date, plots = [] }) => {
  const part = partOfDay(hour), luck = (many, of) => pickOf(`${of} ${name} ${date}`, many), jobs = plots.filter((one) => !one.on || one.on <= date).map((one) => one.what).filter((what) => !NO_WORK.has(what));
  if (kind === "dealer") return part === "day" ? null : { at: "alley", what: "" };
  if (part === "night") return kind === "friend" && (hour >= 23 || hour < 2) ? { at: "bar", what: "" } : { at: "home", what: "" };
  if (part === "evening") return { at: kind === "friend" || luck(3, "evening") === 0 ? "bar" : "home", what: "" };
  if (!lives || weekend(date) || !jobs.length) return { at: luck(2, "day") ? "park" : "home", what: "" };
  // (The same work every day: only the name says which, where what they are good at has no district here.)
  return { at: "work", what: jobs.includes(WORKS[good]) ? WORKS[good] : jobs[pickOf(`work ${name}`, jobs.length)] };
};
/** Everybody he knows there with where they are: [{ …, spot }]. */
export const aboutNow = (world, colony, { date, hour }) => knownIn(world, colony, date).flatMap((one) => { const spot = whereAt(one, { hour, date, plots: colony.plots }); return spot ? [{ ...one, spot }] : []; });
