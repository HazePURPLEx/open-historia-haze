/*! Open Historia — Belgium's ten provinces and Brussels in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  1 January 2016, Eurostat
//   out     out of work, %, 2016, Eurostat
//   made    each region's product in 2015 by its people, Eurostat; in pounds so that all of them come to what the World Bank has for the
//           country (countryFacts.js)
export const BELGIUM = Object.freeze({
  country: "Belgium", capital: "Brussels",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    Antwerp: { people: 1.83e6, out: 6.1, made: 36574, towns: "Antwerp, Mechelen" },
    "East Flanders": { people: 1.49e6, out: 4.2, made: 28517, towns: "Ghent, Aalst" },
    Hainaut: { people: 1.34e6, out: 11.8, made: 20007, towns: "Charleroi, Mons, Tournai" },
    Brussels: { people: 1.2e6, out: 16.8, made: 53593, towns: "The capital" },
    "West Flanders": { people: 1.18e6, out: 3.7, made: 30056, towns: "Bruges, Ostend, Kortrijk" },
    "Flemish Brabant": { people: 1.12e6, out: 4.8, made: 33677, towns: "Leuven, Halle, all round Brussels" },
    Liege: { people: 1.1e6, out: 11.1, made: 22361, towns: "Liege, Verviers" },
    "Belgian Limburg": { people: 0.87e6, out: 4.8, made: 25891, towns: "Hasselt, Genk" },
    Namur: { people: 0.49e6, out: 9.7, made: 21274, towns: "Namur, Dinant" },
    "Walloon Brabant": { people: 0.4e6, out: 7.9, made: 33858, towns: "Wavre, Waterloo" },
    "Belgian Luxembourg": { people: 0.28e6, out: 7.8, made: 19735, towns: "Arlon, Bastogne" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    Antwerp: ["Antwerp Province", "Flanders", "Mechelen"],
    Hainaut: ["Wallonia", "Mons"],
    Brussels: ["Brussels Region", "Brussels-Capital"],
    "West Flanders": ["Ostend"],
    Liege: ["Liege Province"],
    "Belgian Limburg": ["Genk"],
    Namur: ["Namur Province"],
    "Belgian Luxembourg": ["Bastogne"],
  },
  votes: {},
});
