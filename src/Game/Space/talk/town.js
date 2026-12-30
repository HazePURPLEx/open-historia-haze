/*! Open Historia — the people, the bar, the alley and the hour, in a city he walks through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one piece a walk switches on: it builds what they need, sets everybody down where the game says they are (runtime/talk/about.js) and says whom he could talk to.
//   createTown({ walk, city, solid, people, hour, near, posts })   posts: they stand in his way by themselves (not where their bodies do: arms/people.js)   walk: walk/scene.js createWalk with `sun: sunAt(hour)`; solid: its solid(); people: everybodyNow's; near: where the bar should be
//     .folk     [{ …of people, x, z, turn, drawn, keys, face }] those there was room for: whoever draws people makes them, and gives each `made` (its `group` turns) and `eyes` (how high)
//     .see(me)  { near: whom he could talk to, passes: who is heard as he goes by }      .face(dt, me, one)  they turn to each other       .follow(me)  the lights go along with him
//     .rows(people)  where some of them would stand now, for whoever comes later      .night.at(hour)  the light of that hour
import { createAlley, createBar, createDoor } from "./bar.js";
import { CLOSE, facing, HEARS, lookAt, towards, turnedTo } from "./facing.js";
import { drawnHere } from "./looks.js";
import { createNight } from "./night.js";
import { alleySpot, barSpot, doorSpot, indoors, lampsOf, plotSpot, shopLights, streetSpots, towerLights } from "./spots.js";
import { lampsReady } from "../zoom/madeReady.js";

const HOW = Object.freeze({ dealer: [["standhip", "armsfolded"], "neutral"], stranger: [["standhip", "armsdown"], "warm"] }), USUAL = [["stand", "armsdown"], "smile"], MOST = 8, ROOM = 0.24, FIRST = ["partner", "dealer", "friend", "known", "stranger"]; // (Where more are about than can be drawn at once, those who matter most to him are.)
// Where there is no air people work outside in suits: whose suit by what stands there, and all else a worker's. OUTSIDE: of those he doesn't know, so many are out there when domes stand, by these works first.
const SUIT = Object.freeze({ garrison: "guard", port: "pilot" }), suitFor = (what) => SUIT[what] || "worker", OUTSIDE = 3, WORKS = ["port", "garrison", "mine", "shipyard", "works", "power"], IN_SUIT = 1.72;
export const createTown = ({ walk, city, solid, people, hour, near = { x: 0, z: 0 }, made: looks = [], posts = true, light = true }) => {
  const night = createNight(walk, { hour, lamps: [...lampsOf(city), ...shopLights(city), ...towerLights(city), ...(walk.doorLamps || [])], own: light, turn: walk.renderer?.compile ? (all, on, gone) => { void lampsReady(walk.renderer, walk.scene, walk.camera, all, on, { gone }); } : null }), bar = barSpot(city, solid, near), alley = alleySpot(city, solid, near), built = [], doors = new Map(), used = [bar, alley].filter(Boolean), folk = [];
  const set = (one) => { walk.scene.add(one.mesh); solid.add(one.solid); night.add(one.lights); built.push(one); return one.stands; }, inBar = bar && set(createBar(bar, walk.stuff)), inAlley = alley && set(createAlley(alley, walk.stuff)), streets = streetSpots(city, solid, MOST, near, walk.meets); let guests = 0, out = [], made = [];
  const place = ({ at, what, keeps }, name) => {
    if (at === "bar") return keeps ? inBar?.keeper : inBar?.[`guest${guests++}`]; if (at === "alley") return inAlley?.dealer; if (at === "street") return out.shift();
    if (at === "home") { if (doors.has(name)) return doors.get(name); const spot = doorSpot(city, solid, near, used); if (spot) { used.push(spot); set(createDoor(spot, walk.stuff)); } doors.set(name, spot); return spot; }
    return plotSpot(city, solid, at === "park" ? "park" : what, near, [...folk, ...made]);
  };
  // (Whoever works where there is no dome, in a mine or by the power, is there in a suit if there is no air.)
  const airless = city.roof > 0.01, outside = (what) => (airless ? plotSpot(city, solid, what, near, [...folk, ...made], true) : null);
  const rows = (some) => { made = []; guests = 0; out = [...streets]; const works = airless && city.domes.length ? WORKS.slice() : []; let sent = 0; for (const one of [...some].sort((a, b) => FIRST.indexOf(a.kind) - FIRST.indexOf(b.kind) || Boolean(b.spot.keeps) - Boolean(a.spot.keeps)).slice(0, MOST)) { let { spot: is } = one, spot = null, suit = ""; const suits = airless && !one.race; if (suits && one.kind === "stranger" && is.at === "street" && out.length < streets.length && sent < OUTSIDE) while (works.length && !spot) { const what = works.shift(); spot = outside(what); if (spot) { suit = suitFor(what); sent += 1; } }
    spot ||= place(is, one.name); if (!spot && suits && is.at === "work") spot = outside(is.what); if (spot && suits && !suit && ["street", "park", "work"].includes(is.at) && !indoors(city, spot.x, spot.z)) suit = suitFor(is.what);
    if (!spot && is.at === "work") { is = { at: "street", what: "" }; spot = place(is); } if (!spot) continue; const [keys, face] = HOW[one.kind] || USUAL; if (posts) solid.post(spot.x, spot.z, ROOM); made.push({ ...one, spot: is, stays: Boolean(suit && city.domes.length) || !["street", "park"].includes(is.at), x: spot.x, z: spot.z, turn: spot.turn, drawn: drawnHere(one, looks), keys, face, eyes: suit ? IN_SUIT : 1.6, ...(suit ? { suit } : {}) }); } return made; };
  folk.push(...rows(people));
  return {
    folk, rows, bar, alley, built, night,
    see(me) { const next = facing(me, folk); return { near: next, passes: next ? (next.says ? next : null) : facing(me, folk.filter((one) => one.says), HEARS) }; },
    /** He steps up to them, or back, to where one stands to talk. (Not to whoever stands behind a counter.) */
    stepUp(me, one) { const far = Math.hypot(one.x - me.x, one.z - me.z); if (one.spot.keeps || far <= CLOSE) return; const to = solid.clear(one.x + ((me.x - one.x) / far) * CLOSE, one.z + ((me.z - one.z) / far) * CLOSE); me.x = to.x; me.z = to.z; },
    face(dt, me, one) {
      const part = 1 - Math.exp(-dt * 5), group = one.made?.group; Object.assign(me, towards(me, lookAt(me, one, one.kind === "dealer" ? 0.17 : 0.13), part), { vx: 0, vz: 0 }); if (!group) return;
      one.yaw ??= one.turn - group.rotation.y; const turn = turnedTo(me, one) - one.yaw; group.rotation.y += Math.atan2(Math.sin(turn - group.rotation.y), Math.cos(turn - group.rotation.y)) * part;
    },
    follow(me) { night.follow(me.x, me.z, me.turn); },
    dispose() { for (const one of built) one.dispose(); night.dispose(); },
  };
};
