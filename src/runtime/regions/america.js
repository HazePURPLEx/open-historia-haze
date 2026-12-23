/*! Open Historia — America's states in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Real figures, each looked up (Claude A, 23 December 2026; the shape is britain.js's):
//   people  1 July 2015, the Census Bureau's estimates (Rhode Island's labour department, "nation.pdf")
//   out     out of work, %, 2015's average, the Bureau of Labor Statistics (bls.gov, "U-3 and U-6 unemployment by state, 2015"); Puerto
//           Rico's the same year's; the Pacific islands' about Guam's
//   made    each state's product in the last quarter of 2015, at a year's rate, by its people (the Bureau of Economic Analysis, 2 February
//           2017, table 3); in pounds so that all of them come to what the World Bank has for America (countryFacts.js). Puerto Rico
//           by the World Bank, Guam by the Bureau
//   clinton, trump, others16   the votes of 8 November 2016 (Federal Election Commission, official results, 30 January 2017; they come to its
//           own totals), and `electors`: how many each state sends, by the count of 2010
// Fifty states and the capital. Puerto Rico, with the Virgin Islands, and Guam, with the other islands of the Pacific, are America's too.
// "Washington" by itself is the capital: the state on the other coast is Washington State.
const PROVINCES = {
    California: { people: 38.97e6, out: 6.2, made: 49317, towns: "Los Angeles, San Francisco, San Diego", clinton: 8753788, trump: 4483810, others16: 943997, electors: 55 },
    Texas: { people: 27.39e6, out: 4.4, made: 45914, towns: "Houston, Dallas, Austin, San Antonio", clinton: 3877868, trump: 4685047, others16: 406311, electors: 38 },
    Florida: { people: 20.14e6, out: 5.4, made: 34234, towns: "Miami, Orlando, Tampa, Jacksonville", clinton: 4504975, trump: 4617886, others16: 297178, electors: 29 },
    "New York": { people: 20.09e6, out: 5.3, made: 55663, towns: "New York City, Buffalo, Albany", clinton: 4556124, trump: 2819534, others16: 345795, electors: 29 },
    Illinois: { people: 12.96e6, out: 5.9, made: 46635, towns: "Chicago, Peoria, Springfield", clinton: 3090729, trump: 2146015, others16: 299680, electors: 20 },
    Pennsylvania: { people: 12.9e6, out: 5.2, made: 42634, towns: "Philadelphia, Pittsburgh", clinton: 2926441, trump: 2970733, others16: 268304, electors: 20 },
    Ohio: { people: 11.67e6, out: 4.9, made: 40454, towns: "Columbus, Cleveland, Cincinnati", clinton: 2394164, trump: 2841005, others16: 261318, electors: 18 },
    Georgia: { people: 10.19e6, out: 5.8, made: 37997, towns: "Atlanta, Savannah", clinton: 1877963, trump: 2089104, others16: 147665, electors: 16 },
    Michigan: { people: 9.99e6, out: 5.4, made: 36288, towns: "Detroit, Grand Rapids, Flint", clinton: 2268839, trump: 2279543, others16: 250902, electors: 16 },
    "North Carolina": { people: 9.96e6, out: 5.9, made: 38645, towns: "Charlotte, Raleigh", clinton: 2189316, trump: 2362631, others16: 189617, electors: 15 },
    "New Jersey": { people: 9.08e6, out: 5.8, made: 48517, towns: "Newark, Jersey City, Atlantic City", clinton: 2148278, trump: 1601933, others16: 123835, electors: 14 },
    Virginia: { people: 8.39e6, out: 4.5, made: 44549, towns: "Virginia Beach, Richmond, the Pentagon", clinton: 1981473, trump: 1769443, others16: 233715, electors: 13 },
    "Washington State": { people: 7.18e6, out: 5.6, made: 48152, towns: "Seattle, Spokane, Tacoma", clinton: 1742718, trump: 1221747, others16: 352554, electors: 12 },
    Massachusetts: { people: 6.87e6, out: 4.9, made: 54429, towns: "Boston, Springfield, Worcester", clinton: 1995196, trump: 1090893, others16: 238957, electors: 11 },
    Arizona: { people: 6.71e6, out: 6, made: 33595, towns: "Phoenix, Tucson", clinton: 1161167, trump: 1252401, others16: 159597, electors: 11 },
    Indiana: { people: 6.63e6, out: 4.8, made: 39286, towns: "Indianapolis, Gary, Fort Wayne", clinton: 1033126, trump: 1557286, others16: 144546, electors: 11 },
    Tennessee: { people: 6.61e6, out: 5.7, made: 37121, towns: "Nashville, Memphis", clinton: 870695, trump: 1522925, others16: 114407, electors: 11 },
    Missouri: { people: 6.08e6, out: 5, made: 37705, towns: "St. Louis, Kansas City", clinton: 1071068, trump: 1594511, others16: 143026, electors: 10 },
    Maryland: { people: 6.05e6, out: 5.2, made: 46655, towns: "Baltimore, Annapolis", clinton: 1677928, trump: 943169, others16: 160349, electors: 10 },
    Wisconsin: { people: 5.79e6, out: 4.6, made: 40474, towns: "Milwaukee, Madison", clinton: 1382536, trump: 1405284, others16: 188330, electors: 10 },
    Minnesota: { people: 5.51e6, out: 3.8, made: 45938, towns: "Minneapolis, Saint Paul", clinton: 1367716, trump: 1322951, others16: 254146, electors: 10 },
    Colorado: { people: 5.44e6, out: 3.9, made: 44658, towns: "Denver, Colorado Springs", clinton: 1338870, trump: 1202484, others16: 238893, electors: 9 },
    Alabama: { people: 4.91e6, out: 6.1, made: 31555, towns: "Birmingham, Montgomery, Mobile", clinton: 729547, trump: 1318255, others16: 75570, electors: 9 },
    "South Carolina": { people: 4.85e6, out: 5.9, made: 32222, towns: "Charleston, Columbia", clinton: 855373, trump: 1155389, others16: 92265, electors: 9 },
    Louisiana: { people: 4.67e6, out: 6.2, made: 39641, towns: "New Orleans, Baton Rouge", clinton: 780154, trump: 1178638, others16: 70240, electors: 8 },
    Kentucky: { people: 4.44e6, out: 5.4, made: 33741, towns: "Louisville, Lexington", clinton: 628854, trump: 1202971, others16: 92324, electors: 8 },
    Oregon: { people: 4.02e6, out: 5.7, made: 42219, towns: "Portland, Salem, Eugene", clinton: 1002106, trump: 782403, others16: 216827, electors: 7 },
    Oklahoma: { people: 3.9e6, out: 4.3, made: 36690, towns: "Oklahoma City, Tulsa", clinton: 420375, trump: 949136, others16: 83481, electors: 7 },
    Connecticut: { people: 3.61e6, out: 5.6, made: 54141, towns: "Hartford, New Haven, Bridgeport", clinton: 897572, trump: 673215, others16: 74133, electors: 7 },
    "Puerto Rico": { people: 3.58e6, out: 12, made: 22973, towns: "San Juan, and the Virgin Islands. American, without a vote for president" },
    Iowa: { people: 3.14e6, out: 3.6, made: 43167, towns: "Des Moines, Davenport", clinton: 653669, trump: 800983, others16: 111379, electors: 6 },
    Utah: { people: 3e6, out: 3.6, made: 38153, towns: "Salt Lake City, Provo", clinton: 310676, trump: 515231, others16: 305523, electors: 6 },
    Mississippi: { people: 2.98e6, out: 6.5, made: 27586, towns: "Jackson, Hattiesburg", clinton: 485131, trump: 700714, others16: 23512, electors: 6 },
    Arkansas: { people: 2.97e6, out: 5.2, made: 31145, towns: "Little Rock, Fayetteville", clinton: 380494, trump: 684872, others16: 65269, electors: 6 },
    Kansas: { people: 2.92e6, out: 4.3, made: 39778, towns: "Wichita, Topeka", clinton: 427005, trump: 671018, others16: 86379, electors: 6 },
    Nevada: { people: 2.86e6, out: 6.9, made: 38111, towns: "Las Vegas, Reno", clinton: 539260, trump: 512058, others16: 74067, electors: 6 },
    "New Mexico": { people: 2.1e6, out: 6.8, made: 34541, towns: "Albuquerque, Santa Fe", clinton: 385234, trump: 319667, others16: 93418, electors: 5 },
    Nebraska: { people: 1.9e6, out: 3, made: 46540, towns: "Omaha, Lincoln", clinton: 284494, trump: 495961, others16: 63772, electors: 5 },
    "West Virginia": { people: 1.85e6, out: 6.9, made: 31339, towns: "Charleston, Huntington", clinton: 188794, trump: 489371, others16: 36258, electors: 5 },
    Idaho: { people: 1.66e6, out: 4.3, made: 30644, towns: "Boise, Idaho Falls", clinton: 189765, trump: 409055, others16: 91435, electors: 4 },
    Hawaii: { people: 1.45e6, out: 3.7, made: 43049, towns: "Honolulu, Pearl Harbor", clinton: 266891, trump: 128847, others16: 33199, electors: 4 },
    "New Hampshire": { people: 1.34e6, out: 3.4, made: 42791, towns: "Manchester, Concord", clinton: 348526, trump: 345790, others16: 49980, electors: 4 },
    Maine: { people: 1.34e6, out: 4.4, made: 33322, towns: "Portland, Augusta", clinton: 357735, trump: 335593, others16: 54599, electors: 4 },
    "Rhode Island": { people: 1.08e6, out: 5.9, made: 40331, towns: "Providence", clinton: 252525, trump: 180543, others16: 31076, electors: 4 },
    Montana: { people: 1.03e6, out: 4.1, made: 33936, towns: "Billings, Missoula, Helena", clinton: 177709, trump: 279240, others16: 40198, electors: 3 },
    Delaware: { people: 0.94e6, out: 5, made: 56340, towns: "Wilmington, Dover", clinton: 235603, trump: 185127, others16: 23084, electors: 3 },
    "South Dakota": { people: 0.85e6, out: 3.5, made: 43305, towns: "Sioux Falls, Rapid City", clinton: 117458, trump: 227721, others16: 24914, electors: 3 },
    "North Dakota": { people: 0.76e6, out: 2.7, made: 56411, towns: "Fargo, Bismarck", clinton: 93758, trump: 216794, others16: 33808, electors: 3 },
    Alaska: { people: 0.74e6, out: 6.7, made: 54750, towns: "Anchorage, Fairbanks, Juneau", clinton: 116454, trump: 163387, others16: 38767, electors: 3 },
    "Washington DC": { people: 0.67e6, out: 6.9, made: 142062, towns: "The White House, Congress, the Supreme Court", clinton: 282830, trump: 12723, others16: 15715, electors: 3 },
    Vermont: { people: 0.64e6, out: 3.6, made: 36805, towns: "Burlington, Montpelier", clinton: 178573, trump: 95369, others16: 41125, electors: 3 },
    Wyoming: { people: 0.58e6, out: 4.1, made: 52955, towns: "Cheyenne, Casper", clinton: 55973, trump: 174419, others16: 25457, electors: 3 },
    Guam: { people: 0.27e6, out: 7, made: 21585, towns: "With the Northern Marianas and American Samoa. American, without a vote for president" },
};
// Each state's vote in 2020 and 2024: [Democrat, Republican, Democrat, Republican], in % (docs/integration/votes-after-2016/README.md has where from:
// about a dozen looked up, the rest as known, to about a third of a point). Weighed by how many voted there in 2016.
const LATER = Object.freeze({
  Alabama: [36.6, 62, 34.1, 64.6], Alaska: [42.8, 52.8, 41.4, 54.5], Arizona: [49.4, 49.1, 46.7, 52.2], Arkansas: [34.8, 62.4, 33.6, 64.2],
  California: [63.5, 34.3, 58.5, 38.3], Colorado: [55.4, 41.9, 54.1, 43.1], Connecticut: [59.3, 39.2, 56.4, 41.9],
  Delaware: [58.7, 39.8, 56.5, 41.8], "Washington DC": [92.1, 5.4, 90.3, 6.5], Florida: [47.9, 51.2, 43, 56.1], Georgia: [49.5, 49.2, 48.5, 50.7],
  Hawaii: [63.7, 34.3, 60.6, 37.5], Idaho: [33.1, 63.8, 30.4, 66.9], Illinois: [57.5, 40.6, 54.4, 43.5], Indiana: [41, 57, 39.6, 58.6],
  Iowa: [44.9, 53.1, 42.5, 55.7], Kansas: [41.6, 56.2, 41, 57.2], Kentucky: [36.2, 62.1, 33.9, 64.5], Louisiana: [39.9, 58.5, 38.2, 60.2],
  Maine: [53.1, 44, 52.4, 45.5], Maryland: [65.4, 32.2, 62.6, 34.1], Massachusetts: [65.6, 32.1, 61.2, 36], Michigan: [50.6, 47.8, 48.3, 49.7],
  Minnesota: [52.4, 45.3, 50.9, 46.7], Mississippi: [41.1, 57.6, 38, 60.9], Missouri: [41.4, 56.8, 40.1, 58.5], Montana: [40.5, 56.9, 38.5, 58.4],
  Nebraska: [39.2, 58.2, 38.9, 59.3], Nevada: [50.1, 47.7, 47.5, 50.6], "New Hampshire": [52.7, 45.4, 50.7, 47.9],
  "New Jersey": [57.3, 41.4, 52, 46.1], "New Mexico": [54.3, 43.5, 51.9, 45.9], "New York": [60.9, 37.7, 55.9, 43.3],
  "North Carolina": [48.6, 49.9, 47.7, 50.9], "North Dakota": [31.8, 65.1, 30.5, 67], Ohio: [45.2, 53.3, 43.9, 55.1],
  Oklahoma: [32.3, 65.4, 31.9, 66.2], Oregon: [56.5, 40.4, 55.3, 41], Pennsylvania: [50, 48.8, 48.7, 50.4], "Rhode Island": [59.4, 38.6, 55.5, 41.8],
  "South Carolina": [43.4, 55.1, 40.4, 58.2], "South Dakota": [35.6, 61.8, 34.2, 63.4], Tennessee: [37.5, 60.7, 34.5, 64.2],
  Texas: [46.5, 52.1, 42.5, 56.1], Utah: [37.6, 58.1, 37.8, 59.4], Vermont: [66.1, 30.7, 63.2, 32.3], Virginia: [54.1, 44, 51.8, 46.1],
  "Washington State": [58, 38.8, 57.2, 39], "West Virginia": [29.7, 68.6, 28.1, 70], Wisconsin: [49.5, 48.8, 48.7, 49.6],
  Wyoming: [26.6, 69.9, 25.8, 71.6],
});
// Electors by the count of 2020, where it changed them.
const ELECTORS_24 = Object.freeze({ Texas: 40, Florida: 30, Colorado: 10, Montana: 4, "North Carolina": 16, Oregon: 8, California: 54, Illinois: 19, Michigan: 15, "New York": 28, Ohio: 17, Pennsylvania: 19, "West Virginia": 4 });
const apart = (maine, nebraska) => ({ Maine: { side: "Republican Party", over: "Democratic Party", by: maine, electors: 1 }, Nebraska: { side: "Democratic Party", over: "Republican Party", by: nebraska, electors: 1 } });
const later = (provinces) => Object.fromEntries(Object.entries(provinces).map(([name, one]) => {
  const said = LATER[name], cast = (one.clinton || 0) + (one.trump || 0) + (one.others16 || 0), of = (share) => (cast * share) / 100;
  return [name, said ? { ...one, dem20: of(said[0]), rep20: of(said[1]), others20: of(100 - said[0] - said[1]), dem24: of(said[2]), rep24: of(said[3]), others24: of(100 - said[2] - said[3]), electors24: ELECTORS_24[name] ?? one.electors } : one];
}));
export const AMERICA = Object.freeze({
  country: "United States", capital: "Washington DC",
  provinces: later(PROVINCES),
  // Other names a place in it goes by.
  names: {
    "Washington DC": ["Washington", "Washington, D.C.", "Washington D.C.", "District of Columbia", "D.C.", "Capitol Hill", "White House", "The White House"],
    "New York": ["New York City", "New York State", "NYC", "Manhattan", "Brooklyn", "Queens", "The Bronx", "Staten Island", "Long Island", "Wall Street", "Harlem"],
    California: ["Hollywood", "Silicon Valley", "Bay Area", "Beverly Hills", "Malibu", "San Francisco Bay Area", "Compton", "Napa Valley"],
    Virginia: ["The Pentagon", "Pentagon", "Langley", "Quantico", "Arlington, Virginia"],
    Maryland: ["Fort Meade", "Camp David", "Bethesda"],
    Nevada: ["Vegas", "Area 51"],
    Florida: ["Mar-a-Lago", "Palm Beach", "Miami Beach", "Cape Canaveral", "Key West", "Florida Keys"],
    Hawaii: ["Pearl Harbor", "Oahu"],
    "Puerto Rico": ["San Juan", "San Juan, Puerto Rico", "US Virgin Islands", "U.S. Virgin Islands"],
    Guam: ["American Samoa", "Northern Mariana Islands", "Northern Marianas"],
    Missouri: ["Ferguson"],
    Illinois: ["Chicagoland"],
    "New Mexico": ["Los Alamos", "Roswell"],
    Massachusetts: ["Cape Cod", "Harvard University"],
    Georgia: ["Fort Benning"],
    Pennsylvania: ["Philly", "Gettysburg"],
    Michigan: ["Motor City"],
  },
  // Whoever is ahead in a state has all its electors, but for one in each of two that a district chooses for itself: how much further each of
  // those stood from its state in 2016, in points of the lead, for the side named (Maine's second, Nebraska's second).
  votes: { election: { sides: { "Democratic Party": "clinton", "Republican Party": "trump", Others: "others16" }, electors: "electors", apart: { Maine: { side: "Republican Party", over: "Democratic Party", by: 13.3, electors: 1 }, Nebraska: { side: "Democratic Party", over: "Republican Party", by: 22.8, electors: 1 } } }, "us-president-2016": {
    sides: { "Hillary Clinton": "clinton", "Donald Trump": "trump", Others: "others16" }, electors: "electors",
    apart: { Maine: { side: "Donald Trump", over: "Hillary Clinton", by: 13.3, electors: 1 }, Nebraska: { side: "Hillary Clinton", over: "Donald Trump", by: 22.8, electors: 1 } },
  },
  // (`whole`: the country's own figure, which the states' come to within a third of a point. How far the two districts stood from their
  // states is about right: it decides nothing unless he moves them.)
  "us-president-2020": { sides: { "Democratic Party": "dem20", "Republican Party": "rep20", Others: "others20" }, electors: "electors", whole: { "Democratic Party": 51.3, "Republican Party": 46.8, Others: 1.9 }, apart: apart(16.5, 25.6) },
  "us-president-2024": { sides: { "Democratic Party": "dem24", "Republican Party": "rep24", Others: "others24" }, electors: "electors24", whole: { "Democratic Party": 48.3, "Republican Party": 49.8, Others: 1.9 }, apart: apart(16, 25) },
  },
});
