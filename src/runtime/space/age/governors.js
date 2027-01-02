/*! Open Historia — governors: who can be one, and what they do by themselves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "each planet should have a human or AI governor, and eventually you can promote one to sector governor" (HazePURPLEx, 2026-12-27). The record, and who
// governs a place, are governed.js. Here: who can be asked, promoting them, and their month.
//
//   what they build                      colony.js building(), by the same rule
//   another land of a world of theirs    here, once enough people live there                      "Help me" asks first
//   a route to a star that runs short    here, four times a year
//   an end to pirates                    here, with a Cruiser of their own, on "Automatic"
//   wishes                               what is too big for "Help me"; and, however it is switched, making a world green and settling a new star
//
// A person has something they are good at, is loyal or not, and may be keen to rise. An AI is steady, takes more power, and people have fewer children under it.
// An unhappy governor has no bright ideas and says so (nextUp.js); what else comes of it is for factions. Every size: dials.js GOVERNOR_DIALS. Nothing is told to the AI. Pure.
import { losesLoyalty, wantsToRise } from "../../nature/asked.js";
import { credited } from "../coins.js";
import { ageOn } from "../../ages.js";
import { normalizeCircle } from "../../circle.js";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { groundName, placeName, placeSaid } from "../places.js";
import { flying } from "./aloft.js";
import { chooses, colonyBy, leftOf, mostFor, priceOfDistrict, withColony, withCostSpent, withDistrict } from "./colony.js";
import { payCredits, spaceHolds } from "./credits.js";
import { FACTION_DIALS, GOVERNOR_DIALS as DIALS } from "./dials.js";
import { withDid } from "./did.js";
import { districtOf } from "./districts.js";
import { coverAt, daysBetween, flowsAt, routesOf, starAt, storeAt, withRoute } from "./economy.js";
import { farPiratesOn } from "./farPirates.js";
import { fleetNamed, fleetsOf, leavesFor, priceOfShips, withOrder, withShips } from "./fleets.js";
import { regionName } from "./galaxy.js";
import { giftsOfPerson, governorAt, holderOfPost, MODES, GOALS, overIt, postOf, postsOf, quietSince, rankOf, ruleAt, sectorPost, starPost, wantsNothing, withFreed, withPost, withPosts } from "./governed.js";
import { BAR_TECHS, canGreen, worldTech } from "./green.js";
import { byColonies, keptBy } from "./kept.js";
import { knows } from "./knows.js";
import { landSaid } from "./lands.js";
import { ruleNumber } from "../../rules/numbers.js";
import { LINES } from "./lines.js";
import { localsAt } from "./locals.js";
import { jobOf, nameBy } from "./named.js";
import { canRun, personOf, whoCanRun } from "./people.js";
import { couldTake } from "./bands.js";
import { piratesOn } from "./pirates.js";
import { isArmed } from "./raids.js";
import { ageOf, told, withAge } from "./record.js";
import { roadOn } from "./roads.js";
import { freeBest } from "./spread.js";
import { coloniesOf } from "./standing.js";
import { moonPlace, regionOfStar, starNamed, starOf, STARS, worldsRound } from "./stars.js";
import { heldBack, leftWith } from "./theirs.js";
import { choicesIn, pickOf } from "./waits.js";
import { isGone } from "./gone.js";
import { noColony } from "./theirSpace.js";
import { hearsHim, inReach } from "./workDone.js";
import { heIsOn } from "./whereHe.js";

const QUIET = FACTION_DIALS.governor, month1 = (date) => `${date.slice(0, -2)}01`, nextMonth = (from) => month1(addGameDays(month1(from), 32));
const money = credited((value) => (value >= 1e9 ? `${Number((value / 1e9).toPrecision(2))}bn` : value >= 1e6 ? `${Number((value / 1e6).toPrecision(2))}m` : `${Math.round(Number(value.toPrecision(2))).toLocaleString("en-GB")}`));
const holdsOf = (world, player) => { const holds = spaceHolds(world, player); return Number.isFinite(holds) && holds !== null ? Math.max(0, holds) : Infinity; };

// --- The posts there are ------------------------------------------------------------------------------------------------------------------------------------------
// Whether a colony stands under a post: on that world, round that star, in that region.
const under = (key) => { const rank = rankOf(key); return ({ place }) => (rank === "world" ? place === key : rank === "star" ? starPost(starAt(place)) === key : sectorPost(regionOfStar(starAt(place))) === key); };
// (Those who have left him are nobody's to govern but their own: theirs.js.)
export const homesUnder = (world, key, date) => coloniesOf(world, date).filter((one) => under(key)(one) && !leftWith(world, one.id));
/** Whether there is anything of his there to govern. */
export const hasPost = (world, key, date) => (rankOf(key) === "sector" && Boolean(ageOf(world).regions[key.slice(1)]) && !leftWith(world, key)) || homesUnder(world, key, date).length > 0;
const nobodyThere = (world, key, date) => heldBack(world, key) || coloniesOf(world, date).filter(under(key)).map(({ id }) => heldBack(world, id)).find(Boolean) || "Nobody of yours lives there yet.";
/** What a post is over, to read: "Mars", "the Sun's worlds", "the Orion Spur". */
export const postName = (world, key) => { const rank = rankOf(key), star = key.slice(2); return rank === "world" ? placeSaid(key) : rank === "star" ? (star === "sun" ? "the Sun's worlds" : `the worlds of ${starNamed(star)?.name || "that star"}`) : regionName(world, key.slice(1)).replace(/^The /, "the "); };

