/*! Open Historia — what there is to fly round at each place, for the picture round his ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// placeToFly gives scene.js all it needs of a place of the game: how large its world is, its maps, how green he has made it, the giant beside the moon he can land on,
// where the Sun stands, where he begins and what he can land at. A small world is drawn a little larger than it is, and a giant nearer to its moon than it is: what is written
// in the cockpit stays true to the real ones for the world he is over (`km`).
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { landsOn } from "../../../runtime/space/age/lands.js";
import { NOVA } from "../../../runtime/space/age/novaWorld.js";
import { starOf } from "../../../runtime/space/age/stars.js";
import { groundName, placeAt, placeSaid } from "../../../runtime/space/places.js";
import { modelsReady } from "../stations/models.js";
import { airOf, skinOf } from "../globes.js";
import { finished } from "../world/moltenMaps.js";
import { seaTintOf } from "../made/join/colours.js";
import { seenFrom } from "../made/join/fromSpace.js";
import { madeOn } from "../made/join/which.js";
import { loadGiant, loadMaps, loadSkin } from "../world/worldMaps.js";
import { withLand } from "../open/ordinary.js";
import { heavensOf, ringsOver } from "../walk/heavens.js";
import { worldLook } from "../world/worldLook.js";
import { homeBars, typeOf } from "../world/worldTypes.js";
import { earthGround, earthMaps } from "../zoom/earthMaps.js";
import { madeMaps } from "../zoom/madeMaps.js";
import { middleOf } from "./traffic/plan.js";
import { hungAt, settledLook } from "../made/system/stands.js";
import { EARTH, KM } from "./flight.js";
import { thrownBy } from "./thrown.js";
import { twinAt, twinLook, twinOf } from "./twins.js";
import { sunOverEarth } from "./system/worlds.js";

// Half across, in kilometres: of a giant's row, the moon he lands on.
const RADIUS = { moon: 1737, mercury: 2440, venus: 6052, mars: 3390, ceres: 470, pluto: 1188, jupiter: 2410, saturn: 2575, uranus: 789, neptune: 1353 }, LEAST = 340;
// The Sun as bright as he would want to see by, less than it is further out.
const SUNNY = { mercury: 1.12, venus: 1.06, mars: 0.94, ceres: 0.88, jupiter: 0.84, saturn: 0.8, uranus: 0.76, neptune: 0.72, pluto: 0.66 }, SUN_SIZE = { mercury: 2.2, venus: 1.4, mars: 0.7, ceres: 0.45, jupiter: 0.3, saturn: 0.22, uranus: 0.15, neptune: 0.12, pluto: 0.1 };
// `r`: how large it is beside the moon; `far`: how far from it; `pole`: how far its north leans to his right, up, and towards him, as he comes.
const GIANTS = { jupiter: { r: 2300, far: 6600, pole: [0.08, 1, 0.12] }, saturn: { r: 1900, far: 6200, pole: [0.34, 1, 0.5], rings: { colour: [0.86, 0.76, 0.58], from: 1.24, to: 2.27, much: 1 } }, uranus: { r: 1700, far: 6000, pole: [1, 0.2, 0.5], rings: { colour: [0.4, 0.46, 0.5], from: 1.64, to: 2, much: 0.16 } }, neptune: { r: 1700, far: 6000, pole: [-0.45, 1, 0.2] } };
// (The two giants like no other: one with rings many times as wide as it is, and one whose star blows its air away.)
const VAST = { r: 1500, far: 13500, pole: [0.42, 1, 0.24], rings: { colour: [0.92, 0.82, 0.64], from: 1.5, to: 6.1, much: 1.15 } }, BLOWN = { r: 1300, far: 7600, pole: [0.2, 1, 0.2], rings: null };

// (Thin air over ice is a blue haze, and over sand it is full of dust.)
const soilIce = (it) => it.kind === "ice" || it.kind === "giant";
const RAD = Math.PI / 180, onBall = (lng, lat) => { const a = lng * RAD, b = lat * RAD; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; }, times = (at, much) => at.map((v) => v * much);
// Where he begins: over a place, looking east past it, with the Sun behind him and to one side.
const beginOver = ({ lng, lat }, r, high, low = 0.2) => { const b = Math.max(-62, Math.min(62, lat)), at = times(onBall(lng, b), r + high), a = lng * RAD, up = onBall(lng, b); return { at, ahead: [Math.cos(a) - up[0] * low, 0.3 * Math.cos(b * RAD) - up[1] * low, -Math.sin(a) - up[2] * low], sun: onBall(lng - 38, Math.max(-30, Math.min(30, b * 0.5 + 13))) }; };
const unit = (at) => times(at, 1 / Math.hypot(...at));
const rest = () => new Promise((done) => { setTimeout(done); });
const worked = async (work) => { for (;;) { const until = performance.now() + 24; let next; do next = work.next(); while (!next.done && performance.now() < until); if (next.done) return next.value; await rest(); } };
function* skinned(key) { const w = 640, h = 320, given = { w, h, data: new Uint8ClampedArray(w * h * 3) }; for (let row = 0; row < h; row += 4) { skinOf(key, { given, row, end: row + 4, w, h }); yield; } return given; }

// (For the ships that go about there: where its station hangs and where he begins, in thousandths of half the world's width.)
const hungNear = (marks, balls, { at }) => { const { at: hangs, turn, there } = middleOf({ marks, balls }), k = 1000 / balls[0].r; return { station: { at: hangs.multiplyScalar(k), turn, there }, begin: times(at, k), low: balls[0].low * k }; };
// The maps its ball is drawn from. Those of a world under another star are worked out, which takes a while.
const mapsOf = async (place, home) => {
  const it = placeAt(place) || {}, far = Boolean(starOf(place)); if (it.moonship) return loadMaps("moon"); if (!far || place === NOVA) return loadMaps(place);
  return it.kind === "giant" ? loadSkin(typeOf({ ...it, home }).moon || it.skin) : { ...(await finished(it.key, await worked(madeMaps({ key: it.key, kind: it.kind, home })))), clouds: (await loadMaps("mars")).clouds };
};
// (Begun as he sets out, while the days pass on his way: then they are there as he is.)
let soon = null; export const mapsAhead = (place, { home = "", settled = "" } = {}) => { if (place === "earth") return; const as = home || settledLook(place, settled), maps = mapsOf(place, as); maps.catch(() => {}); soon = { key: `${place}:${as}`, maps }; };
/** `place`: "earth" or a place of places.js; `bars`: how green it is, 0 to 1 (worldLook.js barsNow); `marks`: [{ key, name, lng, lat, dock }], what he can land at; `over`: the key of the one he begins over, or `spot`: where, { lng, lat, and `landed`, `turn` where his ship stands there };
    `arms`: the superweapons that stand there (arms.js); `gone`: "now" where it is destroyed as he looks, "was" where it has been; `towns`: the Earth's, [[lng, lat, people]]; `home`: how it looks as the home of some people he has met (runtime/space/age/homes.js), if it is one; `settled`: how the home looks that goes round the same star, if he knows it (homes.js settledFrom). `date`: the day of the game, for the Earth, whose Sun stands where it truly does then. (`from`, in what it gives: the station his ship is docked at.) */
