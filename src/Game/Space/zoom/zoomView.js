/*! Open Historia — one zoom from the ground to the galaxy © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one map of space, inside SpaceMap.jsx: from the ground of a world, over the whole of it, its star and the stars round that, to the galaxy, and down
// again anywhere else. It knows nothing of the game but what `show` tells it, and says where he is with `onTell`.
// Four pictures lie on top of each other and are always looked at from the same spot, so that nothing jumps where one takes over from the next:
//   the galaxy (galaxy/view.js) · the stars, orbits and planets (sky.js) · the world he is at (world/globeGl.js) · its ground (ground/scene.js)
import { planetAt } from "../../../runtime/space/orbits.js";
import { placeAt, PLACES } from "../../../runtime/space/places.js";
import { START } from "../../../runtime/space/age/green.js";
import { regionAt, REGIONS, sameDice, SUN } from "../../../runtime/space/age/galaxyShape.js";
import { realOddIn, starsIn } from "../../../runtime/space/age/farStars.js";
import { fieldNamed, fieldsOf } from "../../../runtime/space/age/fields.js";
import { NOVA } from "../../../runtime/space/age/novaWorld.js";
import { starNamed, starOf, worldsOf, worldsRound } from "../../../runtime/space/age/stars.js";
import { OWN_SHIP } from "../../../runtime/space/age/ownWay.js";
import { createGalaxyView } from "../galaxy/view.js";
import { AIR, airOf, skinOf } from "../globes.js";
import { pictureSkin } from "../skins.js";
import { createGlobe } from "../world/globeGl.js";
import { toldTo } from "./standing.js";
import { barsNow, onBall, rimOf, sameBars, townOf, worldLook } from "../world/worldLook.js";
import { loadGiant, loadMaps, loadSkin, SKIN_FOR } from "../world/worldMaps.js";
import { skinning } from "../world/worldSkin.js";
import { homeBars, typeOf } from "../world/worldTypes.js";
import { plotsWithin } from "../../../runtime/space/age/plots.js";
import { discSeen } from "./bend.js";
import { askLean, LEAN_A_POINT, leanAfter, wantedLean } from "./lean.js";
import { C, CELL, HALF_LENS, leanTo, NEARBY, NEAR_STARS, NOVA_SUN, REACH, S, STAR, SLANT, SYSTEM, THE_SUN, clamp, inGalaxy, landing, ln, lowest, nearHome, mix, outOf, outwards, seenAt, smooth, spotUnder, starsOfSquare, wholeWorld } from "./levels.js";
import { finished } from "../world/moltenMaps.js";
import { madeMaps, seedOf } from "./madeMaps.js";
import { isSimulationBusy } from "../../AI/simulationStatus.js";
import { createPace, lookNow, onLook } from "../lighter.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { ringsOf } from "../ground/land.js";
import { LOOKS } from "../ground/near.js";
import { shareOn } from "../ships/formation.js";
import { cutLands } from "./cutLands.js";
import { createLandsOn } from "./landsOn.js";
import { createOthersOn } from "./othersOn.js";
import { createLanesOn, lanesKnown, sameStars } from "./lanesOn.js";
import { FIRST_MAP } from "../../../runtime/space/map/lanes.js";
import { createSeatsOn } from "./seatsOn.js";
import { givesWay } from "../seat/seat.js";
import { createShipsOn, roadOver, toRim } from "./shipsOn.js";
import { RING } from "../works/real/ring.js";
import { darkUnder, GREAT_FROM, HOLES, holeNamed, holeSize, holeUnder, LIGHT_WIDE, NEAREST, offIt } from "./holes.js";
import { ODD_SUNS } from "./oddSuns.js";
import { LIGHT, createStars } from "./sky.js";
import { createOwed, STEP } from "./owed.js";
import { hungAt, withSettled, WORLDS } from "../made/system/stands.js";
import { ACTED } from "../weapons/acts.js";
import { createActsOn } from "../weapons/drawActs.js";
import { eased, hopsBegun, lastsFor, wayAt } from "../weapons/flights.js";
import { actsBegun, filmAt, HANGS, LASTS, NEARER, SHIP, STILL, VEIL, veilTo } from "../weapons/onMap.js";
import { findLand } from "../weapons/landOf.js";
import { seaTintOf } from "../made/join/colours.js";
import { seenFrom } from "../made/join/fromSpace.js";
import { madeOn } from "../made/join/which.js";

const FIRST = new Set(FIRST_MAP);
const AIRLESS = new Set(["mercury", "moon", "ceres", "pluto"]), GIANTS = { jupiter: 14.5, saturn: 12, uranus: 8, neptune: 7.8 };
// (Not as large as they are, or none but the Sun could be seen: but the larger is always clearly larger, and the Sun by far the largest.)
const SIZES = { mercury: 3.2, venus: 5, earth: 5.2, mars: 3.9, ceres: 2.1, pluto: 2.3, ...GIANTS }, SPIN = { venus: -0.2, uranus: -1.2 };
const PLAIN = { mercury: [0.5, 0.46, 0.42], venus: [0.82, 0.68, 0.45], earth: [0.16, 0.3, 0.5], moon: [0.6, 0.58, 0.55], mars: [0.66, 0.36, 0.22], ceres: [0.42, 0.4, 0.38], jupiter: [0.8, 0.68, 0.54], saturn: [0.85, 0.75, 0.55], uranus: [0.65, 0.85, 0.87], neptune: [0.2, 0.36, 0.7], pluto: [0.65, 0.54, 0.45], rock: [0.5, 0.42, 0.34], lava: [0.45, 0.2, 0.1], ice: [0.8, 0.86, 0.9], sea: [0.14, 0.32, 0.46], green: [0.24, 0.4, 0.34] };
// How large each kind of star is against the Sun, as the map draws them.
const LARGE = { red: 0.62, orange: 0.82, yellow: 1, white: 1.3, dead: 0.3, giant: 2.1 }, largeOf = (look) => STAR * (ODD_SUNS[look]?.size || LARGE[look] || 1);
// (Round one of the truly large ones its worlds go further out, so that none is inside it.)
const pathsOf = (look) => { const inner = Math.max(REACH * 0.2, largeOf(look) * 1.75); return { inner, wide: Math.max(REACH * 0.8, REACH * 1.25 - inner) }; };
// The rings a giant may have: wide and bright, thin and dusty, a few narrow ones far out, or close in. [their colour, from, to, how thick].
// (What the moon of a giant is like before its own skin is ready: the colour that skin has on the whole.)
const MOONS = { titan: [0.89, 0.68, 0.37], callisto: [0.4, 0.35, 0.31], ganymede: [0.5, 0.45, 0.4], silver: [0.48, 0.56, 0.62], slate: [0.3, 0.4, 0.51], sulphur: [0.74, 0.62, 0.33], cream: [0.68, 0.59, 0.52] };
const RINGS = [[[0.86, 0.78, 0.62], 1.34, 2.3, 1.05], [[0.62, 0.56, 0.5], 1.5, 2.15, 0.62], [[0.72, 0.8, 0.86], 1.85, 2.3, 0.9], [[0.8, 0.6, 0.44], 1.34, 1.8, 1]];
const EARTH = { air: 0.72, warmth: 0.94, water: 1, life: 0 };
const ORDER = ["mercury", "venus", "earth", "mars", "ceres", "jupiter", "saturn", "uranus", "neptune", "pluto"];
// A giant has no ground: whoever goes down there goes to its largest moon, which goes round it here. Both are one place to the game (`place`).
const moonOf = (one, name, more) => ({ key: `${one.key}/moon`, place: one.key, name, says: `The largest moon of ${one.name}. Ships land here.`, kind: "moon", size: one.size * 0.2, of: one, off: one.size * (one.rings ? 3.4 : 2.3), turn: 2.4, spin: 0.1, solid: true, plain: PLAIN.moon, rim: [0, 0, 0], ...more });

// The other of two worlds that go round each other (world/exotic.js): only to look at, and one place with the first.
const twinOf = (one, row) => ({ key: row.key, place: row.key, name: row.name, skin: row.skin, says: `${row.says} ${row.about}`, kind: row.kind, size: one.size * 0.86, of: one, off: one.size * 2.16, turn: 2.62, spin: 0.2, solid: true, twin: true, bars: barsNow(row.bars), soil: row.soil, plain: PLAIN.rock, rim: [0.8, 0.5, 0.32], type: typeOf(row) });

// The asteroid fields of a star (fields.js), after its worlds, and like them something to go to. `all`: the worlds, with those going round it in their order.
const fieldsRound = (star, all) => {
  const round = all.filter(({ out }) => out).sort((a, b) => a.out - b.out);
  return fieldsOf(star).map((it) => { const with_ = it.by && round.find(({ key }) => key === it.by), inside = round[it.after], next = round.slice(it.after + 1).find(({ key }) => key !== "ceres"), belt = it.after === null ? null : star === "sun" ? [outOf(2.1), outOf(3.4)] : next ? [mix(inside.out, next.out, 0.3), mix(inside.out, next.out, 0.7)] : [inside.out * 1.12, inside.out * 1.28], beside = star === "sun" ? round.find(({ key }) => key === "ceres").turn + 2.4 : hashedAt(it.key) * Math.PI * 2;
    return { key: it.key, place: it.key, name: it.name, says: it.says, kind: "field", field: true, belt, size: 0.00115 * it.size, out: with_ ? with_.out : (belt[0] + belt[1]) / 2, turn: with_ ? with_.turn + (it.ahead * Math.PI) / 3 : beside, spin: 0, solid: false, dressed: true, plain: PLAIN.rock, rim: [0, 0, 0], bars: barsNow([0, 0, 0, 0]) }; });
};
const hashedAt = (key) => (seedOf(key) % 997) / 997;
const ofSun = (date) => {
  const all = ORDER.map((key) => {
    const at = planetAt(key, date), r = Math.hypot(at.x, at.y), giant = key in GIANTS, name = key === "earth" ? "Earth" : (PLACES[key]?.name || key).replace(/^The asteroids$/, "Ceres");
    return { key, name, says: key === "earth" ? "Home. Every map you play on now is down there." : PLACES[key]?.says || "", kind: key, size: (SIZES[key] / 17) * 0.0013, place: key === "earth" ? "orbit" : key, out: outOf(r), turn: Math.atan2(at.y, at.x), spin: SPIN[key] ?? 1, solid: !giant, earth: key === "earth", bars: key === "earth" ? EARTH : barsNow(START[key]), soil: key, plain: PLAIN[key], rim: (AIR[key] || [0, 0, 0]).map((v) => v / 255), airless: AIRLESS.has(key), rings: key === "saturn" ? [0.86, 0.76, 0.58] : null, lean: key === "saturn" ? 0.34 : key === "uranus" ? 1.2 : 0 };
  }), earth = all.find((one) => one.earth);
  all.push({ key: "moon", name: "The Moon", says: PLACES.moon?.says || "", kind: "moon", size: earth.size * 0.29, place: "moon", of: earth, off: earth.size * 2.5, turn: 3.6, spin: 0.1, solid: true, bars: barsNow(START.moon), soil: "moon", plain: PLAIN.moon, rim: [0, 0, 0], airless: true });
  for (const one of all.filter(({ solid }) => !solid)) all.push(moonOf(one, PLACES[one.key].lands, { skin: SKIN_FOR[one.key], bars: one.bars, soil: one.key, airless: one.key !== "saturn", rim: one.key === "saturn" ? [0.72, 0.42, 0.14] : [0, 0, 0] }));
  return [...all, ...fieldsRound("sun", all)];
};
// (`homes`: how those look that are the home of a people he has met: { place: a name of HOME_LOOKS }, runtime/space/age/homes.js.)
const ofStar = (star, homes) => {
  const { inner, wide: broad } = pathsOf(star.look);
  const its = star.key === NOVA_SUN.key ? worldsRound(star.key) : worldsOf(star), rows = its.filter(({ twinOf: first }) => !first), dice = sameDice(seedOf(star.key) + 5), more = sameDice(seedOf(star.key) + 6);
  const all = rows.map((row, n) => {
    dice(); const giant = row.kind === "giant", hoops = giant && more() < 0.62 ? RINGS[Math.floor(more() * RINGS.length)] : null, home = homes[row.key] || "", worn = homeBars(home), type = typeOf({ ...row, home }), globe = type.globe, vast = type.exotic === "vast", airless = (worn ? worn.near.air * 100 : row.bars[0]) < 5;
    return { key: row.key, place: row.key, name: row.name, skin: row.skin, says: `${row.says} ${row.about}`, kind: row.kind, size: giant ? 0.0009 + 0.0005 * Math.min(1, row.heavy / 400) : 0.0003 + 0.0002 * Math.cbrt(row.heavy), out: inner + broad * ((n + 0.6) / rows.length) ** 0.9, turn: dice() * Math.PI * 2, spin: 0.5 + dice(), solid: !giant, bars: barsNow(row.bars), soil: row.soil, plain: giant ? airOf(globe).map((v) => v / 400) : PLAIN[row.kind], globe, type, home, worn,
      rim: giant ? airOf(globe).map((v) => v / 255) : airless ? [0, 0, 0] : row.kind === "lava" ? [0.7, 0.3, 0.12] : [0.4, 0.62, 0.95], airless, vast, rings: vast ? [0.92, 0.82, 0.64] : type.exotic === "tail" || type.bare ? null : hoops && hoops[0], hoop: vast ? [1.5, 6.1, 1.15] : hoops && hoops.slice(1), ringSeed: n * 3.7 + row.heavy % 7, lean: vast ? -0.46 : type.lean && dice() ? type.lean : (giant && dice() < 0.55 && dice() + dice(), (dice() - 0.5) * (hoops ? 1.3 : 0.7)) };
  });
  for (const one of all.filter(({ solid }) => !solid)) all.push(moonOf(one, `The moon of ${one.name}`, { skin: one.type.moon || one.skin, bars: one.bars, soil: one.soil, airless: one.airless, plain: MOONS[one.type.moon || one.skin] || PLAIN.ice }));
  for (const row of its) if (row.twinOf) all.push(twinOf(all.find(({ key }) => key === row.twinOf), row));
  return [...all, ...fieldsRound(star.key, all)];
};

// How far down over the ground he is brought (0 the haze, 1 between the houses): there he sees all of the colony, and what lies behind it.
const ARRIVED = 0.36;
// What is left of a world that was destroyed (runtime/space/age/gone.js): a field of asteroids where it went round, to go into like the others. `was`: the world.
const leftOf = (one) => ({ key: `gone:${one.key}`, place: one.place, name: `What is left of ${one.name}`, says: "", kind: "field", field: true, was: one, size: one.size * 1.9, out: one.out, turn: one.turn, ...(one.of ? { of: one.of, off: one.off } : {}), spin: 0, solid: false, dressed: true, plain: PLAIN.rock, rim: [0, 0, 0], bars: barsNow([0, 0, 0, 0]) });
// The Errant Moon (runtime/space/age/weapons.js), outside all that goes round the star it stands at. It is drawn as what it is (weapons/look/moonship.js), and its ground is a moon's.
const moonHere = ({ id, place, name }) => ({ id, key: place, place, name, says: "", kind: "moon", ship: true, size: 0.00055, out: REACH, turn: 0.55, spin: 0, solid: true, bars: barsNow([0, 0, 0, 0]), soil: "moon", plain: PLAIN.moon, rim: [0, 0, 0], airless: true });
/** `box`: what it fills · `earthMaps(clouds)`: the Earth's own pictures · `onTell`: where he is, with every picture · `onPick`: what he pressed that isn't
    a star or a world: { region }, { place, spot }, or a ship, a craft or a base of his (shipsOn.js) · `onEarth`: he has come down on the Earth, and its own maps take over ·
    `onAim`, `onSend`: while `sends` (he has something to send), the world or star under the pointer, { place, star, spot } or null, and a press on it with where in the box that was, true where that sent it ·
    `covered()`: parts of the box with something over them, [left, top, right, bottom] · `pages()`: the open pages over it, for its names only · `onReady`:
    once there is something to see. How fine the picture is, is lighter.js's to say. */
