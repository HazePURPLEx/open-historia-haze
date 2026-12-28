/*! Open Historia — a ship's crew: what they add, how they learn, what they think of whoever flies it, and how it can end © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The rules by themselves, with no record and no AI: who is aboard, and how it is kept, is crewed.js.
//   one of them   { id, name, job, skill (0 to 100), pay (a month), likes: [two keys of TASTES], hates: a key, loyal (0 to 100), why: [{ key, worth, name }], hurt (0 to 100), end: "" | "died" | "left" | "robbed" | "sold" | "mutiny" }
// What comes by chance is drawn from the words given as a seed, so that nobody gets another answer by looking twice. Every number is a rule on the Rules & AI page
// (rules/numbers.js SHIP_CREW); `world` is only asked for those.
import { ruleNumber } from "../../rules/numbers.js";
import { drawnAs, localsAt } from "./locals.js";
import { pickOf } from "./waits.js";

const SLOWS = 125, WHY_KEPT = 20, OFFERED = 4; // the skill at which nothing more would be learnt; the reasons kept; one of each job at a time
export const JOBS = Object.freeze({
  pilot: Object.freeze({ name: "Pilot", adds: "turn", post: "bridge" }), gunner: Object.freeze({ name: "Gunner", adds: "aim", post: "guns" }), engineer: Object.freeze({ name: "Engineer", adds: "mend", post: "engines" }), doctor: Object.freeze({ name: "Doctor", adds: "heal", post: "middle" }),
});
// What they can like, or not stand: the marks of a finished job, and how a fight went.
export const TASTES = Object.freeze({ bounty: "hunting bounties", rescue: "saving people", cargo: "honest cargo", smuggling: "smuggling", killed: "killing those who gave up", won: "winning a fight", fled: "running from a fight" });
const LIKED = ["bounty", "rescue", "cargo", "smuggling", "won"], HATED = ["killed", "smuggling", "fled", "bounty"];

const held = (value, most = 100) => Math.max(0, Math.min(most, value)), of100 = (seed) => pickOf(seed, 100), there = (one) => !one.end, N = (world, id) => ruleNumber(world, `crew-${id}`);
export const paysFor = (skill) => Math.round((3 + (skill * skill) / 260) * 2) * 500;
/** Those for hire somewhere, four at a time (one of each job), as many as anybody asks for: `from`, how many have been seen already. Others come with each quarter of a year. */
export const forHire = (at, date, { from = 0, many = OFFERED } = {}) => {
  const [year, month] = date.split("-").map(Number), quarter = `${year}-${Math.floor((month - 1) / 3)}`, keys = Object.keys(JOBS), first = pickOf(`jobs ${at} ${quarter}`, keys.length);
  return localsAt(`${at}:crew:${quarter}`, date, from + many).slice(from).map(({ id, who }, n) => {
    const pick = (what, all) => pickOf(`${what} ${id}`, all), skill = 15 + pick("skill", 61), liked = pick("likes", LIKED.length), likes = [LIKED[liked], LIKED[(liked + 1 + pick("second", LIKED.length - 1)) % LIKED.length]], loathes = HATED.filter((key) => !likes.includes(key)), drawn = drawnAs(who.name);
    return { id, name: who.name, who: drawn, drawn, born: who.born, age: year - Number(who.born.slice(0, 4)), from: "", job: keys[(first + from + n) % keys.length], skill, pay: paysFor(skill), likes, hates: loathes[pick("hates", loathes.length)], hurt: 0, end: "" };
  });
};

// All who do a job, put together: the best counts in full, each after them a part of the one before.
const counts = (world, crew, job) => crew.filter((one) => there(one) && one.job === job).map(({ skill }) => skill / 100).sort((a, b) => b - a).reduce((sum, skill, n) => sum + skill * (N(world, "next") / 100) ** n, 0);
/** What a crew adds: { turn, aim, mend, heal }, 1 and up. With nobody aboard all of it is 1. */
export const addsOf = (world, crew) => Object.fromEntries(Object.entries(JOBS).map(([job, { adds }]) => [adds, 1 + (N(world, adds) / 100) * counts(world, crew, job)]));
/** The same of one of them alone. */
export const addsAlone = (world, one) => 1 + (N(world, JOBS[one.job].adds) / 100) * (one.skill / 100);
export const thinks = ({ loyal }) => (loyal < 25 ? "Can't stand you" : loyal < 45 ? "Unhappy" : loyal < 65 ? "Content" : loyal < 85 ? "Loyal" : "Would die for you");

const feels = (one, key, worth, name = "") => (there(one) && worth ? { ...one, loyal: held(one.loyal + worth), why: [...one.why, { key, worth, name }].slice(-WHY_KEPT) } : one);
const taste = (world, one, key) => (one.hates === key ? feels(one, key, -N(world, "hates")) : one.likes.includes(key) ? feels(one, key, N(world, "likes")) : one);
const learns = (one, much) => (there(one) ? { ...one, skill: Math.round(held(one.skill + much * (1 - one.skill / SLOWS)) * 10) / 10 } : one);

