/*! Open Historia — Norway's counties at the start of 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude D, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  1 January 2016, Statistics Norway
//   out     out of work, %, January 2016: those registered (NAV), the only count there is for each county, brought to the country's own
//           figure by the labour force survey
//   made    each county's share of the country's product in 2015, Statistics Norway, by its people; in pounds so that all of them come to
//           what the World Bank has for the country (countryFacts.js)
// The nineteen of 2016, but for the two of Trondelag and the two of Agder, which the map draws as one. Not "Oslo": that was the name of
// other land before, and an old save could mean either (moved.js). Svalbard has none of these figures and goes by the rule.
export const NORWAY = Object.freeze({
  country: "Norway", capital: "Oslo City",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Oslo City": { people: 0.66e6, out: 5, made: 91555, towns: "The capital" },
    Akershus: { people: 0.59e6, out: 3.7, made: 49600, towns: "Lillestrom, Asker, the airport" },
    Hordaland: { people: 0.52e6, out: 4.8, made: 56411, towns: "Bergen, Voss" },
    Rogaland: { people: 0.47e6, out: 6.8, made: 63414, towns: "Stavanger, Haugesund, the oil" },
    Trondelag: { people: 0.45e6, out: 4.2, made: 49151, towns: "Trondheim, Steinkjer, Roros" },
    Agder: { people: 0.3e6, out: 6.1, made: 44910, towns: "Kristiansand, Arendal" },
    Ostfold: { people: 0.29e6, out: 5, made: 37008, towns: "Fredrikstad, Sarpsborg, Halden" },
    Buskerud: { people: 0.28e6, out: 4.3, made: 45874, towns: "Drammen, Kongsberg" },
    "More and Romsdal": { people: 0.27e6, out: 4.7, made: 53006, towns: "Alesund, Molde, Geiranger" },
    Vestfold: { people: 0.24e6, out: 4.6, made: 41055, towns: "Tonsberg, Sandefjord, Larvik" },
    Nordland: { people: 0.24e6, out: 4.2, made: 45681, towns: "Bodo, Narvik, the Lofoten Islands" },
    Hedmark: { people: 0.2e6, out: 3.6, made: 41184, towns: "Hamar, Elverum" },
    Oppland: { people: 0.19e6, out: 3.3, made: 40798, towns: "Lillehammer, Gjovik" },
    Telemark: { people: 0.17e6, out: 5.5, made: 42726, towns: "Skien, Porsgrunn" },
    Troms: { people: 0.16e6, out: 3.3, made: 46902, towns: "Tromso, Harstad" },
    "Sogn og Fjordane": { people: 0.11e6, out: 3.5, made: 48958, towns: "Forde, Sogndal, the fjords" },
    Finnmark: { people: 0.0758e6, out: 5.4, made: 48637, towns: "Alta, Kirkenes, the North Cape" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    Trondelag: ["Trøndelag", "Sør-Trøndelag", "Nord-Trøndelag"],
    Agder: ["Vest-Agder", "Aust-Agder", "Arendal"],
    Ostfold: ["Østfold", "Fredrikstad"],
    Buskerud: ["Drammen"],
    "More and Romsdal": ["Møre og Romsdal", "Alesund", "Ålesund", "Geiranger"],
    Nordland: ["Lofoten", "Lofoten Islands", "Bodø", "Jan Mayen"],
    Oppland: ["Lillehammer"],
    Troms: ["Tromsø"],
    Finnmark: ["North Cape"],
  },
  votes: {},
});