export const createZoom = (box, { still = () => false, onTell = () => {}, onPick = () => {}, onWorld = () => {}, onAim = () => {}, onSend = () => false, onEarth = () => {}, earthMaps, covered = () => [], pages = () => [], onReady = () => {}, onAct = () => {}, onAloft = () => {} } = {}) => {
  let look = lookNow(), ready = false, rising = 0; const tellPace = createPace(), dropLook = onLook((next) => { look = next; fit(); });
  let has = { date: "2016-06-11", bars: () => null, lines: () => null, his: new Set(), spots: () => [], ground: () => null, marks: [], regions: [], region: null, nova: false, weapons: { gone: {}, moons: [], ships: [], roads: [], holes: {}, craters: {}, eaten: {} }, homes: {}, lived: () => false, seats: [], sight: null, others: null, here: null };
  const layer = (name) => { const one = document.createElement("canvas"); one.className = name; Object.assign(one.style, { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }); box.append(one); return one; };
  const under = layer("galaxy"), over = layer("stars"), lanesOn = layer("lanes"), othersOn = layer("others"), ballOn = layer("globe"), hoopOn = layer("hoop"), landsOn = layer("lands"), shipsOn = layer("ships"), low = document.createElement("div"), haze = document.createElement("div"), names = document.createElement("div");
  for (const one of [low, haze, names]) { Object.assign(one.style, { position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }); box.append(one); } low.style.opacity = 0; haze.style.opacity = 0; names.className = "oh-zoom-names";
  const galaxy = createGalaxyView(under), sky = createStars(over), globe = createGlobe(ballOn), ships = createShipsOn(shipsOn, { onPick, onAloft }), lands = createLandsOn(landsOn), lanes = createLanesOn(lanesOn), rivals = createOthersOn(othersOn, { roadOf: ({ from, to, engine, left, due, lanes: along }) => roadOver({ from, to, engine, leaves: left, arrives: due }, { spot: (key) => whereIs(key) || whereIs(starOf(key) || "sun"), sun: THE_SUN, lanes: along }) }), actsOn = createActsOn(landsOn);
  let W = 1, H = 1, R = 1, frame = 0, gone = false, last = 0, day = 0, lon = 0, tilt = 0.34, spun = 0, worn = "", pointer = null, target = null, fly = [], drift = null, rows = [], pace = [], hand = null, aimed = "";
  const now = { x: SUN.x, y: SUN.y, l: 0 }, off = { x: 0, y: 0 }, pan = { x: 0, y: 0 }; let aim = 0;
  let star = THE_SUN, worlds = ofSun(has.date), ball = worlds.find((one) => one.earth), round = sky.build(worlds); sky.around(star, worlds, has.date);
  let spot = null, standing = null, painted = new Map(), landed = false;
  // (As green as he has made each of them, and the ones only known since then.)
  const barsHere = (one) => { const were = has.weapons.were?.[one.place]; return were ? barsNow(were) : !one.earth && has.bars(one.place); }, greened = (all) => { for (const one of all) { const bars = barsHere(one); if (bars) one.bars = bars; } return all; }, worldsNow = () => { const { gone: lost, moons, eaten = {} } = has.weapons, off = (one) => lost[one.place] && breaks?.whole !== one.place; return [...greened(star.sun ? ofSun(has.date) : star.hole ? [] : ofStar(star, has.homes)).filter((one) => !(off(one) && one.of?.place === one.place) && !(eaten[one.place] && (one.field || off(one)))).map((one) => (off(one) ? leftOf(one) : one)), ...moons.filter((one) => one.star === star.key).map(moonHere)]; }, nearOnes = () => (has.nova ? [...NEAR_STARS, NOVA_SUN] : NEAR_STARS);
  const dl = { near: ln(80), pick: ln(0.6), whole: () => ln(galaxy.far()) };

  // --- What each world looks like: worked out a little at a time, the one he is going to first ------------------------------------------------
  const skins = new Map(), maps = new Map(); let jobs = [], busy = false;
  const cloudsOf = () => loadMaps("mars").then((all) => all.clouds);
  function* skinOfGiant(key) { const w = 640, h = 320, given = { w, h, data: new Uint8ClampedArray(w * h * 3) }; for (let row = 0; row < h; row += 4) { skinOf(key, { given, row, end: row + 4 }); yield; } return given; }
  function* plainSkin(key) { const w = 512, h = 256, given = { w, h, data: new Uint8ClampedArray(w * h * 3) }; for (let row = 0; row < h; row += 4) { skinOf(key, { given, row, end: row + 4, w, h }); yield; } return given; }
  const run = (work) => new Promise((done) => { jobs.push({ work, done }); });
  const someWork = (ms) => { const until = performance.now() + ms; while (jobs.length && performance.now() < until) { const next = jobs[0].work.next(); if (next.done) jobs.shift().done(next.value); } };
  const dress = async (one) => {
    if (one.ship) { maps.set(one.key, await loadMaps("moon")); return null; }
    if (one.earth) { const all = await earthMaps(await cloudsOf()); maps.set(one.key, all); return run(skinning(all, "earth", one.bars, 768, 384)); }
    if (!one.solid) return (one.globe && await loadGiant(one.globe)) || run(skinOfGiant(one.globe || one.key));
    // (Its own maps where the game has them. Any other of the Sun's, and every moon he can land on, has those made from its skin.)
    if (star.sun || (one.of && !one.twin) || one.key === NOVA) { const all = await (one.of && one.skin ? loadSkin(one.skin) : loadMaps(one.place)); maps.set(one.key, all); painted.set(one.key, one.bars); await new Promise((r) => { setTimeout(r); }); return one.key === "mars" && sameBars(one.bars, barsNow(START.mars)) ? pictureSkin("mars") : one.key === "moon" && sameBars(one.bars, barsNow(START.moon)) ? pictureSkin("moon") : one.of || one.key === NOVA || one.key === "venus" || !sameBars(one.bars, barsNow(START[one.key])) ? run(skinning(all, one.place, one.bars, 512, 256)) : run(plainSkin(one.key)); }
    const made = await finished(one.key, await run(one.twin ? madeMaps(one, 1024, 512) : madeMaps(one))), all = { ...made, clouds: await cloudsOf() }; maps.set(one.key, all); await new Promise((r) => { setTimeout(r); }); painted.set(one.key, one.bars); return one.twin ? run(skinning(all, one.place, one.bars, 1024, 512)) : run(skinning(all, one.place, one.worn?.far || one.bars, 384, 192, one.home));
  };
  const dressAll = async () => {
    if (busy) return; busy = true;
    for (;;) { const it = round.find(({ one }) => one === ball && !one.dressed) || round.find(({ one }) => isPair(one, ball) && !one.dressed) || round.find(({ one }) => ball && one.of === ball && !one.dressed) || round.find(({ one }) => !one.dressed); if (!it || gone) break; const mine = round; it.one.dressed = true; const skin = skins.get(it.one.key) || await dress(it.one).catch((error) => { console.warn(it.one.key, error); return null; }); if (skin) { skins.set(it.one.key, skin); if (mine === round) it.wear(skin); } }
    busy = false;
  };
  // (How far he has gone round the black hole he is at, by hand.)
  const about = { turn: 0, tilt: 0 };
  const arrive = (next) => { if (next.key === star.key) return; endBreak(); star = next; about.turn = about.tilt = 0; worlds = worldsNow(); ball = null; spot = null; worn = ""; jobs = []; busy = false; for (const [key, edges] of [...cut]) if (!edges) cut.delete(key); for (const key of [...maps.keys()]) if (key.startsWith("p:") && key !== NOVA) maps.delete(key); if (skins.size > 60) skins.clear(); round = sky.build(worlds); sky.around(star, worlds, has.date); dropGround(); };

  // --- A world that is destroyed ----------------------------------------------------------------------------------------------------------------
  // `breaks`: { place, whole: the world as it was is still drawn, made: all is ready, running, s: seconds since it began, held: how far off he is kept }. Till it begins he sees the world itself.
  let breaks = null, opened = false, armed = [];
  const again = () => { const at = ball?.place, beside = ball?.of?.place === ball?.place; worlds = worldsNow(); round = sky.build(worlds); sky.around(star, worlds, has.date); worn = ""; if (at) { ball = worlds.find((one) => one.place === at && (beside || one.of?.place !== at)) || worlds.find((one) => one.place === at) || null; if (!ball) spot = null; if (!ball?.solid) dropGround(); } };
  const endBreak = () => { if (!breaks) return; const { made } = breaks; breaks = null; if (made) sky.weapons().letGo(); };
  const breakUp = async (place) => {
    if (!has.weapons.gone[place]) return; const its = starBy(starOf(place)); if (its.key !== star.key) arrive(its); endBreak(); const mine = breaks = { place, whole: place, made: false, running: false, s: 0, held: 0 }; again(); to({ level: 1, place });
    const one = worlds.find((it) => it.place === place && it.of?.place !== place), skin = one && (skins.get(one.key) || await dress(one).catch(() => null)); if (gone || breaks !== mine) return; if (!skin) { breaks = null; again(); return; }
    const all = maps.get(one.key), { air } = one.bars; sky.weapons().ready({ heights: all?.heights, clouds: one.solid && air > 0.02 ? all?.clouds : null, skin, air: one.rim, cloudy: clamp(air * 1.3, 0, 1) }); mine.made = true;
  };
  // How much further off he is held where little of the map is free (the news beside it): so far that the ship, left of the world, is still to be seen.
  // (`goes`: the card that stands beside the world and goes with it. It only needs the room it takes there: measured as the others are it came nearer as the world grew smaller, and the world smaller still.)
  const HELD = 7.4, roomFor = () => Math.max(1, (2.25 * (H / 2 / HALF_LENS / HELD)) / Math.max(60, Math.min(W / 2, ...overIt.map(([left, , right, , goes]) => (goes ? 2.25 * (W / 2 - (right - left) - 62) : left - W / 2)).filter((half) => half > 60))));
  // One step of it. (Once it runs he is held at the right distance, till he moves the picture himself.)
  const breakOn = (gap) => {
    if (!breaks?.made) return;
    if (!breaks.running) { if (ball?.place !== breaks.place || fly.length || Math.abs(aim - now.l) > 0.06) return; Object.assign(breaks, { running: true, whole: "", lon, tilt }); again(); breaks.held = aim = ln(ball.was.size * HELD * roomFor()); return; }
    breaks.s += gap / 1000; if (aim === breaks.held && ball?.was) breaks.held = aim = ln(ball.was.size * roomFor() * mix(HELD, 11, still() ? 0.6 : filmAt(breaks.s).back));
    if (breaks.s > (still() ? STILL.lasts : LASTS)) endBreak();
  };
  // --- A superweapon seen at its work over a world, from beginning to end (weapons/acts.js) --------------------------------------------------------
  // `acts`: { kind, place, land: what a Long Stone strikes or the country a Falling Legion comes down on, id: of one that has its rest elsewhere, finding: that country is still being looked up, running, s: seconds since it began, held: how far off he is kept }. The others have a picture of their own (`onAct`).
  let acts = null; const FROM = 8;
  const play = ({ kind, place = "", land = null, country = "", id = "", how = "" }) => { const as = kind === "grasp" && how === "carry" ? "carry" : kind; if (breaks || !ACTED[as]) return; if (!place) { onAct(kind); return; } const its = starBy(starOf(place)); if (its.key !== star.key) arrive(its); const mine = { kind, as, place, land, id, finding: Boolean(country), running: false, s: 0, held: 0 }; acts = mine; if (country) findLand(has.ships?.world, country).then((found) => Object.assign(mine, { land: found, finding: false })); to({ level: 1, place }); };
  const actOn = (gap) => {
    if (!acts) return;
    if (!acts.running) { if (ball?.place !== acts.place) { if (!fly.length) acts = null; return; } if (acts.finding || fly.length || Math.abs(aim - now.l) > 0.06) return; Object.assign(acts, { running: true, held: ln(ball.size * FROM * roomFor()) }); aim = acts.held; }
    if (ball?.place !== acts.place) { acts = null; return; } if (acts.land && acts.s < 2) { const [x, y] = NEARER[acts.kind]; turnTo(acts.land, x, y, still() ? 1 : 1 - Math.exp(-gap / (acts.kind === "legion" ? 240 : 90))); }
    acts.s += gap / 1000; if (acts.s > (still() ? STILL.lasts : ACTED[acts.as].lasts)) acts = null;
  };

  // The superweapons at this star that aren't worlds, and the world that comes apart, for sky.js. Their names are written by shipsOn.js (`armed`).
  // (`LEAST`: half how long one is drawn at rest, in points of the picture. The Flare Hook lies close to the fire.)
  // (Beside each other on the side of the star nearest to him, where neither his card nor the rail lies over them.)
  const RESTS = { out: 0.8, near: 0.45, turn: 4.72 }, LEAST = { sunderer: 25, rookery: 30, legion: 27, comets: 24, stone: 23, flare: 26, dark: 20, thief: 21, seed: 19, storm: 26, knell: 28, maw: 29, scythe: 28, grasp: 27, hush: 25 };
  // Where one stands by a world: beside it from far off, and from near by as far off as it is when it is at work there.
  const seatBy = (v, places, kind, by, n) => {
    const at = worlds.findIndex((it) => it.place === by && it.of?.place !== by); if (at < 0) return null; const { x, y } = places[at], p = seenAt(v, W, H, x, y), r = (worlds[at].was || worlds[at]).size / v.far * p.k, [dx, dy] = wayAt(n), away = Math.max(46, 2.1 * r) * v.far / p.k;
    return { on: worlds[at], x: x + dx * away, y: y + (dy * away) / C, least: Math.max(LEAST[kind] || 17, 0.154 * r), way: [dx, dy, 0.32] };
  };
  // Where one is, and the way it goes: at rest, on a road that takes its days (`leg`), or seen to fly to where it has come (`hops`). `road`: that road in the picture, for shipsOn.js.
  const flightOf = (one, hop, seat, beside, whole) => {
    const rest = (one.by && !one.leg && seat(one.by)) || beside; if (!hop && !one.leg) return rest;
    const edge = (key) => { const its = starBy(key), dx = (its?.x ?? star.x + 1) - star.x, dy = (its?.y ?? star.y) - star.y, d = Math.hypot(dx, dy) || 1; return { x: star.x + (dx / d) * REACH * 2.4, y: star.y + (dy / d) * REACH * 2.4 }; };
    let from, to = rest, share, by = null;
    if (hop) {
      const t = hop.t / hop.lasts; from = hop.start || rest;
      if (hop.from.star !== hop.to.star) { const comes = hop.to.star === star.key; if (comes ? t < 0.5 : t > 0.5) return null; from = comes ? edge(hop.from.star) : from; to = comes ? rest : { ...beside, ...edge(hop.to.star) }; share = comes ? 1 - (1 - (t - 0.5) * 2) ** 2.4 : (t * 2) ** 2.4; } else share = eased(t);
    } else {
      const { leg } = one, ride = rides.get(one.id) || {}, goal = shareOn(leg, has.date) ?? 0; share = ride.leg === leg.left ? ride.share + (goal - ride.share) * (still() ? 1 : 1 - Math.exp(-lately / 600)) : goal; rides.set(one.id, { ...ride, leg: leg.left, share });
      from = (leg.by && seat(leg.by)) || beside; to = seat(leg.place) || beside; by = leg.by ? roadOver({ from: leg.by, to: leg.place, engine: leg.engine, leaves: leg.left, arrives: leg.due }, { spot: whereIs, sun: THE_SUN }) : null;
    }
    // (Along the road the fleets take where there is one, from the one place it stands to the other; or over in a wide curve.)
    const a = by?.(0), b = by?.(1), dx = to.x - from.x, dy = to.y - from.y, at = (t) => { const p = a && b && by(t); if (p) return { x: p.x + mix(from.x - a.x, to.x - b.x, t), y: p.y + mix(from.y - a.y, to.y - b.y, t) }; const bow = Math.sin(t * Math.PI) * 0.14; return { x: from.x + dx * t - dy * bow, y: from.y + dy * t + dx * bow }; };
    const p = at(share), next = at(Math.min(1, share + 0.01)), was = at(Math.max(0, share - 0.01)), ahead = Math.hypot(next.x - was.x, (next.y - was.y) * C) || 1, turn = smooth(0.8, 0.98, share), aims = to.way || [0, 0, 0], nose = [(was.x - next.x) / ahead, ((was.y - next.y) * C) / ahead, 0.25];
    return { x: p.x, y: p.y, least: mix(from.least || LEAST[one.kind] || 17, to.least, share), way: to.way ? nose.map((n, i) => mix(n, aims[i], turn)) : nose, much: whole, road: { share, points: Array.from({ length: 33 }, (_, n) => at(n / 32)) } };
  };
  // Which of them are being seen to fly to where they have come, { one, from, to, used, t, lasts, start, then: what is seen once it is there }; and where each was last drawn.
  const hops = new Map(), rides = new Map(); let trips = [], lately = 16;
  const setOff = (all) => { for (const { late, ...hop } of all) { const id = hop.one.id, old = hops.get(id), had = rides.get(id), start = had?.star === star.key && hop.from.star === star.key ? { x: had.x, y: had.y, least: LEAST[hop.one.kind] || 17 } : null, world = worlds.find((one) => one.place === hop.to.by), to = world ? spotOf(world) : star, lasts = lastsFor(start ? Math.hypot(to.x - start.x, to.y - start.y) / REACH : 0.5, hop.from.star !== hop.to.star); hops.set(id, { ...hop, start, lasts, t: late ? lasts / 2 : 0, then: null }); old?.then?.(); } };
  const flyOn = (gap) => { lately = gap; for (const [id, hop] of [...hops]) { hop.t += gap / 1000; if (hop.t < hop.lasts) continue; hops.delete(id); hop.then?.(); } };
  // Does it now, or once the one that is on its way there has come.
  const onceThere = (place, at, what) => { const hop = [...hops.values()].find(({ to }) => (place ? to.by === place : to.star === at)); if (hop) hop.then = what; else what(); return Boolean(hop); };
  // Where each lies at rest beside this star, by number: it keeps its place while others set off or come, and one that comes takes the first that is free.
  const berths = new Map(), berthOf = ({ id }) => { const had = berths.get(id); if (had?.star === star.key) return had.n; const taken = new Set([...berths.values()].filter((one) => one.star === star.key).map(({ n }) => n)); let n = 0; while (taken.has(n)) n += 1; berths.set(id, { star: star.key, n }); return n; };
  const weaponsDrawn = (v, places, film, clear, close) => {
    trips = []; for (const [id, { one, from, to, t, lasts }] of hops) if (from.star !== to.star) trips.push({ id, name: one.name, kind: one.kind, from: from.star, to: to.star, share: eased(t / lasts) });
    const run = film && worlds.find((one) => one.was && one.place === breaks.place), at = run && places[worlds.indexOf(run)], rows = [], seconds = still() ? 0 : day, near_ = 1 - close, whole = smooth(ln(0.6), ln(0.25), now.l) * near_, stood = {}; armed = []; let busy = Boolean(run);
    for (const [id, { star: at }] of [...berths]) if (!hops.has(id) && !has.weapons.ships.some((one) => one.id === id && one.star === at)) berths.delete(id);
    // (`r`: how much of it he can press, and the ring round it. At rest close to a world it is drawn as large as it is: 0.62 of half its length, as most are longer than high.)
    const put = (one, spot, row) => { const p = seenAt(v, W, H, spot.x, spot.y), veil = one?.kind === "winter", hangs = HANGS[one?.kind], to = row.over && veil ? veilTo(row.sun) : hangs?.rests || hangs?.way || SHIP.from, out = row.over ? (row.size / v.far) * (veil ? VEIL.high : hangs?.high || SHIP.bow + 0.08) : 0, from = (out * p.k) / Math.max(0.3, 1 - (out * to[2]) / p.deep), r = row.over && (veil || hangs) ? ((row.size * (hangs || VEIL).size) / v.far) * p.k : Math.max(row.least, (0.62 * row.size * p.k) / v.far); rows.push({ off: 0, open: 0, charge: 0, rings: 0, heat: 0, seconds, kind: one?.kind || "sunderer", ...row, x: spot.x, y: spot.y }); if (one && row.much > 0.1) armed.push({ id: one.id, name: one.name, x: p.x + from * to[0], y: p.y - from * to[1], deep: p.deep, r: Math.max(16, r), below: one.kind === "sunderer" && r > 30, much: row.much, road: row.road, ground: spot }); };
    for (const one of [...has.weapons.ships.filter(({ id }) => !hops.get(id)?.used), ...[...hops.values()].filter(({ used }) => used).map((hop) => hop.one)]) {
      const hop = hops.get(one.id); if (one.star !== star.key && hop?.from.star !== star.key) continue; if (one.kind === "shore") { const p = seenAt(v, W, H, star.x, star.y), much = whole * clear; if (much > 0.1) armed.push({ id: one.id, name: one.name, x: p.x, y: p.y, deep: p.deep, r: ((largeOf(star.look) * 1.95) / v.far) * p.k, much }); continue; }
      const over = one.place && !hop ? worlds.findIndex((it) => it.place === one.place && !it.field && it.of?.place !== one.place) : -1;
      if (over >= 0) { if (acts?.running && one.kind === acts.kind && one.place === acts.place) continue; put(one, places[over], { over: true, size: worlds[over].size, least: 13, sun: worlds[over].lit, much: whole * places[over].much }); continue; }
      // (The one that is over the world that comes apart isn't at rest as well; nobody else is given its room.)
      if (busy && one.kind === "sunderer" && one.by === breaks.place && !hop) { busy = false; stood[one.by] = (stood[one.by] ?? -1) + 1; continue; }
      const n = berthOf(one), angle = RESTS.turn + 0.2 * (n % 2 ? 1 : -1) * Math.ceil(n / 2), out = REACH * (one.kind === "flare" ? RESTS.near : RESTS.out), beside = { x: star.x + out * Math.cos(angle), y: star.y + out * Math.sin(angle), least: LEAST[one.kind] || 17, way: null, much: whole * clear }, it = flightOf(one, hop, (by) => { const seat = seatBy(v, places, one.kind, by, by === one.by && !one.leg ? (stood[by] = (stood[by] ?? -1) + 1) : 0); return seat && { ...seat, much: whole * (seat.on === ball ? 1 : clear) }; }, beside, whole); if (!it) continue;
      rides.set(one.id, { ...rides.get(one.id), star: star.key, x: it.x, y: it.y }); put(one, it, { over: false, size: 0.0003, least: it.least, way: it.way, road: it.road, charge: one.kind === "flare" && one.flared ? 1 : 0, sun: [-Math.cos(angle), 0.35, 0.6], much: acts?.running && (acts.id === one.id || (acts.kind === one.kind && one.by && one.by === acts.place)) ? 0 : it.much });
    }
    // (The Errant Moon is drawn and named among the worlds: here only the ring round it, and where its road begins.)
    worlds.forEach((one, n) => { if (one.ship && places[n].much > 0.1) { const p = seenAt(v, W, H, places[n].x, places[n].y); armed.push({ id: one.id, name: "", x: p.x, y: p.y, deep: p.deep, r: Math.max(15, (one.size / v.far) * p.k), much: places[n].much * near_, ground: { x: places[n].x, y: places[n].y } }); } });
    if (!run) return { rows, breaking: null }; put(null, at, { over: true, size: run.was.size, least: 0, off: film.off, open: film.open, charge: film.charge, rings: film.rings, heat: film.heat, sun: run.lit, much: film.much * near_, seconds: breaks.s });
    return { rows, breaking: { x: at.x, y: at.y, size: run.was.size, sun: run.lit, lon: breaks.lon, tilt: breaks.tilt, part: film.part, hit: film.hit, much: film.much, seconds: breaks.s } };
  };

  // --- Where everything is ----------------------------------------------------------------------------------------------------------------------
  const spotOf = (one) => { if (!one) return star; const to = one.of ? spotOf(one.of) : star, r = one.of ? one.off : one.out; return { x: to.x + r * Math.cos(one.turn), y: to.y + r * Math.sin(one.turn) }; };
  // (A giant is all cloud: he comes close to it and no further. Where he can stand is on the moon beside it.)
  // (Where nothing is built he comes no nearer than shows the land and what lies beside it.)
  // (And never down to the ground of a world others live on: only their city is theirs down there, and that is seen by going there.)
  const lived = (one) => Boolean(one?.solid && !one.earth && !one.ship && has.lived(one.place)); let asGround = false;
  const bottom = () => (lived(ball) ? ln(nearHome(ball.size)) : !ball ? ln(star.hole ? NEAREST : Math.min(0.02, largeOf(star.look) * 13)) : ball.field ? ln(ball.size * 0.7) : !ball.solid ? ln(ball.size * 3.4) : ball.earth || standing?.plots.length || has.ground(ball.place, spot?.id || "")?.free?.length ? ln(lowest(ball.size)) : mix(ln(landing(ball.size)), ln(lowest(ball.size)), ARRIVED + 0.04));
  // The spot in the middle from `l` off, on the way to the star and the ball he has chosen.
  // (In step with the distance, so that the ball he goes to stays in the picture all the way.)
  const middle = (l) => {
    const far = Math.exp(l), out = smooth(ln(star.sun ? 26000 : 18000), dl.whole(), l), s = smooth(ln(0.12), ln(8), l); let x = star.x, y = star.y;
    if (ball) { const to = spotOf(ball), least = wholeWorld(ball.size) * 1.3, w = 1 - clamp((far - least) / (SYSTEM * 0.8 - least), 0, 1); x += (to.x - x) * w; y += (to.y - y) * w; }
    x = mix(x, 0, out); y = mix(y, -2500, out); return { x: x + (off.x * s + pan.x) * far, y: y + (off.y * s + pan.y) * far };
  };
  const view = () => ({ x: now.x, y: now.y, far: Math.exp(now.l) });

  // --- The ground of the world he is over: the piece of it at the place he goes down to -------------------------------------------------------
  // (The one he was on before stays as it is, unseen and still, so that going back there is no wait: never more than that one.)
  let ground = null, asked = "", kept = null;
  const letGoOf = (one) => { one?.own.destroy(); one?.canvas.remove(); }, dropGround = () => { asked = ""; if (ground) { letGoOf(kept); kept = ground; kept.canvas.style.display = "none"; kept.own.rest(true); ground = null; } };
  // (Each region with its border: its own, or as it was cut from what he sees. Those of a giant are on the moon beside it.)
  const cut = new Map(); let bordered = { from: null, by: null, all: [] };
  const cutHere = () => { const one = ball, with_ = one && one.solid && !one.earth && maps.get(one.key); if (!with_ || cut.has(one.place)) return; if (cut.size > 80) cut.clear(); const mine = has.spots(one.place); if (mine.some(({ edge }) => edge)) { cut.set(one.place, null); return; } cut.set(one.place, null); run(cutLands(one.place, with_.heights)).then((edges) => { cut.set(one.place, edges); }); };
  const spotsHere = () => {
    const from = ball ? has.spots(ball.place) : [], by = ball && ball.solid ? cut.get(ball.place) : null; if (!by) return from;
    if (bordered.from !== from || bordered.by !== by) bordered = { from, by, all: from.map((one) => (by.has(one.id) ? { ...one, edge: by.get(one.id) } : one)) }; return bordered.all;
  };
  // Another world, which turns the side to him where most people of his live.
  const choose = (one) => { if (one === ball) return; ball = one; spot = null; letLoose(); const home = spotsHere().filter((it) => it.his).sort((a, b) => b.people - a.people)[0]; if (home) { lon = (home.lng * Math.PI) / 180; tilt = clamp((home.lat * Math.PI) / 180, -1.2, 1.2); } else tilt = 0.27; if (one?.type?.locked || (one?.type?.face && !home)) { lon = one.type.locked || one.type.face; tilt = 0.2; } went = lon; };
  // (Where he goes down when he hasn't chosen: the place nearest to the middle of what he sees.)
  // (Two stars so near each other that they can't be told apart are pressed as the one whose name is shown, and a name is pressed as its star, unless another star is right under it.)
  const starUnder = (px, py) => { const near = nearestStar(px, py), v = view(), at = near.one && seenAt(v, W, H, near.one.x, near.one.y); if (at && near.d < 11) return starNames.some(({ one }) => one === near.one) ? near : { one: starNames.find(({ one }) => { const to = seenAt(v, W, H, one.x, one.y); return Math.hypot(to.x - at.x, to.y - at.y) < 9; })?.one || near.one, d: near.d }; const named = starNames.find(({ box: b }) => px > b[0] && px < b[2] && py > b[1] && py < b[3]); return named ? { one: named.one, d: 0 } : near; };
  const under_ = () => { let best = null, most = -2; for (const one of spotsHere()) { const { z } = onBall(one.lng, one.lat, lon, tilt); if (z > most) { most = z; best = one; } } return best; };
  const piece = (one) => { const it = has.ground(one.place, spot?.id || "") || {}; return { place: it.place || one.place, seed: it.seed || 0, shore: it.shore || "", near: it.near || "", rings: ringsOf(it.plots || [], it.free || []), home: one.home || "", ...(spot && one.bars && madeOn(it.place || one.place, one.bars) ? { made: { place: it.place || one.place, bars: one.bars, lng: spot.lng, lat: spot.lat } } : {}) }; };
  // (A large town is looked at from farther off; and its middle is the middle of what nothing lies over.)
  const broad = () => { const last = [...(standing?.plots || []).map(({ at }) => at), ...(standing?.free || [])].reduce((a, b) => Math.max(a, b), 0); return last < plotsWithin(1) ? 1 : last < plotsWithin(2) ? 1.12 : last < plotsWithin(3) ? 1.36 : 1.72; };
  const beside = () => { const tall = overIt.filter(([, , , foot]) => foot > H * 0.5), left = Math.max(...tall.filter(([, , right]) => right < W / 2).map(([, , right]) => right)), right = Math.min(...tall.filter(([from]) => from > W / 2).map(([from]) => from)); return Number.isFinite(left) && Number.isFinite(right) ? Math.max(0, (left + right - W) / 2) : 0; };
  const standAs = () => { const it = has.ground(ball?.place, spot?.id || "") || {}; return { plots: it.plots || [], free: it.free || [], pick: it.pick ?? -1, towers: Boolean(it.towers), flags: it.flags || [], signs: it.signs || [], bars: ball.bars }; };
  const showStanding = (all = false) => { standing = toldTo(ground, { place: ball?.place, spot: spot?.id }, standAs, standing, all); };
  const wantGround = async (one) => {
    if (!spot) { spot = under_(); } const what = piece(one), key = `${one.place}:${JSON.stringify(what)}`; const at = spot?.id; if (asked === key && ground && (ground.late || ground.spot !== at)) { ground.spot = at; showStanding(true); } if (asked === key || one.earth || !one.solid) return; const again = kept?.key === key ? kept : null; if (again) kept = null; dropGround(); asked = key;
    if (again) { ground = again; ground.spot = at; ground.part = undefined; ground.canvas.style.display = ""; if (ground.W !== W || ground.H !== H) ground.own.resize(W, H); showStanding(true); return; }
    const { createGround } = await import("../ground/scene.js"); if (asked !== key) return;
    const canvas = document.createElement("canvas"); Object.assign(canvas.style, { position: "absolute", inset: 0, width: "100%", height: "100%" }); low.append(canvas);
    const own = await createGround(canvas, { ...what, still, fine: look.sharp > 1, wanted: () => asked === key && !gone, onPick: (at) => has.ground(ball?.place, spot?.id || "")?.onPick?.(at) }); if (asked !== key || gone) { own?.destroy(); canvas.remove(); return; }
    own.resize(W, H); ground = { key, own, canvas, place: one.place, spot: at, near: what.near, W, H }; showStanding(true);
  };

  // --- What can be pressed, and what is under the pointer
  const starsNow = (v) => {
    const { far } = v, out = [], guides = new Set(), wide = far * HALF_LENS * 1.25 * Math.max(1, W / H), put = (one, seen, big) => { const dx = one.x - v.x, dy = one.y - v.y; if (Math.abs(dx) > wide * 1.7 || Math.abs(dy) > wide * 1.9 || seen < 0.01) return; const at = seenAt(v, W, H, one.x, one.y); if (at.deep < 0.1 || at.x < -60 || at.x > W + 60 || at.y < -60 || at.y > H + 60) return; out.push({ one, rx: dx / far, ry: dy / far, at, seen, size: big, tint: LIGHT[one.look] || LIGHT.yellow }); }, sizeOf = (one) => ({ red: 17, orange: 23, yellow: 29, white: 42, dead: 19, giant: 56, ember: 15, pulsar: 20, magnet: 21, hyper: 74, blue: 62, spiral: 46, touching: 31, flat_: 46 }[one.look] || 23) * clamp((60 / far) ** 0.22, 0.75, 1.9);
    if (far < 900) { const seen = smooth(ln(900), ln(90), ln(far)); put(THE_SUN, seen, sizeOf(THE_SUN)); for (const one of nearOnes()) put(one, seen, sizeOf(one)); }
    // (A black hole is there from as far off as a region's own stars, and the one in the middle of the galaxy can be found from anywhere, long before anything is seen of it.)
    for (const one of HOLES) { const seen_ = one.great ? 1 : far < 24000 ? smooth(ln(24000), ln(14000), ln(far)) : 0; if (!seen_) continue; put(one, seen_, 0); const row = out.at(-1); if (row?.one === one) row.size = holeSize(one, far, row.at.k, H); }
    // (From farther off a few of the made ones stand for all of them, the same few all the way in, so that there is always something to steer by.)
    for (const [wide_, most] of [[30, 3800], [13, 1600], [5, 640], [2, 260]]) if (far < most) { const cell = CELL * wide_, seen = smooth(ln(most), ln(most * 0.6), ln(far)), n = Math.min(6, Math.ceil((wide * 1.35) / cell)), a = Math.floor(v.x / cell), b = Math.floor(v.y / cell); for (let i = -n; i <= n; i += 1) for (let j = -n; j <= n; j += 1) { const dice = hashed(`${wide_}:${a + i}:${b + j}`), one = starsOfSquare((a + i) * wide_ + Math.floor(dice * wide_), (b + j) * wide_ + Math.floor(((dice * 97) % 1) * wide_))[0]; if (one && !guides.has(one.key)) { guides.add(one.key); put(one, seen, sizeOf(one) * 1.15); if (out.at(-1)?.one === one) out.at(-1).guide = true; } } }
    if (far < 110) { const seen = smooth(ln(110), ln(46), ln(far)), n = Math.ceil((wide * 1.35) / CELL), a = Math.floor(v.x / CELL), b = Math.floor(v.y / CELL); if (far > 0.5) for (let i = -n; i <= n; i += 1) for (let j = -n; j <= n; j += 1) for (const one of starsOfSquare(a + i, b + j)) if (!guides.has(one.key) && (look.stars === 1 || hashed(one.key) < look.stars || one.key === star.key)) put(one, seen, sizeOf(one)); }
    if (far < 15000) { const seen = smooth(ln(15000), ln(8000), ln(far)), near = new Set(); for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) { const one = regionAt(v.x + i * 3000, v.y + j * 3000); if (one) near.add(one.n); } for (const n of near) { for (const one of starsIn(n)) put(farStar(one), seen, 26); for (const one of realOddIn(n)) if (one.ly > 60) put(farStar(one), seen, sizeOf(one)); } }
    if (far < 900) for (const one of realOddIn(regionAt(SUN.x, SUN.y).n)) if (one.ly <= 60) put(farStar(one), smooth(ln(900), ln(90), ln(far)), sizeOf(one));
    if (!out.some(({ one }) => one.key === star.key) && far < 900) { if (!star.hole) put(star, 1, sizeOf(star)); } return out;
  };
  // A star he has folded (runtime/space/age/weapons.js) is drawn as a black hole wherever it is, and keeps its worlds. Its dark is half as wide as our Sun, so that its light stays inside the first of those.
  const holed = (one) => Boolean(has.weapons.holes[one.key]), folded = (all, v) => {
    if (!Object.keys(has.weapons.holes).length) return all; const out = all.map((row) => (holed(row.one) ? { ...row, one: { ...row.one, hole: true, great: false, roll: hashed(row.one.key) * 1.2 - 0.6, rise: 0.14 + 0.6 * hashed(`${row.one.key}:rise`), warm: hashed(`${row.one.key}:warm`) }, size: Math.max(((STAR * 0.5) / v.far) * row.at.k, H * 0.003) } : row));
    if (holed(star) && !all.some(({ one }) => one.key === star.key)) { const at = seenAt(v, W, H, star.x, star.y); out.push(...folded([{ one: star, rx: (star.x - v.x) / v.far, ry: (star.y - v.y) / v.far, at, seen: 1, size: 0 }], v)); } return out;
  };
  const laid = new Map(), farStar = (one) => { if (!laid.has(one.key)) laid.set(one.key, { ...one, x: one.spot.x, y: one.spot.y, picked: true }); return laid.get(one.key); };
  // (What he knows nothing of is a point of light, and nothing more: it has no name, and can't be pointed at, pressed or come near to. runtime/space/map/sight.js.)
  const lit = ({ key }) => !has.sight || (key === star.key && now.l < dl.pick) || key === NOVA_SUN.key || has.sight.star(key) !== "dark", litRegion = (n) => !has.sight || has.sight.region(n) !== "dark";
  const nearestStar = (px, py, l) => { const m = l === undefined ? view() : { ...middle(l), far: Math.exp(l) }; let best = null, least = Infinity; for (const row of starsNow(m)) { if (!lit(row.one)) continue; const d = offIt(row, px, py); if (d < least) { least = d; best = row.one; } } return { one: best, d: least }; };
  const nearestWorld = (px, py) => { const v = view(); let best = null, least = Infinity; for (const one of worlds) { const to = spotOf(one), at = seenAt(v, W, H, to.x, to.y), d = Math.max(0, Math.hypot(at.x - px, at.y - py) - ((one.field ? one.size * 0.4 : one.size) / v.far) * at.k); if (d < least) { least = d; best = one; } } return { one: best, d: least }; };

  // (Twin worlds always turn the same side to each other: turned under his hand, both go round, and the nearer one stands before the other.)
  const isPair = (one, two) => (one?.twin && one.of === two) || (two?.twin && two.of === one);
  let went = lon; const goRound = () => { const twin = ball.twin ? ball : worlds.find((one) => one.twin && one.of === ball), by = went - lon; if (!twin || !by) return; const was = spotOf(ball); twin.turn += by; const is = spotOf(ball); now.x += is.x - was.x; now.y += is.y - was.y; };
  const inFront = (one, here, size) => { const a = spotOf(one), b = spotOf(ball); if (a.y >= b.y) return null; const at = seenAt(view(), W, H, a.x, a.y); return [(at.x - here.x) / size, (here.y - at.y) / size, one.size / ball.size]; };

  // Where on the world he is at a point of the picture is, { lng, lat }, or null beside it.
  const pointOn = (px, py) => { if (!ball) return null; const v = view(), to = spotOf(ball), at = seenAt(v, W, H, to.x, to.y), r = (ball.size / v.far / HALF_LENS) * (H / 2), x = (px - at.x) / r, y = (at.y - py) / r, d = x * x + y * y; if (d > 0.96) return null; const z = Math.sqrt(1 - d), c = Math.cos(tilt), s = Math.sin(tilt), up = y * c + z * s, out = z * c - y * s; return { lng: ((((lon + Math.atan2(x, out)) * 180) / Math.PI + 540) % 360 + 360) % 360 - 180, lat: (Math.asin(clamp(up, -1, 1)) * 180) / Math.PI }; };
  // (What he points at may be beside the world by then: it comes as near to that as it can, and never all at once.)
  // Turns the world till `at` ({ lng, lat }) is `x`, `y` from its middle (in its own radii), a part of the way at a time.
  const turnTo = ({ lng, lat }, x, y, part) => { const out = Math.hypot(x, y); if (out > 0.92) { x *= 0.92 / out; y *= 0.92 / out; } for (let n = 0; n < 3; n += 1) { const now_ = onBall(lng, lat, lon, tilt); if (now_.z < 0.15) { const goal = (lng * Math.PI) / 180, turns = Math.round((lon - goal) / (Math.PI * 2)) * Math.PI * 2 + goal; lon += (turns - lon) * part; tilt += ((lat * Math.PI) / 180 - tilt) * part; return; } lon += ((now_.x - x) / Math.max(0.3, now_.z)) * part; tilt = clamp(tilt + ((now_.y - y) / Math.max(0.3, now_.z)) * part, -1.35, 1.35); } };

  // --- Going there --------------------------------------------------------------------------------------------------------------------------------
  // (`line`: the spot he scrolls in on, high above. The distance follows the wheel a little behind, and the middle keeps in step with it so that the spot
  // stays under the pointer in every picture on the way, and not only once it has come to rest.)
  // (`up`: he scrolls out from the spot x, y at the distance `l`.)
  let line = null; const letGo = () => { fly = []; drift = null; line = null; },
    // (His hand or wheel in the middle of a flight: he is where the picture is, and not already where it was going.)
    stopHere = () => { const flew = Boolean(drift); letGo(); if (!flew) return; aim = now.l; if (aim > dl.pick) { keep(now.x, now.y, aim); return; } off.x = off.y = pan.x = pan.y = 0; const c = middle(aim), far = Math.exp(aim); pan.x = (now.x - c.x) / far; pan.y = (now.y - c.y) / far; }, onLine = (far) => { if (line.up) return outwards(line, line.l, ln(far), dl.whole()); const c = middle(aim), k = far / Math.exp(aim); return { x: line.x + (c.x - line.x) * k, y: line.y + (c.y - line.y) * k }; };
  // (One turn of the wheel after another goes to the one star or world he began on, whatever comes under the pointer on the way.)
  let turned = 0, held = null, bound = false;
  const by = (px, py, change) => {
    const fresh = performance.now() - turned > 450; turned = performance.now(); const lifted = line?.up ? line : null; stopHere(); if (change > 0) asGround = false; else if (lived(ball) && aim < bottom() + 0.001) return; const was = aim, wasFar = Math.exp(was); let next = clamp(was + change, bottom(), dl.whole());
    // (Where none of the stars in the picture is known to him there is none to come near to.)
    if (change < 0 && next <= dl.near && was > dl.near && !nearestStar(px, py, was).one) next = Math.min(was, dl.near + 1e-3); const far = Math.exp(next);
    if (change < 0) {
      if (was > dl.near) { const m = middle(was), high = { ...m, far: wasFar }, held = holeUnder(starsNow(high).filter((row) => lit(row.one)), px, py)?.one || inGalaxy(...Object.values(spotUnder(high, W, H, px, py))), k = far / wasFar, x = held.x + (m.x - held.x) * k, y = held.y + (m.y - held.y) * k; const one = next <= dl.near ? nearestStar(px, py, was).one : null; if (one) arrive(one); else roam(x, y); keep(x, y, next); line = held; }
      else if (was > dl.pick) { const { one } = fresh ? nearestStar(px, py, was) : { one: null }; if (one && one.key !== star.key && far > 0.8) { const m = middle(was); arrive(one); keep(m.x, m.y, was); } off.x *= 0.94; off.y *= 0.94; }
      else if (!ball || (fresh && was > ln(wholeWorld(ball.size) * 2.6))) { const { one } = nearestWorld(px, py); if (one) choose(one); }
      // (Close to a world he goes down to what he points at: that stays under the pointer.)
      if (ball?.solid && was > ln(landing(ball.size)) && (fresh || !held)) { wish = { px, py, anew: fresh && was < ln(wholeWorld(ball.size) * 1.6) }; hold(); }
      pan.x *= 0.8; pan.y *= 0.8;
    } else {
      // (High above the middle is a spot of the galaxy, and stays that. Measured from the star he is at, which may be the galaxy's whole width away, it was thrown out of the galaxy.)
      letLoose(); if (was > dl.pick) { const up = lifted || { ...middle(was), l: was, up: true }, to = outwards(up, up.l, next, dl.whole()); keep(to.x, to.y, next); line = up; } else { off.x *= 0.95; off.y *= 0.95; pan.x *= 0.85; pan.y *= 0.85; } if (next > ln(SYSTEM * 1.6)) { ball = null; spot = null; }
    }
    aim = clamp(next, bottom(), dl.whole()); if (still()) { now.l = aim; Object.assign(now, middle(aim)); }
  };
  // (Which point that is is known only once the picture itself has come near, whatever his wheel has asked for by then: held from far off it made the world spin.)
  let wish = null; const letLoose = () => { held = null; wish = null; }, hold = () => { if (!wish || !ball?.solid || now.l > ln(wholeWorld(ball.size) * 1.6)) return; const { px, py, anew } = wish, at = now.l > ln(landing(ball.size)) ? pointOn(px, py) : null; wish = null; held = at ? { ...at, px, py } : null; if (at && anew && !fly.length) spot = null; };
  // Holds the middle at a spot of the galaxy, whatever star is chosen.
  const keep = (x, y, l) => { off.x = off.y = pan.x = pan.y = 0; const m = middle(l), s = Math.max(0.05, smooth(ln(0.12), ln(8), l)), far = Math.exp(l); off.x = (x - m.x) / far / s; off.y = (y - m.y) / far / s; };
  // (High above, with no star chosen yet, the middle hangs on the star nearest to it, so that nothing pulls it back.)
  const roam = (x, y) => { const region = regionAt(x, y); if (!region) return; let best = star, least = Math.hypot(star.x - x, star.y - y); if (region.n === regionAt(SUN.x, SUN.y).n && Math.hypot(SUN.x - x, SUN.y - y) < least) { best = THE_SUN; } if (best.key !== star.key) arrive(best); };
  const go = (to) => {
    line = null;
    const next = to.star || star, l = to.l, m = view(), apart = Math.hypot(next.x - m.x, next.y - m.y);
    // (To another star, or back to his own from far away: straight up till both are in the picture, over to it, and down.)
    if (next.key !== star.key || (now.l > dl.pick && apart > Math.exp(Math.max(now.l, Number(l) || 0)))) { const high = Math.max(now.l, Math.min(ln(Math.max(NEARBY, apart * 1.15)), dl.whole())); fly = [{ l: high, up: true }, { star: next }, { world: to.world ?? null, spot: to.spot, l, mid: to.mid }]; }
    else { const goal = to.world === undefined ? ball : ball && ball.solid && ball.place === to.world ? ball : worldFor(to.world, to.spot ? "ground" : l), other = goal !== ball && ball && now.l < ln(SYSTEM * 0.4); fly = [...(other ? [{ l: ln(SYSTEM * 0.62) }] : []), { ...(to.world !== undefined ? { world: goal } : {}), spot: to.spot, l, mid: to.mid }]; }
    off.x = off.y = pan.x = pan.y = 0; const c = middle(now.l); drift = { x: m.x - c.x, y: m.y - c.y }; step();
  };
  // (`world`: one of them, a place of the game's, "first" for the best of them, or null. `l`: how far off, or "world" or "ground".)
  const worldFor = (it, l) => (it === "first" ? bestWorld() : typeof it === "string" ? worlds.find((one) => one.place === it && (l !== "ground" || one.solid || one.earth)) || null : worlds.includes(it) ? it : null);
  const step = () => {
    const next = fly[0]; if (!next || next.begun) return; next.begun = true; const was = view(); if (next.star) arrive(next.star);
    if (next.world !== undefined) { choose(worldFor(next.world, next.l)); } if (next.spot !== undefined) { spot = (next.spot && spotsHere().find((one) => one.id === String(next.spot))) || null; bound = Boolean(spot); }
    if (next.mid) keep(next.mid.x, next.mid.y, next.l); const c = middle(now.l); drift = { x: was.x - c.x, y: was.y - c.y }; if (next.l !== undefined) aim = next.l === "world" ? ln(ball?.field ? ball.size * 3.6 : wholeWorld((ball || worlds[0]).size) * (ball?.type?.wide || 1)) : next.l === "region" ? ln(landing((ball || worlds[0]).size) * 2) : next.l === "ground" ? mix(ln(landing((ball || worlds[0]).size)), ln(lowest((ball || worlds[0]).size)), ARRIVED + 0.01) : next.l; if (next.l !== undefined) { asGround = next.l === "ground"; if (lived(ball)) aim = Math.max(aim, bottom()); }
  };
  const bestWorld = () => worlds.find((one) => one.earth) || worlds.find((one) => one.kind === "green") || worlds.find((one) => one.kind === "sea") || worlds.find((one) => one.solid) || worlds[0];
  const starBy = (key) => (!key || key === "sun" ? THE_SUN : holeNamed(key) ? holeNamed(key) : [...NEAR_STARS, NOVA_SUN].find((one) => one.key === key) || (() => { const one = starNamed(key); return one ? (one.made ? one : farStar(one)) : null; })());
  // Anywhere, in the game's own words (SpaceMap.jsx, `at`).
  const wayTo = ({ level, region, star: key, place, spot: id }) => {
    // (A region is asked for by itself, whatever star he was at: its first star is only what the map hangs on there, and its middle is what he sees.)
    const its = level === 4 && region ? REGIONS[region - 1] : null, to = its ? (its.n === regionAt(SUN.x, SUN.y).n ? THE_SUN : farStar(starsIn(region)[0])) : key ? starBy(key) : place ? starBy(fieldNamed(place)?.star || starOf(place)) : region ? farStar(starsIn(region)[0]) : star, near = level ?? (id ? 0 : place ? 1 : key ? 2 : region ? 4 : 2); if (!to) return null;
    return { star: to, world: near < 2 ? place || (to.key === star.key && ball) || "first" : null, spot: near < 2 ? id || "" : undefined, l: near === 0 ? "ground" : near === 1 ? (id ? "region" : "world") : near === 2 ? ln(to.great ? GREAT_FROM : SYSTEM) : near === 3 ? ln(NEARBY) : region ? ln(8200) : dl.whole(), ...(its ? { mid: { x: its.x, y: its.y } } : {}) };
  };
  const to = (at) => { const way = wayTo(at); if (!way) return; if (way.star.key === star.key && way.world === undefined) return; letLoose(); go(way); if (way.l === dl.whole()) { off.x = off.y = 0; } };
  // The same with no way there: for the first picture.
  const put = (at) => { const way = wayTo(at); if (!way) return; letGo(); fly = [{ star: way.star }]; step(); /* (With a point of it given, it is the world with ground there: of a giant, its moon.) */ const firm = Number.isFinite(at.lng) && worlds.find((one) => one.place === way.world && (one.solid || one.earth)); fly = [{ ...way, star: undefined, ...(firm ? { world: firm } : {}) }]; step(); letGo(); now.l = aim; if (!way.mid) off.x = off.y = pan.x = pan.y = 0; Object.assign(now, middle(aim)); const over = spot || (Number.isFinite(at.lng) && ball ? at : null); if (over) { lon = (over.lng * Math.PI) / 180; tilt = clamp((over.lat * Math.PI) / 180, -1.2, 1.2); } };

  // --- Names ----------------------------------------------------------------------------------------------------------------------------------------
  const tags = Array.from({ length: 34 }, () => { const one = document.createElement("span"); one.style.cssText = "position:absolute;left:0;top:0;white-space:nowrap;transition:none;will-change:transform,opacity"; names.append(one); return one; });
  const ringOn = document.createElement("i"); names.append(ringOn);
  // The places he can go down to on a world, and those of his there.
  const pins = Array.from({ length: 72 }, () => { const one = document.createElement("u"); names.prepend(one); return one; }); let pinned = [];
  const pin = (here, size, much, list) => {
    pinned = []; if (much > 0.02) for (const one of spotsHere()) {
      const at = onBall(one.lng, one.lat, lon, tilt); if (at.z <= 0.12) continue; const x = here.x + at.x * size, y = here.y - at.y * size, seen = much * (one.edge && !one.his ? smooth(0.3, 0.5, at.z) : smooth(0.12, 0.35, at.z)), flags = one.flags || [], first = one.his || !flags.length;
      // (The flags of all who have a base in it stand in a row, after his own mark where he is there too.)
      if (first) pinned.push({ one, x, mid: x, y, seen, first: true }); flags.forEach((flag, n) => pinned.push({ one, flag, first: !first && !n, mid: x, x: x + (one.his ? 27 + n * 25 : (n - (flags.length - 1) / 2) * 25), y, seen }));
    }
    pins.forEach((on, n) => { const it = pinned[n]; on.style.opacity = it && !(it.one.edge && !it.one.his && !it.one.others) ? it.seen : 0; if (!it) return; on.className = it.flag ? "others" : it.one.left ? "left" : it.one.his ? "his" : it.one.others ? "others" : ""; const { flag } = it, as = flag ? `${flag.src ? `center / cover no-repeat url("${flag.src}"), ` : ""}${flag.colour}` : ""; if (on.dataset.flag !== as) { on.dataset.flag = as; on.style.background = as; } on.toggleAttribute("data-on", it.one.id === spot?.id); on.style.transform = `translate(${it.x.toFixed(1)}px,${it.y.toFixed(1)}px)`; });
    // (Where somebody is, before the lands nobody is in.)
    for (const it of pinned.filter((each) => each.first).sort((a, b) => Number(Boolean(b.one.his || b.one.others)) - Number(Boolean(a.one.his || a.one.others)))) if (it.one.name && (!it.one.edge || size > 170 || it.one.his || it.one.others)) list.push({ name: it.one.name, x: it.mid, y: it.y + 9, seen: it.seen, gold: it.one.his && !it.one.left, soft: !it.one.his && !it.one.others && it.one.id !== spot?.id, must: it.one.id === spot?.id });
  };
  // His own ship, over the world he is at: where it is over the ground, or to the left of the world from farther off (his fleets stand to the right of it); behind the world it is at its edge. In a station it is drawn with that, shipsOn.js. Between two worlds (`way`) it is that much of the way along; from one star to another too, seen from as far out as the roads of his fleets there (shipsOn.js).
  const seatsOn = createSeatsOn(names), shipOn = document.createElement("u"); shipOn.className = "ship"; names.prepend(shipOn); let shipIs = null, shipTurn = 0;
  // (How far from a star it stands, and how near to it a press still means it.)
  let resting = false;
  const AWAY_FROM = [22, 17], OWN_WIDE = 26;
  const pinShip = (v, l, close, list) => {
    // (On its road it is drawn with the fleets, shipsOn.js, for as long as that road can be seen. From farther off it is by the star it is at, or on the way between two, as large as ever. On a road too short to be drawn, as that to the Moon is from among the planets, it is by the two worlds.)
    const it = ships.ownFlies() ? null : has.ship, off = smooth(ln(0.3), ln(0.45), l), ends = it?.way ? [it.way.from, it.way.to].map((key) => whereIs(key)) : it?.place && off > 0.05 ? [whereIs(it.place), whereIs(it.place)] : [], [a, b] = ends, share = it?.way?.part ?? 0, by = a && b && seenAt(v, W, H, mix(a.x, b.x, share), mix(a.y, b.y, share)), clear = it?.far ? smooth(ln(0.005), ln(0.022), l) : it?.way ? 1 - smooth(0.02, 0.3, close) : off;
    shipIs = by?.deep > 0.05 ? { x: by.x - AWAY_FROM[0], y: by.y - AWAY_FROM[1], seen: clear, far: true } : null; const one = it?.place && !breaks && l < ln(0.35) ? worlds.find((each) => each.place === it.place && (each.solid || each.earth)) || worlds.find((each) => each.place === it.place) : null, at = one && seenAt(v, W, H, spotOf(one).x, spotOf(one).y), r = at && (one.size / v.far) * at.k;
    if (at?.deep > 0.05) { const near = one === ball ? smooth(40, 90, r) : 0, p = onBall(it.lng, it.lat, lon, tilt), up = 1.06, seen = (1 - smooth(0.02, 0.3, close)) * (it.docked ? 1 - ships.ownInDock() : 1), beside = r * 0.75 + 11; if (p.z < 0) Object.assign(p, toRim(p.x, p.y, 1 / up)); shipIs = seen > 0.05 ? { x: at.x + mix(-beside, p.x * r * up, near), y: at.y - mix(beside, p.y * r * up, near), seen, far: near < 0.5 } : it.docked ? null : shipIs; }
    // (Sent to the world beside it, it is seen to fly there from close by as well, where no road is drawn.)
    const trip = ships.ownFlies() || breaks || l > ln(0.35) ? null : ships.onWay(OWN_SHIP), hop = trip && [trip.from, trip.to].map((key) => { const place = key === "earth" ? "orbit" : key, its = worlds.find((each) => each.place === place && (each.solid || each.earth)) || worlds.find((each) => each.place === place), to = its && seenAt(v, W, H, spotOf(its).x, spotOf(its).y); return to?.deep > 0.05 ? to : null; });
    shipTurn = 0; if (hop?.[0] && hop[1] && Math.hypot(hop[0].x - hop[1].x, hop[0].y - hop[1].y) > 34) { const [from, to] = hop; shipIs = { x: mix(from.x, to.x, trip.share), y: mix(from.y, to.y, trip.share), seen: 1 - smooth(0.02, 0.3, close), far: true }; shipTurn = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI + 90; }
    shipOn.style.setProperty("--way", `${shipTurn.toFixed(0)}deg`); shipOn.className = has.ships?.pick === OWN_SHIP ? "ship picked" : "ship"; shipOn.style.opacity = shipIs?.seen || 0; if (!shipIs) return; shipOn.style.transform = `translate(${shipIs.x.toFixed(1)}px,${shipIs.y.toFixed(1)}px)`; // (Its name stands over it, as that of the place it has come down at stands under that.)
    const x = shipIs.x - (shipIs.far ? 55 : 0), y = shipIs.y + (shipIs.far ? -10 : -36); shipIs.box = [x - 46, y, x + 46, y + 22]; list.unshift({ name: "Your ship", x, y, seen: shipIs.seen, sign: "own", must: true, own: shipIs, shun: [-22, 22] });
  };
  // His rover where it is parked, on the globe of the world he looks at. From here it is as good as at the same spot as his ship: then it stands to the right of that, and its name under it.
  const roverOn = document.createElement("u"); roverOn.className = "rover"; names.prepend(roverOn); const BESIDE_SHIP = 24;
  const pinRover = (v, close, list) => {
    const it = has.rover, one = it && !breaks && ball?.place === it.place ? ball : null, at = one && seenAt(v, W, H, spotOf(one).x, spotOf(one).y), r = at?.deep > 0.05 ? (one.size / v.far) * at.k : 0, p = r > 0 && onBall(it.lng, it.lat, lon, tilt), seen = p && p.z > 0 ? smooth(40, 90, r) * (1 - smooth(0.02, 0.3, close)) : 0;
    roverOn.style.opacity = seen; if (!seen) return; const spot = { x: at.x + p.x * r * 1.06, y: at.y - p.y * r * 1.06 }; if (shipIs && Math.hypot(spot.x - shipIs.x, spot.y - shipIs.y) < BESIDE_SHIP) Object.assign(spot, { x: shipIs.x + BESIDE_SHIP, y: shipIs.y });
    roverOn.style.transform = `translate(${spot.x.toFixed(1)}px,${spot.y.toFixed(1)}px)`; list.unshift({ name: "Your rover", x: spot.x + 34, y: spot.y + 11, seen, sign: "own", must: true });
  };
  const dotted = (colours) => { const row = document.createElement("small"); for (const colour of colours.slice(0, 12)) { const dot = document.createElement("b"); dot.style.background = colour; row.append(dot); } return row; };
  const small = (bars) => { const row = document.createElement("em"); for (const v of bars) { const bar = document.createElement("b"); bar.className = v < 0 ? "short" : "spare"; bar.style.height = `${Math.round(4 + Math.abs(v) * 10)}px`; row.append(bar); } return row; };
  let covers = [], overIt = [], pagesOver = [], seenOften = 0;
  // (`plate`: where "The centre" is written. It lies over the next region, clear of the light of the middle, and a press on it is a press on the middle.)
  let plate = null, starNames = [];
  // (`also`: how far down from its place a name may stand where something lies over that. The first that is free; clear of the signs of capitals and colonies where it can be, or else at one of `shun`: no name is left out for a sign.)
  const lies = (its) => (b) => b[0] < its[2] && b[2] > its[0] && b[1] < its[3] && b[3] > its[1];
  const label = (list) => { const put = [...covers], signs = seatsOn.covers(); let n = 0; plate = null; starNames = []; for (const one of list) { if (n >= tags.length) break; if (one.seen < 0.12) continue; const wide = one.name.length * 7.9 + 12; if (!(one.x > -wide && one.x < W + wide && one.y > -40 && one.y < H)) continue; const held = put.slice(0, one.must ? covers.length : put.length), at = (down) => [one.x - wide / 2, one.y + down, one.x + wide / 2, one.y + down + (one.bars ? 38 : one.dots?.length ? 33 : 21)], free = (rows) => rows.map(at).filter((its) => !held.some(lies(its))), first = free(one.also || [0]), clear = (all) => all.find((its) => !signs.some(lies(its))), box_ = clear(first) || (first[0] && clear(free(one.shun || []))) || first[0]; if (!box_) continue; put.push(box_); if (one.own) Object.assign(one.own.box, { 1: box_[1], 3: box_[3] + 1 }); if (one.plate) plate = box_; if (one.star) starNames.push({ one: one.star, box: box_ }); const tag = tags[n]; const what = one.name + (one.bars || "") + (one.dots || ""); if (tag.dataset.what !== what) { tag.dataset.what = what; tag.textContent = one.name; if (one.bars) { tag.append(small(one.bars)); } if (one.dots?.length) tag.append(dotted(one.dots)); } tag.className = one.sign ? `sign ${one.sign}` : one.plate ? "plate" : one.red ? "red" : one.gold || one.bars ? "gold" : one.soft ? "soft" : ""; tag.style.color = one.colour || ""; tag.style.opacity = one.seen; tag.style.transform = `translate(${one.x.toFixed(1)}px,${box_[1].toFixed(1)}px) translateX(-50%)`; n += 1; } for (; n < tags.length; n += 1) tags[n].style.opacity = 0; };

  // --- One picture ------------------------------------------------------------------------------------------------------------------------------------
  // (What the Liss built round their worlds, the very same things as in the flight: made/system/onMap.js, one world at a time. Over their giant it would be specks, so that is left out here.)
  let hung = null; const hangsAt = (one) => (one && has.homes[WORLDS.portal] === "liss" && !(one.of && !one.twin) && !one.earth && one.kind !== "giant" && hungAt(one.place) ? one.place : "");
  let shown = -1e9; const WORKING = 250, owed = createOwed(); let preparing = false, drawable = false; const ripe = () => { if (!preparing) { preparing = true; void Promise.all([galaxy.ready, sky.prepare()]).then(() => { drawable = true; }); } return drawable && globe.ready(); };
  const gives = givesWay(), draw = (time) => {
    if (gone) return; frame = requestAnimationFrame(draw); if (gives(time)) return;
    // (While days are being worked out the picture gives way to them: four a second, unless he moves it himself. How it runs meanwhile says nothing of his computer.)
    const working = isSimulationBusy(); if (working && ready && !hand && !drift && !fly.length && Math.abs(aim - now.l) < 1e-3 && SLANT === wantedLean() && time - shown < WORKING) return; shown = time;
    const real = last ? time - last : 16, gap = Math.min(STEP, real); if (last) { pace.push(time - last); if (pace.length > 90) pace.shift(); tellPace(time - last, working || !ready || jobs.length > 0 || Boolean(asked && !ground)); } last = time;
    // (Coming up from the Earth's map he waits, still looking at that, till the Earth's own pictures are here.)
    const can = ready || ripe(); if (!ready && rising) { if (rising === 1) rising = time; if (!maps.has(ball?.key) && time - rising < 6000) { void dressAll(); return; } }
    // (Nothing is drawn before the graphics card has ready what it is drawn with. On Windows that takes seconds the first time, and the whole game would stand still for them.)
    if (!can) return;
    leanTo(still() ? wantedLean() : leanAfter(SLANT, real)); paint(gap, owed(real)); if (!ready) { ready = true; if (rising) rose = carried = performance.now(); onReady(); }
  };
  // How he comes nearer or goes farther, a step of time on.
  const nearer = (gap) => {
    // The distance follows his hand; the middle goes with it.
    const before = Math.exp(now.l), flying = Boolean(drift), wait = flying && fly[0]?.l !== undefined && !fly[0].up && aim < now.l && Math.hypot(drift.x, drift.y) > before * 0.9, want = wait ? 0 : (aim - now.l) * (1 - Math.exp(-gap / (flying ? 260 : 105))), most = gap * (flying ? 0.0052 : 0.02); now.l += clamp(want, -most, most); if (Math.abs(aim - now.l) < 1e-4) now.l = aim;
    const far = Math.exp(now.l);
    if (flying && fly[0]?.up) { const c = middle(now.l); drift = { x: now.x - c.x, y: now.y - c.y }; if (Math.abs(aim - now.l) < 0.35) fly.shift(); }
    else if (flying) { const k = Math.min(Math.exp(-gap / 230), far / before); drift.x *= k; drift.y *= k; const c = middle(now.l); now.x = c.x + drift.x; now.y = c.y + drift.y; if (Math.hypot(drift.x, drift.y) < far * 0.004 || (fly[0]?.l !== undefined && Math.abs(aim - now.l) < 0.02)) { if (fly.length > 1 && (fly[0].l === undefined || Math.abs(aim - now.l) < 0.35)) { fly.shift(); } else if (fly.length <= 1 && Math.abs(aim - now.l) < 0.002) letGo(); } }
    else { const m = line ? onLine(far) : middle(now.l); if (line) { const was = onLine(before); now.x += m.x - was.x; now.y += m.y - was.y; } const pull = 1 - Math.exp(-gap / 70); now.x += (m.x - now.x) * pull; now.y += (m.y - now.y) * pull; const near = Math.hypot(m.x - now.x, m.y - now.y); if (near > far * 0.5) { const k = (far * 0.5) / near; now.x = m.x - (m.x - now.x) * k; now.y = m.y - (m.y - now.y) * k; } }
  };
  // (`more`: what a slow computer still owes, owed.js: the way to a place, a superweapon's film and a ship that is seen to fly take as long as on a quick one.)
  const paint = (gap, more = 0) => {
    const all = gap + more; day += gap / 1000; step(); flyOn(all); breakOn(all); actOn(all);
    nearer(gap); for (let left = more; left > 0 && drift; left -= STEP) { step(); nearer(Math.min(STEP, left)); }
    const v = view(), l = now.l; if (l < dl.pick) void dressAll(); if (l < ln(SYSTEM * 0.5)) cutHere(); someWork(ball && !skins.has(ball.key) && l < ln(SYSTEM * 0.5) ? 11 : 6);

    const g = Math.max(smooth(ln(260), ln(2600), l), 0.6 * smooth(ln(1), ln(14), l)); under.style.opacity = g; under.style.display = g > 0.004 ? "" : "none"; if (g > 0.004) galaxy.hold({ x: v.x, y: v.y, far: v.far });
    rows = l > ln(0.5) || star.hole ? starsNow(v) : []; const fire = smooth(ln(14), ln(1.6), l); for (const row of rows) if (row.one.key === star.key && !star.hole && !holed(star)) row.seen *= 1 - fire;
    const lines = smooth(ln(1.2), ln(0.2), l) * smooth(ln(0.006), ln(0.03), l), size = ball ? (ball.size / v.far / HALF_LENS) * (H / 2) : 0, close = ball ? smooth(ln(landing(ball.size) * 1.5), ln(landing(ball.size)), l) : 0;
    const to = ball && spotOf(ball), here = to && seenAt(v, W, H, to.x, to.y), detailed = ball?.solid && !ball.ship && maps.has(ball.key) ? smooth(12, 34, size) : 0;
    const other = ball && worlds.find((one) => isPair(one, ball)); if (other) goRound(); went = lon; const places = worlds.map((one) => { const at = spotOf(one), seen = smooth(ln(1.1), ln(0.25), l), dx = star.x - at.x, dy = star.y - at.y, d = Math.hypot(dx, dy) || 1, sun = [dx / d * 0.9, (dy / d) * C * 0.9 + 0.18, -(dy / d) * S * 0.9 + 0.85], turned = ball ? 1 - smooth(ln(ball.size * 9), ln(ball.size * 45), l) : 0; (one.type?.side || one.of?.type?.side || [-0.66, 0.36, 0.72]).forEach((n, i) => { sun[i] = mix(sun[i], n, turned); }); const long = Math.hypot(...sun); one.lit = sun.map((n) => n / long); if (one === ball && one.type?.locked) { const over = onBall(0, 0, lon, tilt); one.lit = [over.x, over.y, over.z]; } return { x: at.x, y: at.y, much: one.field ? 0 : seen * (one === ball || !ball ? 1 : Math.max(smooth(ln(ball.size * 9), ln(ball.size * 28), l), one.of === ball || ball.of === one ? smooth(ln(ball.size * 2.6), ln(ball.size * 6), l) : 0)), sun: one.lit, field: one.field ? (breaks?.running && one.place === breaks.place ? filmAt(still() ? STILL.at : breaks.s).field : 1) : 0, spin: one === ball ? -lon : one.type?.locked ? one.turn + Math.PI : day * 0.03 * one.spin + one.turn, near: one === ball || one === target?.world, hidden: one.ship || (one === ball && detailed > 0.995), rings: 1 }; });
    lanes.draw({ view: v, W, H, R, l, lean: SLANT, seenAt, over: target?.star?.key || "" }); rivals.draw({ view: v, W, H, R, l, lean: SLANT, seenAt, spotOf: whereIs, home: star.key });
    // (The Ring: as large as leaves the first of the worlds outside it.)
    const film = breaks?.running ? filmAt(still() ? STILL.at : breaks.s) : null, large = largeOf(star.look), clear = ball ? smooth(ln(ball.size * 9), ln(ball.size * 38), l) : 1, built = clear > 0.003 ? ships.works(star, { view: v, W, H, seenAt }).map((one) => ({ ...one, much: one.much * clear, seconds: still() ? 0 : day })) : [], found = built.find(({ key }) => key === "ring"), hoop = found && { ...found, size: Math.max(large, (0.76 * Math.min(REACH, ...worlds.map(({ out = REACH }) => out))) / RING.round), fine: look.sharp > 1 };
    const shore = has.weapons.ships.some(({ kind, star: at }) => kind === "shore" && at === star.key); sky.draw({ view: v, stars: folded(rows, v).map((row) => (row.one.key === star.key && row.one.hole && !star.hole ? { ...row, seen: row.seen * clear } : row)), hoop, works: [...built.filter((one) => one !== found), ...(shore ? [{ key: "shore", x: star.x, y: star.y, size: large, built: 1, much: smooth(ln(0.6), ln(0.25), l) * clear, seconds: still() ? 0 : day }] : []), ...worlds.flatMap((one, n) => (one.ship && places[n].much > 0.003 && close < 1 ? [{ key: "moon", x: places[n].x, y: places[n].y, size: Math.max(one.size, (15 * v.far) / seenAt(v, W, H, places[n].x, places[n].y).k) / 0.86, built: 1, much: places[n].much * (1 - close), seconds: still() ? 0 : day, push: 0.5 }] : []))],
      weapons: weaponsDrawn(v, places, film, clear, close), star: { x: star.x, y: star.y, tint: LIGHT[star.look] || LIGHT.yellow, much: star.hole || holed(star) ? 0 : Math.max(fire, l < ln(1.6) ? 1 : 0) * clear, size: large, look: star.look, pair: star.pair ? { look: star.pair, tint: LIGHT[star.pair], size: largeOf(star.pair), turn: hashed(star.key) * 6.28 } : null }, places, lines, sky: smooth(ln(1500), ln(60), l),
      seconds: still() ? 0 : day, gap: still() ? 1e4 : gap, home: star, homeMuch: smooth(ln(12), ln(1), l), loose: smooth(ln(1.1), ln(0.25), l), few: look.stars, about: { ...about, much: star.hole ? 1 - smooth(ln(0.5), ln(8), l) : 0 }, ball: ball && l < ln(SYSTEM * 0.5) ? { x: to.x, y: to.y, size: ball.size, sun: ball.lit, much: ball.field || ball.ship ? 0 : smooth(30, 90, size) * (1 - close) } : null });

    const seen_ = acts?.running && ball ? places[worlds.indexOf(ball)] : null, lasts = seen_ ? ACTED[acts.as].lasts : 0;
    actsOn.draw(sky.eye, seen_ ? { kind: acts.as, x: (seen_.x - v.x) / v.far, y: (seen_.y - v.y) / v.far, size: ball.size / v.far, sun: ball.lit, tint: LIGHT[star.look] || LIGHT.yellow, seconds: still() ? lasts * 0.6 : acts.s, much: (1 - close) * (still() ? 1 : Math.min(1, acts.s * 2.5, (lasts - acts.s) * 1.2)) } : null, W, H, R);

    // The ball he is at, in all its detail.
    hoopOn.style.opacity = ballOn.style.opacity = detailed * (1 - close); if (hung?.since) hoopOn.style.opacity *= still() ? 1 : clamp((performance.now() - hung.since) / 900, 0, 1); if (!(detailed > 0 && close < 1) || hangsAt(ball) !== hung?.place) hung?.clear?.(); if (detailed > 0 && close < 1) {
      if (worn !== ball.key) { globe.wear(maps.get(ball.key)); worn = ball.key; }
      // (It turns by itself only while he is far enough off to see all of it, and never against his hand.)
      if (!hand && !still() && look.turns && !bound && !acts?.running && !ball.type?.locked) lon -= gap * 0.00002 * smooth(ln(wholeWorld(ball.size)), ln(wholeWorld(ball.size) * 1.7), l);
      const was = { lon, tilt }, most = gap * 0.004; hold(); if (bound && spot) turnTo(spot, 0, 0, (1 - Math.exp(-gap / 240)) * smooth(ln(SYSTEM * 0.6), ln(wholeWorld(ball.size) * 1.2), l)); else if (held && !hand && Math.abs(aim - l) > 0.0005) turnTo(held, (held.px - here.x) / size, (here.y - held.py) / size, 1);
      // (Never quicker than the eye follows, however far round it has to go.)
      lon = was.lon + clamp(lon - was.lon, -most, most); tilt = was.tilt + clamp(tilt - was.tilt, -most, most);
      /* (As wide as its own small ball under it, sky.js: larger where it is nearer to him than the middle of the picture. Drawn smaller, that ball stood out round it like a second rim.) */ const wide = (ball.size / v.far) * here.k; const what = worldLook(ball.place === "orbit" ? "" : ball.of && !ball.twin && !["moon", "saturn"].includes(ball.place) && !themeOf(ball.place, ball.worn?.near || ball.bars)?.sulphur ? "" : ball.place, ball.worn?.near || ball.bars); const kind = (ball.of && !ball.twin ? 0 : ball.type?.odd) || 0; /* (Drawn as any other world till what is its own is ready.) */ const works = hangsAt(ball); if (works) { if (!hung) { hung = {}; void import("../made/system/onMap.js").then(({ createWorksOn }) => { if (!gone) hung = createWorksOn(hoopOn, { light: look.sharp < 2 }); }).catch((error) => console.warn("[map] what the Liss built isn't drawn", error)); } hung.wear?.(works); hung.draw?.({ R: wide * R, x: here.x * R, y: (H - here.y) * R, lon, tilt, sun: ball.lit, seconds: still() ? 0 : performance.now() / 1000 }); } const its_ = madeOn(ball.place, ball.worn?.near || ball.bars); globe.draw({ ...what, ...(its_ ? seenFrom(its_, maps.get(ball.key), what.sea) : {}), roof: 0, seaTint: seaTintOf(its_) || ball.type?.sea, odd: globe.ready(kind) ? kind : 0, grain: ball.type && (!ball.of || ball.twin) ? 1 : 0, R: wide * R, x: here.x * R, y: (H - here.y) * R, lon, tilt, drift: day * 0.0006, before: other && inFront(other, here, wide), sun: ball.lit, towns: spotsHere().filter((one) => one.people > 0).map((one) => townOf(one, one.people)), pits: ball.of?.place === ball.place ? [] : (has.weapons.craters[ball.place] || []).filter((one) => !(acts?.kind === "stone" && acts.s < 4.8 && one.lng === acts.land?.lng && one.lat === acts.land?.lat)).map((one) => [...townOf(one, 1).slice(0, 3), 0.1]) });
    }
    // Its ground: through the haze, and down.
    const floor = ball ? ln(landing(ball.size)) : 0, stands = ball?.solid && !ball.earth && !lived(ball); if (stands && !hand && maps.has(ball.key) && l < ln(wholeWorld(ball.size) * 0.62) && aim < ln(wholeWorld(ball.size) * 0.62)) void wantGround(ball);
    const ready = Boolean(stands && ground && ground.place === ball.place), waits = stands && !ready && l < floor + 0.3;
    // (Until it is laid out he is in the haze over it.)
    if (stands && !ready && l < floor + 0.06) now.l = floor + 0.06;
    if (ball?.earth && l < floor + 0.1 && !landed) { landed = true; const turns = ((lon * 180) / Math.PI + 540) % 360; onEarth({ lng: ((turns + 360) % 360) - 180, lat: (tilt * 180) / Math.PI, radius: size }); } if (landed && l < floor + 0.02) now.l = floor + 0.02; if (landed && l > floor + 0.5) landed = false;
    low.style.opacity = ready ? close : 0; low.style.visibility = close > 0 && ready ? "visible" : "hidden"; ground?.own.rest(!(close > 0 && ready));
    if (close > 0 && ready) { const part = clamp((floor - l) / (floor - ln(lowest(ball.size))), 0, 1); const wide = broad(), side = beside(); if (ground.part === undefined || Math.abs(ground.part - part) > 0.002 || ground.wide !== wide || ground.side !== side) { const fresh = ground.part === undefined, moved = fresh || Math.abs(ground.part - part) > 0.002; Object.assign(ground, { part, wide, side }); ground.own.look({ far: 34 * (8.5 / 34) ** part * wide, side, ...((part < ARRIVED && moved) || fresh ? { tilt: mix(80, LOOKS[ground.near]?.tilt ?? 36, smooth(0.02, ARRIVED, part)) } : {}), ...(fresh ? { yaw: -10 } : {}) }); } }
    const cloud = ball && (stands || ball.earth) ? smooth(floor + (ball.earth ? 0.75 : 0.3), floor + 0.1, l) * (1 - smooth(floor - 0.02, floor - 0.42, l)) : 0; haze.style.opacity = cloud * (waits ? mix(0.6, 1, smooth(floor + 0.3, floor + 0.08, l)) : ball?.earth ? 1 : ball?.airless ? 0.35 : 0.82); if (cloud > 0) haze.style.background = ball.airless ? "#0b0d10" : ball.earth ? "#cfdbe4" : themeOf(ball.place, ball.bars)?.sky.low || (ball.bars.air > 0.3 && !["venus", "saturn"].includes(ball.place) ? "#c3d2dc" : ball.place === "venus" ? "#c9a468" : "#a9724d");

    // Names, and what he is pointing at.
    const list = [];
    if (l < ln(0.35) && close < 0.2 && !star.hole) { const seen = smooth(ln(0.35), ln(0.16), l), fire = seenAt(v, W, H, star.x, star.y), hot = (largeOf(star.look) / v.far) * fire.k; for (const [n, one] of worlds.entries()) { const at = seenAt(v, W, H, spotOf(one).x, spotOf(one).y), r = (one.size / v.far) * at.k, much = seen * (one.field ? smooth(ln(0.35), ln(0.16), l) : places[n].much) * (one === ball ? 1 - smooth(60, 150, r) : 1) * (one.of ? smooth(ln(one.of.size * 60), ln(one.of.size * 30), l) : 1); if (much > 0.03 && r < 260) {
          // (A name that would lie across its sun stands beside its world, on the side away from it.)
          const half = one.name.length * 3.95 + 6, y = at.y + (one.field ? r * 0.6 : r) + 7, aside = !one.field && Math.hypot(Math.max(0, Math.abs(at.x - fire.x) - half), y + 9 - fire.y) < hot + 6, way = at.x < fire.x ? -1 : 1, bars = close < 0.01 && l > ln(ball ? ball.size * 14 : 0.01) && (!one.of || one.twin) ? has.lines(one.place) : null;
          // (Nor does the name of one of two worlds that go round each other lie across the other: it stands over its own then.)
          const other = one.twin ? one.of : worlds.find((each) => each.twin && each.of === one), its = other && seenAt(v, W, H, spotOf(other).x, spotOf(other).y), over = its && Math.hypot(Math.max(0, Math.abs(at.x - its.x) - half), y + 9 - its.y) < (other.size / v.far) * its.k + 9; list.push({ name: one.was && film?.part < 0.98 ? one.was.name : one.name, x: aside ? at.x + way * (r + half + 5) : at.x, y: aside ? at.y - 10 : over ? at.y - r - (bars ? 45 : 28) : y, soft: one.field, seen: much, gold: has.his.has(one.place), bars, dots: bars ? null : has.owners?.(one.place), /* (Where a button lies over its place, a planet's name goes under that.) */ also: one.of || aside ? null : [0, 24, 48], must: one === ball }); } } }
    // (A comet of the Sun has its name while it has a tail; a black hole its own, clear of the light round it.)
    if (l < ln(0.35) && l > ln(0.02)) for (const one of sky.comets.names()) { const at = seenAt(v, W, H, star.x + one.x, star.y + one.y); list.push({ name: one.name, x: at.x, y: at.y + 10, seen: smooth(ln(0.35), ln(0.16), l) * 0.8, soft: true }); }
    if (star.hole && l < ln(0.5)) { const at = seenAt(v, W, H, star.x, star.y); list.push({ name: star.name, x: at.x, y: at.y + holeSize(star, v.far, at.k, H) * (2.7 + 1.7 * Math.abs(discSeen(star, about.turn, about.tilt).up[2])), seen: 1, must: true }); }
    else if (l > ln(0.5)) {
      const seen = smooth(ln(1.2), ln(3), l), rank = (row) => (row.one.great || (row.one.key === star.key && l < ln(14)) ? 0 : row.one.sun || has.his.has(row.one.key) ? 1 : row.one.key === star.key ? 1.5 : row.one === target?.star ? 2 : row.one.region && !row.one.made ? 2.3 + hashed(row.one.key) * 0.1 : row.guide ? 2.5 + hashed(row.one.key) * 0.4 : row.one.made ? 6 + hashed(row.one.key) : 3 + hashed(row.one.key));
      for (const row of rows.filter((one) => lit(one.one) && !(one.one.great && v.far > 2600) && (one.seen > 0.45 || one.one.key === star.key)).sort((a, b) => rank(a) - rank(b)).slice(0, 60)) { const his = has.his.has(row.one.key), bars = l > ln(1.5) && v.far < 900 ? has.lines(row.one.key) : null, down = 9 + row.size * (row.one.hole ? 1.6 : 0.1) + (his ? 5 : 0); list.push({ name: row.one.name, star: row.one, also: his ? [0, -(down * 2 + (bars ? 38 : 21) + 20)] : null, shun: [-(down * 2 + 21)], x: row.at.x, y: row.at.y + down, seen: Math.min(1, (row.one.key === star.key ? Math.max(row.seen, fire) : smooth(0.35, 0.8, row.seen))) * Math.max(seen, row.one.key === star.key ? 0.9 : 0) * (row.one.made && !row.guide ? 1 - smooth(ln(40), ln(62), l) : 1) * (his || row.guide || row.one === target?.star ? 1 : 1 - smooth(1.2, 1.34, row.at.deep)) * 0.95, gold: his, soft: row.one.made && !row.guide && !his, bars }); }
      if (v.far > 900) { const is = hereAt(), at = seenAt(v, W, H, is.x, is.y); list.unshift({ name: "You are here", x: at.x, y: at.y + 16, seen: 1, gold: true, must: true, home: true }); if (star.key !== "sun" && !star.hole && v.far < 60000 && has.sight?.star(star.key) !== "dark") { const s = seenAt(v, W, H, star.x, star.y); list.push({ name: star.name, x: s.x, y: s.y + 10, seen: 0.9 }); } }
    }
    // (What has a name in the galaxy comes before the stars that are fading out there: they had taken every place.)
    const named = []; for (const one of has.marks) { if (v.far < one.from || v.far > one.to) continue; const at = seenAt(v, W, H, one.x, one.y); if (at.deep > 0.12 && at.x > -40 && at.x < W + 40 && at.y > -20 && at.y < H + 20) named.push({ name: one.name, x: at.x, y: one.key === "great:centre" ? at.y + 34 : one.region === HOLES[0].region && v.far > 1500 ? at.y + 62 : at.y + (Math.hypot(one.x - SUN.x, one.y - SUN.y) < v.far * 0.02 ? 36 : -6), seen: smooth(ln(one.from), ln(one.from * 1.5), l) * (one.to < 2e5 ? 1 - smooth(ln(one.to * 0.7), ln(one.to), l) : 1), gold: one.his, red: one.red, colour: one.colour, plate: one.key === "great:centre", bars: one.region ? has.lines(`region:${one.region}`) : null, also: one.key.startsWith("power:") ? [0, 22, -22, 44] : null, shun: [22, -22] }); } list.splice(list[0]?.home ? 1 : 0, 0, ...named);
    // (Over the ground: what is being built, and what stands still. Those over the whole town stand one above another.)
    if (close > 0.6 && ready && standing) { let row = 0; for (const { at, text, tone } of standing.signs) { const p = ground.own.where(at); list.push({ name: text, x: p.x, y: p.y - 24 - (at < 0 ? 27 * row++ : 0), seen: smooth(0.6, 1, close), sign: tone || "plain", must: at < 0 }); } }
    const mapped = !breaks && ball?.solid && !ball.earth && !ball.ship && here ? smooth(70, 150, size) * (1 - close) : 0; pin(here, size, mapped, list); pinShip(v, l, close, list); pinRover(v, close, list);
    lands.draw(mapped > 0.02 ? spotsHere() : [], { x: here?.x, y: here?.y, size, lon, tilt, sun: ball?.lit, much: mapped, over: target?.spot?.id, pick: spot?.id });
    if (still() || (seenOften += 1) % 20 === 0) { overIt = covered(); pagesOver = pages(); }
    // (The signs of capitals and colonies: over a world as long as its name is under it, and at the edge of the one he is at till he is close over its ground.)
    seatsOn.draw(star.hole ? has.seats.filter((one) => one.star !== star.key) : has.seats, { l, W, H, star: star.key, words: ships.covers(), seen: (p) => seenAt(v, W, H, p.x, p.y), spotOf: whereIs, worldAt: (place) => {
      const n = worlds.findIndex((one) => one.place === place && !(one.of && one.of.place === place) && !one.was); if (n < 0 || breaks?.place === place) return null; const one = worlds[n], at = seenAt(v, W, H, spotOf(one).x, spotOf(one).y), r = (one.size / v.far) * at.k; if (at.deep < 0.1) return null;
      return { x: at.x, y: at.y, r, seen: places[n].much * (1 - close) * (1 - smooth(200, 320, r)) * (one.of ? smooth(ln(one.of.size * 60), ln(one.of.size * 30), l) : 1) };
    } });
    covers = [...overIt, ...pagesOver, ...ships.covers(), ...rivals.covers()]; label(list); mark(v);
    if (ball && l < ln(SYSTEM)) home.place = ball.place;
    // (While he is shown what happens to a world, he is at that world, however far off that is seen from: else its card lies by turns at the left and beside it, over what there is to see.)
    const film_ = breaks?.running ? breaks : acts?.running ? acts : null, watches = Boolean(film_) && aim === film_.held;
    const tell = { l, level: ball && (l < ln(landing(ball.size) * 1.05) || (asGround && lived(ball) && l < bottom() + 0.02)) ? 0 : ball && (watches || l < ln(wholeWorld(ball.size) * 2.2 * (ball.type?.wide || 1))) ? 1 : l < ln(0.5) ? 2 : l < ln(400) ? 3 : 4, star, world: ball, spot: spot?.id || "", worlds, waiting: Boolean(waits && aim < floor + 0.4), flying: fly.length > 0, region: v.far < 14000 ? regionAt(v.x, v.y) : null, near: Math.hypot(v.x - THE_SUN.x, v.y - THE_SUN.y) < 300, pace: pace.length > 20 ? 1000 / [...pace].sort((a, b) => a - b)[pace.length >> 1] : 0, scale: scaleOf(l) };
    ships.draw({ view: v, W, H, seenAt, spotOf: whereIs, seconds: still() ? null : day, covered: overIt, sizes: { ring: hoop?.size, star: large }, weapons: armed, trips, moving: fly.length > 0 }); onTell(tell);
  };
  // Where he is himself: at a star, on his way between two, or at home.
  const hereAt = () => { const { star: at, way } = has.here || {}, [a, b] = way ? [way.from, way.to].map((key) => whereIs(starOf(key) || "sun")) : []; return (a && b && { x: mix(a.x, b.x, way.part), y: mix(a.y, b.y, way.part) }) || (at && whereIs(at)) || SUN; };
  // Where a place, a star or a region is in this picture, in light years on the galaxy's map; null where it isn't in it.
  const whereIs = (key) => { if (key === "sun") return THE_SUN; if (/^r\d+$/.test(key)) { const one = REGIONS[key.slice(1) - 1]; return one ? { x: one.x, y: one.y } : null; } const place = key === "earth" ? "orbit" : key, one = worlds.find((it) => it.place === place && !(it.of && !it.twin && it.place !== "moon")); if (one) return { ...spotOf(one), size: one.size }; const away = starOf(place); if (placeAt(place) || place === "orbit") { const its = starBy(away); return its && its.key !== star.key ? its : its ? { x: its.x, y: its.y } : null; } return starBy(key); };
  const hashed = (key) => (seedOf(key) % 997) / 997;
  // Where he is on the way from the ground (0) to the whole galaxy (4), for the bar at the side: the five stops stand evenly on it.
  // (The world he was at last, for the bar's way down.)
  const home = { place: "orbit" };
  const stops = () => { const size = (ball || worlds.find((one) => one.earth) || worlds[0] || ofSun(has.date)[0]).size; return [ln(lowest(size)), ln(wholeWorld(size)), ln(SYSTEM), ln(NEARBY), dl.whole()]; };
  const scaleOf = (l) => { const at = stops(); for (let n = 1; n < 5; n += 1) if (l <= at[n]) return n - 1 + clamp((l - at[n - 1]) / (at[n] - at[n - 1]), 0, 1); return 4; };
  // Pressed a second time, his own ship isn't sent to whatever it is beside: only where the goal is nearer to the pointer than the ship.
  const onItself = (l) => { if (!has.sends || has.ships?.pick !== OWN_SHIP) return false; const it = ships.ownFlies() ? ships.where(OWN_SHIP) : shipIs, off = it ? Math.hypot(it.x - pointer[0], it.y - pointer[1]) : 99; return off < 17 && off <= (l < dl.pick ? nearestWorld : nearestStar)(...pointer).d; };
  const mark = (v) => {
    const l = now.l; target = null; let at = null, r = 0; if (pointer && !(hand?.moved > 4) && !fly.length && !onItself(l)) {
      const ship = ships.at(...pointer), near = pinned.reduce((best, it) => { const d = Math.hypot(it.x - pointer[0], it.y - pointer[1]); return !it.one.edge && d < 26 && d < (best?.d ?? 99) ? { it, d } : best; }, null);
      // (A world he points right at is what he means, whatever stands over it; with something to send, just beside it too.)
      const among = l < dl.pick && (!ball || l > ln(wholeWorld(ball.size) * 1.5)), onto = among && nearestWorld(...pointer).d < (has.sends ? 8 : 1);
      const land = lands.at(...pointer), mine = has.sends && has.ships?.pick === OWN_SHIP, own = !onto && !mine && shipIs?.seen > 0.3 && (Math.hypot(shipIs.x - pointer[0], shipIs.y - pointer[1]) < (has.sends ? 17 : OWN_WIDE) || (shipIs.box && pointer[0] > shipIs.box[0] && pointer[0] < shipIs.box[2] && pointer[1] > shipIs.box[1] && pointer[1] < shipIs.box[3])); if (own) { target = { own: true }; at = shipIs; r = 17; } else if (ship && !onto && !(mine && ship.fleet === OWN_SHIP)) target = { ship }; else if (!onto && rivals.at(...pointer)) target = { rival: rivals.at(...pointer) }; else if (land) target = { spot: land }; else if (near) { target = { spot: near.it.one }; at = near.it; r = 14; } else
      if (among) { const { one, d } = nearestWorld(...pointer); if (one && d < (has.sends ? 48 : 90)) { target = { world: one }; const p = seenAt(v, W, H, spotOf(one).x, spotOf(one).y); at = p; r = Math.max(9, (one.size / v.far) * p.k + 7); } }
      // (Close to a world, another one in the picture is pressed by itself or its name: the Moon beside the Earth.)
      else if (l < dl.pick && ball && l > ln(landing(ball.size) * 1.05) && nearestWorld(...pointer).one !== ball && nearestWorld(...pointer).d < 26) { const { one } = nearestWorld(...pointer); target = { world: one }; const p = seenAt(v, W, H, spotOf(one).x, spotOf(one).y); at = p; r = Math.max(9, (one.size / v.far) * p.k + 7); }
      else if (l > dl.pick && l < ln(7000)) { const { one, d } = starUnder(...pointer); if (one && d < 46) { target = { star: one }; at = seenAt(v, W, H, one.x, one.y); r = one.hole ? Math.max(13, holeSize(one, v.far, at.k, H) * LIGHT_WIDE) : 13; } }
      else if (ball && ground?.place === ball.place && l < ln(landing(ball.size))) { const plot = ground.own.plot(...pointer); if (plot >= 0) target = { plot }; }
      // (All of the world he is close to can be pressed, and not only its lands: for its card, or to send something there.)
      else if (ball && l > ln(landing(ball.size) * 1.05) && pointOn(...pointer)) target = { world: ball };
      else if (l >= ln(7000)) {
        const row = darkUnder(starsNow(v).filter(({ one }) => lit(one)), ...pointer); if (row) { target = { star: row.one }; at = row.at; r = Math.max(13, row.size); }
        // (Over one region, its stars and home have their names and can be pressed by them; anywhere else a press opens the region.)
        else if (l < ln(9000)) { const home = seenAt(v, W, H, SUN.x, SUN.y), { one, d } = starUnder(...pointer); if (Math.hypot(home.x - pointer[0], home.y - pointer[1]) < 18) { target = { star: THE_SUN }; at = home; r = 13; } else if (one && d < 18) { target = { star: one }; at = seenAt(v, W, H, one.x, one.y); r = 13; } }
      }
    }
    const to = has.sends ? sendsTo() : null, as = to ? `${to.place}|${to.star}|${to.spot}` : ""; if (as !== aimed) { aimed = as; onAim(to); }
    ringOn.style.opacity = at ? 1 : 0; if (at) { ringOn.style.width = ringOn.style.height = `${r * 2}px`; ringOn.style.transform = `translate(${at.x - r}px,${at.y - r}px)`; } box.style.cursor = target ? "pointer" : hand ? "grabbing" : "grab";
  };

  // Where a press would send what he has picked. (At a star, what is drawn there of that star itself, a great work or a ship, is no place to go.)
  const sendsTo = () => (target?.spot || target?.world ? { place: (target.world || ball)?.place || "", star: "", spot: target.spot?.id || "" } : target?.star ? { place: "", star: target.star.key, spot: "" } : target?.ship?.star && now.l > dl.pick ? { place: "", star: target.ship.star, spot: "" } : null);

  // --- His hand ----------------------------------------------------------------------------------------------------------------------------------------
  const whereAt = (event) => { const at = box.getBoundingClientRect(); return [event.clientX - at.left, event.clientY - at.top]; };
  const quick = (l) => 1 + 0.9 * smooth(ln(0.2), ln(0.5), l) * (1 - smooth(ln(3), ln(9), l)) + 0.9 * smooth(ln(90), ln(200), l) * (1 - smooth(ln(1500), ln(4000), l));
  // (Come up from the Earth's map by the wheel, the same turn of it takes him no farther: a new one does.)
  let rose = -1e9, carried = -1e9;
  const wheel = (event) => { if (event.target.closest?.("[data-own]")) return; event.preventDefault(); const now_ = performance.now(); if ((now_ - carried < 220 && now_ - rose < 2500) || (event.deltaY > 0 && now_ - rose < 1000)) { carried = now_; return; } const change = clamp(event.deltaY * (event.deltaMode === 1 ? 33 : event.deltaMode === 2 ? 400 : 1), -300, 300) * (event.ctrlKey ? 0.012 : 0.0036); by(...whereAt(event), change * quick(aim)); };
  // (The middle button leans the map, and does nothing else: it never picks or sends. Close to a world there is no ground to be seen that could be leant.)
  const leans = (event) => event.button === 1 && now.l > leanFrom();
  const leanFrom = () => (ball ? ln(ball.size * 14 * (ball.type?.wide || 1)) : -Infinity);
  const down = (event) => { if (leans(event) && !event.target.closest?.("[data-own]")) { box.setPointerCapture?.(event.pointerId); hand = { at: whereAt(event), moved: 9, leans: true }; return; } if (![0, 2].includes(event.button) || event.target.closest?.("[data-own]")) return; box.setPointerCapture?.(event.pointerId); hand = { at: whereAt(event), moved: 0, ...(event.button === 2 ? { sends: true } : {}) }; };
  const move = (event) => {
    if (event.target.closest?.("[data-own]") && !hand) { pointer = null; return; } const at = whereAt(event); pointer = at; if (!hand) return; const dx = at[0] - hand.at[0], dy = at[1] - hand.at[1]; if (hand.sends) { hand.moved += Math.hypot(dx, dy); hand.at = at; return; } if (hand.leans) { hand.at = at; askLean(wantedLean() - dy * LEAN_A_POINT); return; } hand.moved += Math.hypot(dx, dy); if (hand.moved < 4) return; hand.at = at; stopHere(); turned = -1e9; aim = clamp(aim, now.l - 3, now.l + 3);
    const l = now.l, k = HALF_LENS / (H / 2);
    if (ball && l < ln(landing(ball.size) * 1.1)) { ground?.own.turn(dx, dy); }
    else if (ball && l < leanFrom()) { hand.spin = true; bound = false; asGround = false; letLoose(); spot = null; const turn = 1 / Math.max(60, (ball.size / Math.exp(l)) / k); lon -= dx * turn; tilt = clamp(tilt + dy * turn, -1.2, 1.35); }
    // (A black hole is gone round as a world is: to every side of its disc, over it and under it.)
    else if (star.hole && l < ln(0.5)) { hand.spin = true; const turn = 1 / Math.max(60, holeSize(star, Math.exp(l), 1 / k, H) * 1.6); about.turn += dx * turn; about.tilt = clamp(about.tilt + dy * turn, -1.5 - star.rise, 1.5 - star.rise); }
    else if (l < dl.pick) { pan.x = clamp(pan.x - dx * k, -0.5, 0.5); pan.y = clamp(pan.y + (dy * k) / C, -0.5, 0.5); now.x -= dx * k * Math.exp(l); now.y += ((dy * k) / C) * Math.exp(l); }
    else { const x = now.x - dx * k * Math.exp(l), y = now.y + ((dy * k) / C) * Math.exp(l), to = inGalaxy(x, y); keep(to.x, to.y, aim); line = to; Object.assign(now, to); }
  };
  const up = () => {
    const was = hand; hand = null; if (was?.spin && ball && now.l > ln(landing(ball.size) * 1.3)) { spot = null; dropGround(); } if (!was || was.moved >= 4 || !pointer) return; mark(view()); if (onItself(now.l)) return;
    // (The right button sends what he has picked, and does nothing else. The left one never sends: whatever he has picked, a world can be looked at.)
    if (was.sends) { const to = has.sends ? sendsTo() : null; if (to) onSend(to, pointer); return; }
    if (target?.own || target?.ship?.fleet === OWN_SHIP) { onPick({ own: true }); return; } if (target?.rival) { onPick({ rival: target.rival }); return; } if (!target?.world && ships.press(...pointer)) return; if (target?.plot >= 0) ground.own.press(target.plot); else if (target?.spot) { onPick({ place: ball.place, spot: target.spot.id }); } else if (target?.world?.ship && target.world !== ball) onPick({ weapon: target.world.id }); else if (target?.world) { onWorld(target.world.place); /* (The one he is at already stays as it is.) */ if (target.world !== ball) go({ world: target.world, l: "world" }); } else if (target?.star) go({ star: target.star, world: null, l: ln(target.star.great ? GREAT_FROM : SYSTEM) });
    else if (now.l >= ln(7000)) { const [px, py] = pointer, at = plate && px >= plate[0] && px <= plate[2] && py >= plate[1] && py <= plate[3] ? HOLES[0] : spotUnder(view(), W, H, px, py), region = regionAt(at.x, at.y); if (region && litRegion(region.n)) onPick({ region: region.n }); }
  };
  const away = () => { pointer = null; }, heard = [["pointerdown", down], ["contextmenu", (event) => { if (!event.target.closest?.("[data-own]")) event.preventDefault(); }], ["mousedown", (event) => { if (event.button === 1) event.preventDefault(); /* (Windows scrolls by itself from there otherwise.) */ }], ["pointermove", move], ["pointerup", up], ["pointercancel", () => { hand = null; }], ["pointerleave", away], ["wheel", wheel, { passive: false }]];
  for (const [name, take, how] of heard) box.addEventListener(name, take, how);

  const fit = () => { overIt = covered(); const at = box.getBoundingClientRect(); W = Math.max(1, at.width); H = Math.max(1, at.height); R = Math.min(1.75, look.sharp, globalThis.devicePixelRatio || 1); sky.resize(W, H, R); hoopOn.width = ballOn.width = Math.round(W * R); hoopOn.height = ballOn.height = Math.round(H * R); if (ground) { ground.own.resize(W, H); Object.assign(ground, { W, H }); } lands.resize(W, H, R); };
  const watch = new ResizeObserver(fit); watch.observe(box); fit(); now.l = aim = ln(wholeWorld(ball.size)); Object.assign(now, middle(aim)); lon = -0.1;
  const own = {
    start: () => { frame = requestAnimationFrame(draw); },
    // He flies his own ship, which has the whole screen: nothing is drawn under it till he is back.
    rest: (on) => { resting = on; cancelAnimationFrame(frame); ground?.own.rest(on); last = 0; if (!on && !gone) frame = requestAnimationFrame(draw); }, to, put, by: (change) => by(W / 2, H / 2, change), stops,
    // The bar of levels: 0 the ground, 1 the world, 2 all that goes round its star, 3 the near stars, 4 the galaxy. From among the stars, down is to the world
    // he was at last, and never to one he hasn't chosen.
    level: (n) => {
      if (n === 0 && ball?.field) return;
      if (n >= 2) { to({ level: n, star: n === 2 && now.l > dl.pick ? starOf(home.place) || "sun" : lit(star) ? star.key : "sun" }); return; }
      if (now.l > dl.pick) to({ level: n, place: home.place }); else to({ level: n, place: (ball || bestWorld())?.place || home.place, ...(n === 0 && spot ? { spot: spot.id } : {}) });
    },
    // He comes up from the Earth's own map, all of which he was looking at, with `lng`, `lat` in the middle: it is a ball now, about as large.
    rise: ({ lng = 0, lat = 40 } = {}) => { put({ level: 1, place: "orbit" }); lon = (lng * Math.PI) / 180; tilt = clamp((lat * Math.PI) / 180, -1.2, 1.2); now.l = ln(wholeWorld(ball.size) * 0.62); Object.assign(now, middle(now.l)); aim = ln(wholeWorld(ball.size)); rose = carried = performance.now(); if (!ready) rising = 1; },
    /** What the game knows, any part of it: date · bars(place): how green, or null · lines(key): the bars of its lines, or null · his: places and stars with
        people of his · spots(place): where he can go down, [{ id, name, lng, lat, his, left: his no more (theirs.js), others, people }] · ground(place, spot): what stands there · sight: { star(key), region(n), stars } how much of each he knows (map/sight.js) and the keys of those he knows, or null: all of it · marks:
        names in the galaxy · ships: { world, player, date, plan, pick } · ship: where his own is, { place ("orbit" the Earth), lng, lat } or { way: { from, to, part } }, or null · rover: where that is parked, { place, lng, lat }, or null · regions: rows for its gold · region: the one he has open · nova: it is known · others: everybody else's fleets and stars (othersOn.js) · owners(place): the colours of all who have something on a world, or of a star · here: where he is himself, { star } or { way: { from, to, part } } · homes: { place: how it looks } of the peoples he has met · lived(place): others live on it · seats: the capitals and colonies he knows of (seats.js). */
    show: (next) => {
      if (next.homes) next = { ...next, homes: withSettled(next.homes) }; const was = has; has = { ...has, ...next };
      if (has.others !== was.others) rivals.show(has.others || { date: "", fleets: [], stars: [] });
      if (has.sight !== was.sight && !sameStars(has.sight?.stars, was.sight?.stars)) lanes.show(has.sight ? lanesKnown(has.sight.stars, FIRST).flatMap(([from, to, near, whole]) => { const a = starBy(from), b = starBy(to); return a && b ? [{ from: a.key, to: b.key, a, b, near, whole }] : []; }) : []);
      // (A world that has gone, or is there again; the Errant Moon come or left. A world that went while he had this map open is seen to go, if he is at its star.)
      if (next.weapons && next.weapons !== was.weapons) { const were = was.weapons, are = has.weapons, went = Object.keys(are.gone).filter((place) => !were.gone[place]), back = Object.keys(were.gone).some((place) => !are.gone[place]); if (breaks && !are.gone[breaks.place]) endBreak(); if (opened && !still()) setOff(hopsBegun(were, are)); if (went.length || back || Object.keys(were.eaten || {}).join() !== Object.keys(are.eaten || {}).join() || were.moons.map(({ place }) => place).join() !== are.moons.map(({ place }) => place).join()) { const here = opened && went.find((place) => worlds.some((one) => one.place === place)); if (here) { const mine = { place: here, whole: here, made: false, running: false, s: 0, held: 0 }; endBreak(); breaks = mine; again(); onceThere(here, "", () => { if (breaks === mine) breakUp(here); }); } else again(); } const begun = opened && !breaks && actsBegun(were, are).find((one) => (one.place ? worlds.some(({ place }) => place === one.place) : one.star === star.key)); if (begun) onceThere(begun.place, begun.star, () => play(begun)); opened = true; }
      if (next.date && next.date !== was.date && star.sun) for (const one of ofSun(has.date)) { const mine = worlds.find((it) => it.key === one.key); if (mine) { mine.turn = one.turn; mine.out = one.out; } }
      if (next.date && next.date !== was.date) sky.comets.on(has.date);
      if (next.bars) for (const one of worlds) { const bars = barsHere(one); if (!bars || sameBars(one.bars, bars)) continue; one.bars = bars; if (painted.has(one.key)) { skins.delete(one.key); one.dressed = false; } }
      // (Somebody he meets while he has this map open: their world has their own look from then on.)
      if (next.homes && Object.entries({ ...was.homes, ...next.homes }).some(([place]) => was.homes[place] !== next.homes[place])) { skins.clear(); const changed = worlds.filter((one) => one.solid && !one.of && (one.home || "") !== (has.homes[one.place] || "")); for (const { key } of changed) { maps.delete(key); painted.delete(key); } if (changed.length) { if (changed.some(({ place }) => place === ball?.place)) dropGround(); again(); } }
      if (next.ships) ships.show({ ...next.ships, rests: resting }); if (next.regions) galaxy.show(has.regions); if ("region" in next && has.region !== was.region) galaxy.choose(has.region ? REGIONS[has.region - 1] : null);
      if (spot) spot = spotsHere().find((one) => one.id === spot.id) || spot; showStanding();
    },
    /** Shows how a world was destroyed (weapons/onMap.js, filmAt), once he has come to where it was. */
    breakUp,
    /** Shows a superweapon at its work: { kind, place: over which world, or none, land }. */
    play,
    // How green a world is drawn for a while, or `null` for as it is: a change gone through again.
    green: (place, bars) => { for (const one of worlds) if (one.place === place) one.bars = bars || has.bars(place) || one.bars; if (ground && ball?.place === place) ground.own.show({ bars: ball.bars }); },
    // How far a fleet of his is seen to have come, { from, to, share }, or null in port (shipsOn.js).
    onWay: (fleet) => ships.onWay(fleet),
    // Where what he is at is in the last picture, for the card beside it: { x, y, r, moving }, of the land he has picked, of the world, or (`fleet`) of a fleet of his or of his own ship (OWN_SHIP, near/ShipNear.jsx). Null where that isn't in it.
    placed: (fleet = "") => {
      if (fleet === OWN_SHIP && !ships.ownFlies()) return shipIs && { x: shipIs.x, y: shipIs.y, r: 17, moving: fly.length > 0 };
      if (fleet) { const at = ships.where(fleet) || rivals.where(fleet); return at && { ...at, moving: fly.length > 0 }; } if (!ball) return null;
      const on = spot && pinned.find((it) => it.first && it.one.id === spot.id); if (on) return { x: on.x, y: on.y, r: 9, moving: fly.length > 0 };
      const v = view(), to = spotOf(ball), at = seenAt(v, W, H, to.x, to.y); return { x: at.x, y: at.y, r: (ball.size / v.far / HALF_LENS) * (H / 2), moving: fly.length > 0 };
    },
    // For a picture: no clock of its own, one picture after another.
    tick: (ms) => paint(ms), at: () => ({ ...now, aim, star, world: ball, worlds, lon, tilt, spot, fly: fly.length, ground: Boolean(ground), dressed: worlds.filter((one) => skins.has(one.key)).length }), set: (l) => { letGo(); now.l = aim = l; Object.assign(now, middle(l)); },
    destroy: () => { gone = true; dropLook(); cancelAnimationFrame(frame); watch.disconnect(); for (const [name, take, how] of heard) box.removeEventListener(name, take, how); dropGround(); letGoOf(kept); ships.destroy(); galaxy.dispose(); sky.destroy(); globe.destroy(); hung?.dispose?.(); actsOn.destroy(); box.replaceChildren(); },
  };
  return own;
};
