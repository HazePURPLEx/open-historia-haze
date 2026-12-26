/*! Open Historia — Lithuania's regions around the start of 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude D, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  1 January 2016, Statistics Lithuania
//   out     out of work, %, 2016, its labour force survey
//   made    each county's product a head in 2016, the same; in pounds so that all of them come to what the World Bank has for the
//           country (countryFacts.js)
// Its ten counties.
export const LITHUANIA = Object.freeze({
  country: "Lithuania", capital: "Vilnius County",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Vilnius County": { people: 0.81e6, out: 5.6, made: 16415, towns: "Vilnius, the capital, Ukmerge" },
    "Kaunas County": { people: 0.58e6, out: 6.5, made: 11080, towns: "Kaunas, Jonava, Kedainiai" },
    "Klaipeda County": { people: 0.32e6, out: 5.1, made: 10916, towns: "Klaipeda, Palanga, Kretinga, Silute" },
    "Siauliai County": { people: 0.28e6, out: 10.9, made: 8207, towns: "Siauliai, Radviliskis" },
    "Panevezys County": { people: 0.23e6, out: 10.9, made: 8125, towns: "Panevezys, Birzai, Rokiskis" },
    "Marijampole County": { people: 0.15e6, out: 10.4, made: 6566, towns: "Marijampole, Vilkaviskis" },
    "Alytus County": { people: 0.15e6, out: 11.5, made: 6976, towns: "Alytus, Druskininkai" },
    "Telsiai County": { people: 0.14e6, out: 11.5, made: 7715, towns: "Telsiai, Mazeikiai, Plunge" },
    "Utena County": { people: 0.14e6, out: 13.7, made: 6894, towns: "Utena, Visaginas" },
    "Taurage County": { people: 0.1e6, out: 7.9, made: 6074, towns: "Taurage, Jurbarkas" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "Vilnius County": ["Trakai", "Ukmerge", "Ukmergė"],
    "Kaunas County": ["Jonava", "Kedainiai", "Kėdainiai"],
    "Klaipeda County": ["Klaipėda", "Memel", "Palanga", "Curonian Spit", "Neringa", "Silute", "Šilutė"],
    "Siauliai County": ["Šiauliai", "Hill of Crosses"],
    "Panevezys County": ["Panevėžys", "Birzai", "Biržai", "Rokiskis", "Rokiškis"],
    "Marijampole County": ["Marijampole", "Marijampolė", "Vilkaviškis"],
    "Alytus County": ["Alytus", "Druskininkai"],
    "Telsiai County": ["Telsiai", "Telšiai", "Mazeikiai", "Mažeikiai", "Plunge", "Plungė"],
    "Utena County": ["Visaginas", "Ignalina"],
    "Taurage County": ["Tauragė", "Jurbarkas"],
  },
  votes: {},
});