/** How likely somebody hurt is to die if the ship is hit again before they are well, in 100. (Nobody treats themselves.) */
export const riskOf = (world, one, crew) => Math.round((one.hurt * N(world, "risk") * (1 - Math.min(1, counts(world, crew.filter(({ id }) => id !== one.id), "doctor")) * (N(world, "doctor") / 100))) / 100);
/** After a fight: { id, won: whether the ship's side did, how, hit: { hard, where: [] } }. Gives { crew, news: [{ id, what: "hurt" | "died" }] }. */
export const afterFight = (world, crew, { id, won, how = "", hit = null }) => {
  const news = [], hard = Number(hit?.hard) || 0, where = Array.isArray(hit?.where) ? hit.where : [], safe = N(world, "safe");
  let next = crew.map((one) => {
    if (!there(one)) return one; let now = learns(one, N(world, "fight")); now = feels(now, won ? "wins" : "loses", won ? N(world, "won") : -N(world, "lost")); if (won) now = taste(world, now, "won"); if (how === "fled" && !won) now = taste(world, now, "fled");
    if (now.hurt && hard > safe && of100(`dies ${id} ${one.id}`) < riskOf(world, one, crew)) { news.push({ id: one.id, what: "died" }); return { ...now, end: "died" }; }
    if (!where.includes(JOBS[one.job].post) || of100(`hit ${id} ${one.id}`) >= hard - safe) return now;
    const hurt = held(Math.round(hard * (0.6 + of100(`bad ${id} ${one.id}`) / 125)));
    news.push({ id: one.id, what: "hurt" }); return feels({ ...now, hurt: Math.max(now.hurt, hurt) }, "hurt", -N(world, "hurt"));
  });
  for (const { id: lost, what } of news) if (what === "died") next = next.map((one) => feels(one, "died", -N(world, "died"), crew.find((it) => it.id === lost).name)); return { crew: next, news };
};
/** After a finished job: its marks, as in `age.jobs`. */
export const afterJob = (world, crew, marks) => crew.map((one) => marks.reduce((now, key) => (there(one) ? taste(world, now, key) : now), learns(one, N(world, "job"))));
/** How likely somebody is to turn on whoever they fly with in a month, in 100: never at 100, and the more the less they think of them. */
export const turnsOf = (world, { loyal }) => N(world, "turns") * (1 - held(loyal) / 100) ** 3;
/** A month aboard. `paid(one)`: whether they had their wages. Gives { crew, news: [{ id, what: "left" | "robbed" | "sold" | "mutiny" }] }. */
export const afterMonth = (world, crew, { date, paid = () => true }) => {
  const heals = addsOf(world, crew).heal * N(world, "heals"), content = N(world, "content"), news = [];
  let next = crew.map((one) => { if (!there(one)) return one; const now = learns({ ...one, hurt: Math.max(0, Math.round(one.hurt - heals)) }, N(world, "month")); return paid(one) ? feels(now, "paid", Math.min(N(world, "paid"), Math.max(0, content - one.loyal))) : feels(now, "unpaid", -N(world, "unpaid")); });
  const ends = (ids, what) => { next = next.map((one) => (ids.includes(one.id) ? { ...one, end: what } : one)); news.push(...ids.map((id) => ({ id, what }))); };
  for (const { id } of next.filter(there)) {
    const one = next.find((it) => it.id === id); if (!there(one) || pickOf(`turns ${id} ${date}`, 1e4) >= turnsOf(world, one) * 100) continue;
    // Whoever thinks much of the player only leaves. The others may go with some of the money, or tell somebody where the ship is; and where half of the crew goes along, they take it.
    if (of100(`how ${id} ${date}`) < 40 + one.loyal * 0.6) { ends([id], "left"); continue; }
    const all = next.filter(there), along = all.filter((it) => it.id === id || of100(`along ${it.id} ${date}`) < (100 - it.loyal) ** 2 / 100);
    if (along.length > 1 && along.length * 2 >= all.length) { ends([id, ...along.map((it) => it.id).filter((it) => it !== id)], "mutiny"); break; }
    ends([id], of100(`what ${id} ${date}`) < 50 ? "robbed" : "sold");
  }
  return { crew: next, news };
};
// i18n-ignore: the model's own data, never shown.
const FOR_AI = { wins: "you won a fight together", loses: "a fight was lost", hurt: "they were hurt under your command", paid: "always paid on time", unpaid: "wages weren't paid", died: "a crew-mate died" };
/** (`ship`: what it is called, or "" for one of his own design, which has no name.) The one line the AI has of somebody aboard, when the player talks to them there. HazePURPLEx said yes to these words (2026-12-28). */
export const crewTold = (one, { ship, player, since }) => { const last = [...one.why].reverse().filter(({ key }, n, all) => all.findIndex((it) => it.key === key) === n).slice(0, 2).map(({ key, name }) => (TASTES[key] ? `the ${TASTES[key]}` : `${FOR_AI[key] || key}${name ? `, ${name}` : ""}`)); return `You are the ${one.job} aboard ${player}'s ship${ship ? `, the ${ship},` : ""} since ${since}. Your skill is ${Math.round(one.skill)} of 100${one.hurt ? ", and you are hurt and in the sick bed" : ""}. You like ${one.likes.map((key) => TASTES[key]).join(" and ")}, and can't stand ${TASTES[one.hates]}. What you think of ${player}: ${Math.round(one.loyal)} of 100${last.length ? `. The latest: ${last.join("; ")}` : ""}. Let it show in how you speak, and never say a number.`; };
