/*! Open Historia — the places he can go in space, and what is needed to get there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything said of a place here is as it is known to be. `hard`: how much more of a rocket it takes than going up into orbit. `lands`: where a
// ship comes down, or stops. `finds`: what those who go there find, one a journey, in this order: never by chance.
import { SPACE_SITES } from "../spaceSites.js";
import { starWorld } from "./age/stars.js";

const place = (key, name, hard, lands, says, finds, more = {}) => Object.freeze({ key, name, hard, lands, says, finds: Object.freeze(finds), sites: Object.freeze([lands]), ...more });
const BODIES = [
  place("orbit", "Earth orbit", 1, "Earth orbit", "400 km up. The Earth goes past underneath every hour and a half.", [], { near: true }),
  place("moon", "The Moon", 1.5, "Shackleton Crater", "384,400 km away. The same side of it always faces the Earth.", ["Ice in the craters at the south pole, where the Sun never shines.", "Tunnels that lava left, big enough to build a town in.", "Rock four and a half billion years old."], { near: true, sites: Object.freeze(SPACE_SITES.moon.map(({ name }) => name)) }),
  place("mercury", "Mercury", 3, "Prokofiev Crater", "The nearest to the Sun. A year there is eighty-eight days.", ["Ice at the north pole, on a planet hot enough to melt lead.", "Cliffs hundreds of kilometres long: the planet has shrunk as it cooled.", "An iron heart that fills most of it."]),
  place("venus", "Venus", 2, "High in the clouds", "The nearest planet, and the hottest: 465 degrees on the ground.", ["Air as warm as a summer's day, fifty kilometres up, over ground that melts lead.", "Volcanoes that ran not long ago.", "Clouds of acid, and wind that goes round the planet in four days."]),
  place("mars", "Mars", 2, "Jezero Crater", "A day there is forty minutes longer than ours. Its air is too thin to breathe.", ["The bed of an old river, and clay that only water makes.", "Ice under the dust, a spade's depth down.", "A volcano two and a half times as high as Everest."], { sites: Object.freeze(SPACE_SITES.mars.map(({ name }) => name)) }),
  place("ceres", "The asteroids", 3, "Occator Crater, Ceres", "Ceres is the largest of them, 940 km across, between Mars and Jupiter.", ["Bright salt, left by water that came up from below.", "Ice under a thin skin of rock.", "A lone mountain of mud and ice, four kilometres high."]),
  place("jupiter", "Jupiter", 4, "Callisto", "The giant. Its four great moons are worlds of their own.", ["An ocean under the ice of Europa, with more water than all of ours.", "Volcanoes on Io, throwing ash hundreds of kilometres up.", "Ice on Callisto that has not moved for four billion years."]),
  place("saturn", "Saturn", 5, "Titan", "The one with the rings. Titan, its largest moon, has air and rain.", ["Lakes of liquid gas on Titan, and rivers that run into them.", "Sea water spraying out through cracks in Enceladus.", "Rings wide enough to reach most of the way to our Moon, and ten metres thick."]),
  place("uranus", "Uranus", 6, "Titania", "It lies on its side, so each of its seasons lasts 21 years.", ["A cliff on Miranda twenty kilometres high, the tallest anybody knows of.", "Thirteen thin, dark rings.", "Moons of ice and rock, broken once and frozen together again."]),
  place("neptune", "Neptune", 6, "Triton", "The last of the giants, and the windiest: 2,000 km an hour.", ["Geysers on Triton, throwing dark dust eight kilometres up.", "A moon that goes round backwards: a stray it caught.", "Ice so cold that the air itself has frozen on it."]),
  place("pluto", "Pluto", 7, "Sputnik Plain", "Five billion kilometres out. The Sun is only the brightest star.", ["A heart of frozen nitrogen a thousand kilometres across.", "Mountains of ice 3,500 metres high.", "Blue haze, in air that freezes and falls as snow."]),
];
// The first find of these is at a pole: only for who comes down in the region it is in, or in none at all (program.js).
export const POLAR = Object.freeze({ moon: "shackleton", mercury: "prokofiev" });
export const PLACES = Object.freeze(Object.fromEntries(BODIES.map((one) => [one.key, one])));
export const PLACE_KEYS = Object.freeze(BODIES.map(({ key }) => key));
// What any place he can go to is like, whether it goes round the Sun or another star (`p:<star>:<n>`, age/stars.js): the one place to ask. Null where there is none.
export const placeAt = (key) => PLACES[key] || starWorld(key);
export const placeName = (key) => placeAt(key)?.name || "";
// In the middle of a sentence: "to the Moon", "to Mars", "into Earth orbit".
export const placeSaid = (key) => placeName(key).replace(/^The /, "the ");
// The same for where what is his there stands: the far planets have no ground, so it is on a moon of theirs.
const GROUND = Object.freeze({ jupiter: "Callisto", saturn: "Titan", uranus: "Titania", neptune: "Triton", ceres: "Ceres" });
export const moonOf = (key) => GROUND[key] || "";
export const groundName = (key) => moonOf(key) || placeSaid(key);

// Where rockets really go up from, for one he hires, and for a pad of his own.
export const PADS = Object.freeze([
  { name: "Cape Canaveral", country: "United States", lng: -80.58, lat: 28.49 },
  { name: "Kourou", country: "France", lng: -52.77, lat: 5.24 },
  { name: "Sutherland", country: "United Kingdom", lng: -4.51, lat: 58.51 },
  { name: "Unst, Shetland", country: "United Kingdom", lng: -0.77, lat: 60.82 },
  { name: "Andøya", country: "Norway", lng: 16.02, lat: 69.29 },
  { name: "Tanegashima", country: "Japan", lng: 130.97, lat: 30.4 },
  { name: "Mahia", country: "New Zealand", lng: 177.86, lat: -39.26 },
  { name: "Baikonur", country: "Kazakhstan", lng: 63.31, lat: 45.96 },
].map(Object.freeze));

// --- The technologies ----------------------------------------------------------------------------------------------------------------
// The nine there were before the space tree (age/techs.js), which has them all: he researches them there. Begun by his Advisor they go on his own tree,
// as they always did, and are found there.
// `opens`: what he can do once it is found, as he reads it.
const tech = (name, tier, requires, opens, description) => Object.freeze({ name, tier, requires: Object.freeze(requires), opens, description });
export const SPACE_TECHS = Object.freeze([
  tech("Rocketry", 3, ["Engineering"], "Your own rockets, from your own launch site.", "Building and flying his own rockets."),
  tech("Small Satellites", 2, ["Engineering", "Computing"], "Each satellite does half as much again.", "Satellites the size of a suitcase that do the work of large ones."),
  tech("Life Support", 3, ["Engineering"], "People can go: to a station in orbit, and to the Moon.", "Keeping people alive in space for months."),
  tech("Reusable Rockets", 4, ["Rocketry"], "Rockets that land and fly again: a launch costs a quarter, and others pay to ride on yours.", "Rockets that land upright and fly again the same week."),
  tech("Ion Engine", 4, ["Small Satellites"], "Craft that can leave any day, and reach the far planets years sooner.", "An engine that throws out electrified gas: a weak push that never stops."),
  tech("Living off the Land", 4, ["Life Support"], "People can live on Mars. A base makes some of what it needs.", "Making water, air and fuel from the ground of another world."),
  tech("Nuclear Engine", 5, ["Reusable Rockets"], "Journeys take about two thirds of the time, with longer to leave in.", "A reactor that heats hydrogen and throws it out twice as fast as fire can."),
  tech("Long Voyages", 5, ["Living off the Land"], "People can go as far as you can send a ship.", "Ships people can live in for years: gardens, shielding, and weight from turning."),
  tech("Fusion Engine", 5, ["Nuclear Engine"], "Straight to any planet, any day: Mars in two months, Pluto in eight.", "The fire of the Sun as an engine."),
]);
const fold = (value) => String(value ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
export const spaceTechNamed = (name) => SPACE_TECHS.find((one) => fold(one.name) === fold(name)) || null;

// --- What a satellite can do ---------------------------------------------------------------------------------------------------------
export const JOBS = Object.freeze({
  internet: { label: "Internet", does: "Sells internet to places that have none.", icon: "waves" },
  watch: { label: "Watching", does: "Your soldiers know where everybody is, and you see how strong an army really is.", icon: "eye" },
  phones: { label: "Phones", does: "Your companies reach more people, and grow faster.", icon: "phone" },
  weather: { label: "Weather", does: "Your companies waste less, and others buy the forecast.", icon: "cloud" },
});
// --- What a base can have ------------------------------------------------------------------------------------------------------------
export const PARTS = Object.freeze({
  homes: { label: "Homes", does: "Room for ten more people." },
  farm: { label: "Farm", does: "Grows its own food: it costs a third less to keep." },
  water: { label: "Ice mine", does: "Its own water and air: it costs a quarter less to keep. On the Moon it makes fuel too, and going further costs a quarter less.", ground: true },
  works: { label: "Works", does: "Makes things people on Earth pay for. The more people, the more it makes." },
  lab: { label: "Laboratory", does: "Everything you research goes 4% faster." },
  visitors: { label: "Visitors", does: "People pay to stay there." },
});
