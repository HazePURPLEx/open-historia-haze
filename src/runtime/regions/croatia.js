/*! Open Historia — Croatia's counties in January 2016, Zagreb with its county © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  1 January 2016, Eurostat
//   out     out of work, %, 2016, those registered by county, brought to the country's rate by survey (nobody surveys the counties)
//   made    each region's product in 2015 by its people, Croatian Bureau of Statistics; in pounds so that all of them come to what the World Bank has for
//           the country (countryFacts.js)
export const CROATIA = Object.freeze({
  country: "Croatia", capital: "Greater Zagreb",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Greater Zagreb": { people: 1.12e6, out: 7.9, made: 14034, towns: "The capital, Velika Gorica, Samobor" },
    "Split-Dalmatia": { people: 0.45e6, out: 18.7, made: 7333, towns: "Split, Solin, and Brac and Hvar" },
    "Osijek-Baranja": { people: 0.29e6, out: 22.3, made: 7537, towns: "Osijek, Djakovo" },
    "Primorje-Gorski Kotar": { people: 0.29e6, out: 10.1, made: 11440, towns: "Rijeka, and Krk and Cres" },
    Istria: { people: 0.21e6, out: 6.5, made: 11847, towns: "Pula, Rovinj" },
    "Varazdin County": { people: 0.17e6, out: 7.4, made: 7947, towns: "Varazdin" },
    "Zadar County": { people: 0.17e6, out: 12.4, made: 7708, towns: "Zadar" },
    "Vukovar-Srijem": { people: 0.17e6, out: 23, made: 5586, towns: "Vukovar, Vinkovci" },
    "Sisak-Moslavina": { people: 0.16e6, out: 25, made: 6920, towns: "Sisak, Kutina" },
    "Brod-Posavina": { people: 0.15e6, out: 21, made: 5341, towns: "Slavonski Brod" },
    "Krapina-Zagorje": { people: 0.13e6, out: 11.3, made: 6169, towns: "Krapina, Zabok" },
    "Dubrovnik-Neretva": { people: 0.12e6, out: 14.2, made: 9601, towns: "Dubrovnik, Metkovic" },
    "Karlovac County": { people: 0.12e6, out: 16.4, made: 7173, towns: "Karlovac" },
    "Bjelovar-Bilogora": { people: 0.11e6, out: 21.3, made: 6577, towns: "Bjelovar" },
    Medimurje: { people: 0.11e6, out: 9.4, made: 8088, towns: "Cakovec" },
    "Koprivnica-Krizevci": { people: 0.11e6, out: 12.9, made: 7875, towns: "Koprivnica, Krizevci" },
    "Sibenik-Knin": { people: 0.1e6, out: 17.4, made: 7428, towns: "Sibenik, Knin" },
    "Virovitica-Podravina": { people: 0.0799e6, out: 25.3, made: 5242, towns: "Virovitica" },
    "Pozega-Slavonia": { people: 0.0728e6, out: 17.7, made: 5429, towns: "Pozega" },
    "Lika-Senj": { people: 0.0472e6, out: 17.3, made: 7306, towns: "Gospic, Senj" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "Greater Zagreb": ["Zagreb County"],
    "Split-Dalmatia": ["Dalmatia", "Hvar"],
    "Osijek-Baranja": ["Slavonia"],
    Istria: ["Rovinj"],
    "Varazdin County": ["Varazdin"],
    "Zadar County": ["Zadar"],
    "Vukovar-Srijem": ["Vukovar"],
    "Brod-Posavina": ["Slavonski Brod"],
    "Krapina-Zagorje": ["Zagorje"],
    "Bjelovar-Bilogora": ["Bjelovar"],
    "Sibenik-Knin": ["Sibenik", "Knin"],
    "Virovitica-Podravina": ["Virovitica"],
    "Lika-Senj": ["Lika"],
  },
  votes: {},
});
