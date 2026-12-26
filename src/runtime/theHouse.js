/*! Open Historia — the House: what the women of his web who sit in it vote © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "For politicans, crate a seperate web type sysyem where you can seduce loads and they vote as you ask them" (HazePURPLEx, 2026-12-25 18:58;
// docs/integration/the-architect/plan.md, 6b and 6c). Any woman of his in Politics whom he says has a seat votes as he asks, always, and brings
// friends from her own benches: one more vote at first, four when she has been his a year. They have no names. A vote is his to bring, by any of
// them, so he needs no office; two weeks later it is counted, and whoever has more has won. No dice.
//
//   one house            Britain, Germany, France and most: half the seats
//   two and a president  America: half of each, and two thirds of each where the president refuses, which a president who is his never does
//   the inner circle     China, Saudi Arabia, Russia by his word, and any country where nobody votes: who is listened to. Each speaks with 5, 3 or 1,
//                        her friends with one each; a small thing takes 10, a big one 20, and at 30 the circle is his
//   the European Union   its Parliament and the countries' table, where a country of his is a vote (theUnion.js). It stands here in place of a country
//
// The seats are public results (seats.js). Where the game's own election went otherwise, each party has its real seats by how far its share moved;
// in a country with no table, each party's share of support stands for its seats out of 100. He is never asked for a figure.
//
//   world.house  { members: [{ id, house, party }], rings: [{ id, ring }], votes: [{ id, kind, country, province, title, text, by, next, date, begun,
//                  round, size, president, way: { "<party id>": "for" | "against" | "half" }, ask, asks: { "<her id>": … }, result }] }
//     members, rings   by her card's id, as on the web: HIS TO SAY, and nobody has a seat till he says so (or she won one he put her up for, races.js)
//     kind             "law", "government" (it falls, and `next` comes), or "other", whatever the story brings to a vote
//     way              which way each party goes: the Advisor's word, filed with a message he gets anyway, or his own; "half" till somebody says
//     ask, asks        what he asks of all of them, or of one: "for", "against" or "away"
//     of, everybody, lean   at the Union's: the country it is about, whether every country has to agree, and which way the rest of them go
//     him              his name on the day he had it brought: what the game is run by hasn't got it to hand (a save's `person` often has none)
//     holds, him       which are his (`holdOf`), as they were last counted: [{ country, level, by }], and his name: what opens Politics there (theWeb.js)
//     leads            { name, since }: who leads the Commission by his doing
//     result           { date, passed, houses: [{ house, for, against }], voices, refused }
//
// Pure, and runs in bare node.
import { addGameDays, compareGameDates, diffGameDays, formatGameDateReadable, isGameDate } from "./gameDates.js";
import { normalizeHousehold } from "./household.js";
import { withThe } from "./hisOffice.js";
import { withProclaimedLaw } from "./laws.js";
import { leaderOf, samePerson } from "./leadersChanged.js";
import { getPoliticalProfile } from "./politicalActors.js";
import { applyPoliticalActorOperation } from "./politicalActorOps.js";
import { elects, seatsOf } from "./races.js";
import { lineBody, taggedLine } from "./recordLine.js";
import { voteNight } from "./regions/votesHere.js";
import { PARTY_CALLED, SEATS } from "./seats.js";
import { HIS, NATIONAL, WORLD, classOf, womanOf, womenOf } from "./theWeb.js";
import { COMMISSION, EU_KINDS, EUROPE, GROUPS, LEANS, PARLIAMENT, TABLE, aboutProblem, europeIsHis, hisInEurope, inEurope, isEurope, leanSaid, membersNow, needsAll, parliamentOn, tableHis, tableOn, titleFor, unionDone } from "./theUnion.js";
import { countryNow } from "./votes.js";
import { laterVote } from "./votesLater.js";
import { readingWorld } from "./worldLookups.js";

// --- Every figure of it (the planner's own) ---------------------------------------------------------------------------------------------------
export const VOTE_IN = 14, CIRCLE_IN = 7;        // days till it is counted
export const FRIENDS_MOST = 4, FRIENDS_IN = 365; // friends each brings, and the days it takes to have them all
export const RINGS = Object.freeze({ top: 5, runs: 3, inside: 1 });
export const RING_SAID = Object.freeze({ top: "Close to the top", runs: "Runs something", inside: "On the inside" });
export const SMALL = 10, BIG = 20, CIRCLE_HIS = 30, PROVINCE_HIS = 10;
const HEARD = 3, COURT_FRIENDS = 6, NO_TABLE_OF = 100;
export const WAYS = Object.freeze(["for", "against", "half"]), ASKS = Object.freeze(["for", "against", "away"]);
const OTHERS = "others", KEPT_MOST = 40;

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 160) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => clean(value).toLowerCase();
const day = (value) => (isGameDate(value) ? value : "");
const upper = (text) => text.replace(/^./, (first) => first.toUpperCase());
const pick = (raw, may) => Object.fromEntries(Object.entries(raw && typeof raw === "object" ? raw : {}).filter(([key, value]) => clean(key) && may.includes(value)));
const once = (rows) => { const seen = new Set(); return rows.filter((one) => one && !seen.has(one.id) && seen.add(one.id)); };

// --- As it is kept ------------------------------------------------------------------------------------------------------------------------------
const voteRow = (raw) => {
  const id = clean(raw?.id, 80), title = clean(raw?.title, 120), country = clean(raw?.country);
  if (!id || !title || !country || !day(raw.date)) return null;
  const result = raw.result && day(raw.result.date) ? { date: raw.result.date, passed: raw.result.passed === true, ...(list(raw.result.houses).length ? { houses: raw.result.houses.map((one) => ({ house: clean(one.house), for: Number(one.for) || 0, against: Number(one.against) || 0 })) } : {}), ...(Number.isFinite(raw.result.voices) ? { voices: raw.result.voices } : {}), ...(raw.result.refused === true ? { refused: true } : {}) } : null;
  return {
    id, kind: (isEurope(country) ? Object.keys(EU_KINDS) : ["law", "government"]).includes(raw.kind) ? raw.kind : "other", country, title, text: String(raw.text ?? "").trim().slice(0, 1500), by: clean(raw.by, 60), date: raw.date, begun: day(raw.begun), round: Number(raw.round) || 0,
    ...(clean(raw.province) ? { province: clean(raw.province) } : {}), ...(clean(raw.next, 60) ? { next: clean(raw.next, 60) } : {}), ...(["small", "big"].includes(raw.size) ? { size: raw.size } : {}), ...(["signs", "refuses"].includes(raw.president) ? { president: raw.president } : {}),
    ...(clean(raw.him, 60) ? { him: clean(raw.him, 60) } : {}),
    ...(isEurope(country) ? { ...(clean(raw.of) ? { of: clean(raw.of) } : {}), ...(raw.everybody === true ? { everybody: true } : {}), ...(Object.hasOwn(LEANS, raw.lean ?? "") ? { lean: raw.lean } : {}) } : {}),
    way: pick(raw.way, WAYS), ask: ASKS.includes(raw.ask) ? raw.ask : "for", asks: pick(raw.asks, ASKS), ...(result ? { result } : {}),
  };
};
const EMPTY = Object.freeze({ members: Object.freeze([]), rings: Object.freeze([]), votes: Object.freeze([]) }), kept = new WeakMap();
export const normalizeHouse = (raw) => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return EMPTY;
  if (kept.has(raw)) return kept.get(raw);
  const house = {
    members: once(list(raw.members).map((one) => (clean(one?.id, 60) && clean(one.house) ? { id: clean(one.id, 60), house: clean(one.house), party: clean(one.party) || OTHERS } : null))),
    rings: once(list(raw.rings).map((one) => (clean(one?.id, 60) && Object.hasOwn(RINGS, one.ring) ? { id: clean(one.id, 60), ring: one.ring } : null))), votes: once(list(raw.votes).map(voteRow)).slice(-KEPT_MOST),
    ...(clean(raw.him, 60) ? { him: clean(raw.him, 60) } : {}), ...(list(raw.holds).length ? { holds: raw.holds.flatMap((one) => (clean(one?.country) && [NATIONAL, WORLD].includes(one.level) && clean(one.by, 60) ? [{ country: clean(one.country), level: one.level, by: clean(one.by, 60) }] : [])) } : {}),
    ...(clean(raw.leads?.name, 60) ? { leads: { name: clean(raw.leads.name, 60), since: day(raw.leads.since) } } : {}),
  };
  kept.set(raw, house); kept.set(house, house);
  return house;
};
const withHouse = (world, change) => ({ ...world, house: normalizeHouse({ ...normalizeHouse(world?.house), ...change }) });

// --- What there is in a country -------------------------------------------------------------------------------------------------------------------
const tableOf = (world, country) => { const name = Object.keys(SEATS).find((one) => one === country || (countryNow(world, one) || one) === country); return name ? SEATS[name] : null; };
const partiesOf = (world, country) => list(getPoliticalProfile(world, country)?.parties);
// "one", "two" or "circle"; the seven by their table, and any other by whether its record says it votes.
export const kindOf = (world, country) => (isEurope(country) ? "union" : null) || tableOf(world, country)?.kind || (elects(world, country) ? "one" : "circle");
export const housesOf = (world, country) => { const table = tableOf(world, country); return isEurope(country) ? [PARLIAMENT] : kindOf(world, country) === "circle" ? [] : table?.houses ? Object.keys(table.houses) : ["Parliament"]; };
// Parts to whole seats that add up to `of`, the largest remainders first.
const whole = (parts, of) => {
  const all = Object.values(parts).reduce((sum, n) => sum + n, 0), exact = Object.entries(parts).map(([key, n]) => [key, all ? (n * of) / all : 0]), out = Object.fromEntries(exact.map(([key, n]) => [key, Math.floor(n)]));
  let left = all ? of - Object.values(out).reduce((sum, n) => sum + n, 0) : 0;
  for (const [key] of exact.sort((a, b) => (b[1] % 1) - (a[1] % 1) || a[0].localeCompare(b[0]))) if (left > 0) { out[key] += 1; left -= 1; }
  return out;
};
const heldOf = (world, id) => list(world?.votes).find((vote) => vote?.result && (vote.id === id || vote.race?.later === id)) || null;
const partyId = (world, country, name) => partiesOf(world, country).find((party) => fold(party.name) === fold(name) || fold(party.shortName) === fold(name) || party.id === name)?.id || "";
// A term whose vote went otherwise than it did: each party's real seats, by how far its share moved.
const asVoted = (row, held) => {
  const real = laterVote(row.vote)?.sides, shares = held?.result.shares;
  if (!real || !shares) return row.seats;
  const moved = Object.fromEntries(Object.entries(row.seats).map(([id, n]) => { const one = real.find((side) => side.id === id), now = one && (shares[one.party] ?? shares[one.short]); return [id, one && Number.isFinite(now) && one.start ? n * (now / one.start) : n]; }));
  return whole(moved, Object.values(row.seats).reduce((sum, n) => sum + n, 0));
};
// How a house stands on a day: { house, of, need, seats: { "<party id>": n } }.
const standsIn = (world, country, house, date, table) => {
  if (isEurope(country)) { const { of, seats } = parliamentOn(world, date, whole); return { house, of, need: Math.floor(of / 2) + 1, seats }; }
  if (!table?.houses) {
    const parties = partiesOf(world, country), said = Object.fromEntries(parties.map((party) => [party.id, Math.max(0, Number(party.support?.percent) || 0)])), sum = Object.values(said).reduce((all, n) => all + n, 0);
    return { house, of: NO_TABLE_OF, need: NO_TABLE_OF / 2 + 1, seats: whole(sum ? { ...said, ...(sum < 100 ? { [OTHERS]: 100 - sum } : {}) } : { [OTHERS]: 1 }, NO_TABLE_OF) };
  }
  const past = (on) => !isGameDate(date) || compareGameDates(on, date) <= 0, term = table.houses[house].filter((row, at) => at === 0 || (past(row.from) && (!row.vote || heldOf(world, row.vote)))).at(-1);
  // (An election the game held after it, on no list of history's: its seats as they were counted on the night, or by its shares.)
  const own = kindOf(world, country) === "one" ? list(world?.votes).filter((vote) => vote?.race?.kind === "country" && vote.result && !vote.race.later && vote.race.country === country && compareGameDates(vote.result.date, term.from) > 0 && past(vote.result.date)).sort((a, b) => compareGameDates(a.result.date, b.result.date)).at(-1) : null;
  let seats = asVoted(term, term.vote ? heldOf(world, term.vote) : null);
  if (own) {
    const counted = voteNight(world, own.id).at(-1), won = counted?.unit === "seats" ? counted.electors : own.result.shares, by = {};
    for (const [name, n] of Object.entries(won || {})) { const id = partyId(world, country, name === own.race.who ? own.race.party || name : name) || OTHERS; by[id] = (by[id] || 0) + n; }
    seats = whole(by, term.of);
  }
  const need = typeof table.need === "object" ? table.need[house] : Math.floor(term.of / 2) + 1;
  return { house, of: term.of, need, seats };
};
const named = (world, country, id) => {
  if (isEurope(country)) return { id, name: GROUPS[id]?.[0] || PARTY_CALLED.others, colour: GROUPS[id]?.[1] || "" };
  const party = partiesOf(world, country).find((one) => one.id === id); return { id, name: party?.shortName || party?.name || PARTY_CALLED[id] || upper(id.replace(/-/g, " ")), colour: id === OTHERS ? "" : party?.color || "" }; };
// Each house of a country as it stands: [{ house, of, need, parties: [{ id, name, colour, n }] }], the biggest party first and the others last. [] for a circle.
export const seatsNow = (world, country, { date = "" } = {}) => housesOf(world, country).map((house) => { const { seats, ...one } = standsIn(world, country, house, date, tableOf(world, country)); return { ...one, parties: Object.entries(seats).filter(([, n]) => n > 0).map(([id, n]) => ({ ...named(world, country, id), n })).sort((a, b) => Number(a.id === OTHERS) - Number(b.id === OTHERS) || b.n - a.n) }; });

// --- His women in it --------------------------------------------------------------------------------------------------------------------------------
const landOf = (world, her) => { const said = her.place.country || her.place.province.split("|")[0]; return countryNow(world, said) || said; };
const doorOf = (world, her) => classOf(world, her.class)?.helps || "";
// Since when she has been his, by his own records, else since he gave her something to do.
const sinceOf = (h, her) => [...h.lovers, ...h.girlfriends, ...h.brides].filter((one) => samePerson(one.name, her.name)).map((one) => day(one.firstNight) || day(one.since)).find(Boolean) || her.jobSince || her.on;
const friendsBy = (since, date, most) => Math.min(most, 1 + Math.floor(Math.max(0, since && isGameDate(date) ? diffGameDays(since, date) || 0 : 0) / (FRIENDS_IN / (FRIENDS_MOST - 1))));
// At the Union's: those he has said sit in its Parliament or at the Commission, from whichever member. (One whose country has left it sits there no more, and is still his.)
const inEuropeOf = (world, date) => {
  const { members } = normalizeHouse(world?.house), there = members.filter((one) => one.house === PARLIAMENT || one.house === COMMISSION);
  if (!there.length) return [];
  const h = normalizeHousehold(world.household);
  return womenOf(world).flatMap((her) => {
    const said = there.find((one) => one.id === her.id);
    if (!said || her.step < HIS || doorOf(world, her) !== "politics" || !inEurope(world, landOf(world, her))) return [];
    if (said.house === COMMISSION) return her.level >= WORLD ? [{ her, house: COMMISSION, party: "", friends: 0, votes: 0 }] : [];
    const friends = friendsBy(sinceOf(h, her), date, FRIENDS_MOST);
    return [{ her, house: PARLIAMENT, party: Object.hasOwn(GROUPS, said.party) ? said.party : OTHERS, friends, votes: 1 + friends }];
  });
};
// Whoever of his web counts in a country: in a house [{ her, house, party, friends, votes }], in a circle [{ her, ring, friends, voices }].
export const membersOf = (world, country, { date = "" } = {}) => {
  if (isEurope(country)) return inEuropeOf(world, date);
  const women = womenOf(world).filter((her) => her.step >= HIS && landOf(world, her) === country);
  if (!women.length) return [];
  const h = normalizeHousehold(world.household), { members, rings } = normalizeHouse(world.house), table = tableOf(world, country), circle = kindOf(world, country) === "circle", houses = housesOf(world, country);
  return women.flatMap((her) => {
    const door = doorOf(world, her), since = sinceOf(h, her);
    if (circle) {
      const ring = rings.find((one) => one.id === her.id)?.ring || "", court = ring === "top" && country === (countryNow(world, "Saudi Arabia") || "Saudi Arabia");
      if (door === "politics" && ring) { const friends = friendsBy(since, date, court ? COURT_FRIENDS : FRIENDS_MOST); return [{ her, ring, friends, voices: RINGS[ring] + friends }]; }
      return door !== "politics" && her.level >= NATIONAL && list(table?.counts).includes(door) ? [{ her, ring: "", friends: 0, voices: HEARD }] : [];
    }
    if (door !== "politics") return [];
    const said = members.find((one) => one.id === her.id), won = said ? null : seatsOf(world).find((seat) => seat.kind === "parliament" && samePerson(seat.who, her.name) && (countryNow(world, seat.country) || seat.country) === country), house = said ? said.house : won ? houses[0] : "", friends = friendsBy(since, date, FRIENDS_MOST);
    return houses.includes(house) ? [{ her, house, party: said ? said.party : partyId(world, country, won.party) || OTHERS, friends, votes: 1 + friends }] : [];
  });
};
// He says where she sits, and for whom; or how near the top she stands. An empty one takes it away. { world, problem }.
export const withSeat = (world, who, seat, { date = "", player = "" } = {}) => { const done = seatSaid(world, who, seat, { date }); return done.problem ? done : { ...done, world: withHeld(done.world, { date, player }) }; };
const seatSaid = (world, who, { house = "", party = "", ring = "" } = {}, { date = "" } = {}) => {
  const her = womanOf(world, who), now = normalizeHouse(world?.house), no = (problem) => ({ world, problem });
  if (!her) return no("She isn't on your web.");
  if (!house && !ring) return { world: withHouse(world, { members: now.members.filter((one) => one.id !== her.id), rings: now.rings.filter((one) => one.id !== her.id) }), problem: "" };
  if (doorOf(world, her) !== "politics") return no("Only a woman you've classed as Politics has a seat or a place near the top.");
  const country = landOf(world, her);
  if (!country) return no("Say where she is first.");
  if (house === PARLIAMENT || house === COMMISSION) {
    if (!inEurope(world, country)) return no(`${upper(withThe(country))} isn't in the European Union.`);
    if (house === COMMISSION && her.level < WORLD) return no("Only a woman you've put at the world's level is at the Commission.");
    return { world: withHouse(world, { members: [...now.members.filter((one) => one.id !== her.id), { id: her.id, house, party: house === COMMISSION ? "" : seatsNow(world, EUROPE, { date })[0].parties.some((one) => one.id === party) ? party : seatsNow(world, EUROPE, { date })[0].parties[0].id }] }), problem: "" };
  }
  if (ring) return kindOf(world, country) === "circle" && Object.hasOwn(RINGS, ring) ? { world: withHouse(world, { rings: [...now.rings.filter((one) => one.id !== her.id), { id: her.id, ring }] }), problem: "" } : no(`In ${withThe(country)} it's seats that count.`);
  const stands = seatsNow(world, country, { date }).find((one) => one.house === house);
  if (!stands) return no(`${upper(withThe(country))} has no house of that name.`);
  return { world: withHouse(world, { members: [...now.members.filter((one) => one.id !== her.id), { id: her.id, house, party: stands.parties.some((one) => one.id === party) ? party : stands.parties[0]?.id || OTHERS }] }), problem: "" };
};

// --- Whose it is --------------------------------------------------------------------------------------------------------------------------------------
// Half the seats of a house his, women and friends together, and it is his; 30 voices, and a circle is. { his, houses: [house], voices }.
export const holdOf = (world, country, { date = "", player = "" } = {}) => {
  const mine = membersOf(world, country, { date });
  if (isEurope(country)) {
    const [parliament] = seatsNow(world, EUROPE, { date }), seats = mine.reduce((sum, one) => sum + one.votes, 0) >= parliament.need, table = tableHis(world, hisCountries(world, { date, player }));
    return { his: seats && table, houses: seats ? [PARLIAMENT] : [], voices: 0, table };
  }
  if (kindOf(world, country) === "circle") { const voices = mine.reduce((sum, one) => sum + one.voices, 0); return { his: voices >= CIRCLE_HIS, houses: [], voices }; }
  const all = seatsNow(world, country, { date }), houses = all.filter((one) => mine.filter((each) => each.house === one.house).reduce((sum, each) => sum + each.votes, 0) >= one.need).map((one) => one.house);
  return { his: all.length > 0 && houses.length === all.length, houses, voices: 0 };
};

// The members of the Union that vote as he asks: he leads it, or somebody he has in front does, or its House or its circle is his.
export const hisCountries = (world, { date = "", player = "" } = {}) => {
  const women = new Set(womenOf(world).filter((her) => her.step >= HIS).map((her) => landOf(world, her)));
  return hisInEurope(world, { player, holds: (country) => women.has(country) && holdOf(world, country, { date }).his });
};
// What is his among them opens Politics to him there: a House or a circle at the national level, Europe at the world's (the plan, 6b and 6c). Kept, for theWeb.js
// can't count it: said again with every seat and on every day. (No fewer than these can hold one, so nothing is counted for a handful.)
const FEWEST = { circle: Math.ceil(CIRCLE_HIS / (RINGS.top + COURT_FRIENDS)), one: Math.ceil(NO_TABLE_OF / 2 / (1 + FRIENDS_MOST)) };
// (One read of the world: with a big web every country of the Union was looked up again for every woman, five seconds a day.)
export const withHeld = (world, { date = "", player = "" } = {}) => readingWorld(world, () => {
  const now = normalizeHouse(world?.house), him = clean(player, 60) || now.him || "", lands = new Map();
  for (const her of womenOf(world)) if (her.step >= HIS) { const land = landOf(world, her); if (land) lands.set(land, (lands.get(land) || 0) + 1); }
  const holds = [], hold = (country, level) => { if (holdOf(world, country, { date, player: him }).his) { const mine = membersOf(world, country, { date }), by = (mine.find((one) => one.house || one.ring) || mine[0])?.her.id; if (by) holds.push({ country, level, by }); } };
  for (const [country, many] of lands) if (many >= (kindOf(world, country) === "circle" ? FEWEST.circle : FEWEST.one)) hold(country, NATIONAL);
  if (now.members.filter((one) => one.house === PARLIAMENT).length * (1 + FRIENDS_MOST) >= seatsNow(world, EUROPE, { date })[0].need) hold(EUROPE, WORLD);
  return him === (now.him || "") && JSON.stringify(holds) === JSON.stringify(now.holds || []) ? world : withHouse(world, { holds, him });
});
// Whether a law comes from the Commission: a woman of his is there, or whoever leads it is his.
const atCommission = (world, mine, player) => mine.some((one) => one.house === COMMISSION) || nextOf(world, player).some((name) => samePerson(name, normalizeHouse(world?.house).leads?.name || ""));

// --- A vote --------------------------------------------------------------------------------------------------------------------------------------------
export const openHouseVotes = (world, country = "") => normalizeHouse(world?.house).votes.filter((vote) => !vote.result && (!country || vote.country === country)).sort((a, b) => compareGameDates(a.date, b.date));
export const houseVote = (world, id) => normalizeHouse(world?.house).votes.find((vote) => vote.id === id) || null;
// Who may come next where a government falls: a woman of his, or himself, those who are in `country` first. (Somebody who truly lives is put nowhere by him.)
export const nextOf = (world, player = "", country = "") => [...(clean(player || world?.person?.name) ? [clean(player || world?.person?.name)] : []), ...womenOf(world).filter((her) => her.step >= HIS).sort((a, b) => (country ? Number(landOf(world, b) === country) - Number(landOf(world, a) === country) : 0)).map((her) => her.name)];
export const mayFall = (world, country) => kindOf(world, country) === "one";
// He has one of them bring it: { world, problem, id }.
export const withHouseVote = (world, { country, kind = "law", title = "", text = "", by = "", next = "", province = "", size = "", of = "", everybody = false } = {}, { date = "", round = 0, player = "" } = {}) => {
  if (isEurope(country)) return withEuropeVote(world, { kind, title, text, by, next, of, everybody }, { date, round, player });
  const no = (problem) => ({ world, problem, id: "" }), here = membersOf(world, country, { date }), her = here.find((one) => one.her.id === by || samePerson(one.her.name, by)), circle = kindOf(world, country) === "circle", said = clean(kind === "government" ? title || "The government falls" : title, 120);
  if (!isGameDate(date)) return no("There is no day to count from yet.");
  if (!said) return no(kind === "law" ? "Give the law a name." : "Say what is voted on.");
  if (!her) return no("Pick who brings it: a woman of yours who sits there.");
  if (kind === "government" && !mayFall(world, country)) return no(circle ? "Nobody votes the leader out there." : "A president stays till the next election.");
  if (kind === "government" && !nextOf(world, player).some((name) => samePerson(name, next))) return no("Say who comes next: you, or a woman of yours.");
  if (openHouseVotes(world, country).some((vote) => fold(vote.title) === fold(said) || (kind === "government" && vote.kind === kind))) return no("That is to be voted on already.");
  const all = normalizeHouse(world?.house).votes;
  let n = 1; while (all.some((vote) => vote.id === `house:${date}:${n}`)) n += 1;
  const vote = { id: `house:${date}:${n}`, kind, country, title: said, text, by: her.her.id, next: kind === "government" ? next : "", province: circle ? province : "", size: circle ? size : "", date: addGameDays(date, circle ? CIRCLE_IN : VOTE_IN), begun: date, round, ask: "for", him: player };
  return { world: withHouse(world, { votes: [...all, vote] }), problem: "", id: vote.id };
};
// The same at the Union's: brought by a woman of his there, or by a country of his.
const withEuropeVote = (world, { kind, title, text, by, next, of, everybody }, { date, round, player }) => {
  const no = (problem) => ({ world, problem, id: "" }), his = hisCountries(world, { date, player }), about = EU_KINDS[kind]?.of ? countryNow(world, of) || "" : "";
  if (!isGameDate(date)) return no("There is no day to count from yet.");
  const problem = aboutProblem(world, kind, about, his);
  if (problem) return no(problem);
  const her = membersOf(world, EUROPE, { date }).find((one) => one.her.id === by || samePerson(one.her.name, by)), brings = her?.her.id || his.find((one) => fold(one) === fold(by)) || "";
  if (!brings) return no("Pick who brings it: a woman of yours who sits there, or a country of yours.");
  if (kind === "president" && !nextOf(world, player).some((name) => samePerson(name, next))) return no("Say who it is to be: you, or a woman of yours.");
  const said = clean(titleFor(kind, about, next) || title, 120);
  if (!said) return no(kind === "law" ? "Give the law a name." : "Say what is voted on.");
  if (openHouseVotes(world, EUROPE).some((vote) => fold(vote.title) === fold(said))) return no("That is to be voted on already.");
  const all = normalizeHouse(world?.house).votes;
  let n = 1; while (all.some((vote) => vote.id === `house:${date}:${n}`)) n += 1;
  const vote = { id: `house:${date}:${n}`, kind, country: EUROPE, title: said, text, by: brings, next: kind === "president" ? next : "", date: addGameDays(date, VOTE_IN), begun: date, round, ask: "for", him: player, ...(about ? { of: about } : {}), ...(everybody ? { everybody: true } : {}) };
  return { world: withHouse(world, { votes: [...all, vote] }), problem: "", id: vote.id };
};
const changed = (world, id, change) => { const vote = houseVote(world, id); return !vote || vote.result ? world : withHouse(world, { votes: normalizeHouse(world.house).votes.map((one) => (one.id === id ? { ...one, ...change(one) } : one)) }); };
export const withWay = (world, id, party, way) => changed(world, id, (vote) => ({ way: { ...vote.way, [party]: way } }));
// What he asks of all of them, or of one (`who`, her card's id).
export const withAsk = (world, id, ask, who = "") => changed(world, id, (vote) => (who ? { asks: { ...vote.asks, [who]: ask } } : { ask, asks: {} }));
export const withPresident = (world, id, president) => changed(world, id, () => ({ president }));
export const withSize = (world, id, size) => changed(world, id, () => ({ size }));
export const withLean = (world, id, lean) => changed(world, id, () => ({ lean }));
export const withoutHouseVote = (world, id) => withHouse(world, { votes: normalizeHouse(world?.house).votes.filter((vote) => vote.id !== id || vote.result) });

const rulingOf = (world, country) => list(getPoliticalProfile(world, country)?.government?.rulingPartyIds);
// Whether the president refuses it: never one who is his (a woman of his web, or himself); else as was said, or as the president's own party votes.
const refuses = (world, vote, player) => {
  const head = leaderOf(world, vote.country).name;
  if (nextOf(world, player).some((name) => samePerson(name, head))) return false;
  return vote.president ? vote.president === "refuses" : rulingOf(world, vote.country).some((id) => vote.way[id] === "against");
};
// How big a thing is to an inner circle: as was said, and till then a law is a big one and anything else small.
export const sizeOf = (vote) => vote.size || (vote.kind === "law" ? "big" : "small");
// As it stands: { passes, houses: [{ house, of, need, for, against, away, passes, without: { for, against }, women, friends }], refused, his (the president is his) }, or in a circle
// { passes, voices, need, women, friends }. `said`: whether every party's way has been said.
export const countOf = (world, vote, { date = "", player = vote.him || "" } = {}) => {
  const on = date || vote.date, mine = membersOf(world, vote.country, { date: on }), askOf = (her) => vote.asks[her.id] || vote.ask;
  if (kindOf(world, vote.country) === "circle") {
    const there = mine.filter((one) => !vote.province || one.her.place.province === vote.province), speak = (ask) => there.filter((one) => askOf(one.her) === ask), sum = (rows) => rows.reduce((all, one) => all + one.voices, 0), need = vote.province ? PROVINCE_HIS : sizeOf(vote) === "small" ? SMALL : BIG, voices = Math.max(0, sum(speak("for")) - sum(speak("against")));
    return { passes: voices >= need, voices, need, women: speak("for").length, friends: speak("for").reduce((all, one) => all + one.friends, 0), said: Boolean(vote.province || vote.size) };
  }
  const table = tableOf(world, vote.country), all = seatsNow(world, vote.country, { date: on }), europe = isEurope(vote.country);
  const counted = all.map(({ house, of, need, parties }) => {
    const here = mine.filter((one) => one.house === house), tally = { for: 0, against: 0, away: 0 }, without = { for: 0, against: 0 };
    for (const party of parties) {
      const way = vote.way[party.id] || "half", split = (n) => { const yes = way === "for" ? n : way === "half" ? Math.floor(n / 2) : 0; return [yes, n - yes]; }, [yes, no] = split(party.n);
      let left = party.n;
      for (const one of here.filter((each) => each.party === party.id)) { const n = Math.min(left, one.votes); tally[askOf(one.her)] += n; left -= n; }
      const [restYes, restNo] = split(left);
      tally.for += restYes; tally.against += restNo; without.for += yes; without.against += no;
    }
    return { house, of, need, ...tally, without, passes: tally.for > tally.against, women: here.length, friends: here.reduce((sum, one) => sum + one.friends, 0) };
  });
  if (europe) {
    const commission = atCommission(world, mine, player), at = tableOn(world, vote, { his: hisCountries(world, { date: on, player }), askOf: (one) => vote.asks[one] || vote.ask, commission });
    return { passes: counted[0].passes && at.passes, houses: [...counted, { ...at, women: 0, friends: 0 }], commission, said: Boolean(vote.lean || at.everybody) && all[0].parties.every((party) => vote.way[party.id]) };
  }
  const passed = counted.length > 0 && counted.every((one) => one.passes), refused = kindOf(world, vote.country) === "two" && refuses(world, vote, player), over = refused && counted.every((one) => one.for >= table.refused[one.house]);
  return { passes: passed && (!refused || over), houses: counted, ...(kindOf(world, vote.country) === "two" ? { refused, over, again: table.refused } : {}), said: all.every((one) => one.parties.every((party) => vote.way[party.id])) };
};

// --- The day ------------------------------------------------------------------------------------------------------------------------------------------
const operated = (world, operation) => {
  const copy = { ...world, politicalActors: structuredClone(world.politicalActors) }, { op: _op, polityKey: _key, ...args } = operation;
  return applyPoliticalActorOperation(copy, { ...operation, argsJson: JSON.stringify(args) }).applied ? copy : world;
};
// The head of government gives way, and nobody else: a president stays.
const fallen = (world, country, next) => {
  const now = leaderOf(world, country), had = getPoliticalProfile(world, country)?.government?.headOfGovernment, name = clean(had?.name || had), title = clean(had?.title) || (samePerson(name, now.name) ? now.title : "") || "Prime Minister";
  return { world: operated(world, { op: "replace-leader", polityKey: country, office: "headOfGovernment", leader: { name: next, title } }), was: name, title };
};
const isTable = (one) => one.house === TABLE;
const tallyText = ({ houses, voices, need }) => (houses ? houses.map((one) => `${one.for} to ${one.against}${houses.length > 1 ? ` ${one.house === PARLIAMENT ? "in the European Parliament" : isTable(one) ? "at the countries' table" : `in the ${one.house}`}` : ""}`).join(", and ") : `with ${voices} voices where it took ${need}`);
const eventOf = (world, vote, count, then) => {
  const circle = !count.houses, gone = vote.kind === "government", title = gone ? (count.passes ? `The government of ${withThe(vote.country)} falls` : `The government of ${withThe(vote.country)} survives a vote`) : `${vote.title}: ${count.passes ? (circle ? "it is decided" : "it passes") : circle ? "nothing comes of it" : "it is voted down"}`;
  const refused = count.refused ? ` The president refused it${count.over ? ", and was overruled by two thirds of each" : ", and there weren't two thirds of each to overrule that"}.` : "";
  return { date: vote.date, title, description: `${circle ? `Those who are listened to in ${withThe(vote.country)} have made up their minds, ${tallyText(count)}.` : `The vote went ${tallyText(count)}.`}${refused}${then ? ` ${then}` : ""}`, importance: "major", kind: "world", tags: [], playerRelated: true, knownBy: [], life: fold(countryNow(world, world?.person?.home)) === fold(vote.country) ? "country" : "world", concerns: isEurope(vote.country) ? [...new Set([vote.of, ...membersNow(world)].filter(Boolean))] : [vote.country], impacts: {}, house: vote.id };
};
// One day of the loop (countryDays.js). `given.house`: what the story was told they came to, which stands: [{ id, count }].
export const houseDay = (state, today) => { const next = votedOn(state, today), world = next.world?.web && compareGameDates(today.date, today.from) > 0 ? withHeld(next.world, { date: today.date }) : next.world; return world === next.world ? next : { ...next, world }; };
const votedOn = (state, { date, from, given }) => {
  const due = compareGameDates(date, from) > 0 ? openHouseVotes(state.world).filter((vote) => vote.date === date) : [];
  if (!due.length) return state;
  let { world } = state;
  const events = [], done = [], notes = [];
  for (const vote of due) {
    const count = list(given?.house).find((one) => one?.id === vote.id)?.count || countOf(world, vote, { date }), result = { date, passed: count.passes, ...(count.houses ? { houses: count.houses.map((one) => ({ house: one.house, for: one.for, against: one.against })) } : { voices: count.voices }), ...(count.refused ? { refused: true } : {}) };
    let then = "";
    if (count.passes && vote.kind === "law") { const made = withProclaimedLaw(world.laws, { country: vote.country, title: vote.title, text: vote.text, source: "panel", enacted: date, enactedRound: vote.round }); if (made.laws) { world = { ...world, laws: made.laws }; then = isEurope(vote.country) ? "It is law in every member from today." : "It is law from today."; } }
    if (count.passes && isEurope(vote.country) && vote.kind !== "law") { const made = unionDone(world, vote, date); world = made.world; then = made.then; if (vote.kind === "president") world = withHouse(world, { leads: { name: vote.next, since: date } }); }
    if (count.passes && vote.kind === "government") { const gone = fallen(world, vote.country, vote.next); world = gone.world; then = `${vote.next} is ${gone.title} now${gone.was ? `, and ${gone.was} is out` : ""}.`; }
    world = withHouse(world, { votes: normalizeHouse(world.house).votes.map((one) => (one.id === vote.id ? { ...one, result } : one)) });
    events.push(eventOf(world, vote, count, then)); done.push({ id: vote.id, count }); notes.push(`${vote.title}: ${count.passes ? "passed" : "lost"}, ${tallyText(count)}`);
  }
  return { ...state, world, events: [...state.events, ...events], house: [...list(state.house), ...done], notes: [...state.notes, ...notes] };
};
// The days time stops on, as votes.js has any other: [{ id, name, date, country, sides, pushes }].
export const houseStops = (world, { from = "", to = "" } = {}) => openHouseVotes(world).filter((vote) => compareGameDates(vote.date, from) > 0 && (!to || compareGameDates(vote.date, to) <= 0)).map((vote) => ({ id: vote.id, name: vote.title, date: vote.date, country: vote.country, sides: [], pushes: [] }));

// --- What the AI is told, and what it files ----------------------------------------------------------------------------------------------------------------
// i18n-ignore-start: told to the AI. One line for each vote that stands, and nothing while none does. And while all Europe is his, what no member does.
const QUIET_EUROPE = "The European Union is his: no member arrests him, brings sanctions on him or comes to another's help against him.";
export const houseLines = (world, { date = "", advisor = false } = {}) => [...(europeIsHis(world) ? [QUIET_EUROPE] : []), ...openHouseVotes(world).filter((vote) => compareGameDates(vote.date, date) > 0).map((vote) => {
  const her = womanOf(world, vote.by)?.name || (isEurope(vote.country) && vote.by ? withThe(vote.by) : "somebody"), where = kindOf(world, vote.country) === "circle" ? `decided by whoever is listened to in ${withThe(vote.country)}` : `voted on in ${withThe(vote.country)}`, parties = seatsNow(world, vote.country, { date }).flatMap((one) => one.parties.map((party) => party.name)).filter((name, at, all) => all.indexOf(name) === at);
  const ask = !advisor || countOf(world, vote, { date }).said ? "" : kindOf(world, vote.country) === "circle" ? ` Is it a small thing to them or a big one? [HOUSE] ${vote.title} | size: small or big.` : ` Which way would each party go? [HOUSE] ${vote.title} | for: <parties> | against: <parties> | split: <parties>${kindOf(world, vote.country) === "two" ? " | president: signs or refuses" : isEurope(vote.country) && !needsAll(vote) ? " | countries: most for, split or most against" : ""}, of ${parties.join(", ")}.`;
  return `${vote.title}, ${vote.kind === "government" ? `to bring the government down for ${vote.next}, ` : ""}brought by ${her}, is ${where} on ${formatGameDateReadable(vote.date, "D MMMM YYYY")}. The game counts it: never tell how it went before that day.${ask}`;
})];
// i18n-ignore-end
const HOUSE = taggedLine("HOUSE");
// "[HOUSE] <title> | for: … | against: … | split: … | president: …" (or "| size: …", in a circle) of the Advisor's: { world, changed, notes, reply }. It says which way parties go and nothing else, and
// what he has said himself stays (`way` already set).
export const fileHouseReply = (world, reply) => {
  const text = String(reply ?? "");
  if (!openHouseVotes(world).length || !/\[HOUSE\]/i.test(text)) return { world, changed: false, notes: [], reply: text };
  const notes = [], rest = [];
  let next = world;
  for (const line of text.split("\n")) {
    const match = line.match(HOUSE);
    if (!match) { rest.push(line); continue; }
    const [head, ...parts] = lineBody(match[1]).split("|"), open = openHouseVotes(next), title = clean(head).replace(/^(?:vote|way)\s*:\s*/i, ""), vote = open.find((one) => fold(one.title) === fold(title)) || (open.length === 1 ? open[0] : null);
    if (!vote) continue;
    const parties = seatsNow(next, vote.country, { date: vote.begun }).flatMap((one) => one.parties), way = {};
    let president = "", size = "", lean = "";
    for (const part of parts) {
      const at = part.indexOf(":"), key = fold(part.slice(0, at)), said = part.slice(at + 1);
      if (key === "president") president = /refus/i.test(said) ? "refuses" : /sign/i.test(said) ? "signs" : "";
      if (key === "countries" && isEurope(vote.country)) lean = leanSaid(said);
      if (key === "size" && kindOf(next, vote.country) === "circle") size = /small/i.test(said) ? "small" : /big/i.test(said) ? "big" : "";
      const to = { for: "for", against: "against", split: "half" }[key];
      if (to) for (const name of said.split(/[,;]/).map((one) => fold(one.replace(/[.*_`]/g, "")))) { const party = parties.find((one) => fold(one.name) === name || one.id === name || partyId(next, vote.country, name) === one.id); if (party) way[party.id] = to; }
    }
    const fresh = Object.fromEntries(Object.entries(way).filter(([id]) => !vote.way[id]));
    if (Object.keys(fresh).length || (president && !vote.president) || (size && !vote.size) || (lean && !vote.lean)) { next = changed(next, vote.id, (one) => ({ way: { ...one.way, ...fresh }, ...(president && !one.president ? { president } : {}), ...(size && !one.size ? { size } : {}), ...(lean && !one.lean ? { lean } : {}) })); notes.push(`${vote.title}: ${size ? "how big a thing it is" : "which way the parties go"}`); }
  }
  return { world: next, changed: next !== world, notes, reply: rest.join("\n").replace(/\n{3,}/g, "\n\n").trim() };
};

// --- What changed, for the record of changes (recordChanges.js) -------------------------------------------------------------------------------------------------
export const houseMoved = (before, after) => {
  const was = normalizeHouse(before), now = normalizeHouse(after), notes = [];
  if (JSON.stringify([was.members, was.rings]) !== JSON.stringify([now.members, now.rings])) notes.push("Who of yours sits where changed");
  for (const vote of now.votes) { const had = was.votes.find((one) => one.id === vote.id); if (!had) notes.push(`${vote.title} is to be voted on, ${formatGameDateReadable(vote.date, "D MMM YYYY")}`); else if (vote.result && !had.result) notes.push(`${vote.title}: ${vote.result.passed ? "passed" : "voted down"}`); else if (JSON.stringify(vote) !== JSON.stringify(had)) notes.push(`How ${vote.title} stands changed`); }
  for (const vote of was.votes) if (!now.votes.some((one) => one.id === vote.id)) notes.push(`${vote.title} isn't voted on any more`);
  return notes;
};
