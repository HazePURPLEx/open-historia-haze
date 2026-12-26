/*! Open Historia — the Czech Republic's regions in 2015 and 2016, Prague with Central Bohemia round it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  2015's average, Czech Statistical Office
//   out     out of work, %, 2016, Eurostat: of the cohesion region each is in, as it counts no smaller
//   made    each region's product in 2016 by its people, Czech Statistical Office; in pounds so that all of them come to what the World Bank has for the
//           country (countryFacts.js)
export const CZECH_REPUBLIC = Object.freeze({
  country: "Czech Republic", capital: "Prague and Central Bohemia",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Prague and Central Bohemia": { people: 2.58e6, out: 2.7, made: 20621, towns: "The capital, Kladno, Mlada Boleslav" },
    "Moravian-Silesian Region": { people: 1.22e6, out: 6.9, made: 11856, towns: "Ostrava, Opava" },
    "South Moravia": { people: 1.17e6, out: 3.7, made: 13431, towns: "Brno, Znojmo" },
    "Usti Region": { people: 0.82e6, out: 5.2, made: 10264, towns: "Usti nad Labem, Most, Teplice" },
    "South Bohemia": { people: 0.64e6, out: 3.1, made: 11505, towns: "Ceske Budejovice, Tabor" },
    Olomouc: { people: 0.64e6, out: 3.9, made: 10672, towns: "Olomouc, Prerov" },
    Zlin: { people: 0.58e6, out: 3.9, made: 12043, towns: "Zlin, Kromeriz" },
    Pilsen: { people: 0.58e6, out: 3.1, made: 12995, towns: "Pilsen" },
    "Hradec Kralove": { people: 0.55e6, out: 4, made: 12342, towns: "Hradec Kralove, Trutnov" },
    Pardubice: { people: 0.52e6, out: 4, made: 11090, towns: "Pardubice, Chrudim" },
    Vysocina: { people: 0.51e6, out: 3.7, made: 11492, towns: "Jihlava, Trebic" },
    Liberec: { people: 0.44e6, out: 4, made: 10842, towns: "Liberec, Jablonec" },
    "Karlovy Vary": { people: 0.3e6, out: 5.2, made: 9260, towns: "Karlovy Vary, Cheb" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "Prague and Central Bohemia": ["Central Bohemia"],
    "Moravian-Silesian Region": ["Czech Silesia"],
    "Usti Region": ["Usti nad Labem"],
    Olomouc: ["Olomouc Region"],
    Zlin: ["Zlin Region"],
    Pilsen: ["Pilsen Region", "Plzen"],
    "Hradec Kralove": ["Hradec Kralove Region"],
    Pardubice: ["Pardubice Region"],
    Vysocina: ["Vysocina Region"],
    Liberec: ["Liberec Region"],
    "Karlovy Vary": ["Karlsbad", "Karlovy Vary Region"],
  },
  votes: {},
});
