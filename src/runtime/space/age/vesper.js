/*! Open Historia — the computer of the ships he flies himself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// She is Vesper until he calls her something else, and the same in every ship of his: age.pilot.computer. What she says when he comes onto the bridge is the game's own record put into
// words, without any request (`reportOf`). Only when he talks to her does the AI answer for her, and `computerTold` is all it is told of her. Pure.
import { findPerson } from "../../circle.js";
import { addGameDays, formatGameDateReadable } from "../../gameDates.js";
import { COMPUTER } from "../../robotPeople.js";
import { fold } from "../atWork.js";
import { creditsWhole } from "../coins.js";
import { whereIs } from "./aloft.js";
import { JOBS } from "./crew.js";
import { crewOf, shipCalled, wagesOf } from "./crewed.js";
import { fleetsOf } from "./fleets.js";
import { flownShip, OWN_DESIGN, ownShips, shipIsAt } from "./pilot.js";
import { ageOf, withAgeOn } from "./record.js";
import { whereSaid } from "./roads.js";
import { bigFirst } from "./whatHappened.js";

export const NAME_MOST = 40;
export const computerNamed = (world) => ageOf(world).pilot?.computer || COMPUTER;
/** Whether whoever has this name is her: he has a ship, and it isn't somebody he knows. */
export const isComputer = (world, name) => Boolean(name) && fold(name) === fold(computerNamed(world)) && ownShips(world).length > 0 && !findPerson(world.circle, name, { loose: false });
/** Another name for her; none is Vesper again. What the two of them have said to each other goes with it. */
export const withComputerNamed = (world, name, { date }) => {
  const was = computerNamed(world), next = String(name || "").replace(/\s+/g, " ").trim().slice(0, NAME_MOST) || COMPUTER; if (!ownShips(world).length) return { world, problem: "You need a ship of your own first." }; if (next === was) return { world };
  if (findPerson(world.circle, next, { loose: false })) return { world, problem: "Somebody you know has that name." };
  const threads = world.phone?.threads, talked = Array.isArray(threads) && threads.some((one) => fold(one.author) === fold(was)), said = talked ? { ...world, phone: { ...world.phone, threads: threads.map((one) => (fold(one.author) === fold(was) ? { ...one, author: next } : one)) } } : world;
  return { world: withAgeOn(said, date, ({ pilot }) => ({ pilot: { ...pilot, computer: next === COMPUTER ? undefined : next } })) };
};

const day = (date, today) => formatGameDateReadable(date, date.slice(0, 4) === today.slice(0, 4) ? "D MMMM" : "D MMMM YYYY"), all = (names) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0]);
const POST = Object.freeze({ pilot: "Nobody is at the controls but you", gunner: "Nobody is at the guns", engineer: "Nobody looks after the engines", doctor: "There is no doctor aboard" }), LATELY = 30, NEWS = 2;
/** What she says as he comes onto the bridge: [sentence without its full stop], the ship and its crew first, then what comes next and the biggest news of the last month. */
export const reportOf = (world, ship, date) => {
  const at = shipIsAt(world, date), crew = crewOf(world, ship), hurt = crew.filter((one) => one.hurt), missing = crew.length ? Object.keys(JOBS).filter((job) => !crew.some((one) => one.job === job)) : [], wages = wagesOf(world);
  const next = fleetsOf(world).map((one) => ({ one, now: whereIs(one, date) })).filter(({ now }) => now.state === "flying").sort((a, b) => (a.now.due < b.now.due ? -1 : 1))[0], news = bigFirst(world, { from: addGameDays(date, -LATELY), to: date }).filter(({ what }) => what !== "crew").slice(0, NEWS);
  return [
    at ? `Welcome aboard. We are at ${whereSaid(world, at)}` : "Welcome aboard. We are still on our way",
    ...(hurt.length ? [`${all(hurt.map(({ name }) => name))} ${hurt.length > 1 ? "are" : "is"} hurt`] : crew.length ? ["Everybody aboard is well"] : ["There is nobody aboard but the two of us"]), ...missing.map((job) => POST[job]),
    ...(wages > 0 ? [`The crew is paid on the 1st: ${creditsWhole(wages)}`] : []),
    ...(next ? [`${next.one.name} reaches ${whereSaid(world, next.now.to)} on ${day(next.now.due, date)}`] : []), ...news.map(({ says }) => says),
  ];
};

// i18n-ignore: the model's own data, never shown.
export const computerTold = (world, him, date) => {
  const ship = flownShip(world); if (!ship) return ""; const at = shipIsAt(world, date), crew = crewOf(world, ship.id), name = ship.kind === OWN_DESIGN ? "" : `, the ${shipCalled(world, ship.id)}`;
  const computer = computerNamed(world); return `You are ${computer}, the computer of ${him}'s ship${name}. You are no person: on the bridge you are a head of blue light, calm, kind and to the point. The ship is ${at ? `at ${whereSaid(world, at)}` : "on its way through space"}. Aboard: ${crew.length ? crew.map((one) => `${one.name}, ${one.job}${one.hurt ? ", hurt" : ""}`).join("; ") : `nobody but ${him}`}. You only talk: you can't fly the ship, fire its guns or change anything. What you don't know, you say you don't know.`;
};
// i18n-ignore: the model's instructions, never shown.
export const computerSpeaks = ({ place }, him) => `HOW YOU SPEAK: ${him} stands in front of you on the bridge of ${place}. Say what you say aloud, one to three short sentences. No emojis, only what you say. "more" and "photo" stay empty. "endsCall" is true only when ${him} says goodbye.`;