// --- Who can be asked -----------------------------------------------------------------------------------------------------------------------------------------------
const PEOPLE_FOR_LOCALS = 100;
const localsOf = (world, place, date) => (coloniesOf(world, date).reduce((sum, one) => sum + (one.place === place ? one.people : 0), 0) >= PEOPLE_FOR_LOCALS ? localsAt(place, date) : []);
/** Everybody who could hold a post on a day, those who could be promoted to it first: [{ id, name, good, keen, from, at, leads }], `from` "post" (they govern `at` now), "known" (his circle), "local" or "robots". `leads`: the fleet they lead now and would leave (one of his admirals does one thing at a time). */
export const whoCanGovern = (world, key, date) => {
  const rank = rankOf(key), posts = postsOf(world).filter((one) => one.run && one.run !== "robots"), at = new Map(posts.map((one) => [one.run, one.key])), ups = [];
  // (Promoted from a world to its star, and from either to their region, once they have governed for a year.)
  if (rank !== "world") for (const one of posts) if (one.key !== key && (overIt(one.key) === key || overIt(overIt(one.key)) === key) && diffGameDays(one.since, date) >= DIALS.served) { const { name, good, keen } = holderOfPost(world, one.key); ups.push({ id: one.run, name, good, keen, from: "post", at: one.key }); }
  const known = whoCanRun(world, date).filter(({ id }) => !ups.some((one) => one.id === id)).map(({ id, name }) => ({ id, name, ...giftsOfPerson(world, id), from: "known", at: at.get(id) || "", ...(nameBy(world, id) && jobOf(world, id).fleet ? { leads: jobOf(world, id).fleet } : {}) }));
  const locals = rank === "world" ? localsOf(world, key, date).filter(({ id }) => !at.has(id) && !nameBy(world, id)).map(({ id, who }) => ({ id, name: who.name, good: who.good, keen: wantsToRise(world, { name: who.name }, who.keen), from: "local", at: "" })) : [];
  return [...ups, ...known, ...locals, { id: "robots", name: "", good: "", keen: false, from: "robots", at: "" }];
};
const HELD = Object.freeze({ run: null, since: null, who: null, loyal: null, seen: null, gift: null });
const seated = (id, who, date, loyal) => ({ ...HELD, run: id, since: date, ...(who ? { who } : {}), ...(id === "robots" ? {} : { loyal }) });
// Where he has everything else on Automatic, a new post is too: one switch fewer to press. (From so many others on.)
const usual = (world, key) => { const others = postsOf(world).filter((one) => one.run && one.key !== key), of = (one) => one.mode || [overIt(one.key), overIt(overIt(one.key) || "r1")].filter(Boolean).map((over) => postOf(world, over).mode).find(Boolean); return others.length >= DIALS.usual && others.every((one) => of(one) === "auto"); };
/** Gives a post to somebody, or with "" to nobody. One who held another leaves it, and is the more loyal for being promoted. { world } or { world, problem }. */
export const withGovernor = (world, key, id, when) => {
  const { date } = when; if (!hasPost(world, key, date)) return { world, problem: nobodyThere(world, key, date) };
  if (postOf(world, key).run === id || (!id && !postOf(world, key).run)) return { world };
  if (!id) return { world: withPost(world, key, () => HELD, date) };
  if (id !== "robots" && !whoCanGovern(world, key, date).some((one) => one.id === id)) return { world, problem: "They can't go." };
  const named = nameBy(world, id), old = id === "robots" ? null : postsOf(world).find((one) => one.run === id), raised = old && RANKS.indexOf(rankOf(key)) > RANKS.indexOf(rankOf(old.key)), who = old?.who || (id.startsWith("local:") ? localsAt(key, date).find((one) => one.id === id)?.who : null) || (named ? { name: named.name, good: giftsOfPerson(world, id).good, ...(named.keen ? { keen: 1 } : {}), born: named.born } : null);
  const loyal = wantsNothing(world, id) ? 100 : Math.min(100, (old?.loyal ?? named?.loyal ?? 55 + pickOf(`loyal ${id}`, 20)) + (raised ? DIALS.raised : 0));
  return { world: withPosts(named && !old ? withFreed(world, id, date) : world, { ...(old ? { [old.key]: HELD } : {}), [key]: { ...seated(id, who, date, loyal), ...(!postOf(world, key).mode && usual(world, key) ? { mode: "auto" } : {}) } }, date) };
};
/** Gives what is governed for him to one of those who grew up there, where there is one: what people who want a leader of their own ask (factions.js). */
export const withOneOfTheirs = (world, key, date) => {
  const now = key && (rankOf(key) === "world" ? governorAt(world, key) : holderOfPost(world, key)); if (!now || now.run.startsWith("local:")) return world;
  const next = after(world, key, date, new Set(postsOf(world).map(({ run }) => run))); return next.who ? withPost(world, key, () => next, date) : world;
};
/** Somebody for a place nobody governs, on Automatic: "robots" (over all of a star but the Sun), or "local", one of those who live there where there is one (always.js). */
export const withSomebody = (world, key, how, date) => {
  const star = starOf(key), post = rankOf(key) === "world" && star && how === "robots" ? starPost(star) : key; if (!hasPost(world, post, date)) return world;
  const next = how === "local" && rankOf(post) === "world" ? after(world, post, date, new Set(postsOf(world).map(({ run }) => run))) : seated("robots", null, date);
  return withPost(world, post, ({ mode }) => ({ ...next, mode: mode || "auto" }), date);
};
/** All of his that nobody governs: worlds, and regions of the galaxy. */
export const ungoverned = (world, date) => [...new Set(coloniesOf(world, date).filter(({ id, place }) => !leftWith(world, id) && !governorAt(world, place)).map(({ place }) => place)), ...Object.keys(ageOf(world).regions).map(sectorPost).filter((key) => !postOf(world, key).run && hasPost(world, key, date))];
const RANKS = ["world", "star", "sector"];
const number = (value) => { const n = Math.floor(Number(value)); return value !== null && value !== "" && Number.isFinite(n) && n >= 0 ? n : null; };
/** How a post is run: any of { mode, goal, spend, more }. One given as null is as the post over it has it. { world } or { world, problem }. */
export const withRule = (world, key, rule, when) => {
  if (!hasPost(world, key, when.date)) return { world, problem: nobodyThere(world, key, when.date) };
  if ((rule.mode && !MODES.some((one) => one.key === rule.mode)) || (rule.goal && !GOALS.some((one) => one.key === rule.goal))) return { world, problem: "Choose one of these." };
  const change = {}; for (const part of ["mode", "goal"]) if (part in rule) change[part] = rule[part] ?? null; for (const part of ["spend", "more"]) if (part in rule) change[part] = number(rule[part]); if ("works" in rule) change.works = rule.works ? 1 : null;
  return { world: withPost(world, key, () => change, when.date) };
};

