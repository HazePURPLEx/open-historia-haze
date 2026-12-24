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

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/^the /, "");
const two = (value) => Math.round(value * 100) / 100;

export const WORKS = Object.freeze({
  body: { label: "Your body", does: "You heal faster, and training does more for you." },
  mind: { label: "Your mind", does: "Your research goes faster." },
  social: { label: "Other people", does: "Your name, charm, influence and connections rise faster." },
  money: { label: "Your companies", does: "They cost less to run and grow faster." },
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
  "medical skill": { healing: 0.5 }, "clinical research": { healing: 0.5 }, "peak conditioning": { training: 0.25 },
  "self defence": { guardsHold: 0.2 }, "firearms training": { guards: 0.2 }, "strategic thinking": { soldiers: 0.1, holding: 0.1 },
  "a second language": { abroad: 0.1 }, polyglot: { abroad: 0.25 }, "style and grooming": { charm: 0.25 }, persuasion: { votes: 0.15 }, "community organising": { movement: 0.25 },
  "practical trade": { parts: 0.15 }, computing: { online: 0.1 },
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
};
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
// { points: { body … vault }, and what they come to: multipliers, 1 where he has found nothing }.
export const techAtWork = (world, { date = "" } = {}) => {
  const science = world?.science, fields = list(science?.settings?.fields), tiers = Object.fromEntries(Object.keys(WORKS).map((key) => [key, []])), more = {};
  const found = isOneLife(world) ? foundIn(science, date) : [], had = new Set(found.map((one) => fold(one.name)));
  for (const one of isOneLife(world) ? [...found, ...knownByStanding(world).filter((tech) => !had.has(fold(tech.name)))] : []) {
    const tech = list(science?.tree).find((entry) => fold(entry?.name) === fold(one.name)), field = tech?.field || one.field;
    tiers[worksOf(fields.find((entry) => fold(entry?.name) === fold(field)) || { name: field })].push(tierOf(tech?.tier ?? one.tier));
    for (const [key, value] of Object.entries(OWN[fold(one.name)] || {})) more[key] = (more[key] || 0) + value;
  }
  const points = Object.fromEntries(Object.entries(tiers).map(([key, all]) => [key, pointsFrom(all)])), p = points, extra = (key) => more[key] || 0;
  return {
    points,
    healing: two(1 + p.body * 0.04 + extra("healing")), training: two(1 + p.body * 0.03 + extra("training")),
    learning: two(1 + p.mind * 0.02), social: two(1 + p.social * 0.03 + extra("social")),
    companies: { costs: two(Math.max(0.6, 1 - p.money * 0.01 - extra("costs"))), growth: two(1 + p.money * 0.015 + extra("growth")) },
    making: { capacity: two(1 + p.craft * 0.02 + extra("making")), cost: two(Math.max(0.6, 1 - p.craft * 0.008)) },
    workshop: two(1 + p.craft * 0.04 + extra("workshop")),
    hidden: two(1 + p.shadow * 0.04 + extra("hidden")),
    soldiers: two(1 + p.vault * 0.02 + extra("soldiers")), holding: two(1 + p.vault * 0.02 + extra("holding")), robots: two(1 + p.craft * 0.015 + extra("robots")),
    guards: two(1 + extra("guards")), guardsHold: two(1 + extra("guardsHold")), abroad: two(1 + extra("abroad")), online: two(1 + extra("online")),
    charm: two(1 + p.social * 0.03 + extra("social") + extra("charm")), votes: two(1 + extra("votes")), movement: two(1 + extra("movement")), parts: two(Math.max(0.5, 1 - extra("parts"))),
  };
};
export const techCounts = (world) => Object.values(techAtWork(world).points).some(Boolean);

// How a change of `delta` to one of his stats comes out: what wins people over, trains him or hides him does more. Not rounded: where it
// is kept in whole numbers, person.js movePersonStat keeps what is left over (a rise of 1 or 2 at a time never came to any more).
export const withTechOnStat = (world, stat, delta) => {
  if (!Number.isFinite(delta) || !delta) return delta;
  const key = fold(stat?.key).replace(/ /g, "");
  if (!Object.values(TECH_FIELDS_STAT).some((keys) => keys.has(key))) return delta;
  const work = techAtWork(world);
  const by = delta > 0 && TECH_FIELDS_STAT.social.has(key) ? (key === "charm" ? work.charm : work.social) : delta > 0 && TECH_FIELDS_STAT.body.has(key) ? work.training : TECH_FIELDS_STAT.shadow.has(key) ? (delta > 0 ? 1 / work.hidden : work.hidden) : 1;
  return by === 1 ? delta : delta * by;
};
// How much faster suspicion fades by itself (person.js settlePersonDrift).
export const techFade = (world, stat) => (TECH_FIELDS_STAT.shadow.has(fold(stat?.key).replace(/ /g, "")) ? techAtWork(world).hidden : 1);
// What his companies' own boost (ventures.js companyBoost) comes to with it. `abroad`, `online`: what this one is.
export const helpsCompanies = (work) => [work.companies.costs, work.companies.growth, work.abroad, work.online].some((by) => by !== 1);
export const withTechBoost = (boost, work, { abroad = false, online = false } = {}) => (work ? { ...boost, growth: boost.growth * work.companies.growth * (abroad ? work.abroad : 1) * (online ? work.online : 1), costs: boost.costs * work.companies.costs } : boost);
// One of his forces in a war: how much more it counts for, going forward and standing.
export const techInWar = (work, force, holding) => (work ? (holding ? work.holding : work.soldiers) * (force?.kind === "robots" ? work.robots : force?.kind === "guards" ? (holding ? work.guardsHold : work.guards) : 1) : 1);

// --- What he shares with a country -------------------------------------------------------------------------------------------------------
// One of his discoveries given to a country ([SCIENCE] share, or the Science screen) is at work there from that day: its people live
// better by it, by what kind of thing it is, for as long as he shares it, and they need him for it (grip.js, takeover.js). The country's
// numbers move to it at their own pace (countrySums.js), as they do to a company of his or a contract.
const GIVES = { body: { services: 0.8, safety: 0.2 }, mind: { services: 0.5, growth: 0.5 }, social: { trust: 0.6, name: 0.4 }, money: { growth: 0.7, jobs: 0.3 }, craft: { growth: 0.6, trade: 0.4 }, shadow: { safety: 0.7, loyalty: 0.3 }, vault: { growth: 0.5, name: 0.5 } };
const PART_MOST = 20, A_TIER = 1.5;
const sharedOf = (world, date) => (isOneLife(world) ? list(world?.science?.shared).filter((one) => one?.country && one?.name && !(date && one.date && String(one.date) > String(date)) && foundIn(world.science, date).some((found) => fold(found.name) === fold(one.name))) : []);
export const techCountries = (world, date = "") => [...new Set(sharedOf(world, date).map((one) => one.country))];
// The highest tier first, each further one counting three quarters of the last.
const givenTo = (world, country, date) => sharedOf(world, date).filter((one) => fold(one.country) === fold(country)).map((one) => {
  const tech = list(world.science.tree).find((entry) => fold(entry?.name) === fold(one.name)), field = tech?.field || one.field;
  return { name: one.name, tier: tierOf(tech?.tier ?? one.tier), works: worksOf(list(world.science.settings?.fields).find((entry) => fold(entry?.name) === fold(field)) || { name: field }) };
}).sort((a, b) => b.tier - a.tier || a.name.localeCompare(b.name));
export const techParts = (world, country, date = "") => givenTo(world, country, date).reduce((parts, { tier, works }, at) => {
  for (const [part, share] of Object.entries(GIVES[works])) parts[part] = Math.min(PART_MOST, Math.round(((parts[part] || 0) + tier * A_TIER * 0.75 ** at * share) * 10) / 10);
  return parts;
}, {});
export const techNeeds = (world, country, date = "") => givenTo(world, country, date).slice(0, 4).map(({ name, tier }, at) => ({ what: `They depend on your ${name}`, worth: Math.max(1, Math.round(tier * 1.2 * 0.75 ** at)) }));

// --- For him to read (GameUI/science.jsx) -----------------------------------------------------------------------------------------------
const more = (value) => Math.round((value - 1) * 100), less = (value) => Math.round((1 - value) * 100);
// Everything it all comes to, a line each, only what is there.
export const techTold = (world) => {
  const w = techAtWork(world), line = (key, words) => ({ key, words });
  return [
    more(w.healing) > 0 && line("body", `You heal ${more(w.healing)}% faster`), more(w.training) > 0 && line("body", `Training does ${more(w.training)}% more for you`),
    more(w.learning) > 0 && line("mind", `Your research goes ${more(w.learning)}% faster`),
    more(w.social) > 0 && line("social", `Your name, ${w.charm > w.social ? "" : "charm, "}influence and connections rise ${more(w.social)}% faster`), w.charm > w.social && line("social", `Your charm rises ${more(w.charm)}% faster`),
    more(w.votes) > 0 && line("social", `What you do for a side of a vote counts ${more(w.votes)}% more`), more(w.movement) > 0 && line("social", `Your movements grow ${more(w.movement)}% faster`),
    less(w.companies.costs) > 0 && line("money", `Your companies cost ${less(w.companies.costs)}% less to run`), more(w.companies.growth) > 0 && line("money", `Your companies grow ${more(w.companies.growth)}% faster`),
    more(w.abroad) > 0 && line("money", `Your companies abroad grow ${more(w.abroad)}% faster still`), more(w.online) > 0 && line("money", `Your businesses online grow ${more(w.online)}% faster still`),
    more(w.making.capacity) > 0 && line("craft", `Your factories make ${more(w.making.capacity)}% more`), less(w.making.cost) > 0 && line("craft", `What they make costs ${less(w.making.cost)}% less`), more(w.workshop) > 0 && line("craft", `The Workshop builds ${more(w.workshop)}% faster`), less(w.parts) > 0 && line("craft", `Parts in the Workshop cost ${less(w.parts)}% less`), more(w.robots) > 0 && line("craft", `Your robots fight ${more(w.robots)}% better`),
    more(w.hidden) > 0 && line("shadow", `Suspicion falls ${more(w.hidden)}% faster and rises more slowly`),
    more(w.soldiers) > 0 && line("vault", `All your soldiers fight ${more(w.soldiers)}% better`), more(w.holding) > 0 && line("vault", `They hold ground ${more(w.holding)}% better`),
    more(w.guards) > 0 && line("vault", `Your guards fight ${more(w.guards)}% better still`), more(w.guardsHold) > 0 && line("vault", `Your guards hold ${more(w.guardsHold)}% better still`),
  ].filter(Boolean);
};
// What one technology would add, or has: its field's own work, and anything it does besides.
export const techDoes = (science, tech) => {
  const field = list(science?.settings?.fields).find((entry) => fold(entry?.name) === fold(tech?.field)) || { name: tech?.field }, own = Object.entries(OWN[fold(tech?.name)] || {}).map(([key, value]) => OWN_WORDS[key](value));
  return { works: worksOf(field), label: WORKS[worksOf(field)].label, does: WORKS[worksOf(field)].does, own };
};
