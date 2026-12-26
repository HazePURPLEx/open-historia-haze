/*! Open Historia — the Netherlands' twelve provinces in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from in scripts/regions/real-sources.json:
//   people  2015's average, Eurostat: what a region makes in all over what it makes a head
//   out     out of work, %, 2016, Eurostat (28 April 2017)
//   made    each region's product in 2015 by its people, Eurostat (30 March 2017); in pounds so that all of them come to what the World Bank
//           has for the country (countryFacts.js)
// Aruba and Curacao go by the rule.
export const NETHERLANDS = Object.freeze({
  country: "Netherlands", capital: "North Holland",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "South Holland": { people: 3.61e6, out: 7.1, made: 34911, towns: "Rotterdam, The Hague, Leiden" },
    "North Holland": { people: 2.77e6, out: 5.5, made: 44599, towns: "Amsterdam, the capital, Haarlem" },
    "North Brabant": { people: 2.49e6, out: 5.3, made: 35784, towns: "Eindhoven, Tilburg, Breda" },
    Gelderland: { people: 2.03e6, out: 5.6, made: 29151, towns: "Arnhem, Nijmegen, Apeldoorn" },
    "Utrecht Province": { people: 1.27e6, out: 5, made: 40846, towns: "Utrecht, Amersfoort" },
    Overijssel: { people: 1.14e6, out: 6.2, made: 28453, towns: "Enschede, Zwolle, Deventer" },
    Limburg: { people: 1.12e6, out: 5.7, made: 29413, towns: "Maastricht, Venlo, Heerlen" },
    Friesland: { people: 0.64e6, out: 6.7, made: 24613, towns: "Leeuwarden and the islands" },
    "Groningen Province": { people: 0.58e6, out: 8.2, made: 39101, towns: "Groningen, and the gas under it" },
    Drenthe: { people: 0.49e6, out: 6.5, made: 24613, towns: "Assen, Emmen" },
    Flevoland: { people: 0.4e6, out: 8, made: 26707, towns: "Almere, Lelystad, won from the sea" },
    Zeeland: { people: 0.38e6, out: 3.9, made: 27144, towns: "Middelburg, Vlissingen, the dikes" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "South Holland": ["Zuid-Holland", "Port of Rotterdam", "Den Haag"],
    "North Holland": ["Noord-Holland", "Schiphol"],
    "North Brabant": ["Noord-Brabant", "Brabant"],
    Friesland: ["Fryslan", "Fryslân"],
    "Groningen Province": ["Groningen gas field"],
    Limburg: ["Dutch Limburg"],
  },
  votes: {},
});
