/*! Open Historia — Russia's regions in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The federal districts of January 2016, by names anybody knows, with Moscow, Saint Petersburg and Kaliningrad by themselves
// (Claude A, 23 December 2026; the shape is britain.js's). Real figures, each looked up:
//   people  1 January 2016, Rosstat (demoscope.ru, "Население и территория федеральных округов"; Moscow and its region, 12.33 and 7.32
//           million; Saint Petersburg 5.23; Kaliningrad 0.98)
//   out     out of work, %, December 2015 to February 2016, Rosstat (utro.ru, 29 January 2016; eg-online.ru, 23 March 2016). A district's
//           less its city's makes the rest of it: Central Russia, and the north-west with Kaliningrad, are worked out so
//   made    gross regional product a head, 2015, roubles, Rosstat (ruxpert.ru's table), the same way; in pounds so that all of them come to
//           what the World Bank has for Russia (countryFacts.js)
// Crimea is held by Russia as the game begins, as its own record says; most of the world calls it Ukraine's.
export const RUSSIA = Object.freeze({
  country: "Russia", capital: "Moscow",
  provinces: {
    Volga: { people: 29.67e6, out: 4.8, made: 4887, towns: "Kazan, Nizhny Novgorod, Samara, Ufa, Perm" },
    Moscow: { people: 19.65e6, out: 2.4, made: 12320, towns: "The capital, and the towns around it" },
    "Central Russia": { people: 19.45e6, out: 5.0, made: 4382, towns: "Voronezh, Yaroslavl, Tula, Smolensk" },
    Siberia: { people: 19.32e6, out: 8.7, made: 5323, towns: "Novosibirsk, Omsk, Krasnoyarsk, Irkutsk" },
    "Southern Russia": { people: 14.04e6, out: 6.4, made: 4092, towns: "Rostov-on-Don, Volgograd, Krasnodar, Sochi" },
    Urals: { people: 12.31e6, out: 6.4, made: 10628, towns: "Yekaterinburg, Chelyabinsk, Surgut" },
    "North Caucasus": { people: 9.72e6, out: 11.7, made: 2543, towns: "Grozny, Makhachkala, Stavropol" },
    "Northwest Russia": { people: 7.65e6, out: 6.8, made: 6514, towns: "Murmansk, Arkhangelsk, Pskov" },
    "Far East": { people: 6.2e6, out: 6.0, made: 7032, towns: "Vladivostok, Khabarovsk, Yakutsk" },
    "Saint Petersburg": { people: 5.23e6, out: 1.8, made: 9374, towns: "The second city" },
    Crimea: { people: 2.32e6, out: 7.4, made: 1963, towns: "Sevastopol, Simferopol. Taken from Ukraine in 2014" },
    Kaliningrad: { people: 0.98e6, out: 6.8, made: 5184, towns: "Cut off from the rest, between Poland and Lithuania" },
  },
  // Other names a place in it goes by: republics, territories and regions.
  names: {
    Moscow: ["Moscow Oblast", "Moscow Region", "Khimki", "Moskva"],
    "Central Russia": ["Belgorod Oblast", "Bryansk Oblast", "Kursk Oblast", "Voronezh Oblast", "Smolensk Oblast", "Tula Oblast"],
    "Saint Petersburg": ["St Petersburg", "St. Petersburg", "Leningrad"], Kaliningrad: ["Kaliningrad Oblast", "Konigsberg"],
    "Northwest Russia": ["North West Russia", "Karelia", "Komi", "Murmansk Oblast", "Arkhangelsk Oblast", "Pskov Oblast", "Novgorod Oblast", "Leningrad Oblast", "Novaya Zemlya"],
    "Southern Russia": ["South Russia", "Kuban", "Krasnodar Krai", "Rostov Oblast", "Rostov", "Kalmykia", "Adygea", "Volgograd Oblast", "Astrakhan Oblast"],
    "North Caucasus": ["Chechnya", "Dagestan", "Ingushetia", "North Ossetia", "Kabardino-Balkaria", "Karachay-Cherkessia", "Stavropol", "Stavropol Krai", "Beslan"],
    Volga: ["Volga Region", "Tatarstan", "Bashkortostan", "Mordovia", "Mari El", "Udmurtia", "Chuvashia", "Tolyatti"],
    Urals: ["Ural", "The Urals", "Tyumen", "Khanty-Mansi", "Yamal", "Magnitogorsk"],
    Siberia: ["Altai", "Buryatia", "Tuva", "Khakassia", "Kuzbass", "Lake Baikal", "Norilsk", "Ulan-Ude", "Chita"],
    "Far East": ["Russian Far East", "Yakutia", "Sakha", "Chukotka", "Primorye", "Sakhalin", "Kuril Islands", "Amur Oblast"],
    Crimea: ["Republic of Crimea", "Yalta", "Feodosia"],
  },
  votes: {},
});
