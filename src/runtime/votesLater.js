/*! Open Historia — the big votes after 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// France in 2017 and 2022, Germany in 2017, 2021 and 2025, America in 2020 and 2024, and Britain in 2017, 2019 and 2024, each called early
// by its Prime Minister (laterBritain.js) (docs/integration/votes-after-2016/README.md): they
// happen on their day whatever the story does, with the figures they really had, and nothing but what he does moves them. Before this they
// were left to what the AI remembered to write, and in ten years of skips Hollande was still President.
//
// Each is its country's own next election (races.js electionOf, kind "country"), so he can stand in it as in any other, with three things
// from here: its day, where each side stands, and who takes over on which day. A side is a party (`party`, its name on the record, which
// figures by state and region go by) with a name on it (`who`). The name is the real one unless this game has somebody else in the office
// for that party, or they are dead, have had their two terms, or are out of it: then it is whoever counts for most in that party. Nobody is
// made up. The start stays the party's.
//
// Not held where history has gone too far for it: he took the country, somebody he put up leads it, its leader is nobody the game knows
// (him among them, and anybody the story made up), or one who'd have stood for President is dead and their party has nobody else. Then its next election is what it was before this: the story's.
//
// Only in a game whose calendar goes on into the later years (laterYears.js). Pure.
import { addGameDays, compareGameDates, diffGameDays, isGameDate } from "./gameDates.js";
import { castOf } from "./inPower/index.js";
import { leaderOf, samePerson } from "./leadersChanged.js";
import { getPoliticalProfile } from "./politicalActors.js";
import { takenByHim } from "./wars.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
// The first event of the later years: a calendar that has it goes on past 2016.
export const LATER_CALENDAR = "cal-2017-02-22";
export const goesOn = (beats) => list(beats).some((beat) => beat?.id === LATER_CALENDAR);

// [its id on the record, its name there, what it is called for short, its colour where the record has none]
const EM = ["en-marche", "En Marche!", "", "#e8b84a"], FN = ["national-front", "National Front", "FN", "#5b7fb8"];
const UNION = ["cdu-csu", "CDU/CSU", "", "#6b7280"], SPD = ["spd", "Social Democratic Party", "SPD", "#e3000f"], GREENS = ["greens", "Alliance 90/The Greens", "Greens", "#64a12d"], FDP = ["fdp", "Free Democratic Party", "FDP", "#e6c229"], LEFT = ["the-left", "The Left", "Die Linke", "#be3075"], AFD = ["afd", "Alternative for Germany", "AfD", "#009ee0"];
const CON = ["conservative-party", "Conservative and Unionist Party", "Conservatives", "#0087dc"], LAB = ["labour-party", "Labour Party", "Labour", "#e4003b"], LIB = ["liberal-democrats", "Liberal Democrats", "Lib Dems", "#faa61a"], SNP = ["scottish-national-party", "Scottish National Party", "SNP", "#fdf38e"], UKIP = ["ukip", "UK Independence Party", "UKIP", "#70147a"], REFORM = ["reform-uk", "Reform UK", "Reform", "#12b6cf"];
const DEM = ["democratic-party", "Democratic Party", "", "#4f9bea"], REP = ["republican-party", "Republican Party", "", "#e0604f"];
const side = ([id, party, short, colour], start, who = "", more = {}) => ({ id, party, short, colour, start, who, ...more });
const on = (day) => ({ status: "scheduled", earliestDate: day, latestDate: day });
const FRENCH = { country: "France", name: "President of France", held: "the race for President of France", won: (who) => `${who} is elected President of France`, president: true, runoff: true };
const GERMAN = { country: "Germany", name: "Germany's election", held: "Germany's election", won: (who) => `${who} come first in Germany's election` };
const BRITISH = { country: "United Kingdom", name: "General election", held: "the general election in the United Kingdom", won: (who) => `${who} win the general election` };
const AMERICAN = { country: "United States", name: "US presidential election", held: "the presidential election in the United States", won: (who) => `${who} wins the US election`, president: true, called: { "democratic-party": "Democratic Administration", "republican-party": "Republican Administration" } };

// `takes`: the day whoever won takes over, if they don't lead it already; `with`: who governs beside whoever came first, by party id; `called`: what its government is called.
// `known`: from when it is on the map for one who has had no hand in it. `runoff`: how a last round of two was voted says nothing of
// how their parties stand: its `first` round does, in whole percent, by the names on the record. `early`: only where that person still leads; otherwise on the day the law has it.
export const LATER_VOTES = Object.freeze([
  { ...FRENCH, id: "fr-president-2017", date: "2017-05-07", known: "2017-04-23", real: EM[1], sides: [side(EM, 66.1, "Emmanuel Macron"), side(FN, 33.9, "Marine Le Pen")], first: { [EM[1]]: 24, [FN[1]]: 21, "The Republicans": 20, "Left Front": 20, "Socialist Party": 6 },
    takes: "2017-05-14", from: "François Hollande", acting: ["Gérard Larcher"], next: { ...on("2022-04-24"), kind: "head-of-state" } },
  // (Shares of the whole United Kingdom, the House of Commons Library. Seats by region: regions/votesHere.js. Nobody had more than half of them.)
  { ...BRITISH, id: "gb-general-2017", date: "2017-06-08", real: CON[1], won: (who, half) => `${who} ${half ? "win" : "come first in"} the general election`, sides: [side(CON, 42.3, "Theresa May"), side(LAB, 40, "Jeremy Corbyn"), side(LIB, 7.4, "Tim Farron"), side(SNP, 3, "Nicola Sturgeon"), side(UKIP, 1.8, "Paul Nuttall")],
    takes: "2017-06-09", from: "Theresa May", next: { ...on("2022-05-05"), kind: "legislative" } },
  { ...GERMAN, id: "de-bundestag-2017", date: "2017-09-24", real: UNION[1], sides: [side(UNION, 32.9, "Angela Merkel"), side(SPD, 20.5, "Martin Schulz"), side(AFD, 12.6, "Alice Weidel"), side(FDP, 10.7, "Christian Lindner"), side(LEFT, 9.2, "Sahra Wagenknecht"), side(GREENS, 8.9, "Cem Özdemir")],
    takes: "2018-03-14", from: "Angela Merkel", next: { ...on("2021-09-26"), kind: "legislative" } },
  { ...BRITISH, id: "gb-general-2019", date: "2019-12-12", real: CON[1], sides: [side(CON, 43.6, "Boris Johnson"), side(LAB, 32.1, "Jeremy Corbyn"), side(LIB, 11.6, "Jo Swinson"), side(SNP, 3.9, "Nicola Sturgeon")],
    takes: "2019-12-13", from: "Boris Johnson", next: { status: "scheduled", earliestDate: "2024-12-01", latestDate: "2025-01-28", kind: "legislative" } },
  { ...AMERICAN, id: "us-president-2020", date: "2020-11-03", known: "2020-08-20", real: DEM[1], sides: [side(DEM, 51.3, "Joe Biden"), side(REP, 46.8, "Donald Trump")],
    takes: "2021-01-20", from: "Donald Trump", acting: ["Mike Pence"], next: { ...on("2024-11-05"), kind: "head-of-state" } },
  { ...GERMAN, id: "de-bundestag-2021", date: "2021-09-26", real: SPD[1], sides: [side(SPD, 25.7, "Olaf Scholz"), side(UNION, 24.1, "Armin Laschet", { instead: "Angela Merkel" }), side(GREENS, 14.8, "Annalena Baerbock"), side(FDP, 11.5, "Christian Lindner"), side(AFD, 10.3, "Alice Weidel"), side(LEFT, 4.9, "Dietmar Bartsch")],
    takes: "2021-12-08", from: "Angela Merkel", with: { spd: ["greens", "fdp"] }, next: { status: "scheduled", earliestDate: "2025-02-23", latestDate: "2025-09-28", kind: "legislative" } },
  { ...FRENCH, id: "fr-president-2022", date: "2022-04-24", known: "2022-04-10", real: EM[1], sides: [side(EM, 58.5, "Emmanuel Macron"), side(FN, 41.5, "Marine Le Pen")], first: { [EM[1]]: 28, [FN[1]]: 23, "Left Front": 22, "The Republicans": 5, "Socialist Party": 2 },
    takes: "2022-05-14", from: "Emmanuel Macron", acting: ["Gérard Larcher"], next: { status: "scheduled", earliestDate: "2027-04-01", latestDate: "2027-05-31", kind: "head-of-state" } },
  { ...BRITISH, id: "gb-general-2024", date: "2024-07-04", real: LAB[1], sides: [side(LAB, 33.7, "Keir Starmer"), side(CON, 23.7, "Rishi Sunak"), side(REFORM, 14.3, "Nigel Farage"), side(LIB, 12.2, "Ed Davey"), side(SNP, 2.5, "John Swinney")],
    takes: "2024-07-05", from: "Rishi Sunak", next: { status: "scheduled", earliestDate: "2029-06-01", latestDate: "2029-08-15", kind: "legislative" } },
  { ...AMERICAN, id: "us-president-2024", date: "2024-11-05", known: "2024-08-20", real: REP[1], sides: [side(REP, 49.8, "Donald Trump"), side(DEM, 48.3, "Kamala Harris", { instead: "Joe Biden" })],
    takes: "2025-01-20", from: "Joe Biden", acting: ["Kamala Harris"], next: { ...on("2028-11-07"), kind: "head-of-state" } },
  { ...GERMAN, id: "de-bundestag-2025", date: "2025-02-23", early: ["Olaf Scholz", "2025-09-28"], real: UNION[1], sides: [side(UNION, 28.5, "Friedrich Merz"), side(AFD, 20.8, "Alice Weidel"), side(SPD, 16.4, "Olaf Scholz"), side(GREENS, 11.6, "Robert Habeck"), side(LEFT, 8.8, "Heidi Reichinnek")],
    takes: "2025-05-06", from: "Olaf Scholz", with: { "cdu-csu": ["spd"] }, next: { status: "scheduled", earliestDate: "2029-01-25", latestDate: "2029-03-25", kind: "legislative" } },
]);
export const LATER_COUNTRIES = Object.freeze([...new Set(LATER_VOTES.map((row) => row.country))]);
export const laterVote = (id) => LATER_VOTES.find((row) => row.id === id) || null;
export const LATER_DAYS = new Set(LATER_VOTES.flatMap((row) => [row.date, ...(row.early ? [row.early[1]] : [])]));

// The parties founded, or back, since the record was written.
const NEW_SINCE = new Set(["en-marche", "fdp", "reform-uk"]);
// A country that is no more keeps its record.
export const isGone = (world, country) => fold(world?.polityOverrides?.[country]?.status) === "dissolved";
const TERMS_MOST = 2;
const GONE = new Set(["dead", "retired", "captured", "missing"]);
const partyIn = (world, country, { id, party }) => list(getPoliticalProfile(world, country)?.parties).find((one) => one.id === id || fold(one.name) === fold(party)) || null;
// How often somebody has been voted President here, by what this game itself settled.
const timesWon = (world, row, name) => list(world?.votes).filter((entry) => {
  const won = entry?.result?.side, later = laterVote(entry?.race?.later);
  if (won && !later && entry.race?.president && entry.race.country === row.country) return samePerson(list(entry.race.sides).find((one) => one.name === won)?.lead, name);
  return won && later && later.country === row.country && later.president ? samePerson(list(entry.race.sides).find((one) => one.name === won)?.short, name) : row.country === "United States" && entry?.id === "us-president-2016" && samePerson(won, name);
}).length;
// Whether whoever is President of one of these countries has won it as often as anybody can: their next vote is somebody else's. (Never him, or whoever he put up.)
export const termsSpent = (world, country, name) => { if (list(world?.votes).some(({ race } = {}) => race && [race.who, race.front].some((who) => who && samePerson(who, name)))) return false; const row = LATER_VOTES.find((each) => each.country === country && each.president); return Boolean(row && name) && timesWon(world, row, name) >= TERMS_MOST; };
// Whether somebody can still be put up: alive, about, and with a term left.
const canStand = (world, row, country, name) => Boolean(name) && !list(getPoliticalProfile(world, country)?.died).some((other) => samePerson(other, name))
  && !list(world?.circle?.people).some((card) => GONE.has(card?.status) && samePerson(card.name, name)) && !(row.president && timesWon(world, row, name) >= TERMS_MOST);
// Who a party puts up in this game: "" for one with nobody to name.
const whoFor = (world, row, country, one) => {
  const government = getPoliticalProfile(world, country)?.government || {}, party = partyIn(world, country, one), leader = leaderOf(world, country).name;
  const governs = Boolean(party) && (party.ruling || list(government.rulingPartyIds).includes(party.id)) && list(getPoliticalProfile(world, country)?.parties).find((each) => each.ruling || list(government.rulingPartyIds).includes(each.id))?.id === party.id;
  if (governs && !samePerson(leader, one.instead) && canStand(world, row, country, leader)) return leader;
  if (one.who && canStand(world, row, country, one.who)) return one.who;
  return castOf(row.country, row.date).filter((person) => person.real && fold(person.party) === fold(one.party) && canStand(world, row, country, person.name)).sort((a, b) => b.weight - a.weight)[0]?.name || "";
};
// Whoever one of them put in, on the day they take over: themselves, or where they have died or gone since, whoever that party really had; "" for nobody.
export const stillWho = (world, country, row, party, name) => {
  const about = (who) => canStand(world, { ...row, president: false }, country, who), real = row.sides.find((each) => each.party === party)?.who || "";
  return about(name) ? name : real && !samePerson(real, name) && about(real) ? real : "";
};
// Whether somebody is alive and about, to take over a country between two of them (laterBritain.js).
export const isAbout = (world, country, name) => canStand(world, { country, president: false }, country, name);
// Whether a leader is somebody the game knows of there: in its cast, or in one of these votes.
const known = (row, name) => castOf(row.country, "").some((person) => person.real && samePerson(person.name, name)) || LATER_VOTES.some((each) => each.country === row.country && [each.from, ...list(each.acting), ...each.sides.map((one) => one.who)].some((who) => who && samePerson(who, name))) || (row.country === "United States" && ["Hillary Clinton", "Donald Trump"].some((who) => samePerson(who, name)));
// Whether he, or somebody he put there, has the country: by an army, a demand, or an election one of his won.
const hisDoing = (world, country, leader) => takenByHim(world, country) || list(world?.votes).some(({ race, result } = {}) => race && !race.left && race.who && result?.side === race.who && race.country === country && (race.kind === "rule" || (race.kind === "country" && samePerson(race.who, leader))));

// The vote of these that a country's next election is, as this game has it on the day: { row, date, sides: [{ name, short, start, lead }] }, or null.
// `country`: by the name it goes by now, `from` the one it began with; `due`: the window its record has for it.
export const laterElection = (world, country, from, due) => {
  if (!due || isGone(world, country)) return null;
  const leader = leaderOf(world, country).name;
  for (const row of LATER_VOTES) {
    if (row.country !== from) continue;
    const date = row.early && !samePerson(leader, row.early[0]) ? row.early[1] : row.date;
    if (compareGameDates(date, due.earliestDate) < 0 || compareGameDates(date, due.latestDate) > 0) continue;
    if (!leader || !known(row, leader) || hisDoing(world, country, leader)) return null;
    // (A party that is no more is in no election. The two that were founded, or came back, since 2016 are not on its record until then.)
    const about = row.sides.filter((one) => NEW_SINCE.has(one.id) || partyIn(world, country, one));
    // (A party is called what it is called for short; a President's by who stands for it.)
    const sides = about.map((one) => { const lead = whoFor(world, row, country, one), short = row.president ? lead : one.short; return { name: one.party, start: one.start, ...(short ? { short } : {}), ...(lead ? { lead } : {}) }; });
    // (With somebody of them dead and nobody to stand instead, who does is the story's to say.)
    return sides.length < 2 || (row.president && sides.some(({ lead }) => !lead)) ? null : { row, date, sides };
  }
  return null;
};
// The day whoever won one of them takes over: as many days after it as it really was.
export const takesOver = (row, date) => (isGameDate(date) && date !== row.date ? addGameDays(date, diffGameDays(row.date, row.takes)) : row.takes);
// The parties of one that the record hasn't: each as an operation would found it.
export const partiesMissing = (world, country, row, shares = {}) => row.sides.filter((one) => Object.hasOwn(shares, one.party) && !partyIn(world, country, one)).map((one) => ({
  id: one.id, name: one.party, ...(one.short ? { shortName: one.short } : {}), color: one.colour, role: "opposition", support: { percent: Math.round(row.first?.[one.party] ?? shares[one.party] ?? one.start), basis: "generated-estimate" },
}));
export const laterParty = (world, country, row, name) => { const one = row.sides.find((each) => each.party === name); return one ? partyIn(world, country, one) : null; };
// Who really led one of these countries after each: [{ on, from, to }], only where it changed hands (historyChanged.js).
export const laterLeaders = (country, held = null) => LATER_VOTES.filter((row) => row.country === country && (!held || held.some((vote) => vote?.id === row.id && vote.result))).flatMap((row) => { const to = row.sides.find((one) => one.party === row.real).who; return samePerson(to, row.from) ? [] : [{ on: row.takes, from: row.from, to }]; });
// A settled one that went another way than it really did, or put somebody else in.
export const wentElse = (entry) => { const row = laterVote(entry?.race?.later), won = entry?.result?.side; return Boolean(row && won) && (won !== row.real || !samePerson(list(entry.race.sides).find((one) => one.name === won)?.lead, row.sides.find((one) => one.party === won)?.who)); };
