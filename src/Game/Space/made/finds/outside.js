/*! Open Historia — the weather of an empty planet round whoever is there: seen, heard, and worn by his suit © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The weather itself is runtime/space/age/weather.js, and goes on without him. Here is what of it is round him, in the metres of whatever everything is counted from: skyOver() says where the walls of dust are, createOutside()
// has them drawn (storm.js) and heard, pushes him, and wears his suit. It knows nothing of anything to find (onMade.js does).
import { Vector3 } from "three";
import { createStorm } from "./storm.js";
import { createSuit } from "./suit.js";

const V = () => new Vector3(), /* (How hard the wind pushes him, metres a second.) */ PUSH = 0.9, /* (How near something has to stand, up the wind, to keep it off him.) */ LEE = 7, /* (How far he sees a wall, and how long before one is here it is told, in seconds.) */ SEEN = 16000, TOLD = 150, /* (Between these heights over the ground, in metres, he comes out of a storm at its top.) */ TOP = [380, 800];
const clamp = (v) => Math.max(0, Math.min(1, v));
/** `weather`: weatherOn's; `hour()`: the hour it is there (hourOf); `site()`: land/way.js siteOn's. Gives { upOf(x, z), at(x, z): { walls: [{ id, x, z: where the middle of its front is, wx, wz: which way it goes, off, aside, half, deep, fast, strong }], strength }, strength(x, z), due(x, z, hours), last(x, z) }. */
export const skyOver = ({ weather, hour, site }) => {
  const at = V(), way = V(), upOf = (x, z) => { const s = site(); at.set(x, 0, z); at.y += s.radius; return at.applyQuaternion(s.turn).normalize().toArray(); };
  return {
    upOf, at(x, z) {
      const up = upOf(x, z), t = hour(), back = site().turn.clone().invert(); return { strength: weather.strengthAt(up, t), walls: weather.near(up, t, SEEN).map(({ way: to, ...one }) => { way.fromArray(to).applyQuaternion(back); const l = Math.hypot(way.x, way.z) || 1, wx = way.x / l, wz = way.z / l; /* (To the left of that way is wz, -wx.) */ return { ...one, wx, wz, x: x - wx * one.off + wz * one.aside, z: z - wz * one.off - wx * one.aside }; }) };
    }, strength: (x, z) => weather.strengthAt(upOf(x, z), hour()), due: (x, z, hours) => weather.due(upOf(x, z), hour(), hours), last: (x, z) => weather.last(upOf(x, z), hour()),
  };
};
/** `made`: as onMade.js has it; `sky`: skyOver's; `me()`: where he is, { x, y, z, vx, vz, air }; `his`: onMade.js byRover's; `hue`, `air`, `calm`: storm.js; `rules`: outing.js USUAL's; `high()`: how high he is over the ground, in metres; `safe(x, z)`: something else keeps it off him there. */
export const createOutside = ({ made, sky, me, his, hue, rules, calm = false, sounds, high = () => 0, air = null }) => {
  const storm = createStorm({ made, hue, ...(air ? { air } : {}) }), suit = createSuit(rules.suit), solid = made.solid(), wind = { x: 0, z: -1 }; let safe = () => false, seconds = 0, asks = 0, sheltered = true, blows = 0, here = { strength: 0, walls: [] }, told = new Set(), blew = false;
  /** Whether something large stands close by on the side the wind comes from, or a rise of the ground does. */
  const lee = ({ x, z, y }) => {
    if (his.safe?.() || safe(x, z)) return true; if (his.breaks().some((one) => { const dx = one.x - x, dz = one.z - z; return Math.hypot(dx, dz) < one.r && dx * wind.x + dz * wind.z < 0.6; })) return true;
    for (let d = 0.9; d <= LEE; d += 0.7) { const px = x - wind.x * d, pz = z - wind.z * d; if (made.land.height(px, pz) > y + 0.5 + d * 0.32) return true; const to = solid.clear(px, pz, 0.35, y + 0.9); if (to.tight || Math.hypot(to.x - px, to.z - pz) > 0.03) return true; } return false;
  };
  return {
    storm, suit, sky, rules, wind, get sheltered() { return sheltered; }, /** How hard it blows where he is, 0 to 1. */ get strength() { return here.strength; }, get walls() { return here.walls; }, keeps(also) { safe = also; }, asks() { asks = 0; },
    /** One moment: gives what happened, by name: "comes", "blows", "over", "swept". `hears`: whether he hears anything; `more`: what sound.js is told besides. */
    step(dt, { hears = true, more = {} } = {}) {
      const him = me(), rides = his.aboard(), said = []; seconds += dt; here = sky.at(him.x, him.z); const up = high(), over = clamp((up - TOP[0]) / (TOP[1] - TOP[0])), s = here.strength * (1 - over);
      const inIt = here.walls.find((one) => one.off <= 0 && one.off > -one.deep && Math.abs(one.aside) < one.half), heads = here.walls.find((one) => one.off > 0 && Math.abs(one.aside) < one.half * 0.95 && one.strong > 0.5 && one.off / one.fast < TOLD), to = inIt || heads || here.walls[0]; if (to && blows < 0.02) { wind.x = to.wx; wind.z = to.wz; }
      if (heads && !told.has(heads.id) && !inIt && up < TOP[0]) { if (told.size > 40) told = new Set(); told.add(heads.id); said.push("comes"); } if (blew !== s > 0.5) { blew = s > 0.5; if (blew) told.add(inIt?.id); said.push(blew ? "blows" : "over"); }
      asks -= dt; if (asks <= 0) { asks = 0.15; sheltered = lee(him); }
      if (suit.step(dt, sheltered || s < 0.5 ? 0 : rules.suit.lasts)) said.push("swept");
      blows += Math.max(-dt / 3, Math.min(dt / 3, s - blows)); const walls = here.walls.slice(0, 8).map((one) => ({ ...one, y: made.land.height(one.x, one.z) })); if (storm.step(dt, blows, walls, wind, calm) && hears) sounds.say("thunder");
      if (rules.push && s > 0.5 && !sheltered && !rides && !him.air) { const gust = PUSH * s * (0.7 + 0.5 * Math.sin(seconds * 1.3) * Math.sin(seconds * 0.47)), at = solid.clear(him.x + wind.x * gust * dt, him.z + wind.z * gust * dt, 0.35, him.y); if (!at.tight && Math.hypot(at.x - him.x, at.z - him.z) < 0.2) { const y = made.ground(at.x, at.z, him.y); if (Math.abs(y - him.y) < 0.3) { him.x = at.x; him.z = at.z; } } }
      const wall = here.walls.reduce((most, one) => { const d = Math.hypot(Math.max(0, one.off, -one.off - one.deep), Math.max(0, Math.abs(one.aside) - one.half)); return Math.max(most, clamp(1 - d / 3000) ** 2 * one.strong); }, 0) * (1 - over); if (hears) sounds.step(seconds, { storm: s, sheltered, wall: s > 0.5 ? 0 : wall, stones: 0, side: 0, moves: 0, ...more }); else sounds.hush(); return said;
    },
    /** Everything of it drawn once with `render`, before it is needed. */ warm(render) { for (const mesh of storm.meshes) mesh.visible = true; render(); storm.step(0, 0, [], wind); },
    dispose() { storm.dispose(); },
  };
};
