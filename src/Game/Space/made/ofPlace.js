/*! Open Historia — made worlds: the description of one planet, from what the game knows of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Its kind (world/worldTypes.js) says which description it gets (kinds/), its name throws the details, and its sky is its own: its star or stars as large and as red as they are there (walk/heavens.js), the giant a moon goes
// round, and the neighbours that come near enough to be seen as more than a point. The same each time, and nothing of it is kept. Pure.
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { seedOf } from "../../../runtime/space/age/madeGround.js";
import { spotsOn } from "../../../runtime/space/age/spots.js";
import { starNamed, starOf, worldsRound } from "../../../runtime/space/age/stars.js";
import { groundName, placeAt } from "../../../runtime/space/places.js";
import { pullAt } from "../../../runtime/space/pull.js";
import { heavensOf } from "../walk/heavens.js";
import { typeOf } from "../world/worldTypes.js";
import { KINDS } from "./kinds/index.js";
import { nightOf } from "./kinds/night.js";
import { hexOf } from "./kinds/parts.js";

const DEG = Math.PI / 180, turnOf = ([x, y, z]) => [Math.asin(Math.max(-1, Math.min(1, y))) / DEG, Math.atan2(x, -z) / DEG], poleOf = ([x, y, z]) => ({ lean: Math.acos(Math.max(-1, Math.min(1, y))) / DEG, way: Math.atan2(x, -z) / DEG }), dyed = (c) => { const most = Math.max(...c, 1e-3); return hexOf(c.map((v) => Math.max(0, v) / Math.max(1, most))); };
// (Drawn larger than they are, as everything in a sky is: walk/heavens.js NEARER.)
const NEARER = 2.4, EARTH = 4.26e-5;
/** The planets beside it that come so near that they are discs: how wide, half, in degrees, at their nearest. */
const beside = (place, star) => { const au = (one) => Math.cbrt((star.heavy || 1) * (one.year / 365.25) ** 2), all = worldsRound(star.key), me = all.find((one) => one.key === place); return all.filter((one) => one.key !== place && one.year && one.kind !== "none").map((one) => ({ one, /* (How far off at its nearest, in millions of kilometres.) */ far: Math.max(0.1, Math.abs(au(one) - au(me)) * 149.6), wide: ((EARTH * Math.cbrt(one.heavy || 0.5) * NEARER) / Math.max(1e-4, Math.abs(au(one) - au(me)) * 1.25)) / DEG })).filter(({ wide }) => wide > 0.16).sort((a, b) => b.wide - a.wide).slice(0, 2); };

// On a giant he comes down on its largest moon (runtime/space/age/stars.js): which kind that is, by how it looks on the space map and how near its star it goes. The yellow moon of Wolf 359 V has ground of its own (walk/sulphurLand.js).
const DYED = ["silver", "slate", "cream", "patina"], SCORCHED = 480;
const moonKind = ({ skin, warm }, { moon }) => (moon ? (DYED.includes(moon) ? "dyed moon" : "") : warm >= SCORCHED ? "scorched moon" : { titan: "amber moon", callisto: "struck moon" }[skin] || "furrowed moon");
/** What a kind is told of a planet: kinds/parts.js says what each word is. `at`: [lng, lat], where on it the land lies; without it by the first place that has a name. */
export const knownOf = (place, at = null) => {
  const world = placeAt(place), seed = seedOf(`${place}/made`) % 60000, dice = sameDice(seedOf(`${place}/made`)), span = (a, b) => a + (b - a) * dice(), type = typeOf(world), bars = Object.fromEntries(["air", "warmth", "water", "life"].map((name, n) => [name, (world.bars?.[n] ?? 0) / 100])), sky = heavensOf(place, bars), star = starNamed(starOf(place));
  const bodies = sky.bodies.map((one) => { const { lean, way } = poleOf(one.pole); return { skin: one.skin, from: turnOf(one.dir), wide: one.wide / DEG, lean, way, spin: one.spin, ...(one.rings ? { rings: [dyed(one.rings[0]), ...one.rings.slice(1)] } : {}) }; });
  if (star && !bodies.length) for (const { one, wide, far } of beside(place, star)) bodies.push({ place: one.key, name: one.name, far, skin: one.globe || one.skin, from: [span(14, 44), span(0, 360)], wide: Math.min(2.2, wide), lean: span(0, 24), way: span(0, 360), spin: dice() });
  const { lean, way } = poleOf(sky.band.pole);
  const first = spotsOn(place)?.[0];
  return { place, name: world.name, /* Half across, in metres, and the first of the places on it that have a name. */ radius: 6371000 * Math.cbrt(world.heavy || 0.3), spot: at || (first ? [first.lng, first.lat] : [0, 0]), kind: !star ? place : world.kind === "giant" ? moonKind(world, type) : type.name, moon: type.moon || "", seed, dice, span, pick: (list) => list[Math.floor(dice() * list.length)], paint: type.paint || ["#3a352f", "#7a7064", "#b0a698", "#5a5248"], seaTint: type.sea, air: bars.air, bars, suns: sky.suns.map((one) => ({ colour: dyed(one.tint), wide: one.wide, off: one.off.map((v) => v / DEG) })), bodies, band: { lean, way, middle: 25, much: Math.min(1.7, sky.band.much), heart: Math.min(1.2, sky.band.heart) }, gas: { from: turnOf(sky.gas.dir), wide: sky.gas.wide, much: Math.min(0.5, sky.gas.much), colours: [dyed(sky.gas.a), dyed(sky.gas.b)] }, skies: sky.air ? [sky.air.low, sky.air.high] : null };
};
/** The description of a planet, with how hard it pulls as the rest of the game has it (runtime/space/pull.js), or null where its kind has none yet. `kind`: another one than its own, to look at. */
export const madeOf = (place, kind = "", at = null) => { const p = knownOf(place, at), make = KINDS[kind || p.kind]; if (!make) return null; const made = make(p); return { ...made, night: made.night || nightOf(made), pull: pullAt(place), place, title: groundName(place) }; };
/** The same world once others have been destroyed (`gone(place)`): they hang in its sky no more. */
export const skyAfter = (say, gone) => { const bodies = say?.sky.heavens?.bodies; return !bodies?.some((one) => one.place && gone(one.place)) ? say : { ...say, sky: { ...say.sky, heavens: { ...say.sky.heavens, bodies: bodies.filter((one) => !one.place || !gone(one.place)) } } }; };
