/*! Open Historia — what his discoveries do in play © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "improving the science system … which its actually impact to the player perhaps advanced research adn tech that can effect the game"
// (HazePURPLEx, 2026-12-24). A discovery raised its field's own bar, or a figure of the old country sheet that no war and no country
// reads any longer: Robotics did nothing for his Workshop, Energy Weapons nothing for his soldiers, Product Manufacturing nothing for
// his companies. Now everything he has discovered is at work in the game's own sums, for good, from the day it is found:
//
//   body    he heals faster, and training does more for him
//   mind    his research goes faster
//   social  what wins people over does more: his name, his charm, his influence, whom he knows
//   money   his companies cost less to run and grow faster
//   craft   the Workshop builds faster, his factories make more for less, his robots fight better
//   shadow  suspicion is slower to rise and quicker to fall
//   vault   all his own soldiers and robots fight better, and hold better
//
// How much is his field's points: the highest tier he has found there in full, each further one a quarter less than the one before, so
// one great thing counts for more than ten small ones and nothing is ever wasted. Some technologies the scenario's tree names do one
// thing more, by their exact names (OWN). Only good comes of any of it: nothing here is ever a cost or a penalty.
// The game does every sum; nothing of it is told to the AI but what he has discovered, as before. Pure: reads the save as it is.

import { powerEffectsOf } from "./powerEffects.js";
import { spaceAtWork } from "./space/atWork.js";
import { SPACE_TECHS, spaceTechNamed } from "./space/places.js";
import { metalFreighters } from "./space/age/aloft.js";
import { gainOf } from "./space/age/gains.js";
import { knows } from "./space/age/knows.js";
import { givenInSpace } from "./space/age/programmes.js";
import { hasYourStats, statsAtWork } from "./yourStats.js";
import { doorSays } from "./doorsSay.js";

const list = (value) => (Array.isArray(value) ? value : []);
const folded = (value) => String(value ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/^the /, "");
// (The same few hundred names, asked for thousands of times in a skip: each is made plain once.)
const plain = new Map(), PLAIN_MOST = 2000;
const fold = (value) => { if (typeof value !== "string") return folded(value); let one = plain.get(value); if (one === undefined) { if (plain.size >= PLAIN_MOST) plain.clear(); plain.set(value, one = folded(value)); } return one; };
const two = (value) => Math.round(value * 100) / 100;

export const WORKS = Object.freeze({
  body: { label: "Your body", does: "You heal faster, and training does more for you." },
  mind: { label: "Your mind", does: "Your research goes faster." },
  social: { label: "Other people", does: "Your name, charm, influence and connections rise faster." },
  money: { label: "Your companies", does: "Your companies cost less to run and grow faster." },
  craft: { label: "Making things", does: "The Workshop builds faster, your factories make more for less, and your robots fight better." },
  shadow: { label: "Staying hidden", does: "Suspicion rises more slowly and falls faster." },
  vault: { label: "Your soldiers", does: "All your own soldiers and robots fight and hold better." },
});
// The fields a tree comes with, by their names or by the stat they raise; any other makes things, unless he says otherwise (`works`).
const BY_NAME = { body: "body", mind: "mind", social: "social", money: "money", craft: "craft", shadow: "shadow", vault: "vault" };
const BY_STAT = { fitness: "body", health: "body", intellect: "mind", charm: "social", business: "money" };
export const worksOf = (field) => (WORKS[field?.works] ? field.works : BY_NAME[fold(field?.name)] || BY_STAT[field?.stat] || "craft");

// What one technology does besides: { key: how much more }, by its exact name in the tree. A part of 1: 0.25 is a quarter more.
export const OWN = Object.freeze({
  "medical skill": { healing: 0.5, recovery: 0.5 }, "clinical research": { healing: 0.5, recovery: 0.5 }, "peak conditioning": { training: 0.25 }, "basic fitness": { training: 0.15 },
  "self defence": { guardsHold: 0.2 }, "firearms training": { guards: 0.2 }, "strategic thinking": { soldiers: 0.1, holding: 0.1 },
  "a second language": { abroad: 0.1 }, polyglot: { abroad: 0.25 }, "style and grooming": { charm: 0.25 }, persuasion: { votes: 0.15 }, "community organising": { movement: 0.25 },
  "practical trade": { parts: 0.15 }, computing: { online: 0.1 },
  "community coaching": { leadership: 0.25 }, "screen performance": { fame: 0.25 }, "patient advocacy": { reputation: 0.25 }, "investigative reporting": { connections: 0.25 }, "ring precision": { ring: 0.25 },
  "music production": { music: 0.25 }, "expert author": { books: 0.5 }, "professional qualification": { clients: 0.25 }, investing: { offers: 0.15 },
  "basic tradecraft": { hidden: 0.1 }, "driving mastery": { hidden: 0.15 }, "advanced combat": { lasting: 0.2 }, "pilot s licence": { pace: 0.15 },
  "media training": { social: 0.15 }, lobbying: { social: 0.2 }, "networking the elite": { social: 0.2 },
  "running a business": { growth: 0.05 }, "team management": { growth: 0.05 }, "property empire": { costs: 0.05 }, "venture capital": { growth: 0.1 },
  engineering: { workshop: 0.2 }, robotics: { workshop: 0.25, robots: 0.25 }, "efficient motors": { robots: 0.1 }, "product manufacturing": { making: 0.25 },
  "digital ghost": { hidden: 0.25 }, "private intelligence network": { hidden: 0.25, soldiers: 0.1 },
  "energy weapons": { soldiers: 0.35 }, "lattice warden armour": { holding: 0.35 }, "fusion core restoration": { making: 0.5, costs: 0.1, workshop: 0.25 },
});
const OWN_WORDS = {
  healing: (v) => `you heal ${pct(v)} faster`, training: (v) => `training does ${pct(v)} more`, social: (v) => `your name, charm, influence and connections rise ${pct(v)} faster`, growth: (v) => `your companies grow ${pct(v)} faster`, costs: (v) => `your companies cost ${pct(v)} less to run`,
  workshop: (v) => `the Workshop is ${pct(v)} faster`, robots: (v) => `your robots fight ${pct(v)} better`, making: (v) => `your factories make ${pct(v)} more`, hidden: (v) => `suspicion falls ${pct(v)} faster`, soldiers: (v) => `your soldiers fight ${pct(v)} better`, holding: (v) => `your soldiers hold ${pct(v)} better`,
  guards: (v) => `your guards fight ${pct(v)} better`, guardsHold: (v) => `your guards hold ${pct(v)} better`, abroad: (v) => `your companies abroad grow ${pct(v)} faster`, online: (v) => `your businesses online grow ${pct(v)} faster`,
  charm: (v) => `your charm rises ${pct(v)} faster`, votes: (v) => `what you do for a side of a vote counts ${pct(v)} more`, movement: (v) => `your movements grow ${pct(v)} faster`, parts: (v) => `parts in the Workshop cost ${pct(v)} less`,
  recovery: (v) => `your soldiers in a war recover ${pct(v)} faster`, leadership: (v) => `your leadership rises ${pct(v)} faster`, fame: (v) => `your Public profile rises ${pct(v)} faster`, reputation: (v) => `your reputation rises ${pct(v)} faster`, connections: (v) => `your connections rise ${pct(v)} faster`, ring: (v) => `your control of the ring rises ${pct(v)} faster`,
  music: (v) => `your music finds listeners ${pct(v)} faster`, books: (v) => `your books find readers ${pct(v)} faster`, clients: (v) => `your firms that work for clients grow ${pct(v)} faster`, offers: (v) => `investors offer ${pct(v)} more for your companies`,
  lasting: (v) => `your soldiers wear down ${pct(v)} more slowly`, pace: (v) => `your soldiers advance ${pct(v)} faster`,
};
// Those of them that are one stat of his own, by its key.
const STAT_OWN = Object.freeze({ charm: "charm", publicprofile: "fame", connections: "connections", reputation: "reputation", leadership: "leadership", ringcontrol: "ring" });
const COMPANY_OWN = Object.freeze(["music", "books", "clients"]);
const pct = (value) => `${Math.round(value * 100)}%`;

const tierOf = (value) => Math.max(1, Math.min(10, Math.round(Number(value) || 1)));
// A field's points from its tiers: the highest in full, each after it three quarters of what the last counted for.
export const pointsFrom = (tiers) => two([...tiers].sort((a, b) => b - a).reduce((sum, tier, at) => sum + tier * 0.75 ** at, 0));
export const TECH_FIELDS_STAT = Object.freeze({ social: new Set(["charm", "publicprofile", "politicalinfluence", "connections", "reputation", "leadership"]), body: new Set(["fitness"]), shadow: new Set(["suspicion", "heat"]) });

// (Each once, however often it is written down.)
const foundIn = (science, date) => [...new Map(list(science?.discoveries).filter((one) => one?.name && !(date && one.date && String(one.date) > String(date))).map((one) => [fold(one.name), one])).values()];
// One person's life: a country's science is its own sheet's, as it was.
const isOneLife = (world) => Boolean(world?.person && typeof world.person === "object" && (world.person.home || world.person.name || list(world.person.stats).length));
// And what his own numbers say he knows already (science.js withKnownTechs): nobody researches that again, so it is at work too.
const knownByStanding = (world) => {
  const { fields, tierFrom = 20, tierStep = 20, grantedFrom = 11 } = world.science?.settings || {}, reach = new Map(list(fields).filter((field) => field?.stat).map((field) => { const mine = Number(world.person.values?.[field.stat]); return [fold(field.name), mine >= tierFrom ? Math.floor((mine - tierFrom) / Math.max(1, tierStep)) + 1 : 0]; }));
  return list(world.science?.tree).filter((tech) => tech?.name && tierOf(tech.tier) < grantedFrom && tierOf(tech.tier) <= (reach.get(fold(tech.field)) || 0));
};
const FURTHER = Object.freeze(["healing", "training", "recovery", "lasting", "costs", "growth", "making", "workshop", "parts", "robots", "soldiers", "holding", "guardsHold", "learning"]);
const METAL_MOST = 0.25, METAL_HALF = 10;
// { points: { body … vault }, and what they come to: multipliers, 1 where he has found nothing }.
export const techAtWork = (world, { date = "" } = {}) => {
  const science = world?.science, fields = list(science?.settings?.fields), tiers = Object.fromEntries(Object.keys(WORKS).map((key) => [key, []])), more = {};
  const found = isOneLife(world) ? foundIn(science, date) : [], had = new Set(found.map((one) => fold(one.name)));
  for (const one of isOneLife(world) ? [...found, ...knownByStanding(world).filter((tech) => !had.has(fold(tech.name)))] : []) {
    const tech = list(science?.tree).find((entry) => fold(entry?.name) === fold(one.name)), field = tech?.field || one.field;
    tiers[worksOf(fields.find((entry) => fold(entry?.name) === fold(field)) || { name: field })].push(tierOf(tech?.tier ?? one.tier));
    for (const [key, value] of Object.entries(OWN[fold(one.name)] || {})) more[key] = (more[key] || 0) + value;
  }
  // (Those that take him into space count as they did when they were on his own tree, wherever he found them: space/age/knows.js.)
  if (isOneLife(world)) for (const one of SPACE_TECHS) if (!had.has(fold(one.name)) && knows(world, one.name, date)) tiers.craft.push(one.tier);
  // (And what he has found on Earth and further out of the second kind, with the steps after it: each the one sum it names, space/age/dials.js.)
  if (isOneLife(world) && world.hisSpace?.age?.tree) for (const key of FURTHER) { const by = gainOf(world, key, date); if (by) more[key] = (more[key] || 0) + by; }
  const points = Object.fromEntries(Object.entries(tiers).map(([key, all]) => [key, pointsFrom(all)])), p = points, extra = (key) => more[key] || 0;
  // What his satellites and his laboratories off the Earth add (space/atWork.js); nothing where he has none.
  const up = (world?.person && typeof world.person === "object" && spaceAtWork(world, date, { better: knows(world, "Small Satellites", date) })) || { growth: 0, costs: 0, soldiers: 0, learning: 0 };
  // Metal his Freighters bring from the asteroids, up to a quarter off all that is made of it; and Star Metal, for his robots and his soldiers alike.
  const age = isOneLife(world) && world.hisSpace?.age, iron = age ? metalFreighters(world, date) : 0, metal = 1 - (METAL_MOST * iron) / (iron + METAL_HALF), star = age && knows(world, "Star Metal", date) ? 1.25 : 1;
  return {
    points,
    healing: two(1 + p.body * 0.04 + extra("healing")), training: two(1 + p.body * 0.03 + extra("training")),
    learning: two(1 + p.mind * 0.02 + up.learning + extra("learning")), social: two(1 + p.social * 0.03 + extra("social")),
    companies: { costs: two(Math.max(0.6, 1 - p.money * 0.01 - extra("costs") - up.costs)), growth: two(1 + p.money * 0.015 + extra("growth") + up.growth) },
    making: { capacity: two(1 + p.craft * 0.02 + extra("making")), cost: two(Math.max(0.6, 1 - p.craft * 0.008) * metal) },
    workshop: two(1 + p.craft * 0.04 + extra("workshop")),
    hidden: two(1 + p.shadow * 0.04 + extra("hidden")),
    soldiers: two((1 + p.vault * 0.02 + extra("soldiers") + up.soldiers) * star), holding: two((1 + p.vault * 0.02 + extra("holding") + up.soldiers) * star), robots: two(1 + p.craft * 0.015 + extra("robots")),
    guards: two(1 + extra("guards")), guardsHold: two(1 + extra("guardsHold")), abroad: two(1 + extra("abroad")), online: two(1 + extra("online")),
    // One stat of his at a time: { its key: how much more a rise of it comes to }.
    stats: Object.fromEntries(Object.entries(STAT_OWN).map(([key, own]) => [key, two(1 + (TECH_FIELDS_STAT.social.has(key) ? p.social * 0.03 + extra("social") : 0) + extra(own))])),
    kinds: Object.fromEntries(COMPANY_OWN.map((key) => [key, two(1 + extra(key))])), offers: two(1 + extra("offers")),
    recovery: two(1 + extra("recovery")), lasting: two(Math.max(0.5, 1 - extra("lasting"))), pace: two(1 + extra("pace")), votes: two(1 + extra("votes")), movement: two(1 + extra("movement")), parts: two(Math.max(0.5, 1 - extra("parts")) * metal),
  };
};
export const techCounts = (world) => Object.values(techAtWork(world).points).some(Boolean);

// How a change of `delta` to one of his stats comes out: what wins people over, trains him or hides him does more. Not rounded: where it
// is kept in whole numbers, person.js movePersonStat keeps what is left over (a rise of 1 or 2 at a time never came to any more).
export const withTechOnStat = (world, stat, delta) => {
  if (!Number.isFinite(delta) || !delta) return delta;
  const key = fold(stat?.key).replace(/ /g, "");
  // (What makes him known counts for more with a woman of his behind it: fourDoors.js.)
  if (key === "publicprofile" && delta > 0) delta *= doorSays("knownFaster", world);
  if (key !== "underworld" && !STAT_OWN[key] && !Object.values(TECH_FIELDS_STAT).some((keys) => keys.has(key))) return delta;
  const work = techAtWork(world);
  // (What kept him hidden makes his name on the streets, now that there is no Suspicion: the owner's yes, 2026-12-25.)
  if (key === "underworld") return delta > 0 && hasYourStats(world) ? delta * work.hidden : delta;
  const by = delta > 0 && (STAT_OWN[key] || TECH_FIELDS_STAT.social.has(key)) ? work.stats[key] || work.social : delta > 0 && TECH_FIELDS_STAT.body.has(key) ? work.training : TECH_FIELDS_STAT.shadow.has(key) ? (delta > 0 ? 1 / work.hidden : work.hidden) : 1;
  return by === 1 ? delta : delta * by;
};
// How much faster suspicion fades by itself (person.js settlePersonDrift).
export const techFade = (world, stat) => (TECH_FIELDS_STAT.shadow.has(fold(stat?.key).replace(/ /g, "")) ? techAtWork(world).hidden : 1);
// What his companies' own boost (ventures.js companyBoost) comes to with it. `abroad`, `online`, `kind` ("music", "books", "clients"): what this one is.
export const helpsCompanies = (work) => [work.companies.costs, work.companies.growth, work.abroad, work.online, ...Object.values(work.kinds)].some((by) => by !== 1);
export const withTechBoost = (boost, work, { abroad = false, online = false, kind = "" } = {}) => (work ? { ...boost, growth: boost.growth * work.companies.growth * (abroad ? work.abroad : 1) * (online ? work.online : 1) * (work.kinds[kind] || 1), costs: boost.costs * work.companies.costs } : boost);
// One of his forces in a war: how much more it counts for, going forward and standing.
export const techInWar = (work, force, holding) => (work ? (holding ? work.holding : work.soldiers) * (force?.kind === "robots" ? work.robots : force?.kind === "guards" ? (holding ? work.guardsHold : work.guards) : 1) : 1);

// --- What he shares with a country -------------------------------------------------------------------------------------------------------
// One of his discoveries given to a country ([SCIENCE] share, or the Science screen) is at work there from that day: its people live
// better by it, by what kind of thing it is, for as long as he shares it, and they need him for it (grip.js, takeover.js). The country's
// numbers move to it at their own pace (countrySums.js), as they do to a company of his or a contract.
const GIVES = { body: { services: 0.8, safety: 0.2 }, mind: { services: 0.5, growth: 0.5 }, social: { trust: 0.6, name: 0.4 }, money: { growth: 0.7, jobs: 0.3 }, craft: { growth: 0.6, trade: 0.4 }, shadow: { safety: 0.7, loyalty: 0.3 }, vault: { growth: 0.5, name: 0.5 } };
const PART_MOST = 20, A_TIER = 1.5;
// (And what he gave them of the space tree: space/age/programmes.js.)
const sharedOf = (world, date) => (isOneLife(world) ? [...list(world?.science?.shared).filter((one) => one?.country && one?.name && !(date && one.date && String(one.date) > String(date)) && foundIn(world.science, date).some((found) => fold(found.name) === fold(one.name))), ...givenInSpace(world, date).map((one) => ({ ...one, space: true }))] : []);
export const techCountries = (world, date = "") => [...new Set(sharedOf(world, date).map((one) => one.country))];
// The highest tier first, each further one counting three quarters of the last.
const givenTo = (world, country, date) => sharedOf(world, date).filter((one) => fold(one.country) === fold(country)).map((one) => {
  const tech = list(world.science?.tree).find((entry) => fold(entry?.name) === fold(one.name)), field = tech?.field || one.field;
  return { name: one.name, tier: tierOf(tech?.tier ?? one.tier), works: worksOf(list(world.science?.settings?.fields).find((entry) => fold(entry?.name) === fold(field)) || { name: field }), ...(one.space ? { space: true } : {}) };
}).sort((a, b) => b.tier - a.tier || a.name.localeCompare(b.name));
export const techParts = (world, country, date = "") => givenTo(world, country, date).reduce((parts, { tier, works }, at) => {
  for (const [part, share] of Object.entries(GIVES[works])) parts[part] = Math.min(PART_MOST, Math.round(((parts[part] || 0) + tier * A_TIER * 0.75 ** at * share) * 10) / 10);
  return parts;
}, {});
// (`space`: one of the space tree, which is for him to read and never told to the AI: grip.js `above`.)
export const techNeeds = (world, country, date = "") => givenTo(world, country, date).slice(0, 4).map(({ name, tier, space }, at) => ({ what: `They depend on your ${name}`, worth: Math.max(1, Math.round(tier * 1.2 * 0.75 ** at)), ...(space ? { space } : {}) }));

// And its army is the better for those that arm it, as it is for what he supplies it (wars.js armedOf): points of its quality.
const ARMS_MOST = 20;
export const techArms = (world, country, date = "") => Math.min(ARMS_MOST, Math.round(givenTo(world, country, date).reduce((sum, { name, tier, works }) => { const own = OWN[fold(name)] || {}; return sum + (works === "vault" ? tier : 0) + 20 * ((own.soldiers || 0) + (own.holding || 0)); }, 0)));
export const armsIt = (science, tech) => { const { works } = techDoes(science, tech), own = OWN[fold(tech?.name)] || {}; return works === "vault" || Boolean(own.soldiers || own.holding); };

// --- For him to read (GameUI/science.jsx) -----------------------------------------------------------------------------------------------
const more = (value) => Math.round((value - 1) * 100), less = (value) => Math.round((1 - value) * 100);
// Everything it all comes to, a line each, only what is there.
export const techTold = (world) => {
  const w = techAtWork(world), line = (key, words) => ({ key, words }), power = Math.round(powerEffectsOf(world?.character, { stronger: statsAtWork(world).powers }).healing * 10) / 10, yours = hasYourStats(world);
  const own = (key, base, words) => more(w.stats[key]) > more(base) && line("social", `Your ${words} ${more(w.stats[key])}% faster`);
  return [
    more(w.healing) > 0 && line("body", power > 1 ? `You heal ${more(w.healing)}% faster, on top of your power, which already heals you ${power} times faster` : `You heal ${more(w.healing)}% faster`), more(w.training) > 0 && line("body", `Training does ${more(w.training)}% more for you`),
    more(w.learning) > 0 && line("mind", `Your research goes ${more(w.learning)}% faster`),
    more(w.social) > 0 && line("social", `Your name, charm, influence and connections rise ${more(w.social)}% faster`),
    own("charm", w.social, "charm rises"), own("publicprofile", w.social, yours ? "Fame rises" : "Public profile rises"), own("connections", w.social, "connections rise"), own("reputation", w.social, yours ? "Trust rises" : "reputation rises"), own("leadership", w.social, "leadership rises"), own("ringcontrol", 1, yours ? "Power control rises" : "control of the ring rises"),
    more(w.votes) > 0 && line("social", `What you do for a side of a vote counts ${more(w.votes)}% more`), more(w.movement) > 0 && line("social", `Your movements grow ${more(w.movement)}% faster`),
    less(w.companies.costs) > 0 && line("money", `Your companies cost ${less(w.companies.costs)}% less to run`), more(w.companies.growth) > 0 && line("money", `Your companies grow ${more(w.companies.growth)}% faster`),
    more(w.abroad) > 0 && line("money", `Your companies abroad grow ${more(w.abroad)}% faster still`), more(w.online) > 0 && line("money", `Your businesses online grow ${more(w.online)}% faster still`),
    more(w.kinds.clients) > 0 && line("money", `Your firms that work for clients grow ${more(w.kinds.clients)}% faster still`), more(w.kinds.music) > 0 && line("money", `Your music finds listeners ${more(w.kinds.music)}% faster still`), more(w.kinds.books) > 0 && line("money", `Your books find readers ${more(w.kinds.books)}% faster still`),
    more(w.offers) > 0 && line("money", `Investors offer ${more(w.offers)}% more for your companies`),
    more(w.making.capacity) > 0 && line("craft", `Your factories make ${more(w.making.capacity)}% more`), less(w.making.cost) > 0 && line("craft", `What they make costs ${less(w.making.cost)}% less`), more(w.workshop) > 0 && line("craft", `The Workshop builds ${more(w.workshop)}% faster`), less(w.parts) > 0 && line("craft", `Parts in the Workshop cost ${less(w.parts)}% less`), more(w.robots) > 0 && line("craft", `Your robots fight ${more(w.robots)}% better`),
    more(w.hidden) > 0 && line("shadow", yours ? `Your Street name rises ${more(w.hidden)}% faster, and the black market costs ${less(1 / w.hidden)}% less` : `Suspicion falls ${more(w.hidden)}% faster and rises more slowly`),
    more(w.soldiers) > 0 && line("vault", `All your soldiers fight ${more(w.soldiers)}% better`), more(w.holding) > 0 && line("vault", `They hold ground ${more(w.holding)}% better`),
    more(w.guards) > 0 && line("vault", `Your guards fight ${more(w.guards)}% better still`), more(w.guardsHold) > 0 && line("vault", `Your guards hold ${more(w.guardsHold)}% better still`),
    more(w.pace) > 0 && line("vault", `Your soldiers advance ${more(w.pace)}% faster`), less(w.lasting) > 0 && line("vault", `They wear down ${less(w.lasting)}% more slowly`), more(w.recovery) > 0 && line("vault", `They recover ${more(w.recovery)}% faster in a war`),
  ].filter(Boolean);
};
// What one technology would add, or has: its field's own work, and anything it does besides.
// `yours`: in a game with the new bars (yourStats.js), whose names some of them have.
const NEW_WORDS = { hidden: (v) => `your Street name rises ${pct(v)} faster`, fame: (v) => `your Fame rises ${pct(v)} faster`, reputation: (v) => `your Trust rises ${pct(v)} faster`, ring: (v) => `your Power control rises ${pct(v)} faster` };
const NEW_DOES = { shadow: "Your Street name rises faster, and the black market costs you less." };
export const techDoes = (science, tech, { yours = false } = {}) => {
  const field = list(science?.settings?.fields).find((entry) => fold(entry?.name) === fold(tech?.field)) || { name: tech?.field }, own = Object.entries(OWN[fold(tech?.name)] || {}).map(([key, value]) => ((yours && NEW_WORDS[key]) || OWN_WORDS[key])(value));
  return { works: worksOf(field), label: WORKS[worksOf(field)].label, does: (yours && NEW_DOES[worksOf(field)]) || WORKS[worksOf(field)].does, own, ...(spaceTechNamed(tech?.name) ? { opens: spaceTechNamed(tech.name).opens } : {}) };
};
// The same in a sentence or two: what is its own first, and what every find of its field does as well. (Each had its field's line alone, so
// Music Production "makes your robots fight better" and nothing said what it does for his music, B-555.) `short`: its own, or its field's.
export const techSaid = (science, tech, options = {}) => {
  const { label, does, own, opens = "" } = techDoes(science, tech, options), text = own.join(", ");
  if (!text) return { label, says: [does, opens].filter(Boolean).join(" "), short: does };
  const first = `${text[0].toUpperCase()}${text.slice(1)}.`;
  return { label, says: [first, `Like all of ${String(tech?.field || label).trim()}: ${does[0].toLowerCase()}${does.slice(1)}`, opens].filter(Boolean).join(" "), short: first };
};
