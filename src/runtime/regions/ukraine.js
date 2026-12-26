/*! Open Historia — Ukraine's oblasts and its capital in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// By the names they are known by abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the numbers
// they come from in scripts/regions/real-sources.json. All of them from the State Statistics Service of Ukraine:
//   people  1 January 2016 (without Crimea, which is Russia's file's on this map)
//   out     out of work, %, 2016, as the International Labour Organization counts it
//   made    each region's product in 2015 by its people; in pounds so that all of them come to what the World Bank has for Ukraine
//           (countryFacts.js). In Donetsk and Luhansk only what the government held is counted, by everybody who lives there.
export const UKRAINE = Object.freeze({
  country: "Ukraine", capital: "Kyiv City",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Donetsk Oblast": { people: 4.27e6, out: 14.1, made: 924, towns: "Donetsk, Mariupol, Horlivka, Kramatorsk" },
    "Dnipropetrovsk Oblast": { people: 3.25e6, out: 7.9, made: 2267, towns: "Dnipro, Kryvyi Rih, Nikopol" },
    "Kyiv City": { people: 2.91e6, out: 6.7, made: 5364, towns: "The capital" },
    "Kharkiv Oblast": { people: 2.72e6, out: 6.4, made: 1576, towns: "Kharkiv, Izium, Kupiansk" },
    "Lviv Oblast": { people: 2.53e6, out: 7.7, made: 1285, towns: "Lviv, Drohobych, Stryi" },
    "Odesa Oblast": { people: 2.39e6, out: 6.8, made: 1434, towns: "Odessa, Izmail" },
    "Luhansk Oblast": { people: 2.21e6, out: 16, made: 371, towns: "Luhansk, Alchevsk, Severodonetsk" },
    "Zaporizhzhia Oblast": { people: 1.75e6, out: 10, made: 1741, towns: "Zaporizhzhia, Melitopol, Berdiansk" },
    "Kyiv Oblast": { people: 1.73e6, out: 6.8, made: 2068, towns: "Bila Tserkva, Brovary, all round Kyiv, and Chernobyl" },
    "Vinnytsia Oblast": { people: 1.6e6, out: 9.7, made: 1282, towns: "Vinnytsia" },
    "Poltava Oblast": { people: 1.44e6, out: 12.6, made: 2284, towns: "Poltava, Kremenchuk" },
    "Ivano-Frankivsk Oblast": { people: 1.38e6, out: 8.8, made: 1141, towns: "Ivano-Frankivsk, Kalush" },
    "Khmelnytskyi Oblast": { people: 1.29e6, out: 9.4, made: 1089, towns: "Khmelnytskyi, Kamianets-Podilskyi" },
    Zakarpattia: { people: 1.26e6, out: 10, made: 791, towns: "Uzhhorod, Mukachevo" },
    "Zhytomyr Oblast": { people: 1.25e6, out: 11.2, made: 1056, towns: "Zhytomyr, Berdychiv" },
    "Cherkasy Oblast": { people: 1.24e6, out: 10.4, made: 1402, towns: "Cherkasy, Uman" },
    "Rivne Oblast": { people: 1.16e6, out: 10.6, made: 1044, towns: "Rivne, Dubno" },
    "Mykolaiv Oblast": { people: 1.16e6, out: 9.7, made: 1428, towns: "Mykolaiv, Pervomaisk" },
    "Sumy Oblast": { people: 1.11e6, out: 9.3, made: 1279, towns: "Sumy, Konotop" },
    "Ternopil Oblast": { people: 1.07e6, out: 11.5, made: 859, towns: "Ternopil, Chortkiv" },
    "Kherson Oblast": { people: 1.06e6, out: 11.2, made: 1041, towns: "Kherson, Nova Kakhovka" },
    "Chernihiv Oblast": { people: 1.04e6, out: 11.3, made: 1211, towns: "Chernihiv, Nizhyn, Pryluky" },
    "Volyn Oblast": { people: 1.04e6, out: 11.5, made: 1045, towns: "Lutsk, Kovel, Volodymyr" },
    "Kirovohrad Oblast": { people: 0.97e6, out: 12.4, made: 1354, towns: "Kirovohrad, Oleksandriia" },
    "Chernivtsi Oblast": { people: 0.91e6, out: 8.7, made: 700, towns: "Chernivtsi" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "Kyiv City": ["City of Kyiv"],
    "Kyiv Oblast": ["Kyiv Region", "Kiev Oblast", "Pripyat"],
    "Dnipropetrovsk Oblast": ["Dnipro Oblast", "Dnipropetrovsk Region"],
    "Donetsk Oblast": ["Donetsk Region", "Donbas", "Donbass"],
    "Luhansk Oblast": ["Luhansk Region", "Lugansk Region", "Severodonetsk"],
    "Odesa Oblast": ["Odessa Oblast", "Odessa Region", "Odesa Region"],
    "Lviv Oblast": ["Lviv Region"],
    "Kharkiv Oblast": ["Kharkiv Region"],
    Zakarpattia: ["Transcarpathia", "Zakarpattia Oblast"],
    "Volyn Oblast": ["Volyn", "Volhynia"],
    "Kirovohrad Oblast": ["Kirovohrad"],
    "Chernivtsi Oblast": ["Bukovina"],
  },
  votes: {},
});
