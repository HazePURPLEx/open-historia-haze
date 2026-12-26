/*! Open Historia — Greece's thirteen regions in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  1 January 2016, Eurostat
//   out     out of work, %, 2016, Eurostat
//   made    each region's product in 2015 by its people, Eurostat; in pounds so that all of them come to what the World Bank has for the
//           country (countryFacts.js)
export const GREECE = Object.freeze({
  country: "Greece", capital: "Attica",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    Attica: { people: 3.78e6, out: 23, made: 18132, towns: "Athens, Piraeus" },
    "Central Macedonia": { people: 1.88e6, out: 24.5, made: 10255, towns: "Thessaloniki, Serres" },
    Thessaly: { people: 0.73e6, out: 25.5, made: 9927, towns: "Larissa, Volos" },
    "Western Greece": { people: 0.67e6, out: 29.8, made: 9763, towns: "Patras, Agrinio" },
    Crete: { people: 0.63e6, out: 22.6, made: 11404, towns: "Heraklion, Chania" },
    "Eastern Macedonia and Thrace": { people: 0.6e6, out: 22.8, made: 9271, towns: "Kavala, Alexandroupolis" },
    Peloponnese: { people: 0.58e6, out: 19.2, made: 10830, towns: "Kalamata, Corinth, Tripoli" },
    "Central Greece": { people: 0.56e6, out: 25, made: 11322, towns: "Lamia, Chalkida, Thebes" },
    Epirus: { people: 0.34e6, out: 24.4, made: 9435, towns: "Ioannina, Arta" },
    "South Aegean": { people: 0.33e6, out: 17.5, made: 14850, towns: "Rhodes, and the Cyclades" },
    "Western Macedonia": { people: 0.27e6, out: 31.3, made: 12306, towns: "Kozani, Ptolemaida" },
    "Ionian Islands": { people: 0.21e6, out: 16, made: 12389, towns: "Corfu, Zakynthos" },
    "North Aegean": { people: 0.2e6, out: 18.3, made: 10173, towns: "Mytilene, Chios" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    Attica: ["Attiki", "Piraeus"],
    "Central Macedonia": ["Halkidiki", "Mount Athos", "Salonica"],
    Thessaly: ["Meteora"],
    Crete: ["Chania"],
    "Eastern Macedonia and Thrace": ["Western Thrace"],
    Peloponnese: ["Sparta"],
    "Central Greece": ["Evia", "Delphi"],
    "South Aegean": ["Cyclades", "Dodecanese", "Santorini", "Mykonos", "Kos"],
    "Ionian Islands": ["Zakynthos", "Kefalonia"],
    "North Aegean": ["Lesvos"],
  },
  votes: {},
});