export const placeToFly = async ({ place, bars, marks = [], over = "", arms = [], gone = "", spot = null, towns = [], home = "", settled = "", date = "" }) => {
  await modelsReady(marks.filter((one) => one.dock).map((one) => one.size));
  const clouds = (await loadMaps("mars")).clouds, first = spot || marks.find(({ key }) => key === over) || marks[0], docked = !spot || spot.landed ? marks.find((one) => one.dock && one.key === over)?.key || "" : "";
  if (place === "earth") { const begin = beginOver({ lng: first?.lng ?? -34, lat: first?.lat ?? 22 }, EARTH, 105), maps = await earthMaps(clouds), ground = await earthGround(maps); return { place, from: docked, name: "the Earth", balls: [{ r: EARTH, low: 28, km: KM }], earth: { maps: { ...maps, base: ground.seen }, towns }, world: ground, turns: true, sunOn: (hour) => sunOverEarth(date || "2016-03-20", hour / 24), stands: spot?.landed && !docked ? { lng: spot.lng, lat: spot.lat, turn: spot.turn || 0 } : null, begin, sun: begin.sun, sunny: 1, sunSize: 1, marks, arms }; }
  home ||= settledLook(place, settled); const worn = homeBars(home)?.near; if (worn) bars = worn;
  const it = placeAt(place) || {}, far = Boolean(starOf(place)), giant = far ? it.kind === "giant" : Boolean(GIANTS[place]), type = far && place !== NOVA && it.kind ? typeOf({ ...it, home }) : null;
  const real = far ? 6371 * (giant ? 0.35 : Math.cbrt(it.heavy || 0.3)) : RADIUS[place] || 1737, r = Math.max(LEAST, Math.min(1300, real / KM)), sunny = SUNNY[place] || (themeOf(place, bars)?.springs ? 0.7 : 1); // (White stone all round, by day: his eyes take in less of it.)
  const maps = await (soon?.key === `${place}:${home}` ? soon.maps : mapsOf(place, home)); soon = null;
  const airless = bars.air < 0.05 && bars.life < 0.05, look = withLand(worldLook(giant && place !== "saturn" && !themeOf(place, bars)?.sulphur ? "" : place, bars), place), low = airless ? 9 : 9 + 14 * Math.min(1, bars.air), land = landsOn(place)[0], begin = beginOver(first || land || { lng: 0, lat: 10 }, r, 34 + r * 0.09, 0.36);
  const exotic = type?.exotic || "", balls = [{ r, low, km: real / r }]; let beside = null, twin = null;
  // (A world that always shows its star one side has it standing over that side, and he comes to it over the edge of the day. What is best seen at dusk has it low.)
  if (type?.locked && !giant) Object.assign(begin, beginOver({ lng: -58, lat: 8 }, r, 34 + r * 0.09, 0.36), { sun: onBall(0, 0) }); else if (type?.side) { const [x, y, z] = type.side; begin.sun = onBall((first?.lng ?? land?.lng ?? 0) - Math.min(30, Math.atan2(-x, z) / RAD), Math.asin(y) / RAD); }
  // (Its theme may say where the sun stands over the first landing place.)
  const stands = !type?.locked && type?.side ? themeOf(place, bars)?.sky.stands : null; if (stands && land) { const [high, way] = stands.map((v) => v * RAD), la = land.lat * RAD, lo = land.lng, up_ = onBall(lo, land.lat), east = onBall(lo + 90, 0), north = la > 1.5 ? onBall(lo + 180, 0) : onBall(lo, land.lat + 90); begin.sun = unit(up_.map((v, n) => v * Math.sin(high) + (north[n] * Math.cos(way) + east[n] * Math.sin(way)) * Math.cos(high))); }
  const { at, ahead } = begin, up = times(at, 1 / Math.hypot(...at)), flat = ahead.reduce((sum, v, n) => sum + v * up[n], 0), fore = unit(ahead.map((v, n) => v - up[n] * flat)), right = [fore[1] * up[2] - fore[2] * up[1], fore[2] * up[0] - fore[0] * up[2], fore[0] * up[1] - fore[1] * up[0]], from = (a, b, c) => unit(right.map((v, n) => v * a + up[n] * b + fore[n] * c));
  if (giant) {
    // (A giant of another star has the clouds and the rings it has on the map: zoom/zoomView.js ofStar.)
    const hoops = far && !type.bare ? ringsOver(place) : null, its = GIANTS[place] || (exotic === "vast" ? VAST : exotic === "tail" ? BLOWN : null) || { r: 1500 + 6 * Math.min(120, it.heavy || 60), far: 6200, pole: [0.5 - 0.35 * (it.n % 4), 1, 0.4], rings: hoops && { colour: hoops[0].map((v) => v ** 2.2), from: hoops[1], to: hoops[2], much: hoops[3] } }, skin = (await loadGiant(far ? type.globe : place)) || (await worked(skinned(far ? type.globe : place)));
    // (It stands ahead of him as he comes, over the edge of the moon, with the Sun behind him and to his left.)
    const middle = times(from(0.16, 0.02, 1), its.far);
    begin.sun = from(-0.75, 0.55, -0.55);
    beside = { at: middle, skin, rim: airOf(far ? type.globe : place).map((v) => (v / 255) ** 2.2), rings: its.rings || null, pole: from(its.pole[0], its.pole[1], -its.pole[2]), seed: (it.n || 0) * 3.7 }; balls.push({ at: middle, r: its.r, low: its.r * 0.035, km: (far ? 60000 : { jupiter: 69911, saturn: 58232, uranus: 25362, neptune: 24622 }[place]) / its.r, name: far ? it.name : placeSaid(place) });
  }
  // The other of two worlds that go round each other.
  const other = twinOf(place);
  if (other) { const its = twinAt(other, marks.find(({ dock }) => !dock) || land || { lng: 0, lat: 10 }), size = r * its.r; twin = { ...(await twinLook(other)), key: other.key }; balls.push({ at: times(its.at, r), r: size, low: size * 0.03, km: real / r, name: other.name }); }
  // (Round the worlds of the Liss hangs what they built there, things of their own and no part of the ball's picture: made/system/. At a giant it is over the giant, not over its moon.)
  const hangs = settled === "liss" && hungAt(place) && (await import("../made/system/hung.js").then(({ hungRound }) => hungRound(place, beside && { ball: balls[1], sun: begin.sun }, hungNear(marks, balls, begin))).catch((error) => { console.warn("[flight] what the Liss built isn't drawn", error); return null; })) || null;
  const about = giant && exotic === "tail" ? "tail" : twin ? "twin" : "", star = far && place !== NOVA ? heavensOf(place, bars).suns[0] : null;
  const made = madeOn(place, bars);
  return { place, from: docked, name: giant ? (far ? `the moon of ${it.name}` : groundName(place)) : placeSaid(place), balls, world: { maps, look: made ? { ...look, ...seenFrom(made, maps, look.sea) } : look, airless, /* (A moon without air has no glow round it.) */ thin: giant && airless ? [0, 0, 0] : ["neptune", "pluto"].includes(place) || soilIce(it) ? [0.42, 0.58, 0.95] : themeOf(place, bars)?.air || [0.8, 0.46, 0.27], seaTint: seaTintOf(made) || type?.sea || [1, 1, 1], odd: giant ? 0 : type?.odd || 0, /** The description its ground is made from, or null (made/join/which.js). */ made }, docks: hangs, giant: beside, twin, beside: about, stands: spot?.landed && !docked ? { lng: spot.lng, lat: spot.lat, turn: spot.turn || 0 } : null, star, turns: !giant && !type?.locked && !type?.side, begin, sun: begin.sun, sunny, sunSize: star ? Math.max(0.3, Math.min(8, star.wide / 0.0112)) : far ? 1 : SUN_SIZE[place] || 1, below: thrownBy({ maps, look, seaTint: type?.sea, strength: airless ? 0.088 : 0.14 + 0.085 * bars.air }), marks, arms, gone };
};
