/*! Open Historia — a ship's crew: what they add, how they learn, what they think of whoever flies it, and how it can end © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A trial so far: the game itself doesn't read this file yet. Every sum is here, pure and with no AI, so that the test page plays by the very rules the game would have.
//   one of them   { id, name, who: "her" | "him", age, from, job, skill (0 to 100), pay (a month), likes: [two keys of TASTES], hates: a key, loyal (0 to 100), why: [{ key, worth, name }], hurt (0 to 100), end: "" | "died" | "left" | "robbed" | "sold" | "mutiny" }
// What is the same (who is for hire, how a fight ends for them) comes from the words given as `seed`, so that nobody gets another answer by looking twice.
import { drawnAs, localsAt } from "./locals.js";
import { pickOf } from "./waits.js";

/** Every number of it. (Once it is in the game they stand on the Rules & AI page.) */
export const NUMBERS = Object.freeze({
  most: Object.freeze({ turn: 0.2, aim: 0.25, mend: 1, heal: 1 }), // what somebody of skill 100 adds
  learns: Object.freeze({ fight: 4, job: 2, month: 1 }), slows: 125, // learnt from each, and the skill at which nothing more would be
  likes: 6, hates: -12, won: 2, lost: -3, hurt: -5, died: -8, paid: 1, unpaid: -15, begins: 50,
  safe: 20, risk: 0.5, doctor: 0.7, // hit less hard than `safe` nobody is hurt; nobody dies of a first wound: only whoever is hurt already when the ship is hit again, `risk` in 100 for each point of their wound, and the best doctor saves 70 in 100 of those
  heals: 25, // healed in a month without a doctor
  turns: 25, chance: 20, robs: 5, // under `turns` they may turn on you, `chance` in 100 a month; what they take with them, in 100 of the money
  offers: 3, fee: 3,
});
export const JOBS = Object.freeze({
  pilot: Object.freeze({ name: "Pilot", adds: "turn", post: "bridge" }), gunner: Object.freeze({ name: "Gunner", adds: "aim", post: "guns" }), engineer: Object.freeze({ name: "Engineer", adds: "mend", post: "engines" }), doctor: Object.freeze({ name: "Doctor", adds: "heal", post: "middle" }),
});
// What they can like, or not stand: the marks of a finished job, and how a fight went.
export const TASTES = Object.freeze({ bounty: "hunting bounties", rescue: "saving people", cargo: "honest cargo", smuggling: "smuggling", killed: "killing those who gave up", won: "winning a fight", fled: "running from a fight" });
const LIKED = ["bounty", "rescue", "cargo", "smuggling", "won"], HATED = ["killed", "smuggling", "fled", "bounty"];

const held = (value, most = 100) => Math.max(0, Math.min(most, value)), of100 = (seed) => pickOf(seed, 100), there = (one) => !one.end;
export const paysFor = (skill) => Math.round((3 + (skill * skill) / 260) * 2) * 500;
/** Those for hire somewhere, by turns one of each job: the same three for three months. */
export const forHire = (at, date, { not = [] } = {}) => {
  const [year, month] = date.split("-").map(Number), quarter = `${year}-${Math.floor((month - 1) / 3)}`, keys = Object.keys(JOBS), from = pickOf(`jobs ${at} ${quarter}`, keys.length);
  return localsAt(`${at}:crew:${quarter}`, date, NUMBERS.offers).map(({ id, who }, n) => {
    const pick = (what, all) => pickOf(`${what} ${id}`, all), skill = 15 + pick("skill", 61), first = pick("likes", LIKED.length), likes = [LIKED[first], LIKED[(first + 1 + pick("second", LIKED.length - 1)) % LIKED.length]], loathes = HATED.filter((key) => !likes.includes(key));
    return { id, name: who.name, who: drawnAs(who.name), age: year - Number(who.born.slice(0, 4)), from: "", job: keys[(from + n) % keys.length], skill, pay: paysFor(skill), likes, hates: loathes[pick("hates", loathes.length)], loyal: NUMBERS.begins, why: [], hurt: 0, end: "" };
  }).filter(({ id }) => !not.includes(id));
};
export const feeOf = (one) => one.pay * NUMBERS.fee;

/** What a crew adds, by the best who is well at each job: { turn, aim, mend, heal }, 1 and up. With nobody aboard all of it is 1. */
export const helpOf = (crew) => Object.fromEntries(Object.entries(JOBS).map(([job, { adds }]) => [adds, 1 + NUMBERS.most[adds] * Math.max(0, ...crew.filter((one) => there(one) && one.job === job && !one.hurt).map(({ skill }) => skill / 100))]));
export const thinks = ({ loyal }) => (loyal < NUMBERS.turns ? "Might turn on you" : loyal < 45 ? "Unhappy" : loyal < 65 ? "Content" : loyal < 85 ? "Loyal" : "Would die for you");

const feels = (one, key, worth, name = "") => (there(one) && worth ? { ...one, loyal: held(one.loyal + worth), why: [...one.why, { key, worth, name }].slice(-20) } : one);
const taste = (one, key) => (one.hates === key ? feels(one, key, NUMBERS.hates) : one.likes.includes(key) ? feels(one, key, NUMBERS.likes) : one);
const learns = (one, much) => (there(one) ? { ...one, skill: Math.round(held(one.skill + much * (1 - one.skill / NUMBERS.slows)) * 10) / 10 } : one);

