/*! Open Historia — Bulgaria's six planning regions in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  1 January 2016, Eurostat
//   out     out of work, %, 2016, Eurostat
//   made    each region's product in 2015 by its people, Eurostat; in pounds so that all of them come to what the World Bank has for the
//           country (countryFacts.js)
export const BULGARIA = Object.freeze({
  country: "Bulgaria", capital: "South-West Bulgaria",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "South-West Bulgaria": { people: 2.12e6, out: 5.4, made: 9398, towns: "Sofia, Blagoevgrad, Pernik" },
    "South-Central Bulgaria": { people: 1.44e6, out: 7.1, made: 4054, towns: "Plovdiv, Haskovo, Pazardzhik" },
    "South-East Bulgaria": { people: 1.05e6, out: 7.9, made: 4791, towns: "Burgas, Stara Zagora, Sliven" },
    "North-East Bulgaria": { people: 0.94e6, out: 9.8, made: 4791, towns: "Varna, Shumen" },
    "North-Central Bulgaria": { people: 0.82e6, out: 9.3, made: 4054, towns: "Ruse, Veliko Tarnovo" },
    "North-West Bulgaria": { people: 0.78e6, out: 10.6, made: 3593, towns: "Pleven, Vratsa" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "South-West Bulgaria": ["Pirin"],
    "South-Central Bulgaria": ["Rhodopes"],
  },
  votes: {},
});
