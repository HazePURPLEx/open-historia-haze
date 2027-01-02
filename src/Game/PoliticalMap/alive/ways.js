/*! Open Historia — where planes and ships go on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only to look at: ordinary ways of the world, and nobody's in particular (moving.js, paintAlive.js).
// Between which towns planes fly, [lng, lat] each, and the ways ships go, round the land.
const T = { London: [-0.07, 51.54], Leeds: [-1.55, 53.8], Lisbon: [-9.14, 38.72], Madrid: [-3.7, 40.42], "New York": [-73.98, 40.75], Tokyo: [139.7, 35.68], Lagos: [3.4, 6.5], Dubai: [55.3, 25.2], Berlin: [13.4, 52.52], LA: [-118.2, 34], Chicago: [-87.6, 41.9], Miami: [-80.2, 25.8], Mexico: [-99.1, 19.4], Bogota: [-74.1, 4.7], "Sao Paulo": [-46.6, -23.5], "Buenos Aires": [-58.4, -34.6], Paris: [2.35, 48.85], Rome: [12.5, 41.9], Istanbul: [29, 41], Moscow: [37.6, 55.75], Cairo: [31.2, 30], Nairobi: [36.8, -1.3], Johannesburg: [28, -26.2], Delhi: [77.2, 28.6], Mumbai: [72.9, 19], Singapore: [103.8, 1.35], Beijing: [116.4, 39.9], Shanghai: [121.5, 31.2], Sydney: [151.2, -33.9], Perth: [115.9, -32], Honolulu: [-157.9, 21.3], Vancouver: [-123.1, 49.3], Stockholm: [18, 59.3], Dakar: [-17.4, 14.7], Bangkok: [100.5, 13.75] };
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
// (No planes over a world that has none yet, and no towns lit by electric light.)
export const PLANES_FROM = "1950", LIGHTS_FROM = "1920";