/** How likely somebody hurt is to die if the ship is hit again before they are well, in 100. (Nobody treats themselves.) */
export const riskOf = (one, crew) => Math.round(one.hurt * NUMBERS.risk * (1 - (one.job === "doctor" ? 0 : (helpOf(crew).heal - 1) * NUMBERS.doctor)));
/** After a fight: `row` is one of `age.battles`: { id, won: whether the ship's side did, how, hit: { hard, where: [] } }. Gives { crew, news: [{ id, what: "hurt" | "died" }] }. */
export const afterFight = (crew, { id, won, how = "", hit = { hard: 0, where: [] } }) => {
  const news = [];
  let next = crew.map((one) => {
    if (!there(one)) return one; let now = learns(one, NUMBERS.learns.fight); now = feels(now, won ? "wins" : "loses", won ? NUMBERS.won : NUMBERS.lost); if (won) now = taste(now, "won"); if (how === "fled") now = taste(now, "fled");
    if (now.hurt && hit.hard > NUMBERS.safe && of100(`dies ${id} ${one.id}`) < riskOf(one, crew)) { news.push({ id: one.id, what: "died" }); return { ...now, end: "died" }; }
    if (!hit.where.includes(JOBS[one.job].post) || of100(`hit ${id} ${one.id}`) >= hit.hard - NUMBERS.safe) return now;
    const hurt = held(Math.round(hit.hard * (0.6 + of100(`bad ${id} ${one.id}`) / 125)));
    news.push({ id: one.id, what: "hurt" }); return feels({ ...now, hurt: Math.max(now.hurt, hurt) }, "hurt", NUMBERS.hurt);
  });
  for (const { id: lost, what } of news) if (what === "died") next = next.map((one) => feels(one, "died", NUMBERS.died, crew.find((it) => it.id === lost).name)); return { crew: next, news };
};
/** After a finished job: `marks` as in `age.jobs`. */
export const afterJob = (crew, { marks }) => crew.map((one) => marks.reduce((now, key) => (there(one) ? taste(now, key) : now), learns(one, NUMBERS.learns.job)));
/** A month aboard. `paid`: whether they had their wages; `money`: all there is. Gives { crew, news: [{ id, what: "left" | "robbed" | "sold" | "mutiny", money }] }. */
export const afterMonth = (crew, { date, paid = true, money = 0 }) => {
  const heal = helpOf(crew).heal * NUMBERS.heals, news = [], next = crew.map((one) => (there(one) ? feels(learns({ ...one, hurt: Math.max(0, Math.round(one.hurt - heal)) }, NUMBERS.learns.month), paid ? "paid" : "unpaid", paid ? (one.loyal < 60 ? NUMBERS.paid : 0) : NUMBERS.unpaid) : one));
  // (Whoever was as low as this before the month began: it stood on their card.)
  const low = next.filter((one) => there(one) && one.loyal < NUMBERS.turns && crew.find(({ id }) => id === one.id).loyal < NUMBERS.turns), turns = low.find((one) => of100(`turns ${one.id} ${date}`) < NUMBERS.chance); if (!turns) return { crew: next, news };
  const all = next.filter(there), how = of100(`how ${turns.id} ${date}`), what = low.length > 1 && low.length * 2 >= all.length ? "mutiny" : how < 40 ? "left" : how < 75 ? "robbed" : "sold"; news.push({ id: turns.id, what, money: what === "robbed" ? Math.round((money * NUMBERS.robs) / 100) : 0 });
  return { crew: next.map((one) => (one.id === turns.id || (what === "mutiny" && low.includes(one)) ? { ...one, end: what } : one)), news };
};
// i18n-ignore: the model's own data, never shown.
const FOR_AI = { wins: "you won a fight together", loses: "a fight was lost", hurt: "they were hurt under your command", paid: "always paid on time", unpaid: "wages weren't paid", died: "a crew-mate died" };
/** The one line the AI would have of somebody aboard, when the player talks to them. Nothing sends it yet: its words are for him to say yes to first. */
export const crewTold = (one, { ship, player, since }) => { const last = [...one.why].reverse().filter(({ key }, n, all) => all.findIndex((it) => it.key === key) === n).slice(0, 2).map(({ key, name }) => (TASTES[key] ? `the ${TASTES[key]}` : `${FOR_AI[key] || key}${name ? `, ${name}` : ""}`)); return `You are the ${one.job} aboard ${player}'s ship, the ${ship}, since ${since}. Your skill is ${Math.round(one.skill)} of 100${one.hurt ? ", and you are hurt and in the sick bed" : ""}. You like ${one.likes.map((key) => TASTES[key]).join(" and ")}, and can't stand ${TASTES[one.hates]}. What you think of ${player}: ${Math.round(one.loyal)} of 100${last.length ? `. The latest: ${last.join("; ")}` : ""}. Let it show in how you speak, and never say a number.`; };