// --- Another land of the same world ---------------------------------------------------------------------------------------------------------------------------------------
// (Round another star a world runs as one, with one set of bars: its colony goes on to the next land and stays one colony, standing.js wideOf.)
// Where the next one would be, and what it would take: { land, from, go, cost }, or null while there is no cause for one.
export const nextLand = (world, place, date) => {
  const homes = homesUnder(world, place, date), people = homes.reduce((sum, one) => sum + one.people, 0);
  const had = homes.flatMap(({ lands }) => lands.map(({ id }) => id)), many = homes.length + had.length, last = homes.flatMap(({ since, lands }) => [since, ...lands.map(({ on }) => on)]);
  if (!homes.length || people < many ** 2 * DIALS.each || last.some((on) => diffGameDays(on, date) < DIALS.apart)) return null;
  const land = freeBest(world, place, date).find(({ id }) => !had.includes(id)); if (!land) return null;
  const from = homes.reduce((most, one) => (one.people > most.people ? one : most));
  return { land, from, go: DIALS.go, cost: DIALS.price };
};
const spreadTo = (world, player, place, date) => {
  const one = nextLand(world, place, date), by = one && governorAt(world, place); if (!one) return { world, problem: "There is no room for another there now." };
  const who = by?.ai ? "Your AI" : by?.name || "Your people";
  if (starOf(place)) {
    const paid = payCredits(world, player, one.cost, `${one.from.name}: on to ${landSaid(one.land)}`, date); if (paid.problem) return { world, problem: paid.problem };
    const row = { on: date, what: "spread", id: one.from.id, place, says: `${who} took ${one.from.name} on to ${landSaid(one.land)}, on ${groundName(place)}: more room, and more of all it makes` };
    return { world: withAge(paid.world, (age) => ({ colonies: age.colonies.map((each) => (each.id === one.from.id ? { ...each, lands: [...(each.lands || []), { id: one.land.id, on: date }] } : each)), ...told(age, row) })), happened: [row], cost: one.cost };
  }
  const name = ageOf(world).colonies.some((each) => each.name === one.land.name) ? `${one.land.name}, ${placeName(place)}` : one.land.name, paid = payCredits(world, player, one.cost, `${name}: a new colony on ${groundName(place)}`, date); if (paid.problem) return { world, problem: paid.problem };
  const left = withAge(paid.world, ({ colonies }) => ({ colonies: colonies.map((each) => (each.id === one.from.id ? { ...each, people: each.people - one.go } : each)) })), made = withColony(left, { name, place, land: one.land.id, spot: { lng: one.land.lng, lat: one.land.lat }, good: one.land.good, people: one.go, exact: true }, date);
  const row = { on: date, what: "colony", id: made.id, place, says: `${who} began a colony on ${groundName(place)}: ${name}` };
  return { world: withAge(made.world, (age) => told(age, row)), happened: [row], cost: one.cost };
};

