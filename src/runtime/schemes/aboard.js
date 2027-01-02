/*! Open Historia — friends aboard the player's ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A friend who comes to work aboard is one of the crew like any other (space/age/crewed.js), with the card they have had all along. What they can do goes by
// what they were born with, what they like by what life made of them, and they start out thinking of the player as they did on the ground. Pure.
import { natureOf } from "../nature/index.js";
import { JOBS, paysFor } from "../space/age/crew.js";
import { crewBy, hisCrew, withCrewLetGo, withHired } from "../space/age/crewed.js";
import { drawnAs } from "../space/age/locals.js";
import { everAboard, namesIn, tidyName } from "../space/age/named.js";
import { flownShip, ownShips } from "../space/age/pilot.js";
import { withAgeOn } from "../space/age/record.js";
import { feelOf, friendsOf, isSo } from "./minds.js";

const held = (value) => Math.max(0, Math.min(100, Math.round(value)));
// Which of the five makes somebody good at a job.
const GOOD_BY = Object.freeze({ pilot: "reflexes", gunner: "reflexes", engineer: "mind", doctor: "mind" });
const LIKES = Object.freeze({ brave: "won", ruthless: "bounty", greedy: "smuggling", kind: "rescue", loyal: "cargo", ambitious: "bounty", suspicious: "cargo", hotheaded: "won" });
const HATES = Object.freeze({ brave: "fled", kind: "killed", loyal: "fled", suspicious: "smuggling", ambitious: "fled", hotheaded: "fled", greedy: "killed", ruthless: "fled" });
export const skillFor = (world, card, job, date) => 20 + 4 * (natureOf(world, card, date)?.genes[GOOD_BY[job]]?.n || 5);
/** What a friend would be best at, of the jobs nobody does yet where there are any. */
export const jobFor = (world, card, date) => { const done = new Set(hisCrew(world).map((one) => one.job)), free = Object.keys(JOBS).filter((job) => !done.has(job)); return (free.length ? free : Object.keys(JOBS)).reduce((best, job) => (skillFor(world, card, job, date) > skillFor(world, card, best, date) ? job : best)); };
/** Friends of the player's who would come aboard and aren't there. */
export const wouldCome = (world, date) => { const there = new Set(hisCrew(world).map((one) => one.circle).filter(Boolean)); return ownShips(world).length ? friendsOf(world, date).filter((one) => !there.has(one.id) && !["girlfriend", "wife", "dating"].includes(one.stage)) : []; };
/** A friend comes aboard: { world } or { world, problem }. They ask for half of what anybody else would. */
export const withFriendAboard = (world, id, { ship = "", job = "", date }) => {
  const card = wouldCome(world, date).find((one) => one.id === id), to = ship || flownShip(world)?.id || "", does = JOBS[job] ? job : card && jobFor(world, card, date); if (!card || !to) return { world, problem: "They can't come aboard now." };
  const like = Object.keys(LIKES).filter((key) => isSo(world, card.name, key)), skill = skillFor(world, card, does, date), likes = [...new Set([...like.map((key) => LIKES[key]), "cargo", "rescue"])].slice(0, 2), hates = [...like.map((key) => HATES[key]), "killed"].find((key) => !likes.includes(key));
  let n = 1; while (everAboard(world).some((one) => one.id === `friend:${id}:${n}`)) n += 1;
  const row = `friend:${id}:${n}`, done = withHired(world, to, { id: row, name: card.name, born: card.born, drawn: card.drawn || drawnAs(card.name), from: "", job: does, skill, pay: Math.round(paysFor(skill) / 1000) * 500, likes, hates }, { date }); if (done.problem) return done;
  const loyal = held(50 + feelOf(world, id, date) / 2);
  return { world: withAgeOn(done.world, date, (age) => ({ names: namesIn(age).map((one) => tidyName(one.id === row ? { ...one, circle: id, loyal, came: loyal } : one)) })), id: row };
};
/** What somebody aboard thinks of the player moves, with why. */
export const afterCrew = (world, id, by, what, date) => (!by || !crewBy(world, id) ? world : withAgeOn(world, date, (age) => ({ names: namesIn(age).map((one) => tidyName(one.id === id ? { ...one, loyal: held(one.loyal + by), why: [...(one.why || []), { on: date, what, by }].slice(-20) } : one)) })));
export const letGo = (world, id, date) => withCrewLetGo(world, id, { date }).world;
/** Who of the crew is unhappy enough to turn on the player, and a friend aboard who would say so: { who, other } or null. */
export const troubleAboard = (world) => { const crew = hisCrew(world).filter((one) => one.ship), friend = crew.find((one) => one.circle && one.loyal >= 60), other = crew.filter((one) => one !== friend && one.loyal < 35).sort((a, b) => a.loyal - b.loyal)[0]; return friend && other ? { who: friend, other } : null; };
export const pairAboard = (world) => { const crew = hisCrew(world).filter((one) => one.ship); for (const one of crew) { const other = crew.find((each) => each.id !== one.id && each.ship === one.ship); if (other) return { who: one, other }; } return null; };
