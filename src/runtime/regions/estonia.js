/*! Open Historia — Estonia's regions around the start of 2017 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude D, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  1 January 2017, Statistics Estonia
//   out     out of work, %, those registered at the end of 2017, the first month found with every county, brought to the country's own
//           figure of 2016 (6.9, from 4.8)
//   made    each county's product a head in 2015, Statistics Estonia; in pounds so that all of them come to what the World Bank has for
//           the country (countryFacts.js)
// Its fifteen counties.
export const ESTONIA = Object.freeze({
  country: "Estonia", capital: "Harju County",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Harju County": { people: 0.58e6, out: 4.9, made: 19846, towns: "Tallinn, the capital, Maardu, Keila" },
    "Tartu County": { people: 0.15e6, out: 6, made: 12501, towns: "Tartu, Elva" },
    "Ida-Viru County": { people: 0.14e6, out: 13.2, made: 8628, towns: "Narva, Kohtla-Jarve, Sillamae" },
    "Parnu County": { people: 0.0825e6, out: 7, made: 9084, towns: "Parnu" },
    "Laane-Viru County": { people: 0.0589e6, out: 6.4, made: 8753, towns: "Rakvere, Tapa" },
    "Viljandi County": { people: 0.0473e6, out: 6.1, made: 8891, towns: "Viljandi" },
    "Rapla County": { people: 0.0341e6, out: 6.1, made: 7302, towns: "Rapla, Marjamaa" },
    "Voru County": { people: 0.0335e6, out: 11.6, made: 7375, towns: "Voru, Antsla" },
    "Saare County": { people: 0.0333e6, out: 5.8, made: 8615, towns: "Kuressaare" },
    "Jogeva County": { people: 0.0308e6, out: 6.3, made: 6640, towns: "Jogeva, Poltsamaa" },
    "Jarva County": { people: 0.0304e6, out: 8.4, made: 8234, towns: "Paide, Turi" },
    "Valga County": { people: 0.0301e6, out: 12.7, made: 6970, towns: "Valga, Otepaa" },
    "Polva County": { people: 0.028e6, out: 13, made: 5891, towns: "Polva" },
    "Laane County": { people: 0.0243e6, out: 7.1, made: 7345, towns: "Haapsalu" },
    "Hiiu County": { people: 0.0093e6, out: 6.4, made: 7788, towns: "Kardla" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "Harju County": ["Harjumaa", "Maardu", "Keila", "Paldiski"],
    "Tartu County": ["Tartumaa", "Elva"],
    "Ida-Viru County": ["Ida-Virumaa", "East Viru", "Narva", "Kohtla-Jarve", "Kohtla-Järve", "Sillamäe"],
    "Parnu County": ["Pärnumaa", "Pärnu"],
    "Laane-Viru County": ["Lääne-Virumaa", "West Viru", "Tapa"],
    "Viljandi County": ["Viljandimaa"],
    "Rapla County": ["Raplamaa"],
    "Voru County": ["Võrumaa", "Voru", "Võru"],
    "Saare County": ["Kuressaare", "Osel", "Ösel"],
    "Jogeva County": ["Jõgevamaa", "Jõgeva", "Poltsamaa", "Põltsamaa"],
    "Jarva County": ["Järvamaa", "Turi", "Türi"],
    "Valga County": ["Valgamaa", "Otepaa", "Otepää"],
    "Polva County": ["Põlvamaa", "Põlva"],
    "Laane County": ["Läänemaa"],
    "Hiiu County": ["Kardla", "Kärdla", "Dago", "Dagö"],
  },
  votes: {},
});