// --- What they ask him -----------------------------------------------------------------------------------------------------------------------------------------------------
const sayer = (one) => (one.ai ? "Your AI" : one.name);
// The first star nobody of his lives round that a ship of his can reach, and the best world there.
const nextStar = (world, date) => {
  const had = new Set(coloniesOf(world, date).map(({ place }) => starAt(place)));
  for (const { key } of [...STARS].sort((a, b) => a.ly - b.ly)) { if (had.has(key) || key === "sun") continue; const all = worldsRound(key).filter((one) => !isGone(world, one.key) && !noColony(world, one.key, date)), best = all.find(({ kind }) => kind === "green") || all.find(({ kind }) => kind === "sea") || all[0]; if (best && roadOn(world, "earth", best.key, date)) return best; }
  return null;
};
// Each: (world, player, date) to rows { id, about, what, name, says, … }, and what a yes does. `about` is a world.
const WISHES = Object.freeze({
  green: {
    all: (world, player, date) => governed(world, date).filter(({ place }) => canGreen(place, world) && !ageOf(world).worlds[place]?.bars && !ruleAt(world, place).green && [...BAR_TECHS, worldTech(place)].every((tech) => !tech || knows(world, tech, date))).map(({ place, by }) => ({ about: place, says: `${sayer(by)} wants to begin making ${placeSaid(place)} green`, more: "It is for good: more food and people there, and less rare metal. They build the Air works. The water takes Builders of yours as well." })),
    yes: (world, player, { about }, when) => ({ world: withPost(world, about, () => ({ green: 1 }), when.date) }),
  },
  star: {
    all: (world, player, date) => {
      const fleet = fleetsOf(world).find((one) => one.ships.ark && !one.order && !flying(one, date)), to = fleet && nextStar(world, date), first = to && governed(world, date)[0]; if (!first) return [];
      return [{ about: first.place, to: to.key, fleet: fleet.id, says: `${sayer(first.by)} wants to send ${fleet.name} to settle ${placeSaid(to.key)}`, more: "Its Arks have nothing to do, and nobody of yours lives round that star yet." }];
    },
    yes: (world, player, { to, fleet }, when) => { const one = fleetNamed(world, fleet); return !one || one.order ? { world, problem: "That fleet has something else to do by now." } : withOrder(world, player, fleet, { do: "carry", from: "earth", to }, when); },
  },
  spread: {
    all: (world, player, date) => governed(world, date).filter(({ place }) => ruleAt(world, place).mode === "help" && ruleAt(world, place).more !== 0).flatMap(({ place, by }) => { const one = nextLand(world, place, date); return one && one.cost <= holdsOf(world, player) ? [{ about: place, says: `${sayer(by)} ${starOf(place) ? `wants to take ${one.from.name} on to ${landSaid(one.land)}` : `wants to start another colony on ${placeSaid(place)}, in ${landSaid(one.land)}`}`, more: starOf(place) ? `It costs ${money(one.cost)}. It stays one colony, with more room, and makes more of everything.` : `It costs ${money(one.cost)}, and ${one.go} people go there from ${one.from.name}.` }] : []; }),
    yes: (world, player, { about }, when) => { const done = spreadTo(world, player, about, when.date); return done.problem ? done : { world: withDid(startedOne(done.world, about, done.cost, when.date), [{ place: about, what: starOf(about) ? "land" : "colony", spent: done.cost }], when.date, world) }; },
  },
  build: {
    all: (world, player, date) => {
      const holds = holdsOf(world, player), had = new Set();
      return coloniesOf(world, date).filter((one) => !leftWith(world, one.id)).flatMap((one) => {
        const rule = ruleAt(world, one.place), by = rule.mode === "help" && !had.has(one.place) && governorAt(world, one.place), next = by && chooses(world, one, date), cost = next ? priceOfDistrict(world, one, next.what, date) : 0;
        // (What he hasn't the money for, or what the limit he set never lets them pay, isn't asked: their card says so, `heldUp`.)
        if (!cost || cost <= mostFor(rule, holds) || cost > holds || cost > (rule.spend ?? Infinity)) return [];
        const large = cost > (holds * DIALS.big) / 100; had.add(one.place); return [{ about: one.place, cost, ...(large ? { large: 1, colony: one.id } : {}), says: `${sayer(by)} wants to build ${districtOf(next.what).name} in ${one.name}, for ${money(cost)}`, more: large ? "It is a large part of your money, so they ask you each time. Say yes, and they begin it now." : `It is more than they spend without asking. Say yes, and anything up to ${money(cost * 1.5)} on ${placeSaid(one.place)} is theirs to decide.` }];
      });
    },
    // (A large one is begun at once, and only that one: `may` never lets them spend so much of his money by themselves.)
    yes: (world, player, { about, cost, large, colony }, when) => {
      if (!large) return { world: withPost(world, about, ({ may = 0 }) => ({ may: Math.max(may, Math.round(cost * 1.5)) }), when.date) };
      const one = colonyBy(world, colony), next = one && chooses(world, one, when.date); if (!next) return { world, problem: "That is no longer needed." };
      const done = withDistrict(world, player, { colony, at: next.at, what: next.what }, when); return done.problem ? { world, problem: done.problem } : { world: withDid(withCostSpent(done.world, ruleAt(world, about).at.spend, done.cost, when.date), [{ place: about, what: next.what, spent: done.cost }], when.date, world) };
    },
  },
});
// The worlds somebody governs, and not by hand: [{ place, by }].
const governed = (world, date) => [...new Set(coloniesOf(world, date).filter((one) => !leftWith(world, one.id)).map(({ place }) => place))].filter((place) => ruleAt(world, place).mode !== "hand").map((place) => ({ place, by: governorAt(world, place) })).filter(({ by }) => by);
/** What a governor would ask him on a day, most important first (choices.js asks it when there is room). Never the same within two years of his answer; but once he said yes to something dear, they come with the next. */
export const wishesOn = (world, player, date) => {
  const age = ageOf(world); if (!Object.keys(age.posts).length) return [];
  const { open, done } = choicesIn(age), lately = (start) => open.some(({ id }) => id.startsWith(start)) || done.some((one) => one.id.startsWith(start) && !(one.yes && start.startsWith("wish:build:")) && diffGameDays(one.on, date) < DIALS.again);
  return Object.entries(WISHES).flatMap(([what, { all }]) => all(world, player, date).filter(({ about }) => !lately(`wish:${what}:${about}:`)).map((one) => ({ id: `wish:${what}:${one.about}:${date}`, kind: "wish", what, on: date, name: placeName(one.about), ...one })));
};
/** What whoever holds a post would build next and doesn't begin by themselves, in two sentences for their card; "" where nothing holds them up. */
export const heldUp = (world, player, post, date) => {
  const holds = holdsOf(world, player), { open, done } = choicesIn(ageOf(world));
  for (const one of homesUnder(world, post, date)) {
    const rule = ruleAt(world, one.place), next = rule.mode !== "hand" && !leftWith(world, one.id) && governorAt(world, one.place) && chooses(world, one, date), cost = next ? priceOfDistrict(world, one, next.what, date) : 0; if (!cost || (cost <= mostFor(rule, holds) && cost <= (rule.spend ?? Infinity))) continue;
    const start = `wish:build:${one.place}:`, no = done.findLast(({ id, yes }) => id.startsWith(start) && !yes);
    const why = cost > (rule.spend ?? Infinity) ? `You let them spend ${money(rule.spend)} a month at most.` : cost > holds ? "You haven't the money for it now." : rule.mode === "auto" ? `One thing may cost ${DIALS.big}% of your money at most on Automatic.` : open.some(({ id }) => id.startsWith(start)) ? "They wait for your answer." : no && diffGameDays(no.on, date) < DIALS.again ? "You said no when they asked." : "They ask you before they begin it.";
    return `Next they want to build ${districtOf(next.what).name} in ${one.name}, for ${money(cost)}. ${why}`;
  }
  return "";
};
/** His answer to one: { world } or { world, problem }. */
export const withWish = (world, player, one, yes, when) => {
  if (yes) { const done = WISHES[one.what]?.yes(world, player, one, when) || { world, problem: "That is no longer needed." }, by = !done.problem && governorAt(done.world, one.about); return by && !by.ai && rankOf(by.key) === "sector" ? { ...done, world: withPost(done.world, by.key, () => ({ seen: when.date }), when.date) } : done; }
  const by = governorAt(world, one.about); return { world: by && !by.ai && !wantsNothing(world, by.run) ? withPost(world, by.key, ({ loyal }) => ({ loyal: Math.max(0, loyal - DIALS.refused * losesLoyalty(world, { id: by.run, name: by.name })) }), when.date) : world };
};

