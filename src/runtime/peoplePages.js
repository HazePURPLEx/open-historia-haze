/*! Open Historia — who stands on which page of People © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "we also need one for "random" people we haven't met, people we know etc" (HazePURPLEx, 2026-12-23; docs/integration/one-look/plan.md).
// Everybody on one screen, by what they are to him: his circle, people he knows, and those he hasn't met. It is worked out from what is kept
// already, each time it is looked at: nobody is made up to fill a page, nothing here is saved, and the AI is neither asked nor told. Pure.
import { ageOn } from "./ages.js";
import { doesOf, neverMet, normalizeCircle, worksForHim } from "./circle.js";
import { withThe } from "./hisOffice.js";
import { canRateLooks, cultsOf, normalizeHousehold, personOf } from "./household.js";
import { inPowerNamed, inPowerWhere } from "./inPower/index.js";
import { peopleInPower } from "./inPower/known.js";
import { normalizeSocialFeed } from "./socialFeed.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();

const CLOSE = new Set(["family", "wife", "girlfriend", "dating", "talking", "friend"]);
const STAGE_TIE = { met: "You've met", known: "You know them", talking: "Getting to know each other", dating: "Dating", girlfriend: "Girlfriend", wife: "Wife", ex: "Your ex", friend: "Friend", family: "Family" };
// One part of one page for everybody with a card. What they are to him comes before what they do for him, and that before their office.
export const partOf = (person) => {
  if (person.status === "dead") return "gone";
  if (CLOSE.has(person.stage)) return "close";
  if (person.standing === "hostile") return "against";
  if (worksForHim(person)) return "work";
  if (!person.stage && neverMet(person)) return "heard";
  return inPowerNamed(person.name) ? "power" : "know";
};
export const tieOf = (person) => {
  if (person.status === "dead") return "Passed away";
  const works = person.group === "secret" ? "Your secret agent" : worksForHim(person) ? "Works for you" : "";
  const against = person.standing === "hostile" && !CLOSE.has(person.stage);
  const tie = person.hush ? "Secret girlfriend" : against ? "Against you" : STAGE_TIE[person.stage] || (works || (neverMet(person) ? "You haven't met" : "You've met"));
  return works && tie !== works ? `${tie} · ${works}` : tie;
};
// How attractive he finds them, 1 to 10, as he or the story has it on their profile ("its important to keep appreance and attraciivness
// indicator", HazePURPLEx, 2026-12-24): 0 for none, and for anybody who isn't known to be 18.
export const looksOf = (household, name, age) => (canRateLooks(household, name, age ?? NaN) ? Number(list(household?.profiles).find((one) => fold(one?.name) === fold(name))?.attraction) || 0 : 0);
const rowOf = (person, date, household) => {
  const age = ageOn(person.born, date);
  return { looks: looksOf(household, person.name, age), key: person.id || person.name, name: person.name, card: person, what: [doesOf(person), age === null ? "" : age].filter((one) => one !== "").join(", "), tie: tieOf(person), wants: clean(person.wants), part: partOf(person) };
};
// Whoever he saw or heard from last, first.
const byLatest = (a, b) => String(b.card?.lastSeen || "").localeCompare(String(a.card?.lastSeen || "")) || a.name.localeCompare(b.name);

// Somebody the household has on its lists and who has no card (he took it off, or there were too many): kept in sight all the same.
const uncarded = (world, has) => {
  const household = world?.household ? normalizeHousehold(world.household) : null;
  if (!household) return [];
  const row = (name, tie) => ({ looks: 0, key: `kept:${fold(name)}`, name: clean(name), card: null, what: "", tie, wants: "", part: "close" });
  return [...household.brides.map((one) => row(one.name, "Wife")), ...household.girlfriends.map((one) => row(one.name, "Girlfriend")), ...household.contacts.map((one) => ({ ...row(one.name, "You've met"), part: "know" })), ...household.lovers.map((one) => ({ ...row(one.name, "Lover"), part: "know" }))]
    .filter((one, at, all) => one.name && !has(one.name) && all.findIndex((other) => fold(other.name) === fold(one.name)) === at);
};

export const CIRCLE_PARTS = Object.freeze([["close", "Close to you", ["close"]], ["power", "In power", ["power"]], ["work", "At work, and against you", ["work", "against"]]]);
// { circle: [{ key, name, people }], know: [], gone: [], unmet: [{ key, name, people }] }, each part only where somebody is in it.
export const peoplePages = (world, { date = "", beats = [], player = "" } = {}) => {
  const cards = normalizeCircle(world?.circle).people.map((person) => rowOf(person, date, world?.household)), has = (name) => cards.some((one) => fold(one.name) === fold(name));
  const all = [...cards, ...uncarded(world, has)].sort(byLatest), of = (...parts) => all.filter((one) => parts.includes(one.part));
  return {
    all: all.filter((one) => one.part !== "heard"),
    circle: CIRCLE_PARTS.map(([key, name, parts]) => ({ key, name, people: of(...parts) })).filter(({ people }) => people.length),
    know: of("know"), gone: of("gone"),
    unmet: strangers(world, { date, beats, player, heard: of("heard"), has: (name) => all.some((one) => fold(one.name) === fold(name)) }),
  };
};

// --- People he hasn't met -------------------------------------------------------------------------------------------------------
// Rostra's own words for how far somebody is heard: not everybody who has a phone.
const HEARD_OF = new Set(["leader", "official", "famous"]);
const NEWS_MOST = 12;
const isHim = (name, world, player) => [world?.person?.name, player, "him"].some((one) => fold(one) && fold(one) === fold(name));
const strangers = (world, { date, beats, player, heard, has }) => {
  const taken = new Set(), fresh = (name) => { const key = fold(name); if (!key || has(name) || isHim(name, world, player) || taken.has(key)) return false; taken.add(key); return true; };
  const row = (from, name, more) => ({ looks: 0, key: `${from}:${fold(name)}`, name: clean(name), card: null, what: "", tie: "You haven't met", wants: "", part: "heard", heard: "", ...more });
  const gift = heard.filter((one) => clean(one.card?.talent)).map((one) => ({ ...one, heard: clean(one.card.talent) }));
  const cards = heard.filter((one) => !clean(one.card?.talent)).map((one) => ({ ...one, heard: clean(one.card?.notes) }));
  // Whoever is named on his companies' papers and is nobody on his list.
  const work = list(world?.character?.businesses).flatMap((company) => list(company?.directors).map((one) => ({ ...one, company: clean(company.name) }))).filter((one) => fresh(one.name))
    .map((one) => row("work", one.name, { what: [clean(one.role), one.company].filter(Boolean).join(", "), heard: `On the papers of ${one.company}` }));
  const home = clean(world?.person?.home), power = home ? peopleInPower(world, home, { date, beats }).filter((one) => !one.met && fresh(one.name))
    .map((one) => row("power", one.name, { what: clean(one.role), heard: one.opening && !one.real ? clean(one.opening) : [clean(one.party), clean(one.province)].filter(Boolean).join(", "), country: home, person: one.id, colour: one.colour })) : [];
  const news = [...normalizeSocialFeed(world?.socialFeed)].reverse().filter((post) => post.kind !== "player" && post.author && HEARD_OF.has(post.reach) && fresh(post.author)).slice(0, NEWS_MOST)
    .map((post) => row("news", post.author, { what: clean(post.role), heard: clean(post.text), posted: post.author, country: clean(post.country) }));
  return [["heard", "You've heard of them", cards], ["gift", "What you see in them", gift], ["work", "Through your work", work], ["news", "In the news", news], ["power", "In power", power]].map(([key, name, people]) => ({ key, name, people })).filter(({ people }) => people.length);
};

// --- What somebody leads to ------------------------------------------------------------------------------------------------------
// By the records' own names: [{ say, to: a link (GameUI/window/spots.js), name }].
export const leadsTo = (world, name, { plans = [] } = {}) => {
  const where = inPowerWhere(name), politician = where ? inPowerNamed(name) : null, said = [];
  const companies = list(world?.character?.businesses).filter((company) => list(company?.directors).some((one) => fold(one?.name) === fold(name)));
  for (const company of companies) said.push({ say: company.directors.find((one) => fold(one?.name) === fold(name)).role || "Director", name: clean(company.name), to: { kind: "company", id: company.id, name: company.name } });
  if (politician) said.push({ say: "In power in", name: withThe(where), to: { kind: "office", id: politician.id, name: politician.name, country: where } });
  if (world?.household) for (const { cult, member } of cultsOf(normalizeHousehold(world.household), name)) said.push({ say: member?.rank || "Belongs to", name: clean(cult?.name), to: { kind: "followers", name: cult?.name } });
  for (const plan of plans.slice(0, 2)) said.push({ say: "Seeing them", name: plan.say, to: { kind: "week", id: plan.id } });
  return said.filter((one) => one.name);
};
// Whether the household has anything of somebody's at all.
export const hasRecord = (world, name) => { const one = world?.household ? personOf(world.household, name) : null; return Boolean(one && (one.bride || one.girlfriend || one.sister || one.lover || one.log || one.contact || one.profile || list(one.pregnancies).length || list(one.children).length || list(one.chronicle).length)); };
