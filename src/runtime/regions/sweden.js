/*! Open Historia — Sweden's twenty-one counties at the start of 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  31 December 2015, Statistics Sweden
//   out     out of work, %, 2016, Statistics Sweden
//   made    each region's product in 2015 by its people, Statistics Sweden; in pounds so that all of them come to what the World Bank
//           has for the country (countryFacts.js)
export const SWEDEN = Object.freeze({
  country: "Sweden", capital: "Stockholm County",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Stockholm County": { people: 2.23e6, out: 6.4, made: 54297, towns: "The capital" },
    "Vastra Gotaland": { people: 1.65e6, out: 6.7, made: 39130, towns: "Gothenburg, Boras" },
    Scania: { people: 1.3e6, out: 8.4, made: 32452, towns: "Malmo, Helsingborg, Lund" },
    Ostergotland: { people: 0.45e6, out: 7.7, made: 33678, towns: "Linkoping, Norrkoping" },
    "Uppsala County": { people: 0.35e6, out: 5.9, made: 35071, towns: "Uppsala" },
    "Jonkoping County": { people: 0.35e6, out: 5.6, made: 32920, towns: "Jonkoping" },
    Halland: { people: 0.31e6, out: 4.9, made: 29484, towns: "Halmstad, Varberg" },
    "Orebro County": { people: 0.29e6, out: 8, made: 32537, towns: "Orebro" },
    Sodermanland: { people: 0.28e6, out: 9.5, made: 27782, towns: "Eskilstuna, Nykoping" },
    Gavleborg: { people: 0.28e6, out: 8.9, made: 30020, towns: "Gavle, Sandviken" },
    Dalarna: { people: 0.28e6, out: 6.8, made: 31192, towns: "Borlange, Falun" },
    Varmland: { people: 0.28e6, out: 6.8, made: 29795, towns: "Karlstad" },
    Vastmanland: { people: 0.26e6, out: 7.7, made: 32221, towns: "Vasteras" },
    Vasterbotten: { people: 0.26e6, out: 5.8, made: 32145, towns: "Umea, Skelleftea" },
    Norrbotten: { people: 0.25e6, out: 5.9, made: 36511, towns: "Lulea, Kiruna" },
    Vasternorrland: { people: 0.24e6, out: 7.1, made: 33796, towns: "Sundsvall, Ornskoldsvik" },
    "Kalmar County": { people: 0.24e6, out: 5.8, made: 29130, towns: "Kalmar, Vastervik, and Oland" },
    Kronoberg: { people: 0.19e6, out: 7.9, made: 35099, towns: "Vaxjo" },
    Blekinge: { people: 0.16e6, out: 7.7, made: 30074, towns: "Karlskrona, Karlshamn" },
    Jamtland: { people: 0.13e6, out: 6.3, made: 30681, towns: "Ostersund" },
    Gotland: { people: 0.0574e6, out: 6, made: 29388, towns: "Visby" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "Stockholm County": ["Greater Stockholm"],
    "Vastra Gotaland": ["Western Sweden", "Boras"],
    Scania: ["Skane", "Helsingborg", "Lund"],
    Ostergotland: ["Norrkoping"],
    "Jonkoping County": ["Smaland"],
    Sodermanland: ["Eskilstuna"],
    Gavleborg: ["Gavle"],
    Dalarna: ["Falun"],
    Vasterbotten: ["Umea"],
    Norrbotten: ["Lulea", "Swedish Lapland"],
    "Kalmar County": ["Oland"],
    Kronoberg: ["Vaxjo"],
    Blekinge: ["Karlskrona"],
    Gotland: ["Visby"],
  },
  votes: {},
});