// --- A present ------------------------------------------------------------------------------------------------------------------------------------------------
// Whoever governs a sector and hears nothing from him for years turns to those they govern (factions.js). A visit, a yes to what they ask and a present are all that takes.
/** What one costs: { costs, from } where he can give another only from a day on; null where nobody but an AI governs it. */
export const presentFor = (world, key, date) => { const { run, gift = "" } = postOf(world, key); return !run || run === "robots" || rankOf(key) !== "sector" || !hasPost(world, key, date) || wantsNothing(world, run) ? null : { costs: DIALS.pay.sector * QUIET.pay, from: gift && diffGameDays(gift, date) < QUIET.every ? addGameDays(gift, QUIET.every) : "" }; };
/** Loyalty for something they had of him on a day. */
export const withThanks = (world, key, date, more = {}) => (postOf(world, key).loyal === undefined ? world : withPost(world, key, ({ loyal }) => ({ loyal: Math.min(100, loyal + QUIET.thanks), seen: date, ...more }), date));
export const withPresent = (world, player, key, when) => {
  const one = presentFor(world, key, when.date); if (!one || one.from) return { world, problem: one ? "They had a present of you not long ago." : "Nobody you know governs it." };
  const paid = payCredits(world, player, one.costs, `A present for ${holderOfPost(world, key).name}, who governs ${postName(world, key)}`, when.date);
  return paid.problem ? { world, problem: paid.problem } : { world: withThanks(paid.world, key, when.date, { gift: when.date }) };
};
/** Whether whoever governs a sector has had nothing of him for so long that they mind. */
export const feelsForgotten = (world, key, date) => { const row = postOf(world, key); return Boolean(row.run) && row.run !== "robots" && rankOf(key) === "sector" && !wantsNothing(world, row.run) && !leftWith(world, key) && diffGameDays(quietSince(row), date) >= QUIET.quiet; };
// (Him there: on a world of that region, or anywhere in it.)
const isIn = (world, key, day) => { const place = heIsOn(world, day); return Boolean(starOf(place)) && sectorPost(regionOfStar(starOf(place))) === key; };

