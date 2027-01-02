/*! Open Historia — the map, as the screen asks for it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What GameUI's political map draws (docs/integration/the-map/README.md, "What passes between us"). The screen names no stat, no country
// and no vote: it draws these. Each takes the world, and { date, beats, find, locate }: the day it is, the calendar's scripted events
// (for votes), and for what is his (his/layers.js) where a place named is (placeFinder, lifeOnMap.js) and which area a spot is in
// (regionLocatorOf, regionLocator.js). Without those two, his homes and people are not on it.
//
//   mapLayers(world, { about })   the buttons at the top (`about`: whose friends and enemies, his own country's if nobody is picked): [{ key, name, kind, countries, value(id), say(value), sides?, only? }]
//                                 kind "ramp": from less to more (`most`: out of what, where there is an end to it). "two sides": value is
//                                 how far one side is ahead, below 0 for the first of `sides` and above it for the second. "wars": value is
//                                 { war, damage }
//   provinceView(world, id)       { id, name, country, holder, parts?, note, rows, war, damage, cities, his }
//   countryView2(world, country)  the same for a country: its headlines first, each a row with a bar and `parts` (countryTold.js), then its facts;
//                                 and `wars`, `warzones`, `votes`, `crises` and `provinces` [{ id, name, holder }]
//   regionsChanged(before, after) their lines for the "what changed" page
//   changedSince(world)           ids of provinces that moved in the last time skip, the most first
//
//   a row   { key, name, say, change, by?, better?, line?, bar?, all? }   change: "up", "down" or "", since the last skip, and by how much;
//           line: its values on the 1st of each month, oldest first, and today's; bar: 0 to 100; all: the rest of it, [{ name, say }]
// Pure.
import { readingWorld } from "../worldLookups.js";
import { hasFigures } from "../countryParts.js";
import { HEAD_NAMES, countryView, headWord } from "../countryTold.js";
import { feelingOf, withSumsBegun } from "../countrySums.js";
import { fromSpaceSaid } from "../space/age/aloft.js";
import { BACKS_AT, backersAmong } from "../space/age/backers.js";
import { addGameDays, compareGameDates } from "../gameDates.js";
import { armyIn, leaderOf, samePerson } from "../leadersChanged.js";
import { getPoliticalProfile } from "../politicalActors.js";
import { normalizeFight } from "../warFight.js";
import { armyOf, armyText } from "../warForces.js";
import { hisArmies, leadsOf, liveWars, ownArmy, sideIn } from "../wars.js";
import { coloursOf, nextElectionOf, spaceInVotes } from "../votes.js";
import { ownSaid, warCards } from "../warsTold.js";
import { warSaid } from "../withThe.js";
import { countryNowOf, dayOf, figuresOf } from "./figures.js";
import { friendWord, friendsOf, sameCountry, tiesOf } from "./friends.js";
import { hisMark } from "./his/hisPlaces.js";
import { hisSide } from "./his/layers.js";
import { keptOf, regionsOf } from "./kept.js";
import { citiesIn, mapKnown, peopleAt, provinceAt, provincesOf, tableProvince } from "./provinces.js";
import { realCountries, realCountry, realProvince, realVote } from "./real.js";
import { branchesOf } from "../religions/natural.js";
import { lawOf, ranked, religionsIn, sharesAt, sharesIn } from "../religions/religions.js";
import { REGION_STATS, cardStats, damageWord, statOf } from "./stats.js";
import { aheadIn, electorsOf, votesHere } from "./votesHere.js";
import { capital, clean, list } from "./words.js";

const rounded = (stat, value) => Math.round(value / stat.step) * stat.step;
const nameOf = (person) => person?.name || (typeof person === "string" ? person : "");
const percent = (value) => `${value.toFixed(1)}%`;

const way = (by) => (by > 0 ? "up" : by < 0 ? "down" : "");
// Every country's figures, each worked out once however many provinces ask, for as long as the world is the same one.
const readers = new WeakMap();
const reader = (world, date) => {
  const kept = readers.get(world) || {};
  if (kept.date !== date) {
    const known = new Map();
    readers.set(world, { date, of: (from) => { if (!known.has(from)) known.set(from, figuresOf(world, from, date)); return known.get(from); } });
  }
  return readers.get(world).of;
};
// What is his (his/layers.js), read once for a world and a day.
const sides = new WeakMap();
const hisOf = (world, date, { find, locate }) => {
  const kept = sides.get(world);
  if (kept?.date === date && kept.find === find && kept.locate === locate) return kept.side;
  const figures = reader(world, date), provinces = provincesOf(world).map((one) => ({ id: one.id, country: one.country, get people() { return figures(tableProvince(one.id).from).at.get(one.id).people; } }));
  const side = hisSide(world, { provinces, find: find || (() => null), provinceAt: (lng, lat) => provinceAt(locate?.(lng, lat) || "") }, { date });
  sides.set(world, { date, find, locate, side });
  return side;
};
// His robots and where each is (his/robots.js): [{ name, count, say, little, big, id, lost }].
export const hisRobots = (world, { date = "", find = null, locate = null } = {}) => (mapKnown(world) ? hisOf(world, dayOf(world, date), { find, locate }).robots : []);
// How strong he is, for the gold edges (his/hisPlaces.js hisMark): { regions: Map(region id -> 1..3), countries: Map(country -> 1..3) }, only where he has
// something. Worked out once for a world and a day, however often it is drawn. The same `find` and `locate` as mapLayers is given.
const NO_MARK = Object.freeze({ regions: new Map(), countries: new Map() }), NO_BEATS = Object.freeze([]), marks = new WeakMap();
export const hisMarks = (world, { date = "", beats = NO_BEATS, player = "", find = null, locate = null } = {}) => {
  if (!mapKnown(world)) return NO_MARK;
  const on = dayOf(world, date), { by } = hisOf(world, on, { find, locate }), kept = marks.get(by);
  if (kept?.player === player && kept.beats === beats) return kept.mark;
  const mark = readingWorld(world, () => hisMark(world, { by, provinces: provincesOf(world), date: on, beats, player }));
  marks.set(by, { player, beats, mark });
  return mark;
};
// --- Wars and damage ----------------------------------------------------------------------------------------------------------
// The province a war is being fought in now: { id, title, by, against, share }, `share` how much of the province the attacker has or is across.
const warsNow = (world) => {
  const at = new Map();
  for (const war of liveWars(world)) {
    const fight = normalizeFight(war.fight), leads = leadsOf(war);
    for (const [area, { by, km }] of Object.entries(fight?.going || {})) {
      const id = provinceAt(area);
      if (!id) continue;
      const one = at.get(id) || { id: war.id, title: clean(warSaid(war)), by: leads[by], against: leads[1 - by], areas: [] };
      one.areas.push({ area, by, km }); at.set(id, one);
    }
    // One fought on ground of its own naming, whoever holds it (warRecord.js): a war with a side that has no land on the map.
    for (const area of list(war.zones)) { const id = provinceAt(area); if (id && !at.has(id)) at.set(id, { id: war.id, title: clean(warSaid(war)), by: leads[0], against: leads[1], areas: [] }); }
  }
  return at;
};
const landOver = (id, war, world) => {
  const { areas } = tableProvince(id), all = areas.reduce((sum, area) => sum + peopleAt(area) + 1, 0);
  return areas.filter((area) => world.regionOwnershipOverrides?.[area] === war.by).reduce((sum, area) => sum + peopleAt(area) + 1, 0) / all;
};

// --- The buttons at the top ---------------------------------------------------------------------------------------------------
export const mapLayers = (world, options) => readingWorld(world, () => layersOf(world, options));
const layersOf = (world, { date = "", beats = [], find = null, locate = null, about = "", player = "" } = {}) => {
  const on = dayOf(world, date), figures = reader(world, on), wars = warsNow(world);
  const fromOf = (id) => tableProvince(id)?.from || "";
  const value = (stat) => (id) => {
    const from = fromOf(id);
    if (!from) return null;
    const all = figures(from), own = stat.of(all.at.get(id));
    return own ?? stat.all(all) ?? null;
  };
  const layers = REGION_STATS.filter((stat) => stat.colour).map((stat) => ({
    key: stat.key, name: stat.button || stat.name, kind: stat.kind, countries: null, worse: Boolean(stat.worse), value: value(stat), say: stat.say, short: stat.short,
  }));
  for (const from of realCountries()) for (const { vote, here } of votesHere(world, countryNowOf(world, from), from, { date: on, beats })) {
    // More than two that could win: each province in the colour of whoever is ahead in it, by how far.
    if (vote.sides.filter(({ rest }) => !rest).length > 2) {
      const lead = (id) => { const shares = here.at.get(id); if (!shares) return null; const [one, two] = [...shares].sort((a, b) => b.share - a.share); return { name: one.name, by: one.share - (two?.share || 0) }; }, called = (name) => vote.sides.find((side) => side.name === name)?.short || name;
      const main = vote.sides.filter(({ rest }) => !rest), ahead = new Set([...here.at.keys()].map((id) => lead(id).name));
      layers.push({ key: `vote:${vote.id}`, name: vote.name, kind: "sides", countries: [countryNowOf(world, from)], sides: main.map(({ name }) => called(name)), ahead: main.flatMap(({ name }, at) => (ahead.has(name) ? [at] : [])), ...coloursOf(vote, world), over: Boolean(vote.result), when: vote.result?.date || vote.date,
        value: (id) => { const one = lead(id); return one && { side: main.findIndex(({ name }) => name === one.name), by: one.by }; }, say: ({ side, by }) => `${main[side] ? called(main[side].name) : "Others"} by ${percent(by)}`, short: ({ by }) => percent(by) });
      continue;
    }
    const main = vote.sides.filter(({ rest }) => !rest), [first, second] = main.map(({ name }) => name), two = main.length === 2, only = main.length === vote.sides.length, called = (name) => vote.sides.find((side) => side.name === name)?.short || name;
    layers.push({
      key: `vote:${vote.id}`, name: vote.name, kind: "two sides", countries: [countryNowOf(world, from)], sides: main.map(({ name }) => called(name)), ...(vote.colours || vote.race?.later ? coloursOf(vote, world) : {}), ...(realVote(from, vote.id)?.electors ? { whole: true } : {}), over: Boolean(vote.result), when: vote.result?.date || vote.date,
      value: (id) => { const shares = here.at.get(id); if (!shares) return null; const of = (name) => shares.find((side) => side.name === name)?.share ?? 0; return two ? of(second) - of(first) : of(aheadIn(shares).name); },
      // (With others in it, a lead is only a lead: nobody's share can be read from it.)
      say: (lead) => (two && !only ? `${called(lead >= 0 ? second : first)} by ${percent(Math.abs(lead))}` : two ? `${called(lead >= 0 ? second : first)} ${percent(50 + Math.abs(lead) / 2)}` : percent(lead)), short: (lead) => (two && only ? percent(50 + Math.abs(lead) / 2) : percent(Math.abs(lead))),
    });
  }
  // Everybody as they stand with one country: the one picked, else his own.
  const whose = clean(about) || clean(world?.person?.home), holds = new Map(provincesOf(world).map((one) => [one.id, one.country]));
  if (whose && [...holds.values()].some((name) => sameCountry(name, whose))) {
    const ties = tiesOf(world, whose);
    layers.push({ key: "friends", name: "Friends and enemies", kind: "two sides", countries: null, sides: ["Enemies", "Friends"], colours: ["#d95a4e", "#4fae7f"], about: whose, most: 100, value: (id) => ties.get(holds.get(id))?.lean ?? null, say: friendWord, short: friendWord });
  }
  // Who backs him in space, who would, and the rest (space/age/backers.js): there from the first day, so that he knows of it.
  let near = null; const back = (id) => { near ??= new Map(backersAmong(world, { date: on, player }).map((one) => [one.country, one])); const land = holds.get(id), one = near.get(land); return land ? { side: one?.back && !one.back.off ? 0 : one?.may ? 1 : 2, by: one?.back || one?.may ? 24 : 0, say: one?.say || 0 } : null; };
  if (holds.size) layers.push({ key: "space", name: "Backers", kind: "sides", countries: null, sides: ["Backs you in space", "Would if you ask", "Not yet"], ahead: [0, 1, 2], colours: ["#ffc04a", "#4fae7f", "#6d7480"], value: back, say: ({ side, say }) => (side === 0 ? "Backs you" : side === 1 ? "Would if you ask" : `Your grip is ${say} of ${BACKS_AT}`), short: ({ say }) => String(say) });
  if (mapKnown(world)) layers.push(religionLayer(world, on));
  layers.push({ key: "wars", name: "Wars", kind: "wars", countries: null, value: (id) => { const war = wars.get(id), { damage } = keptOf(world, id); return war || damage >= 0.5 ? { war: Boolean(war), damage } : null; }, say: ({ war, damage }) => [war ? "Warzone" : "", damageWord(damage)].filter(Boolean).join(", "), short: ({ damage }) => damageWord(damage) });
  return [...layers, ...(mapKnown(world) ? hisOf(world, on, { find, locate }).layers : [])];
};

// Whose followers are the most in each place, stronger where more of its people share it (religions/religions.js).
const MOST_FROM = 25, MOST_TO = 90, FULL = 24;
const religionLayer = (world, on) => {
  const all = religionsIn(world), at = new Map(all.map(({ key }, index) => [key, index])), known = new Map();
  const most = (id) => { if (!known.has(id)) { const [first] = ranked(world, sharesAt(world, id, on)); known.set(id, first ? { side: at.get(first.key), share: first.share, by: (Math.max(0, first.share - MOST_FROM) / (MOST_TO - MOST_FROM)) * FULL } : null); } return known.get(id); };
  const ahead = new Set(provincesOf(world).map(({ id }) => most(id)?.side));
  return { key: "religion", name: "Religion", kind: "sides", countries: null, sides: all.map(({ name }) => name), colours: all.map(({ colour }) => colour), ahead: all.map((_, index) => index).filter((index) => ahead.has(index)), value: most, say: ({ side, share }) => `${all[side].name} ${share.toFixed(0)}%`, short: ({ share }) => `${share.toFixed(0)}%` };
};
// How many of a hundred follow each, on a card: the largest first, and its branches where they are known.
const few = (share) => (share < 0.1 ? "under 0.1%" : `${share < 10 ? share.toFixed(1) : Math.round(share)}%`);
const religionRow = (world, shares, id) => {
  const all = ranked(world, shares);
  return all.length ? [{ key: "religion", name: "Religion", say: `${all[0].name} ${few(all[0].share)}`, change: "", all: all.flatMap((one) => [{ name: one.name, say: few(one.share) }, ...(branchesOf(one.key, id) || []).filter(({ part }) => part * one.share >= 0.05).map(({ name, part }) => ({ name: `– ${name}`, say: few(part * one.share) }))]) }] : [];
};
const LAW_SAYS = { free: () => "All free", official: (of) => `${of} is official, the others free`, controlled: () => "Controlled by the state", banned: (of) => `${of} is banned, the others free` };

// --- A province's card --------------------------------------------------------------------------------------------------------
const rowsOf = (world, id, figures, { date, beats }) => {
  const kept = keptOf(world, id), was = regionsOf(world).was[id] || {}, from = tableProvince(id).from, here = figures.at.get(id);
  const rows = cardStats().flatMap((stat) => {
    const value = stat.of(here);
    if (value === null || value === undefined) return [];
    const then = Number.isFinite(was[stat.key]) ? was[stat.key] : value, moved = rounded(stat, value) - rounded(stat, then), by = Math.abs(moved) < stat.step / 2 ? 0 : moved, line = kept.line[stat.key];
    return [{ key: stat.key, name: stat.name, say: stat.say(value), change: way(by), ...(by ? { by, better: stat.worse ? by < 0 : by > 0 } : {}), ...(line?.length > 1 ? { line: [...line.filter(Number.isFinite), value] } : {}), ...(stat.bar ? { bar: Math.round(value) } : {}) }];
  });
  if (here.backs.length) rows.push({ key: "backs", name: "Who they back", say: `${here.backs[0].name}, ${Math.round(here.backs[0].share)}%`, change: "", all: here.backs.slice(0, 6).map(({ name, share }) => ({ name, say: `${Math.round(share)}%` })) });
  rows.push(...religionRow(world, sharesAt(world, id, date), id));
  for (const { vote, here: votes } of votesHere(world, figures.country, from, { date, beats })) {
    const shares = votes.at.get(id);
    if (!shares) continue;
    const { name: whoever, share } = aheadIn(shares), tally = electorsOf(world, vote, from), sent = tally?.each.get(id), called = (side) => vote.sides.find((one) => one.name === side)?.short || side, name = called(whoever);
    rows.push({ key: `vote:${vote.id}`, name: vote.result ? vote.name : `The question now: ${vote.name}`, say: `${name} ${percent(share)}`, change: "", all: [...(vote.race ? [...shares].sort((a, b) => b.share - a.share) : shares).filter((side) => side.share > 0).map((side) => ({ name: called(side.name), say: percent(side.share) })), ...Object.entries(sent || {}).sort((a, b) => b[1] - a[1]).map(([side, n]) => ({ name: `${tally.unit === "seats" ? "Seats" : "Electors"} for ${called(side)}`, say: String(n) }))] });
  }
  return rows;
};
// A place's cities by the names they go by now, as many people as live there now, and those built since.
const citiesOf = (world, id, kept) => {
  const counted = realCountry(tableProvince(id).from)?.cities || {};
  const first = citiesIn(id).map(({ name, lng, lat, people }) => { const key = name.toLowerCase(), now = Number(world.cityPopulations?.[key]); return { name: world.cityRenames?.[key] || name, lng, lat, people: now > 0 ? now : counted[name] ?? people }; });
  const built = kept.cities.map((city) => ({ name: city.name, lng: city.lng, lat: city.lat, people: city.people, built: city.on }));
  return [...first, ...built].sort((a, b) => (b.people || 0) - (a.people || 0)).map((city) => ({ ...city, ...(city.people ? { say: statOf("people").say(city.people) } : {}) }));
};
export const provinceView = (world, id, { date = "", beats = [], find = null, locate = null } = {}) => {
  const table = tableProvince(id), now = provincesOf(world).find((one) => one.id === id);
  if (!table || !now) return null;
  const on = dayOf(world, date), figures = reader(world, on)(table.from), kept = keptOf(world, id), war = warsNow(world).get(id), real = realProvince(id);
  const cities = citiesOf(world, id, kept);
  return {
    id, name: now.name, country: now.country, holder: now.holder, ...(now.parts ? { parts: now.parts } : {}),
    note: real?.towns || cities.map((city) => city.name).filter((name) => name !== table.name).slice(0, 4).join(", "),
    rows: rowsOf(world, id, figures, { date: on, beats }),
    war: war ? { id: war.id, title: war.title, by: war.by, against: war.against, held: landOver(id, war, world) } : null,
    damage: kept.damage >= 0.5 ? { value: Math.round(kept.damage), word: damageWord(kept.damage) } : null,
    log: kept.log.filter((row) => row.what).slice(-4).reverse().map((row) => ({ date: row.date, what: row.what, stat: row.stat, by: row.by })),
    cities, his: [], ...hisOf(world, on, { find, locate }).view(id),
  };
};

// --- A country's card ---------------------------------------------------------------------------------------------------------
export const countryView2 = (world, country, options) => readingWorld(world, () => viewOf(world, country, options));
const viewOf = (world, country, { date = "", beats = [] } = {}) => {
  const all = provincesOf(world), mine = all.filter((one) => one.country === country), held = all.filter((one) => one.holder === country && one.country !== country);
  if (!mine.length && !held.length) return null;
  const on = dayOf(world, date), figures = reader(world, on), government = getPoliticalProfile(world, country)?.government || {}, leader = leaderOf(world, country);
  const parties = list(getPoliticalProfile(world, country)?.parties), sums = countryView(hasFigures(country) ? withSumsBegun(world, country, on) : world, country, { before: world?.whatChanged?.was?.[country] ? { now: world.whatChanged.was[country] } : null });
  // Its headlines: all five where its numbers are its own, else the two that its record has of it.
  const feeling = feelingOf(world, country), headRow = (head) => ({ ...head, say: capital(head.word), bar: head.value, change: way(head.change), by: head.change });
  const heads = sums && hasFigures(country) ? sums.heads : ["support", "stability"].flatMap((key) => {
    const kept = sums?.heads.find((head) => head.key === key), value = feeling?.[key];
    return kept ? [kept] : Number.isFinite(value) ? [{ key, name: HEAD_NAMES[key], value: Math.round(value), word: headWord(key, value), change: 0, parts: [] }] : [];
  });
  // Its people are those of the land that is its own; what each makes and how many are out of work, the country's it began as.
  const from = tableProvince(mine[0]?.id)?.from, own = from && countryNowOf(world, from) === country ? figures(from) : null;
  // (An army of his own has no land that is its own: its people are those of what it holds, and its army is what he has sent.)
  const his = hisArmies(world).includes(country), its = his ? held : mine;
  const people = its.reduce((sum, one) => sum + figures(tableProvince(one.id).from).at.get(one.id).people, 0);
  // (One his own army has taken is his to run: whoever its record had in charge is not.)
  const army = armyIn(world, country);
  const rows = [
    { key: "his", name: "In charge", say: army ? `You, with ${army}` : "" },
    { key: "people", name: "People", say: statOf("people").say(people), value: people },
    ...["out", "made"].flatMap((key) => (own && Number.isFinite(own[key]) ? [{ key, name: statOf(key).name, say: statOf(key).say(own[key]), value: own[key] }] : [])),
    // (What his power, metal and medicine do for it: space/age/aloft.js. High up, so that he sees it without asking for the rest.)
    ...(() => { const comes = fromSpaceSaid(world, country, on); return comes ? [{ key: "space", name: "From you in space", ...comes, all: [...comes.all, ...spaceInVotes(world, country, { date: on, beats })] }] : []; })(),
    { key: "headOfState", name: "Head of state", say: army || samePerson(nameOf(government.headOfState), leader.name) ? "" : nameOf(government.headOfState) },
    { key: "leader", name: "Runs the government", say: army ? "" : leader.name },
    { key: "inPower", name: "In power", say: army ? "" : parties.filter((party) => party.ruling || list(government.rulingPartyIds).includes(party.id)).map((party) => party.name).join(", ") },
    { key: "election", name: "Next election", say: nextElectionOf(world, country, { date: on, beats }).when },
    ...(() => {
      const { friends, enemies } = friendsOf(world, country), home = clean(world?.person?.home), tie = home && !sameCountry(home, country) ? tiesOf(world, home).get(country) : null, names = (rows) => rows.map((one) => one.name).join(", ");
      return [{ key: "withHome", name: home, say: tie ? [tie.word, tie.why].filter(Boolean).join(": ") : "" }, { key: "friends", name: "Friends", say: names(friends), all: friends.map((one) => ({ name: one.name, say: [one.word, one.why].filter(Boolean).join(": ") })) }, { key: "enemies", name: "Enemies", say: names(enemies), all: enemies.map((one) => ({ name: one.name, say: [one.word, one.why].filter(Boolean).join(": ") })) }];
    })(),
    ...(() => { const found = mine.length ? sharesIn(world, country, on) : null, law = found && lawOf(world, country); return found ? [...religionRow(world, found.shares, from && countryNowOf(world, from) === country ? `${from}|` : ""), { key: "religionLaw", name: "Law on religion", say: LAW_SAYS[law.law](law.of) }] : []; })(),
    { key: "army", name: "Armed forces", say: his ? (() => { const war = liveWars(world).find((one) => one.own && leadsOf(one)[0] === country); return ownSaid(world, ownArmy(normalizeFight(war?.fight), on), war ? leadsOf(war)[1] : "", on); })() : armyText(armyOf(world, country)) },
    { key: "holds", name: his ? "Holds" : "Holds abroad", say: held.map((one) => one.name).slice(0, 6).join(", ") },
    { key: "lost", name: "Held by others", say: mine.filter((one) => one.holder !== country).map((one) => `${one.name} (${one.holder})`).slice(0, 6).join(", ") },
  ].filter((row) => clean(row.say)).map((row) => ({ change: "", ...row }));
  const wars = warCards(world, { date: on }).filter((card) => !card.over && sideIn(list(world.wars).find((war) => war.id === card.id), country) >= 0);
  const hurt = mine.map((one) => ({ id: one.id, name: one.name, damage: keptOf(world, one.id).damage })).filter((one) => one.damage >= 0.5).sort((a, b) => b.damage - a.damage), at = warsNow(world);
  return {
    name: country, country, holder: country, note: capital(government.form), said: sums && hasFigures(country) ? sums.said : [], crises: sums?.crises || [], rows: [...heads.map(headRow), ...rows],
    war: wars[0] || null, wars, warzones: mine.filter((one) => at.has(one.id)).map((one) => one.name),
    damage: hurt.length ? { value: Math.round(hurt[0].damage), word: damageWord(hurt[0].damage), where: hurt.map((one) => one.name) } : null,
    // (By how many live there, so that far islands aren't the first to be offered.)
    provinces: its.map((one) => ({ id: one.id, name: one.name, holder: one.holder, people: figures(tableProvince(one.id).from).at.get(one.id).people })).sort((a, b) => b.people - a.people || a.name.localeCompare(b.name)).map(({ people: _people, ...one }) => one),
    votes: from ? votesHere(world, country, from, { date: on, beats }).map(({ vote }) => ({ id: vote.id, name: vote.name, date: vote.date, over: Boolean(vote.result) })) : [],
    cities: [], his: [],
  };
};

// --- What the last skip changed ----------------------------------------------------------------------------------------------
export const changedSince = (world, { date = "" } = {}) => {
  const { was } = regionsOf(world), on = dayOf(world, date), figures = reader(world, on), holders = new Map(provincesOf(world).map((one) => [one.id, one.holder]));
  return Object.entries(was).flatMap(([id, then]) => {
    const table = tableProvince(id);
    if (!table) return [];
    const now = figures(table.from).at.get(id);
    const by = REGION_STATS.reduce((most, stat) => { const value = stat.of(now) ?? 0, before = then[stat.key]; return Number.isFinite(before) ? Math.max(most, Math.abs(value - before) / (stat.big || Math.max(1, before) * 0.03)) : most; }, then.holder && then.holder !== holders.get(id) ? 10 : 0);
    return by >= 0.2 ? [{ id, by }] : [];
  }).sort((a, b) => b.by - a.by || (a.id < b.id ? -1 : 1)).map(({ id }) => id);
};

// (After years away, elections of different years stand in one list: what is more than a year old by its end says when it was.)
const longAgo = (date, to) => Boolean(to) && compareGameDates(addGameDays(date, 366), to) < 0;

// The places' part of the "what changed" page (whatChanged.js): what happened to one, and what it did there, the most first.
export const regionsChanged = (before, after, { from = "", to = "" } = {}) => {
  const seen = (world, id) => figuresOf(world, tableProvince(id).from).at.get(id);
  return Object.entries(regionsOf(after).kept).flatMap(([id, kept]) => {
    const old = new Set(keptOf(before, id).log.map((row) => JSON.stringify(row)));
    const fresh = kept.log.filter((row) => row.what && compareGameDates(row.date, from) >= 0 && !old.has(JSON.stringify(row)));
    if (!fresh.length) return [];
    const was = seen({ ...before, regionOwnershipOverrides: after.regionOwnershipOverrides }, id), now = seen(after, id);
    // What it did most of, of all that is counted there.
    const moved = REGION_STATS.flatMap((stat) => {
      const then = stat.of(was) ?? (stat.bar ? 0 : null), value = stat.of(now) ?? (stat.bar ? 0 : null);
      return Number.isFinite(then) && Number.isFinite(value) && Math.abs(value - then) >= stat.step ? [{ stat, value, by: Math.abs(value - then) / (stat.big || Math.max(1, then) * 0.03), up: value > then }] : [];
    }).sort((a, b) => b.by - a.by)[0];
    const last = [...fresh].sort((a, b) => Number(b.stat === moved?.stat.key) - Number(a.stat === moved?.stat.key) || compareGameDates(b.date, a.date))[0];
    return [{ by: moved?.by || 0, text: `${tableProvince(id).name}: ${last.what}${longAgo(last.date, to) ? ` (${last.date.slice(0, 4)})` : ""}.${moved ? ` ${moved.stat.name} ${moved.up ? "up" : "down"} to ${moved.stat.bar ? moved.stat.short(moved.value) : moved.stat.say(moved.value)}.` : ""}` }];
  }).sort((a, b) => b.by - a.by).map(({ text }) => text);
};
