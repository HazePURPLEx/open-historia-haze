/*! Open Historia — the cities whose streets can be held, area by area, and the gangs that hold them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "carve up terriorrty which can show on the map … Rival gangs if you get involved to deal with" (HazePURPLEx, 2026-12-25). London first:
// its boroughs, each with where its middle is (the map draws an area as the ground nearest its middle), who holds it when a game begins,
// how many men stand on it and what it brings whoever holds it in a month, in the game's money.
//
// (`from`: the year its boroughs were drawn; before it there are none to hold.)
// The gangs and their bosses are made up: none is a real gang or person. Data only.
const area = (id, name, lng, lat, gang, men, pays) => Object.freeze({ id, name, at: Object.freeze([lng, lat]), gang, men, pays });

export const CITIES = Object.freeze([Object.freeze({
  id: "london", name: "London", from: 1965, country: "United Kingdom", province: "United Kingdom|London",
  // (The player's own colour is gold, so none of theirs is near it.)
  gangs: Object.freeze([
    { id: "velvet-row", name: "Velvet Row", boss: "Marguerite Sable", age: 54, line: "clubs and card rooms", colour: "#a4555c" },
    { id: "dockmen", name: "The Dockmen", boss: "Frankie Pell", age: 47, line: "whatever comes in by the river", colour: "#4d7ea3" },
    { id: "gasworks-firm", name: "The Gasworks Firm", boss: "Declan Rourke", age: 43, line: "doors, debts and protection", colour: "#5f9159" },
    { id: "elmgrove", name: "The Elmgrove Crew", boss: "Naomi Achebe", age: 38, line: "cars and quiet storage", colour: "#7fb0b8" },
    { id: "southside", name: "Southside", boss: "Leon Marsh", age: 31, line: "street corners and phones", colour: "#ad6448" },
    { id: "hill-family", name: "The Hill Family", boss: "Tobias Hill", age: 61, line: "loans and property", colour: "#8a8f4a" },
    { id: "airport-road", name: "Airport Road", boss: "Colette Frayne", age: 49, line: "cargo that never gets counted", colour: "#7d8b96" },
  ].map(Object.freeze)),
  areas: Object.freeze([
    area("city-of-london", "City of London", -0.092, 51.515, "velvet-row", 8, 18000),
    area("westminster", "Westminster", -0.155, 51.512, "velvet-row", 20, 26000),
    area("kensington-and-chelsea", "Kensington and Chelsea", -0.19, 51.499, "velvet-row", 14, 22000),
    area("camden", "Camden", -0.157, 51.546, "velvet-row", 16, 17000),
    area("islington", "Islington", -0.109, 51.547, "gasworks-firm", 14, 14000),
    area("hackney", "Hackney", -0.06, 51.549, "gasworks-firm", 18, 15000),
    area("haringey", "Haringey", -0.107, 51.588, "gasworks-firm", 16, 11000),
    area("enfield", "Enfield", -0.087, 51.649, "gasworks-firm", 10, 8000),
    area("waltham-forest", "Waltham Forest", -0.012, 51.594, "gasworks-firm", 12, 9000),
    area("tower-hamlets", "Tower Hamlets", -0.036, 51.515, "dockmen", 20, 17000),
    area("newham", "Newham", 0.035, 51.526, "dockmen", 18, 13000),
    area("barking-and-dagenham", "Barking and Dagenham", 0.133, 51.545, "dockmen", 12, 8000),
    area("redbridge", "Redbridge", 0.076, 51.586, "dockmen", 10, 8000),
    area("havering", "Havering", 0.221, 51.558, "dockmen", 8, 6000),
    area("greenwich", "Greenwich", 0.055, 51.474, "southside", 12, 10000),
    area("lewisham", "Lewisham", -0.017, 51.448, "southside", 14, 10000),
    area("southwark", "Southwark", -0.073, 51.473, "southside", 18, 15000),
    area("lambeth", "Lambeth", -0.117, 51.457, "southside", 20, 15000),
    area("bexley", "Bexley", 0.14, 51.459, "southside", 8, 6000),
    area("bromley", "Bromley", 0.052, 51.372, "hill-family", 8, 7000),
    area("croydon", "Croydon", -0.087, 51.355, "hill-family", 16, 11000),
    area("sutton", "Sutton", -0.172, 51.362, "hill-family", 6, 6000),
    area("merton", "Merton", -0.198, 51.41, "hill-family", 8, 8000),
    area("kingston-upon-thames", "Kingston upon Thames", -0.287, 51.387, "hill-family", 6, 8000),
    area("wandsworth", "Wandsworth", -0.19, 51.451, "hill-family", 12, 14000),
    area("richmond-upon-thames", "Richmond upon Thames", -0.31, 51.44, "hill-family", 6, 10000),
    area("hounslow", "Hounslow", -0.367, 51.468, "airport-road", 12, 10000),
    area("hillingdon", "Hillingdon", -0.442, 51.542, "airport-road", 14, 13000),
    area("ealing", "Ealing", -0.331, 51.522, "airport-road", 12, 10000),
    area("hammersmith-and-fulham", "Hammersmith and Fulham", -0.22, 51.492, "elmgrove", 10, 13000),
    area("brent", "Brent", -0.276, 51.559, "elmgrove", 16, 11000),
    area("harrow", "Harrow", -0.341, 51.598, "elmgrove", 8, 7000),
    area("barnet", "Barnet", -0.211, 51.616, "elmgrove", 10, 9000),
  ]),
})]);

const AREAS = new Map(CITIES.flatMap((city) => city.areas.map((one) => [one.id, { ...one, city }])));
const GANGS = new Map(CITIES.flatMap((city) => city.gangs.map((one) => [one.id, { ...one, city }])));
const fold = (value) => String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
const BY_NAME = new Map([...AREAS.values()].map((one) => [fold(one.name), one]));
export const areaById = (id) => AREAS.get(id) || null;
export const gangById = (id) => GANGS.get(id) || null;
export const gangNamed = (name) => [...GANGS.values()].find((one) => fold(one.name) === fold(name)) || null;
export const cityById = (id) => CITIES.find((city) => city.id === id) || null;
export const cityOn = (city, date) => Number(String(date ?? "").slice(0, 4)) >= city.from;
export const cityIn = (country, date) => CITIES.find((city) => city.country === country && cityOn(city, date)) || null;
// The area a record's own name is, whole: "Hackney" is Hackney, "Hackney Road club" is nobody's area.
export const areaNamed = (name) => BY_NAME.get(fold(name)) || null;
// The same as he or the Advisor says it: "Kingston", "Chelsea", "the City", "the borough of Camden". (Never for a record's own name: a club called
// Chelsea isn't the borough.)
const SHORT = new Map([...AREAS.values()].flatMap((one) => one.name.replace(/ upon Thames$| of London$/, "").split(" and ").map((part) => [fold(part), one])));
export const areaSaid = (name) => {
  const said = fold(name).replace(/^the /, "").replace(/^(london )?(borough|city) of (?!london)/, "").replace(/ borough$/, "").replace(/&/g, "and").replace(/-/g, " ");
  return areaNamed(name) || BY_NAME.get(said) || SHORT.get(said) || null;
};