// --- Their month (parts.js) ----------------------------------------------------------------------------------------------------------------------------------------------------
// One new colony is off the limit he set, and its price off the month's.
const startedOne = (world, place, cost, day) => { const { at } = ruleAt(world, place), next = withCostSpent(world, at.spend, cost, day); return at.more ? withPost(next, at.more, ({ more }) => ({ more: Math.max(0, more - 1) }), day) : next; };
// Loyal or not, by the month: who goes hungry there, how long somebody keen has been kept where they are, and how long whoever governs a sector has heard nothing from him.
// (Nobody in reach of the Voice grows unhappy: works.js.)
const hearsPost = (world, key, day) => (rankOf(key) === "sector" ? hearsHim(world, key, day) : inReach(world, "voice", rankOf(key) === "star" ? key.slice(2) : key, day));
const moods = (world, day) => {
  const hungry = new Set(coloniesOf(world, day).filter((one) => one.hungry).map((one) => governorAt(world, one.place)?.key)), change = {};
  for (const { key, run, since, loyal } of postsOf(world)) {
    if (!run || run === "robots") continue;
    const kept = rankOf(key) !== "sector" && holderOfPost(world, key).keen && diffGameDays(since, day) >= DIALS.years * 365, worse = (hungry.has(key) ? DIALS.hungry : 0) + (kept ? DIALS.keen : 0) + (feelsForgotten(world, key, day) ? QUIET.loses : 0), next = wantsNothing(world, run) ? 100 : worse && !hearsPost(world, key, day) ? Math.max(0, loyal - worse * losesLoyalty(world, { id: run, name: holderOfPost(world, key).name })) : loyal < DIALS.most ? Math.min(DIALS.most, loyal + DIALS.well) : loyal;
    if (next !== loyal) change[key] = { loyal: next };
    if (rankOf(key) === "sector" && isIn(world, key, day)) change[key] = { ...change[key], seen: day };
  }
  return change;
};
// Who is gone, and who takes over by themselves: the best of those who live there, or an AI where nobody has yet.
const gone = new WeakMap(), deadIn = (world) => { const circle = world?.circle; if (!circle || typeof circle !== "object") return new Set(); if (!gone.has(circle)) gone.set(circle, new Set(normalizeCircle(circle).people.filter(({ status }) => status === "dead").map(({ id }) => id))); return gone.get(circle); };
const leaves = (world, { run, who }, day) => (who ? (ageOn(who.born, day) ?? 0) >= ruleNumber(world, "p-stops") : deadIn(world).has(run) || (day.endsWith("-01-01") && !canRun(world, personOf(world, run), day)));
const after = (world, key, day, had) => {
  const homes = homesUnder(world, key, day), many = new Map(); for (const one of homes) many.set(one.place, (many.get(one.place) || 0) + one.people);
  const [place] = [...many].reduce((most, one) => (one[1] > most[1] ? one : most), ["", 0]), one = place && localsOf(world, place, day).find(({ id }) => !had.has(id)); return one ? seated(one.id, one.who, day, 55 + pickOf(`loyal ${one.id}`, 20)) : seated("robots", null, day);
};
const successions = (world, day) => {
  const rows = [], change = {}, posts = postsOf(world), had = new Set(posts.map(({ run }) => run));
  for (const one of posts) {
    if (!one.run || one.run === "robots" || !leaves(world, one, day)) continue;
    const next = after(world, one.key, day, had), { name } = holderOfPost(world, one.key); had.add(next.run); change[one.key] = next;
    rows.push({ on: day, what: "governor", id: one.key, says: `${name || "Its governor"} no longer governs ${postName(world, one.key)}: ${next.who ? next.who.name : "an AI"} does now` });
  }
  return { change, rows };
};
// A bright idea, now and then: what is being researched is a little further.
const ideas = (world, day) => {
  if (pickOf(`idea ${day}`, DIALS.ideas) !== 0) return null; const all = postsOf(world).filter((one) => one.run && one.run !== "robots" && one.loyal >= 50), going = ageOf(world).tree.going.filter((one) => !one.rests); if (!all.length || !going.length) return null;
  const by = all[pickOf(`whose ${day}`, all.length)], tech = going[pickOf(`which ${day}`, going.length)], row = { on: day, what: "idea", id: by.key, says: `${holderOfPost(world, by.key).name}, who governs ${postName(world, by.key)}, had a bright idea: ${tech.name} is ${DIALS.idea}% further` };
  return { world: withAge(world, (age) => ({ tree: { ...age.tree, going: age.tree.going.map((one) => (one.name === tech.name ? { ...one, done: Math.min(99.9, one.done + DIALS.idea) } : one)) }, ...told(age, row) })), row };
};
// Pirates: whoever governs the place they rob, on Automatic, has a Cruiser of their own (`guard` in their post) keep it safe, and end them once it is known where
// they live and it is strong enough for them. Never one of his own warships: he may have it where it is for a reason.
// (`near`: those between his stars, pirates.js, and else those of a region further out. `key`: whose it is to do, "" where nobody there is on Automatic.)
const pirateJobs = (world, day) => {
  const near = piratesOn(world, day), far = farPiratesOn(world, day), all = [], atOf = (star) => coloniesOf(world, day).find(({ place }) => starAt(place) === star)?.place || worldsRound(star)[0]?.key;
  const road = near && (near.unsafe[0] || near.safe[0]), end = road && (road.to === "sun" ? road.from : road.to);
  const whose = (at) => (at && ruleAt(world, at).mode === "auto" && governorAt(world, at)?.key) || "", takes = (band, key) => couldTake(world, band, [(key && fleetNamed(world, postOf(world, key).guard)) || { ships: { cruiser: 1 } }], day);
  if (road) { const at = atOf(end), key = whose(at), base = Boolean(near.base) && takes("pirates", key); if (base || near.unsafe.length) all.push({ near: true, base, to: base ? near.base : end, at, key }); }
  if (far) { const at = atOf(far.star), key = whose(at), base = Boolean(far.base) && takes("farPirates", key); if (base || !far.guard) all.push({ near: false, base, to: base ? far.base : far.star, at, key }); }
  return all.sort((a, b) => Number(b.base) - Number(a.base));
};
/** Whether a governor's own Cruiser is after those pirates, or being built: nothing for him to do (nextUp.js). */
export const seesToPirates = (world, near, date) => pirateJobs(world, date).some(({ key, near: of }) => of === near && key && (ageOf(world).yards.some(({ post }) => post === key) || Boolean(fleetNamed(world, postOf(world, key).guard)?.ships.cruiser)));
const chased = (world, player, day, from) => {
  let next = world; const sent = new Set();
  for (const { to, at, base, key } of pirateJobs(world, day)) {
    if (!key || sent.has(key) || ageOf(next).yards.some(({ post }) => post === key)) continue;
    const rule = ruleAt(next, at), fleet = fleetNamed(next, postOf(next, key).guard), target = worldsRound(to)[0]?.key;
    if (fleet && isArmed(fleet.ships)) {
      // (Not while it is on its way, nor off to guard one road from another it guards already.)
      const here = starAt(fleet.at), waits = fleet.order && (fleet.order.do !== "go" || starAt(fleet.order.to) !== here), guards = [...(piratesOn(next, day)?.safe || []).map(({ guard }) => guard), farPiratesOn(next, day)?.guard].some((one) => one?.id === fleet.id);
      if (!target || flying(fleet, day) || waits || here === to || (guards && !base)) continue;
      const went = withOrder(next, player, fleet.id, { do: "go", to: target }, { date: day }); if (!went.problem) { next = withDid(went.world, [{ place: at, what: "pirates" }], day, world, from); sent.add(key); } continue;
    }
    if (!knows(next, "Cruisers", day)) continue;
    const cost = priceOfShips(next, "cruiser", 1, "earth", day); if (cost > mostFor(rule, holdsOf(next, player)) || cost > leftOf(next, rule)) continue;
    const made = withShips(next, player, { what: "cruiser", post: key }, { date: day }); if (made.problem) continue;
    next = withDid(withCostSpent(made.world, rule.at.spend, made.cost, day), [{ place: at, what: "ship", spent: made.cost }], day, world, from);
  }
  return next;
};
// Goods for a star that will run short within months, from the one that has the most to spare.
const supplies = (world, day, from) => {
  let next = world; const stars = [...new Set(coloniesOf(world, day).map(({ place }) => starAt(place)))]; if (stars.length < 2) return world;
  const flows = new Map(stars.map((star) => [star, flowsAt(world, star, day)])), over = (star, line) => { const { made, need } = flows.get(star)[line]; return made - need; };
  for (const star of stars) {
    if (star === "sun" || ruleAt(world, coloniesOf(world, day).find((one) => starAt(one.place) === star).place).mode === "hand") continue;
    const store = storeAt(world, star, day);
    for (const { key, from, stays } of LINES) {
      if (!from || stays || over(star, key) >= 0 || (store[key] > -over(star, key) * DIALS.soon && coverAt(world, star, key, day) >= 1)) continue;
      const had = routesOf(next).filter((one) => one.to === star && one.line === key), giver = had.length < DIALS.routes && stars.filter((one) => one !== star && over(one, key) > 0 && !had.some((each) => each.from === one) && daysBetween(next, one, star, day)).sort((a, b) => over(b, key) - over(a, key))[0];
      if (giver) next = withDid(withRoute(next, { from: giver, to: star, line: key }, day).world, [{ place: coloniesOf(world, day).find((one) => starAt(one.place) === star).place, what: "route" }], day, world, from);
    }
  }
  return next;
};
const SEASONS = new Set(["01", "04", "07", "10"]);
// (What they are paid is another only when a post is, or where his people live.)
const pays = keptBy("governors' pay", byColonies, (world, date) => postsOf(world).filter(({ key, run }) => run && run !== "robots" && hasPost(world, key, date)).map((one) => ({ key: `post:${one.key}`, name: `${holderOfPost(world, one.key).name}, who governs ${postName(world, one.key)}`, amount: -DIALS.pay[rankOf(one.key)] })));
export const GOVERNORS = Object.freeze({
  key: "governors",
  nextDay: (age, from) => (Object.keys(age.posts).length ? nextMonth(from) : ""),
  onDay: (world, day, { from, player }) => {
    if (day !== month1(day) || !postsOf(world).some(({ run }) => run)) return { world, happened: [] };
    const happened = [], { change, rows } = successions(world, day), all = { ...moods(world, day), ...change }; let next = Object.keys(all).length ? withPosts(world, all) : world;
    if (rows.length) { next = withAge(next, (age) => told(age, ...rows)); happened.push(...rows); }
    const idea = ideas(next, day); if (idea) { next = idea.world; happened.push(idea.row); }
    next = chased(next, player, day, from);
    if (!SEASONS.has(day.slice(5, 7))) return { world: next, happened };
    for (const { place } of governed(next, day)) {
      const rule = ruleAt(next, place); if (rule.mode !== "auto" || rule.more === 0) continue;
      const one = nextLand(next, place, day); if (!one || one.cost > mostFor(rule, holdsOf(next, player)) || one.cost > leftOf(next, rule)) continue;
      const done = spreadTo(next, player, place, day); if (!done.problem) { next = withDid(startedOne(done.world, place, done.cost, day), [{ place, what: starOf(place) ? "land" : "colony", spent: done.cost }], day, next, from); happened.push(...done.happened); }
    }
    return { world: supplies(next, day, from), happened };
  },
  month: (world, date) => pays(world, date),
  // (Loyalty and what was spent come and go by the month and are no news. Who took over by themselves is told on its day.)
  moved: (was, now) => {
    // (The Errant Moon takes whoever governs it along to the star it goes to.)
    const from = new Map((now.weapons || []).flatMap(({ id, kind, at }) => { const old = kind === "moon" && (was.weapons || []).find((one) => one.id === id)?.at; return old && old !== at ? [[moonPlace(at), moonPlace(old)]] : []; })), left = new Set(from.values()), before = (key) => from.get(key) || key;
    const name = (key) => postName({ hisSpace: { age: now } }, key), said = [];
    for (const key of new Set([...Object.keys(was.posts).filter((one) => !left.has(one)), ...Object.keys(now.posts)])) {
      const a = was.posts[before(key)] || {}, b = now.posts[key] || {}; if (a === b) continue;
      // (Who left a fleet for it, or it for a fleet, is told in one: fleets.js says nothing of those.)
      const left_ = b.run !== a.run && was.fleets.find((one) => leavesFor(was, now, one.lead) && one.lead === b.run), leads = b.run !== a.run && leavesFor(now, was, a.run) && now.fleets.find((one) => one.lead === a.run);
      if (leads) said.push(`${a.who?.name || "Whoever governed it"} leads ${leads.name}, and no longer governs ${name(key)}`);
      if (a.run !== b.run && (b.run || !leads)) said.push(!b.run ? `Nobody governs ${name(key)}` : b.run === "robots" ? `An AI governs ${name(key)}` : `${b.who?.name || "Somebody new"} governs ${name(key)}${left_ ? `, and no longer leads ${left_.name}` : ""}`);
      if (a.mode !== b.mode) said.push(b.mode ? `${cap(name(key))}: ${MODES.find((one) => one.key === b.mode)?.name.toLowerCase()}` : `${cap(name(key))} is run as what is over it`);
      if (a.goal !== b.goal) said.push(`${cap(name(key))} works towards: ${(GOALS.find((one) => one.key === (b.goal || "")) || GOALS[0]).name.toLowerCase()}`);
      if (a.spend !== b.spend) said.push(b.spend === undefined ? `${cap(name(key))}: no limit on spending` : `${cap(name(key))}: up to ${money(b.spend)} a month`);
      if ((a.more ?? null) === null ? b.more !== undefined : b.more === undefined || b.more > a.more) said.push(b.more === undefined ? `${cap(name(key))}: as many new colonies as there is room for` : `${cap(name(key))}: up to ${b.more} new colonies`);
      if (b.gift && a.gift !== b.gift) said.push(`A present for whoever governs ${name(key)}`);
      if (Boolean(a.works) !== Boolean(b.works)) said.push(b.works ? `Great works are begun by whoever governs ${name(key)}` : `Great works at ${name(key)} wait for you`);
      if (!a.green && b.green) said.push(`${cap(name(key))} is to be made green`);
      if ((b.may || 0) > (a.may || 0)) said.push(`${cap(name(key))}: up to ${money(b.may)} at a time without asking`);
    }
    return said;
  },
});
const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// --- For the one report of a world (settling and ships) ---------------------------------------------------------------------------------------------------------------------------
/** What was done on a world between two records without his hand on it, in a few words each: ["12 districts built", "a colony begun in Hellas"]. */
export const governedReport = (was, now, place) => {
  const old = new Map(ageOf(was).colonies.map((one) => [one.id, one])), here = ageOf(now).colonies.filter((one) => one.place === place), built = here.reduce((sum, one) => sum + (one.plots || []).filter((plot) => !(old.get(one.id)?.plots || []).some((own) => own.at === plot.at && own.since === plot.since)).length, 0);
  const fresh = here.filter((one) => !old.has(one.id)).map((one) => `a colony begun: ${one.name}`), before = holderOfPost(was, place), after1 = holderOfPost(now, place);
  return [...(built ? [`${built} ${built === 1 ? "district" : "districts"} built`] : []), ...fresh, ...(after1 && before?.run !== after1.run ? [`${after1.ai ? "an AI" : after1.name} governs it now`] : [])];
};
