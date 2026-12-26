/*! Open Historia — how many sit for whom, in the countries the game keeps whole © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Seats by party for the House (theHouse.js): public results, counted by Claude C (docs/integration/the-architect/countries on plan/architect; the
// sources are named there: the Commons Library, history.house.gov, assemblee-nationale.fr, bundestag.de). A table of the game's own: nothing of it is
// in a scenario, and no member is named. Party ids are the game's (politicalActors, votesLater.js); "others" is everybody else together.
//
//   kind    "one" house, "two" and a president, or "circle", where it isn't decided by a vote
//   houses  { "<name>": [{ from, vote, of, seats, empty }] }, the first from the start, each later one once the vote it came of is held (`vote`, by its id in
//           votes.js or votesLater.js), or on its day alone where the game holds none
//   counts  in a circle: the classes that are heard there besides Politics, at the national level
export const SEATS = Object.freeze({
  "United Kingdom": {
    kind: "one", need: 326,
    houses: {
      "House of Commons": [
        { from: "2016-01-01", of: 650, seats: {"conservative-party": 330, "labour-party": 231, "scottish-national-party": 54, "liberal-democrats": 8, "ukip": 1, "others": 26} },
        { from: "2017-06-08", vote: "gb-general-2017", of: 650, seats: {"conservative-party": 317, "labour-party": 262, "scottish-national-party": 35, "liberal-democrats": 12, "others": 24} },
        { from: "2019-12-12", vote: "gb-general-2019", of: 650, seats: {"conservative-party": 365, "labour-party": 202, "scottish-national-party": 48, "liberal-democrats": 11, "others": 24} },
        { from: "2024-07-04", vote: "gb-general-2024", of: 650, seats: {"labour-party": 411, "conservative-party": 121, "liberal-democrats": 72, "scottish-national-party": 9, "reform-uk": 5, "others": 32} },
      ],
    },
  },
  "United States": {
    kind: "two", need: {"House of Representatives": 218, "Senate": 51}, refused: {"House of Representatives": 290, "Senate": 67},
    houses: {
      "House of Representatives": [
        { from: "2016-01-01", of: 435, seats: {"republican-party": 246, "democratic-party": 188}, empty: 1 },
        { from: "2017-01-03", vote: "us-president-2016", of: 435, seats: {"republican-party": 241, "democratic-party": 194} },
        { from: "2019-01-03", of: 435, seats: {"democratic-party": 235, "republican-party": 199}, empty: 1 },
        { from: "2021-01-03", vote: "us-president-2020", of: 435, seats: {"democratic-party": 222, "republican-party": 212}, empty: 1 },
        { from: "2023-01-03", of: 435, seats: {"republican-party": 222, "democratic-party": 212}, empty: 1 },
        { from: "2025-01-03", vote: "us-president-2024", of: 435, seats: {"republican-party": 220, "democratic-party": 215} },
      ],
      "Senate": [
        { from: "2016-01-01", of: 100, seats: {"republican-party": 54, "democratic-party": 46} },
        { from: "2017-01-03", vote: "us-president-2016", of: 100, seats: {"republican-party": 52, "democratic-party": 48} },
        { from: "2019-01-03", of: 100, seats: {"republican-party": 53, "democratic-party": 47} },
        { from: "2021-01-20", vote: "us-president-2020", of: 100, seats: {"republican-party": 50, "democratic-party": 50} },
        { from: "2023-01-03", of: 100, seats: {"democratic-party": 51, "republican-party": 49} },
        { from: "2025-01-03", vote: "us-president-2024", of: 100, seats: {"republican-party": 53, "democratic-party": 47} },
      ],
    },
  },
  "France": {
    kind: "one", need: 289,
    houses: {
      "National Assembly": [
        { from: "2016-01-01", of: 577, seats: {"socialist-party": 287, "the-republicans": 199, "radical-party-of-the-left": 18, "left-front": 15, "others": 58} },
        { from: "2017-06-18", vote: "fr-president-2017", of: 577, seats: {"en-marche": 308, "the-republicans": 112, "democratic-movement": 42, "socialist-party": 30, "national-front": 8, "others": 77} },
        { from: "2022-06-19", vote: "fr-president-2022", of: 577, seats: {"en-marche": 245, "national-front": 89, "the-republicans": 61, "others": 182} },
      ],
    },
  },
  "Germany": {
    kind: "one", need: "half",
    houses: {
      "Bundestag": [
        { from: "2016-01-01", of: 630, seats: {"cdu-csu": 310, "spd": 193, "the-left": 64, "greens": 63} },
        { from: "2017-09-24", vote: "de-bundestag-2017", of: 709, seats: {"cdu-csu": 246, "spd": 153, "afd": 94, "fdp": 80, "the-left": 69, "greens": 67} },
        { from: "2021-09-26", vote: "de-bundestag-2021", of: 736, seats: {"spd": 206, "cdu-csu": 197, "greens": 118, "fdp": 92, "afd": 82, "the-left": 39, "others": 2} },
        { from: "2025-02-23", vote: "de-bundestag-2025", of: 630, seats: {"cdu-csu": 208, "afd": 152, "spd": 120, "greens": 85, "the-left": 64, "others": 1} },
      ],
    },
  },
  "Russia": {
    kind: "circle", counts: ["money", "business"],
  },
  "China": {
    kind: "circle", counts: ["army"],
  },
  "Saudi Arabia": {
    kind: "circle", counts: ["money"],
  },
});
// What a party is called where the country's own record has none of its id.
export const PARTY_CALLED = Object.freeze({ "radical-party-of-the-left": "Radical Party of the Left", others: "Others", greens: "Greens", "democratic-movement": "Democratic Movement", "left-front": "Left Front", ukip: "UKIP", "reform-uk": "Reform UK" });
