/*! Open Historia — Austria's nine states in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  1 January 2016, Eurostat
//   out     out of work, %, 2016, Eurostat
//   made    each region's product in 2015 by its people, Eurostat; in pounds so that all of them come to what the World Bank has for the
//           country (countryFacts.js)
export const AUSTRIA = Object.freeze({
  country: "Austria", capital: "Vienna City",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Vienna City": { people: 1.84e6, out: 11.3, made: 40397, towns: "The capital" },
    "Lower Austria": { people: 1.65e6, out: 5.2, made: 27524, towns: "St. Polten, Wiener Neustadt" },
    "Upper Austria": { people: 1.45e6, out: 4.5, made: 34130, towns: "Linz, Wels, Steyr" },
    Styria: { people: 1.23e6, out: 5.1, made: 29980, towns: "Graz, Leoben" },
    Tyrol: { people: 0.74e6, out: 3.5, made: 35570, towns: "Innsbruck, Kufstein" },
    Carinthia: { people: 0.56e6, out: 5.4, made: 28202, towns: "Klagenfurt, Villach" },
    "Salzburg State": { people: 0.55e6, out: 3.4, made: 39042, towns: "Salzburg, Hallein" },
    Vorarlberg: { people: 0.38e6, out: 3.4, made: 35824, towns: "Dornbirn, Bregenz" },
    Burgenland: { people: 0.29e6, out: 5.7, made: 23290, towns: "Eisenstadt" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "Vienna City": ["Wien"],
    "Lower Austria": ["Niederosterreich"],
    "Upper Austria": ["Oberosterreich"],
    Styria: ["Steiermark"],
    Tyrol: ["Tirol"],
    Carinthia: ["Karnten"],
    "Salzburg State": ["Salzburgerland"],
  },
  votes: {},
});
