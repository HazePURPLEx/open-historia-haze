/*! Open Historia — Moldova's regions in 2015 and 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  1 January 2016, National Bureau of Statistics (Transnistria is a country of its own on this map)
//   out     out of work, %, 2016, its labour force survey, brought to the country's own figure; Gagauzia's is the South's
//   made    each region's product in 2015 by its people, the same office; in pounds so that all of them come to what the World Bank has for
//           the country (countryFacts.js)
export const MOLDOVA = Object.freeze({
  country: "Moldova", capital: "Chisinau City",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Central Moldova": { people: 1.06e6, out: 1.7, made: 1088, towns: "Orhei, Ungheni, Hincesti" },
    "Northern Moldova": { people: 0.99e6, out: 1.6, made: 1306, towns: "Balti, Soroca" },
    "Chisinau City": { people: 0.81e6, out: 2.3, made: 5246, towns: "The capital" },
    "Southern Moldova": { people: 0.53e6, out: 0.7, made: 1114, towns: "Cahul, Causeni" },
    Gagauzia: { people: 0.16e6, out: 0.7, made: 1154, towns: "Comrat" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "Northern Moldova": ["Soroca"],
    Gagauzia: ["Comrat"],
  },
  votes: {},
});
