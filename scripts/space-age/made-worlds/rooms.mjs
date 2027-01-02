/*! Open Historia — made worlds: is there as much room to land on a world as there was before it was drawn from its description? © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/rooms.mjs <how many places> <place> [place …]
// For each world, today's ground and the new one: at how many of so many places all over its land a ship finds room right below it or a few steps off, and which of the named places (where ships come down and colonies stand) have none within six kilometres.
import { landsOn } from "../../../src/runtime/space/age/lands.js";
import { placeAt } from "../../../src/runtime/space/places.js";
import { lieOn } from "../../../src/Game/Space/land/lie.js";
import { roomNear, siteOn, spotUnder } from "../../../src/Game/Space/land/way.js";
import { madeOn } from "../../../src/Game/Space/made/join/which.js";
import { withLand } from "../../../src/Game/Space/open/ordinary.js";
import { groundOfWorld } from "../../../src/Game/Space/open/real.js";
import { roughMaps } from "../../../src/Game/Space/world/worldMaps.js";
import { worldLook } from "../../../src/Game/Space/world/worldLook.js";
import { madeMaps } from "../../../src/Game/Space/zoom/madeMaps.js";

// (Half across, in metres, of the Sun's worlds: fly/places.js RADIUS.)
const RADIUS = { mercury: 2440, venus: 6052, ceres: 470, pluto: 1188, jupiter: 2410, saturn: 2575, uranus: 789, neptune: 1353 }, [many, ...places] = process.argv.slice(2), COUNT = Number(many);
for (const place of places) {
  const it = placeAt(place), bars = Object.fromEntries(["air", "warmth", "water", "life"].map((name, n) => [name, (it.bars?.[n] ?? 0) / 100])), made = madeOn(place, bars, true); if (!made) { console.log(JSON.stringify({ place, made: false })); continue; }
  const star = place.startsWith("p:"), giant = it.kind === "giant"; let maps; if (star && !giant) { const work = madeMaps({ key: it.key, kind: it.kind }); let step = work.next(); while (!step.done) step = work.next(); maps = step.value; } else maps = roughMaps(place);
  const radius = 1000 * (RADIUS[place] || 6371 * (giant ? 0.35 : Math.cbrt(it.heavy || 0.3))), look = withLand(worldLook(giant ? "" : place, bars), place), airless = bars.air < 0.05 && bars.life < 0.05, both = { today: groundOfWorld({ maps, look, radius, airless }), now: groundOfWorld({ maps, look, radius, airless, made }) }, told = { place, kind: made.name };
  const room = (heights, { lng, lat }, near) => { const a = (lng * Math.PI) / 180, b = (lat * Math.PI) / 180, high = heights.level(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)), site = siteOn({ lng, lat, r: 1000, km: radius / 1e6, low: 20, high }), lie = lieOn({ site, heights }), state = { at: { x: 0, z: 0 }, over: 30 }; return lie.wet(0, 0) && !near ? null : Boolean(spotUnder(state, lie)) || (near && Boolean(roomNear(state, lie))); };
  for (const [name, heights] of Object.entries(both)) {
    let has = 0, dry = 0; for (let n = 0; n < COUNT; n += 1) { const found = room(heights, { lng: (n * 137.508) % 360 - 180, lat: Math.asin(1 - (2 * (n + 0.5)) / COUNT) * 57.29578 }, false); if (found === null) continue; dry += 1; if (found) has += 1; }
    told[name] = `${has} of ${dry}`; const none = landsOn(place).filter((one) => !room(heights, one, true)).map((one) => one.name); if (none.length) told[`${name}None`] = none;
  }
  console.log(JSON.stringify(told));
}
