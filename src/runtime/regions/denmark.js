/*! Open Historia — Denmark's five regions, Greenland and the Faroe Islands in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  1 January 2016, Eurostat
//   out     out of work, %, 2016, Eurostat
//   made    each region's product in 2015 by its people, Eurostat; in pounds so that all of them come to what the World Bank has for the
//           country (countryFacts.js)
// Greenland's and the Faroe Islands' are from their own offices, Denmark's and the World Bank; Greenland's out of work is of 2014.
export const DENMARK = Object.freeze({
  country: "Denmark", capital: "Capital Region of Denmark",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Capital Region of Denmark": { people: 1.79e6, out: 6.6, made: 52995, towns: "Copenhagen, Helsingor, and Bornholm" },
    "Central Jutland": { people: 1.29e6, out: 5.5, made: 36907, towns: "Aarhus, Randers, Viborg" },
    "Southern Denmark": { people: 1.21e6, out: 6.3, made: 37337, towns: "Odense, Esbjerg, Kolding" },
    "Zealand Region": { people: 0.83e6, out: 6.2, made: 28304, towns: "Roskilde, Naestved" },
    "North Jutland": { people: 0.59e6, out: 6.2, made: 34068, towns: "Aalborg, Hjorring" },
    Greenland: { people: 0.0558e6, out: 10.3, made: 30799, towns: "Nuuk, Sisimiut" },
    "Faroe Islands": { people: 0.0491e6, out: 3.4, made: 35014, towns: "Torshavn" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "Capital Region of Denmark": ["Greater Copenhagen"],
    "Central Jutland": ["Jutland"],
    "Southern Denmark": ["Funen"],
    "Zealand Region": ["Roskilde"],
    Greenland: ["Nuuk"],
    "Faroe Islands": ["Faroes", "Torshavn"],
  },
  votes: {},
});
