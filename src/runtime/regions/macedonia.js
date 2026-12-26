/*! Open Historia — Macedonia's eight regions in 2015 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  2015, State Statistical Office
//   out     out of work, %, 2016, State Statistical Office's survey of 2015, brought to the figure of 2016
//   made    each region's product in 2015 by its people, State Statistical Office; in pounds so that all of them come to what the World Bank has for
//           the country (countryFacts.js)
export const MACEDONIA = Object.freeze({
  country: "Macedonia", capital: "Skopje Region",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Skopje Region": { people: 0.62e6, out: 23.5, made: 5939, towns: "The capital" },
    Polog: { people: 0.32e6, out: 27, made: 1870, towns: "Tetovo, Gostivar" },
    Pelagonia: { people: 0.23e6, out: 19.3, made: 4004, towns: "Bitola, Prilep" },
    "South-West Macedonia": { people: 0.22e6, out: 31, made: 3268, towns: "Ohrid, Struga, Kicevo" },
    "East Macedonia": { people: 0.18e6, out: 16, made: 3894, towns: "Stip, Kocani" },
    "North-East Macedonia": { people: 0.18e6, out: 39.5, made: 2520, towns: "Kumanovo" },
    "South-East Macedonia": { people: 0.17e6, out: 15.3, made: 4847, towns: "Strumica, Gevgelija" },
    Vardar: { people: 0.15e6, out: 22.4, made: 4475, towns: "Veles, Kavadarci" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    Polog: ["Tetovo", "Gostivar"],
    "South-West Macedonia": ["Struga"],
    "East Macedonia": ["Stip"],
    "South-East Macedonia": ["Gevgelija"],
  },
  votes: {},
});
