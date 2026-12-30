/*! Open Historia — looks for dry landing places on the peoples' home worlds, the eye worlds and all worlds close to the Sun © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Runs in a browser, for the land some of these worlds have is worked out by the graphics card (Game/Space/fly/oddWorld.js groundOf). make.mjs opens it.
import * as THREE from "three";
import { groundOf } from "../../../src/Game/Space/fly/oddWorld.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { createHeights } from "../../../src/Game/Space/open/height.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { typeOf } from "../../../src/Game/Space/world/worldTypes.js";
import { GREAT_HOMES, homeWorlds } from "../../../src/runtime/space/age/homes.js";
import { starsIn } from "../../../src/runtime/space/age/farStars.js";
import { REGIONS } from "../../../src/runtime/space/age/galaxyShape.js";
import { landsOn } from "../../../src/runtime/space/age/lands.js";
import { peopleOn } from "../../../src/runtime/space/age/peoples.js";
import { STARS, worldsRound } from "../../../src/runtime/space/age/stars.js";
import { placeAt } from "../../../src/runtime/space/places.js";

const renderer = new THREE.WebGLRenderer(), RAD = Math.PI / 180, up = ({ lng, lat }) => [Math.sin(lng * RAD) * Math.cos(lat * RAD), Math.sin(lat * RAD), Math.cos(lng * RAD) * Math.cos(lat * RAD)];
const off = (a, b) => { const p = up(a), q = up(b); return Math.acos(Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2])) / RAD; };
// (Among hills in steps a field is raised at each landing place, in the middle of the sea too: they are left out here, but for the first, which has a bay cut for it.)
/** How far over the water the ground lies, in metres, as he sees it from his ship; `home`: "" for the world as it is before its people are met. */
const groundFor = async (place, home) => { const made = await placeToFly({ place, bars: barsNow(placeAt(place).bars), home, marks: [] }), { maps, look } = groundOf(made.world, renderer), [ball] = made.balls, radius = ball.r * ball.km * 1000, heights = createHeights({ maps, look: look.steps ? { ...look, steps: { ...look.steps, places: look.steps.places.slice(0, 1) } } : look, radius }); return { radius, at: (one, fine = 2) => { const { high, water } = heights.at(...up(one), fine); return high - Math.max(water, look.sea); } }; };
// (The eye worlds, exotic.js, have a sea of their own as well: those of the regions of the galaxy too. And of the forty close stars every world one can stand on.)
const EYE = 1, fromHere = () => { const homes = new Set(homeWorlds()), stands = (place) => { const it = placeAt(place); return it && it.kind !== "giant" && !homes.has(place); }, of = (stars) => stars.flatMap(({ key }) => worldsRound(key).map((one) => one.key)).filter(stands); return [...of(STARS), ...of(REGIONS.flatMap(({ n }) => starsIn(n))).filter((place) => typeOf(placeAt(place)).odd === EYE)]; };
/** Every world that is looked over: [its key, "" or whose home it is]. */
window.homes = () => [...homeWorlds().map((place) => [place, GREAT_HOMES[place]?.look || `y${peopleOn(place)?.n}`]), ...fromHere().map((place) => [place, ""])];
// (Where nobody is at home there are plains just at the height of the sea, salt, glass and springs among them: only what lies well under counts.)
const dryFrom = (home) => (home ? 1 : -3);
/** Those of a world's landing places that lie in water: [[id, metres]]. */
window.wet = async (place, home) => { const { at } = await groundFor(place, home); return landsOn(place).map((one) => [one.id, Math.round(at(one))]).filter(([, high]) => high <= dryFrom(home)); };
/** For each of those, the nearest place that is dry and level there, and dry before its people are met too where there is one: { id: [lng, lat] or null }. */
window.moved = async (place, home, many = 24000) => {
  const own = await groundFor(place, home), plain = await groundFor(place, ""), lands = landsOn(place), wet = lands.filter((one) => own.at(one) <= dryFrom(home)), good = [], taken = lands.filter((one) => !wet.includes(one)), out = {}; if (!wet.length) return out;
  for (let n = 0; n < many; n += 1) { const lat = Math.asin(1 - (2 * (n + 0.5)) / many) / RAD, one = { lng: Math.round((((n * 137.50776) % 360) - 180) * 10) / 10, lat: Math.round(lat * 10) / 10 }; if (Math.abs(lat) < 80 && own.at(one, 400) > 12) good.push({ ...one, both: plain.at(one, 400) > 12 }); }
  const round = (one, far) => Array.from({ length: 8 }, (_, n) => own.at({ lng: one.lng + (Math.cos(n * 0.785) * far) / own.radius / RAD / Math.cos(one.lat * RAD), lat: one.lat + (Math.sin(n * 0.785) * far) / own.radius / RAD }));
  const fits = (one) => { const high = own.at(one); return high > 6 && round(one, 40).every((v) => Math.abs(v - high) < 9) && round(one, 1500).every((v) => v > 3) && round(one, 9000).filter((v) => v > 0).length > 4 && (!one.both || plain.at(one) > 3); }, room = lands.length > 12 ? 7 : 9;
  for (const land of wet) {
    let best = null; for (const [far, both] of [room, room / 2, 2].flatMap((far) => [[far, true], [far, false]])) { best = good.filter((one) => (one.both || !both) && taken.every((each) => off(each, one) > far)).sort((a, b) => off(land, a) - off(land, b)).slice(0, 400).find(fits); if (best) break; }
    if (best) taken.push(best); out[land.id] = best ? [best.lng, best.lat] : null;
  }
  return out;
};
window.ready = true;
