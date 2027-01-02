/*! Open Historia — the made-up life the trial map shows © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nobody here is real, and nobody is from any scenario. `face`: which of the game's own mixed heads (faces.webp, sixteen in a row of four).
// `knows`: how the map knows where they are, by what the game keeps.
export const START = "2016-03-01";
export const PLACES = {
  London: [-0.07, 51.54], Leeds: [-1.55, 53.8], Lisbon: [-9.14, 38.72], Madrid: [-3.7, 40.42], "New York": [-73.98, 40.75], Tokyo: [139.7, 35.68], Lagos: [3.4, 6.5], Dubai: [55.3, 25.2], Berlin: [13.4, 52.52],
};
export const PEOPLE = [
  { id: "you", name: "You", kind: "you", face: 9, town: "London", line: "Your flat in Hackney" },
  { id: "clara", name: "Clara Voss", kind: "close", tie: "Your girlfriend", face: 0, town: "London", knows: "She lives with you" },
  { id: "vivian", name: "Vivian Marlow", kind: "close", tie: "Your mum", face: 5, town: "Leeds", knows: "Her card says Leeds" },
  { id: "walter", name: "Walter Marlow", kind: "close", tie: "Your dad", face: 7, town: "Leeds", knows: "His card says Leeds" },
  { id: "nadia", name: "Nadia Marlow", kind: "close", tie: "Your sister", face: 4, town: "Lisbon", knows: "Her card says Lisbon" },
  { id: "marcus", name: "Marcus Bell", kind: "friend", tie: "Your best friend", face: 6, town: "New York", knows: "His card says New York" },
  { id: "kenji", name: "Kenji Arai", kind: "friend", tie: "Your friend", face: 8, town: "Tokyo", knows: "His card says Tokyo" },
  { id: "amara", name: "Amara Osei", kind: "work", tie: "Your business partner", face: 1, town: "Lagos", knows: "Her card says Lagos" },
  { id: "mateo", name: "Mateo Ruiz", kind: "work", tie: "Runs your Madrid office", face: 13, town: "Madrid", knows: "He works at your office there" },
  { id: "viktor", name: "Viktor Hale", kind: "enemy", tie: "Ruined your first company", face: 15, town: "Dubai", knows: "You found out where he lives" },
];
// Who has no place the game knows of.
export const NOWHERE = [{ id: "rowan", name: "Rowan Pike", kind: "enemy", tie: "Sold you out to Hale", face: 3 }];
export const KINDS = { you: "#ffc04a", close: "#6fd0a8", friend: "#7cb8f0", work: "#d9d3c4", enemy: "#ff6b57" };
// What happens, by the day since the start. `who`: whose town it is in, and why he is shown it. `move`: somebody goes somewhere that day.
export const HAPPENS = [
  { id: "lisbon", day: 3, lasts: 16, town: "Lisbon", mark: "crowd", title: "Dock strike shuts Lisbon's port", text: "Thousands are in the streets and no ship is being unloaded.", why: "Your sister Nadia lives here", does: [{ say: "Ring Nadia", how: "ring", who: "nadia" }, { say: "Go there", how: "go", town: "Lisbon" }, { say: "Pay the strikers' rent", how: "act" }] },
  { id: "war", day: 8, lasts: 50, at: [-1.6, 42.9], mark: "war", title: "France crosses into Spain", text: "The first towns over the border have fallen.", why: "Your Madrid office is in this country", does: [{ say: "Bring Mateo to London", how: "bring", who: "mateo", town: "London" }, { say: "Offer the Spanish army supplies", how: "act" }, { say: "Go to Madrid", how: "go", town: "Madrid" }] },
  { id: "hale", day: 14, lasts: 20, town: "London", mark: "enemy", title: "Viktor Hale has landed in London", text: "He was seen leaving the airport with two men.", why: "He is your enemy, and this is your city", move: { who: "viktor", town: "London", day: 10 }, does: [{ say: "Have him followed", how: "act" }, { say: "Cause him trouble", how: "act" }, { say: "Ring him", how: "ring", who: "viktor" }] },
  { id: "marcus", day: 22, lasts: 14, town: "London", mark: "friend", title: "Marcus is coming to see you", text: "He's in London for two weeks and wants a drink.", why: "He is your best friend", move: { who: "marcus", town: "London", day: 22 }, does: [{ say: "Meet him tonight", how: "act" }, { say: "Ring him", how: "ring", who: "marcus" }] },
  { id: "tokyo", day: 30, lasts: 12, town: "Tokyo", mark: "storm", title: "A typhoon hits Tokyo", text: "Trains have stopped and half the city has no power.", why: "Your friend Kenji lives here", does: [{ say: "Ring Kenji", how: "ring", who: "kenji" }, { say: "Send money for repairs", how: "act" }, { say: "Go there", how: "go", town: "Tokyo" }] },
];
// Between which towns planes fly here, and the ways ships go.
const T = { ...PLACES, LA: [-118.2, 34], Chicago: [-87.6, 41.9], Miami: [-80.2, 25.8], Mexico: [-99.1, 19.4], Bogota: [-74.1, 4.7], "Sao Paulo": [-46.6, -23.5], "Buenos Aires": [-58.4, -34.6], Paris: [2.35, 48.85], Rome: [12.5, 41.9], Istanbul: [29, 41], Moscow: [37.6, 55.75], Cairo: [31.2, 30], Nairobi: [36.8, -1.3], Johannesburg: [28, -26.2], Delhi: [77.2, 28.6], Mumbai: [72.9, 19], Singapore: [103.8, 1.35], Beijing: [116.4, 39.9], Shanghai: [121.5, 31.2], Sydney: [151.2, -33.9], Perth: [115.9, -32], Honolulu: [-157.9, 21.3], Vancouver: [-123.1, 49.3], Stockholm: [18, 59.3], Dakar: [-17.4, 14.7], Bangkok: [100.5, 13.75] };
export const FLIGHTS = ["London New York", "Singapore Sydney", "LA Tokyo", "Dubai London", "Sao Paulo Lisbon", "Beijing Moscow", "Johannesburg Nairobi", "Chicago LA", "Mumbai Dubai", "Paris Mexico", "Honolulu Vancouver", "Cairo Istanbul", "Perth Singapore", "Buenos Aires Bogota", "Tokyo Shanghai", "Lagos London", "Miami New York", "Delhi Bangkok", "Stockholm Rome", "Madrid Paris", "Moscow Istanbul", "Dakar Paris", "New York Chicago", "Berlin London", "Rome Cairo", "Bangkok Tokyo", "Bogota Miami", "Lisbon Berlin"].map((line) => { const names = Object.keys(T), from = names.find((name) => line.startsWith(`${name} `)), to = line.slice(from.length + 1); return [T[from], T[to]]; });
const EAST = [[3.2, 51.9], [1.4, 50.9], [-2.5, 49.8], [-6, 48.5], [-10, 43.6], [-10.2, 38], [-8.8, 36.3], [-5.6, 35.95], [0, 36.9], [10.5, 37.9], [15, 35.6], [25, 33.6], [32.3, 31.6], [32.6, 29.7], [34.5, 26.8], [38.5, 20.5], [42.2, 14.6], [43.4, 12.5], [47, 12.2], [52, 13], [60, 12], [72, 8], [80, 5.3], [92, 6], [97, 5.6], [100.4, 3.2], [103.6, 1.1], [105.5, 3.5], [110, 10], [114.5, 17], [119, 23.5], [122.8, 28.5], [122.6, 31]];
export const SEAWAYS = [
  EAST,
  [[-73.7, 40.4], [-65, 41.3], [-45, 45], [-20, 49], [-6, 49.2], [-2.5, 49.9], [1.4, 50.9], [3.2, 51.9]],
  [[122.6, 31], [127, 31.2], [130.5, 30.6], [142, 34], [165, 42], [185, 45.5], [210, 43.5], [230, 38], [241.5, 33.6]],
  [[-46, -24.3], [-41, -23.8], [-37.5, -18], [-33.8, -7], [-30, 2], [-20, 15], [-18.5, 21], [-13.5, 31], [-10.6, 38], [-10, 43.6], [-6, 48.5], [-2.5, 49.8]],
  [[103.6, 1.1], [100.4, 3.2], [97, 5.6], [93, 5.5], [80, -5], [60, -20], [40, -32], [26, -35.2], [18, -35.2], [8, -25], [-8, 2], [-18.6, 13], [-18.6, 21], [-13.5, 31], [-10.2, 38]],
  [[-94.5, 29], [-88, 26.5], [-83.5, 24.2], [-80.2, 24.9], [-79.6, 28], [-74, 34], [-55, 42], [-30, 47.5], [-6, 49.2]],
  [[56.8, 26.2], [58.5, 25], [61, 21], [66, 15], [73, 7.8], [80, 5.3], [92, 6]],
  [[151.5, -34], [154, -28], [155.5, -18], [160, -8], [150, 8], [138, 22], [133, 31], [139, 34.4]],
];
