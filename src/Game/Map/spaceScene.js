/*! Open Historia — what the story has put in space, as the globe shows it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "A space layer: an orbit view showing satellites, stations and Moon and Mars
// bases ... so your space program is something you can see" (HazePURPLEx,
// 2026-12-07). The structures of the space family (runtime/markerFamily.js)
// are drawn here, over the globe, where they are:
//
//   - a SATELLITE circles the Earth on an orbit of its own through the launch
//     site it went up from, a bright point between two little panels, in its
//     owner's colour; its orbit is a faint line round the planet;
//   - a SPACE STATION does the same, higher and slower, larger, and named;
//   - the MOON hangs in the sky where the real Moon is now, lit on the side
//     the real Sun lights it from (the globe's own Sun), and every MOON BASE
//     is a light on it in its owner's colour, named;
//   - MARS is a small red point among the stars where the real Mars is, its
//     bases named beside it;
//   - a satellite or station DESTROYED in orbit (an anti-satellite strike,
//     runtime/strikes.js) leaves a cloud of grey debris strung along its orbit;
//   - one that has just arrived in orbit is ringed by a widening pulse.
//
// Everything that can be clicked is returned, where it was drawn (`hits`): a
// satellite or station opens its card, the Moon or Mars its own view
// (SpaceLayer.jsx). On the Moon's own view (`body` "moon"), the Earth hangs in
// its sky instead, over the middle of the near side, where it always stands.
// On the Moon's or Mars's view the globe's poles, which its Mercator picture
// cannot reach, are drawn from that body's own map (`caps`, drawPolarCaps).
//
// Behind the Earth, from where the camera looks, nothing is drawn: a ray from
// the camera that meets the planet first finds it hidden. The camera's own
// frame is the one the stars and the light are drawn in (globeSunMath.js): the
// Earth a sphere of radius 1 at its centre, its axis y.
//
// Pure, but for the canvas it is handed. No gradient anywhere (noGradients.test.js):
// a glow is a few discs of falling alpha, or the canvas's own shadow blur.

import { isSpaceStation, spaceBodyOf } from "../../runtime/markerFamily.js";
import { surfacePlaceOf } from "../../runtime/spaceSurface.js";
import { CELESTIAL_RADIUS, directionFromLngLat, normalizeLongitude } from "./globeSunMath.js";

const DEG = Math.PI / 180;
const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const clamp = (value, least, most) => Math.min(most, Math.max(least, value));

// How it is drawn: how high an orbit is (Earth radii, from the centre), how
// long one takes in the game's time-lapse (s, not the real hour and a half),
// how large each thing is (px), and the most names shown at once.
export const SPACE = Object.freeze({
  satelliteHigh: [1.07, 1.17],
  stationHigh: 1.22,
  satelliteOrbit: [70, 110],
  stationOrbit: 150,
  orbitSteps: 96,
  satellitePx: 3,
  stationPx: 5,
  moonPx: 24,
  marsPx: 5,
  namesMost: 12,
  // A destroyed thing's debris: how many pieces, strung over how much of its orbit (radians).
  debrisPieces: 28,
  debrisSpread: 0.9,
  // An arrival's pulse: how long it lasts (s) and how far it widens (px).
  arrivalSeconds: 3,
  arrivalReach: 34,
  // The Earth in the Moon's sky (px across, as a radius).
  earthPx: 30,
  // How near a click must land to a thing to be on it (px).
  hitSlop: 10,
});

// The states of a structure that are drawn, and how strongly: one only planned,
// abandoned or destroyed is not up there.
const SHOWN = Object.freeze({ active: 1, damaged: 0.85, under_construction: 0.55, inactive: 0.45 });
const shownAlpha = (status) => SHOWN[clean(status || "active").toLowerCase().replace(/[\s-]+/g, "_")] ?? 0;

// A number from 0 up to 1 that belongs to one thing.
const chance = (id, what) => {
  const text = `${id}|${what}`;
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) % 100000) / 100000;
};

// ---- what is up there --------------------------------------------------------------------

// The world's structures in space, as this draws them:
//   [{ id, name, owner, body: "orbit" | "moon" | "mars", station, alpha, lng, lat }]
// `lng`/`lat` where it went up from (its place on the map).
export const spaceObjectsOf = (markers) => list(markers).flatMap((marker) => {
  const body = spaceBodyOf(marker);
  // What is destroyed in orbit stays up there as debris; on the Moon or Mars it is gone.
  const debris = body === "orbit" && clean(marker?.status).toLowerCase() === "destroyed";
  const alpha = debris ? 0.7 : shownAlpha(marker?.status);
  const name = clean(marker?.name);
  if (!body || !alpha || !name) return [];
  const lng = Number(marker?.lng);
  const lat = Number(marker?.lat);
  return [{
    id: clean(marker?.id) || name,
    name,
    owner: clean(marker?.ownerCode),
    body,
    station: isSpaceStation(marker),
    debris,
    alpha,
    lng: Number.isFinite(lng) ? lng : 0,
    lat: Number.isFinite(lat) ? clamp(lat, -89, 89) : 0,
    // Where a base stands on the Moon or Mars (runtime/spaceSurface.js), as the Moon view shows it.
    surface: surfacePlaceOf(marker),
  }];
});

// ---- vectors -----------------------------------------------------------------------------

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => {
  const length = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / length, a[1] / length, a[2] / length];
};

// East and north along the ground at a place, in the globe's frame.
const eastAt = (lng) => [Math.cos(lng * DEG), 0, -Math.sin(lng * DEG)];
const northAt = (lng, lat) => [-Math.sin(lng * DEG) * Math.sin(lat * DEG), Math.cos(lat * DEG), -Math.cos(lng * DEG) * Math.sin(lat * DEG)];

// One thing's orbit: a circle round the Earth's centre through the place it
// went up from, heading mostly east as launches do, at its own height, taking
// its own time, starting from its own point on it. Returns { radius, period,
// phase, u, w }: where it is at angle θ is radius·(cos θ·u + sin θ·w).
export const orbitOf = (object) => {
  const id = object?.id ?? "";
  const station = object?.station === true;
  const radius = station ? SPACE.stationHigh : SPACE.satelliteHigh[0] + (SPACE.satelliteHigh[1] - SPACE.satelliteHigh[0]) * chance(id, "high");
  const period = station ? SPACE.stationOrbit : SPACE.satelliteOrbit[0] + (SPACE.satelliteOrbit[1] - SPACE.satelliteOrbit[0]) * chance(id, "period");
  const lng = Number(object?.lng) || 0;
  const lat = Number(object?.lat) || 0;
  const u = directionFromLngLat(lng, lat);
  const heading = (chance(id, "heading") - 0.5) * 1.6;
  const w = unit(add(scale(eastAt(lng), Math.cos(heading)), scale(northAt(lng, lat), Math.sin(heading))));
  return { radius, period, phase: chance(id, "phase") * Math.PI * 2, u, w };
};

// Where a thing on `orbit` is, `seconds` into the time-lapse.
export const orbitPointAt = (orbit, seconds) => {
  const angle = orbit.phase + (Math.PI * 2 * (Number(seconds) || 0)) / orbit.period;
  return scale(add(scale(orbit.u, Math.cos(angle)), scale(orbit.w, Math.sin(angle))), orbit.radius);
};

// Whether the Earth stands between the camera and a point: the ray from the
// camera to it meets the sphere of radius 1 before it gets there.
export const hiddenByEarth = (point, camera) => {
  if (!camera) return false;
  const d = [point[0] - camera[0], point[1] - camera[1], point[2] - camera[2]];
  const a = dot(d, d);
  const b = 2 * dot(camera, d);
  const c = dot(camera, camera) - 1;
  const disc = b * b - 4 * a * c;
  if (a <= 0 || disc < 0) return false;
  const first = (-b - Math.sqrt(disc)) / (2 * a);
  return first > 1e-6 && first < 1 - 1e-6;
};

// A point of the globe's frame on the screen: { x, y } in px, or null behind
// the camera or far off screen. The same sums the stars are drawn by.
export const projectPoint = (point, matrix, width, height) => {
  if (!matrix || !point) return null;
  const clipW = matrix[3] * point[0] + matrix[7] * point[1] + matrix[11] * point[2] + matrix[15];
  if (!Number.isFinite(clipW) || clipW <= 0) return null;
  const x = (matrix[0] * point[0] + matrix[4] * point[1] + matrix[8] * point[2] + matrix[12]) / clipW;
  const y = (matrix[1] * point[0] + matrix[5] * point[1] + matrix[9] * point[2] + matrix[13]) / clipW;
  if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 3 || Math.abs(y) > 3) return null;
  return { x: (x * 0.5 + 0.5) * width, y: (0.5 - y * 0.5) * height };
};

// ---- the Moon and Mars where they are now -----------------------------------------------
//
// The low-precision series the Sun's place is worked out by (globeSunMath.js
// subsolarPoint), for the Moon (a fraction of a degree) and for Mars (circular
// orbits: a few degrees, far below what a point among the stars shows). Each
// is given as the place on the Earth it stands over, as the Sun is.

const sinceJ2000 = (date) => date.getTime() / 86400000 + 2440587.5 - 2451545.0;
const overPlace = (eclipticLng, eclipticLat, n) => {
  const obliquity = (23.439 - 0.0000004 * n) * DEG;
  const l = eclipticLng * DEG;
  const b = eclipticLat * DEG;
  const x = Math.cos(b) * Math.cos(l);
  const y = Math.cos(obliquity) * Math.cos(b) * Math.sin(l) - Math.sin(obliquity) * Math.sin(b);
  const z = Math.sin(obliquity) * Math.cos(b) * Math.sin(l) + Math.cos(obliquity) * Math.sin(b);
  const rightAscension = Math.atan2(y, x) / DEG;
  const declination = Math.asin(clamp(z, -1, 1)) / DEG;
  const siderealTime = 280.46061837 + 360.98564736629 * n;
  return { lng: normalizeLongitude(rightAscension - siderealTime), lat: declination };
};

export const sublunarPoint = (date = new Date()) => {
  const n = sinceJ2000(date);
  const meanLongitude = 218.316 + 13.176396 * n;
  const meanAnomaly = (134.963 + 13.064993 * n) * DEG;
  const latitudeArgument = (93.272 + 13.22935 * n) * DEG;
  return overPlace(meanLongitude + 6.289 * Math.sin(meanAnomaly), 5.128 * Math.sin(latitudeArgument), n);
};

export const subMarsPoint = (date = new Date()) => {
  const n = sinceJ2000(date);
  const earth = (100.464 + 0.9856091 * n) * DEG;
  const mars = (355.433 + 0.52402068 * n) * DEG;
  const x = 1.5237 * Math.cos(mars) - Math.cos(earth);
  const y = 1.5237 * Math.sin(mars) - Math.sin(earth);
  return overPlace(Math.atan2(y, x) / DEG, 0, n);
};

// How much of the Moon is lit as seen from the Earth, by the angle between it
// and the Sun: 0 new, 1 full.
export const moonLitShare = (moonDirection, sunDirection) => (1 - dot(unit(moonDirection), unit(sunDirection))) / 2;

// Where on the Moon's face, as the Earth sees it, a base is: [x, y] as a share
// of its radius (y down), and whether it is on the near side. From where it
// stands on the Moon (runtime/spaceSurface.js), the same place the Moon view
// shows it: the near side faces the Earth, centred on 0° 0°. One on the far side
// is drawn at the edge it is nearest, fainter.
export const moonFacePlace = (object) => {
  const surface = object?.surface;
  if (!surface) {
    const angle = chance(object?.id ?? "", "face") * Math.PI * 2;
    const reach = 0.15 + 0.6 * Math.sqrt(chance(object?.id ?? "", "reach"));
    return [Math.cos(angle) * reach, Math.sin(angle) * reach, true];
  }
  const lng = surface.lng * DEG;
  const lat = surface.lat * DEG;
  const x = Math.sin(lng) * Math.cos(lat);
  const y = -Math.sin(lat);
  const near = Math.cos(lng) * Math.cos(lat) >= 0;
  const reach = Math.hypot(x, y);
  if (near || reach < 1e-6) return [x * 0.92, y * 0.92, near];
  return [(x / reach) * 0.92, (y / reach) * 0.92, false];
};

// ---- drawing -----------------------------------------------------------------------------

const rgba = (css, alpha) => {
  const match = /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(String(css || ""));
  const [r, g, b] = match ? [match[1], match[2], match[3]] : [235, 240, 255];
  return `rgba(${r},${g},${b},${clamp(alpha, 0, 1).toFixed(3)})`;
};

const label = (context, text, x, y, alpha) => {
  context.font = "600 11px 'Open Sans', Arial, sans-serif";
  context.textBaseline = "middle";
  context.lineWidth = 3;
  context.strokeStyle = `rgba(5,8,12,${(0.85 * alpha).toFixed(3)})`;
  context.strokeText(text, x, y);
  context.fillStyle = `rgba(247,246,240,${(0.95 * alpha).toFixed(3)})`;
  context.fillText(text, x, y);
};

const glowDot = (context, x, y, px, colour, alpha) => {
  for (const [grow, share] of [[3.2, 0.12], [2, 0.25], [1, 1]]) {
    context.fillStyle = rgba(colour, alpha * share);
    context.beginPath();
    context.arc(x, y, px * grow, 0, Math.PI * 2);
    context.fill();
  }
};

// The Moon at (x, y), `px` across, lit from the side `toSun` (an angle on the
// screen) by `lit` of its face, with its bases on it.
const drawMoon = (context, { x, y, px, toSun, lit, bases, colourOf, opacity, named }) => {
  context.save();
  context.translate(x, y);
  // A pale haze round it, and its dark side faint against the sky.
  context.shadowColor = `rgba(255,250,235,${(0.35 * opacity * Math.max(lit, 0.2)).toFixed(3)})`;
  context.shadowBlur = 14;
  context.fillStyle = `rgba(52,55,64,${(0.95 * opacity).toFixed(3)})`;
  context.beginPath();
  context.arc(0, 0, px, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;
  context.save();
  context.beginPath();
  context.arc(0, 0, px, 0, Math.PI * 2);
  context.clip();
  context.rotate(toSun);
  // The lit half toward the Sun, then the terminator's ellipse: dark over a crescent, lit over a gibbous moon.
  const light = `rgba(222,219,208,${opacity.toFixed(3)})`;
  const dark = `rgba(52,55,64,${opacity.toFixed(3)})`;
  context.fillStyle = light;
  context.beginPath();
  context.arc(0, 0, px, -Math.PI / 2, Math.PI / 2);
  context.fill();
  const across = px * Math.abs(1 - 2 * lit);
  context.fillStyle = lit < 0.5 ? dark : light;
  context.beginPath();
  context.ellipse(0, 0, Math.max(0.01, across), px, 0, 0, Math.PI * 2);
  context.fill();
  context.rotate(-toSun);
  // Its seas, faint.
  context.fillStyle = `rgba(90,92,100,${(0.28 * opacity).toFixed(3)})`;
  for (const [sx, sy, sr] of [[-0.25, -0.3, 0.28], [0.18, -0.12, 0.2], [0.05, 0.3, 0.24], [-0.38, 0.18, 0.14]]) {
    context.beginPath();
    context.arc(sx * px, sy * px, sr * px, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
  // Its bases: lights in their owners' colours.
  for (const base of bases) {
    const [fx, fy, near] = moonFacePlace(base);
    glowDot(context, fx * px, fy * px, 1.6, colourOf(base.owner), opacity * base.alpha * (near ? 1 : 0.5));
  }
  context.restore();
  if (named) {
    bases.slice(0, SPACE.namesMost).forEach((base, index) => {
      label(context, base.name, x + px + 8, y - px * 0.5 + index * 14, opacity * base.alpha);
    });
  }
};

// Draws everything in space onto `canvas` (sized to the map), cleared first.
//   matrix, cameraPosition  the map's globe transform (as the stars and the light are drawn by)
//   opacity                 the globe's own fade into and out of the flat map
//   objects                 spaceObjectsOf(world.markers)
//   colourOf(owner)         an owner's colour as CSS
//   seconds                 the time-lapse's clock (0 under Reduce motion: everything holds still)
//   date                    the moment the Sun, Moon and Mars are placed for
//   sun                     { lng, lat } the globe's Sun is over
//   arrivals                { [id]: seconds since it was first seen up there } (none under Reduce motion)
//   body                    the world the map shows: "earth", or "moon" or "mars" for its poles (and the Moon's Earth)
//   caps                    on the Moon or Mars, its polar caps picture (an image, loaded), or null
// Returns what can be clicked where it was drawn:
//   [{ x, y, r, id } for a satellite or station, or { x, y, r, body } for the Moon or Mars].
export const drawSpaceScene = ({ canvas, matrix, cameraPosition, width, height, opacity = 1, objects = [], colourOf = () => "", seconds = 0, date = new Date(), sun = null, pixelRatio = 1, arrivals = {}, body = "earth", caps = null }) => {
  const hits = [];
  if (!canvas) return hits;
  const context = canvas.getContext?.("2d");
  if (!context) return hits;
  const pixelWidth = Math.max(1, Math.floor(width * pixelRatio));
  const pixelHeight = Math.max(1, Math.floor(height * pixelRatio));
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.clearRect(0, 0, width, height);
  if (!matrix || opacity <= 0 || width <= 0 || height <= 0) return hits;
  if (body === "moon" || body === "mars") {
    if (caps) drawPolarCaps(context, { matrix, cameraPosition, width, height, opacity, image: caps });
    if (body === "moon") drawEarthInSky(context, { matrix, cameraPosition, width, height, opacity, sun });
    return hits;
  }
  if (body !== "earth" || !objects.length) return hits;
  const camera = cameraPosition ? [cameraPosition[0], cameraPosition[1], cameraPosition[2]] : null;
  const seen = (point) => !hiddenByEarth(point, camera);
  const named = [];

  // Debris first, under everything else: grey pieces strung along the orbit
  // of what was destroyed, drifting on round it.
  for (const object of objects.filter((entry) => entry.body === "orbit" && entry.debris)) {
    const orbit = orbitOf(object);
    // The belt it spreads into in time: a faint grey dashed line round its orbit.
    context.save();
    context.setLineDash([2, 5]);
    context.lineWidth = 1;
    context.strokeStyle = `rgba(185,185,180,${(0.3 * opacity * object.alpha).toFixed(3)})`;
    context.beginPath();
    let drawing = false;
    for (let step = 0; step <= SPACE.orbitSteps; step += 1) {
      const point = orbitPointAt(orbit, (orbit.period * step) / SPACE.orbitSteps);
      const at = seen(point) ? projectPoint(point, matrix, width, height) : null;
      if (!at) {
        drawing = false;
        continue;
      }
      if (drawing) context.lineTo(at.x, at.y);
      else context.moveTo(at.x, at.y);
      drawing = true;
    }
    context.stroke();
    context.restore();
    for (let piece = 0; piece < SPACE.debrisPieces; piece += 1) {
      const share = chance(object.id, `piece${piece}`);
      const lag = (share - 0.5) * SPACE.debrisSpread * orbit.period / (Math.PI * 2);
      const lift = 1 + (chance(object.id, `lift${piece}`) - 0.5) * 0.02;
      const point = scale(orbitPointAt(orbit, seconds * (1 + (share - 0.5) * 0.04) + lag), lift);
      if (!seen(point)) continue;
      const at = projectPoint(point, matrix, width, height);
      if (!at) continue;
      const size = 1.3 + chance(object.id, `size${piece}`) * 1.6;
      context.fillStyle = `rgba(212,210,204,${(0.9 * opacity * object.alpha).toFixed(3)})`;
      context.fillRect(at.x - size / 2, at.y - size / 2, size, size);
      if (piece === 0) hits.push({ x: at.x, y: at.y, r: 6, id: object.id });
    }
  }

  // In orbit: each orbit's line first, then what is on it.
  const orbiting = objects.filter((object) => object.body === "orbit" && !object.debris);
  const placed = orbiting.map((object) => ({ object, orbit: orbitOf(object) }));
  context.lineWidth = 1.2;
  for (const { object, orbit } of placed) {
    const colour = colourOf(object.owner);
    context.strokeStyle = rgba(colour, (object.station ? 0.5 : 0.38) * opacity * object.alpha);
    context.beginPath();
    let drawing = false;
    for (let step = 0; step <= SPACE.orbitSteps; step += 1) {
      const point = orbitPointAt(orbit, (orbit.period * step) / SPACE.orbitSteps);
      const at = seen(point) ? projectPoint(point, matrix, width, height) : null;
      if (!at) {
        drawing = false;
        continue;
      }
      if (drawing) context.lineTo(at.x, at.y);
      else context.moveTo(at.x, at.y);
      drawing = true;
    }
    context.stroke();
  }
  for (const { object, orbit } of placed) {
    const point = orbitPointAt(orbit, seconds);
    if (!seen(point)) continue;
    const at = projectPoint(point, matrix, width, height);
    if (!at) continue;
    // Which way it is going on the screen, so its panels lie across it.
    const ahead = projectPoint(orbitPointAt(orbit, seconds + orbit.period / 200), matrix, width, height);
    const along = ahead ? Math.atan2(ahead.y - at.y, ahead.x - at.x) : 0;
    const colour = colourOf(object.owner);
    // A damaged one flickers, unless everything holds still.
    const flicker = object.alpha < 1 && object.alpha > 0.8 && seconds ? 0.6 + 0.4 * Math.abs(Math.sin(seconds * 9 + object.lng)) : 1;
    const alpha = opacity * object.alpha * flicker;
    const px = object.station ? SPACE.stationPx : SPACE.satellitePx;
    context.save();
    context.translate(at.x, at.y);
    context.rotate(along + Math.PI / 2);
    context.strokeStyle = `rgba(140,170,220,${(0.9 * alpha).toFixed(3)})`;
    context.lineWidth = object.station ? 2.2 : 1.4;
    const reach = object.station ? 13 : 8;
    context.beginPath();
    context.moveTo(-reach, 0);
    context.lineTo(reach, 0);
    context.stroke();
    if (object.station) {
      context.fillStyle = `rgba(140,170,220,${(0.9 * alpha).toFixed(3)})`;
      context.fillRect(-reach - 1, -3, 4, 6);
      context.fillRect(reach - 3, -3, 4, 6);
    }
    context.restore();
    glowDot(context, at.x, at.y, px * 0.75, colour, alpha);
    context.fillStyle = `rgba(255,255,250,${alpha.toFixed(3)})`;
    context.beginPath();
    context.arc(at.x, at.y, Math.max(0.9, px * 0.45), 0, Math.PI * 2);
    context.fill();
    // Just arrived: a ring in its owner's colour widens from it and fades, twice.
    const age = Number(arrivals?.[object.id]);
    if (Number.isFinite(age) && age >= 0 && age < SPACE.arrivalSeconds) {
      for (const offset of [0, 0.5]) {
        const share = ((age / SPACE.arrivalSeconds) * 1.5 + offset) % 1;
        context.strokeStyle = rgba(colour, opacity * (1 - share) * (1 - age / SPACE.arrivalSeconds));
        context.lineWidth = 1.6;
        context.beginPath();
        context.arc(at.x, at.y, px + share * SPACE.arrivalReach, 0, Math.PI * 2);
        context.stroke();
      }
    }
    hits.push({ x: at.x, y: at.y, r: (object.station ? 13 : 8) + SPACE.hitSlop / 2, id: object.id });
    // Stations are always named; satellites too while there are few enough to read.
    if (object.station || placed.length <= SPACE.namesMost) named.push({ text: object.name, x: at.x + (object.station ? 16 : 11), y: at.y - 2, alpha });
  }

  // The Moon, where it is now, and its bases.
  const moonBases = objects.filter((object) => object.body === "moon");
  if (moonBases.length) {
    const over = sublunarPoint(date);
    const direction = directionFromLngLat(over.lng, over.lat);
    const point = scale(direction, CELESTIAL_RADIUS);
    const at = seen(point) ? projectPoint(point, matrix, width, height) : null;
    if (at) {
      const sunDirection = sun ? directionFromLngLat(sun.lng, sun.lat) : direction;
      // Which way the Sun lies from it on the screen: a step from the Moon toward the Sun, projected.
      const toward = unit(add(direction, scale(add(sunDirection, scale(direction, -dot(direction, sunDirection))), 0.05)));
      const step = projectPoint(scale(toward, CELESTIAL_RADIUS), matrix, width, height);
      const toSun = step ? Math.atan2(step.y - at.y, step.x - at.x) : 0;
      drawMoon(context, { x: at.x, y: at.y, px: SPACE.moonPx, toSun, lit: moonLitShare(direction, sunDirection), bases: moonBases, colourOf, opacity, named: true });
      hits.push({ x: at.x, y: at.y, r: SPACE.moonPx + 4, body: "moon" });
    }
  }

  // Mars, a red point among the stars, and its bases beside it.
  const marsBases = objects.filter((object) => object.body === "mars");
  if (marsBases.length) {
    const over = subMarsPoint(date);
    const point = scale(directionFromLngLat(over.lng, over.lat), CELESTIAL_RADIUS);
    const at = seen(point) ? projectPoint(point, matrix, width, height) : null;
    if (at) {
      glowDot(context, at.x, at.y, SPACE.marsPx, "rgb(214,98,52)", opacity);
      hits.push({ x: at.x, y: at.y, r: SPACE.marsPx + SPACE.hitSlop, body: "mars" });
      context.fillStyle = `rgba(240,150,100,${opacity.toFixed(3)})`;
      context.beginPath();
      context.arc(at.x - 1, at.y - 1, SPACE.marsPx * 0.45, 0, Math.PI * 2);
      context.fill();
      marsBases.forEach((base, index) => {
        const angle = (index / Math.max(1, marsBases.length)) * Math.PI * 2 - Math.PI / 2;
        glowDot(context, at.x + Math.cos(angle) * (SPACE.marsPx + 5), at.y + Math.sin(angle) * (SPACE.marsPx + 5), 1.5, colourOf(base.owner), opacity * base.alpha);
      });
      marsBases.slice(0, SPACE.namesMost).forEach((base, index) => {
        named.push({ text: base.name, x: at.x + SPACE.marsPx + 12, y: at.y - 4 + index * 14, alpha: opacity * base.alpha });
      });
    }
  }

  for (const entry of named.slice(0, SPACE.namesMost * 2)) label(context, entry.text, entry.x, entry.y, entry.alpha);
  return hits;
};

// What a click at (x, y) on the screen landed on, of `hits` as drawSpaceScene
// returned them: the nearest within its reach, or null.
export const spaceHitAt = (hits, x, y) => {
  let best = null;
  let bestDistance = Infinity;
  for (const hit of list(hits)) {
    const distance = Math.hypot(hit.x - x, hit.y - y);
    if (distance <= hit.r && distance < bestDistance) {
      best = hit;
      bestDistance = distance;
    }
  }
  return best;
};

// The poles of the Moon or Mars on the globe. The map's picture of the body is
// in the Mercator projection, which ends 85.05° from the equator, and the globe
// fills what lies beyond with one flat colour. Here each cap is drawn over it
// from the body's own map (`image`: the north cap's band, 90° to CAP_EDGE°,
// over the south cap's, CAP_EDGE° south to 90°, each linear in latitude), cut
// into cells round the pole, each cell's picture laid on its place on the
// sphere by two triangles. Only the side of the sphere facing the camera.
export const CAP_EDGE = 84.9;
const CAP_LNG_CELLS = 48;
const CAP_LAT_CELLS = 6;
export const capCellsOf = (north) => {
  const cells = [];
  const from = north ? 90 : -CAP_EDGE;
  const to = north ? CAP_EDGE : -90;
  for (let row = 0; row < CAP_LAT_CELLS; row += 1) {
    const top = from + ((to - from) * row) / CAP_LAT_CELLS;
    const bottom = from + ((to - from) * (row + 1)) / CAP_LAT_CELLS;
    for (let column = 0; column < CAP_LNG_CELLS; column += 1) {
      const west = -180 + (360 * column) / CAP_LNG_CELLS;
      const east = -180 + (360 * (column + 1)) / CAP_LNG_CELLS;
      cells.push({ row, column, corners: [[west, top], [east, top], [east, bottom], [west, bottom]] });
    }
  }
  return cells;
};
const CAP_CELLS = Object.freeze({ north: capCellsOf(true), south: capCellsOf(false) });

// Lays the triangle (s0, s1, s2) of `image` onto (d0, d1, d2) on the screen.
const laidTriangle = (context, image, [s0, s1, s2], [d0, d1, d2]) => {
  const denominator = (s1[0] - s0[0]) * (s2[1] - s0[1]) - (s2[0] - s0[0]) * (s1[1] - s0[1]);
  if (!denominator) return;
  const a = ((d1.x - d0.x) * (s2[1] - s0[1]) - (d2.x - d0.x) * (s1[1] - s0[1])) / denominator;
  const b = ((d1.y - d0.y) * (s2[1] - s0[1]) - (d2.y - d0.y) * (s1[1] - s0[1])) / denominator;
  const c = ((d2.x - d0.x) * (s1[0] - s0[0]) - (d1.x - d0.x) * (s2[0] - s0[0])) / denominator;
  const d = ((d2.y - d0.y) * (s1[0] - s0[0]) - (d1.y - d0.y) * (s2[0] - s0[0])) / denominator;
  const e = d0.x - a * s0[0] - c * s0[1];
  const f = d0.y - b * s0[0] - d * s0[1];
  context.save();
  // A hair wider than the triangle, so no seam shows between cells.
  const cx = (d0.x + d1.x + d2.x) / 3;
  const cy = (d0.y + d1.y + d2.y) / 3;
  const grow = (point) => {
    const dx = point.x - cx;
    const dy = point.y - cy;
    const length = Math.hypot(dx, dy) || 1;
    return [point.x + (dx / length) * 1.1, point.y + (dy / length) * 1.1];
  };
  context.beginPath();
  context.moveTo(...grow(d0));
  context.lineTo(...grow(d1));
  context.lineTo(...grow(d2));
  context.closePath();
  context.clip();
  context.transform(a, b, c, d, e, f);
  context.drawImage(image, 0, 0);
  context.restore();
};

const drawPolarCaps = (context, { matrix, cameraPosition, width, height, opacity, image }) => {
  const imageWidth = image?.naturalWidth || image?.width || 0;
  const imageHeight = image?.naturalHeight || image?.height || 0;
  if (!imageWidth || !imageHeight) return;
  const camera = cameraPosition ? [cameraPosition[0], cameraPosition[1], cameraPosition[2]] : null;
  const bandHeight = imageHeight / 2;
  // Where a place on the sphere is on the screen, when it faces the camera.
  const facing = (lng, lat) => {
    const point = directionFromLngLat(lng, lat);
    if (camera && dot(point, camera) <= 1) return null;
    return projectPoint(point, matrix, width, height);
  };
  context.save();
  context.globalAlpha = Math.max(0, Math.min(1, opacity));
  for (const [side, cells] of Object.entries(CAP_CELLS)) {
    const north = side === "north";
    const bandTop = north ? 90 : -CAP_EDGE;
    const bandSpan = 90 - CAP_EDGE;
    // A cell's corner in the picture: x by longitude, y by latitude within its
    // own band, kept half a pixel inside it so the other band never bleeds in.
    const source = ([lng, lat]) => [((lng + 180) / 360) * imageWidth, (north ? 0 : bandHeight) + 0.5 + (Math.abs(bandTop - lat) / bandSpan) * (bandHeight - 1)];
    for (const cell of cells) {
      const screen = cell.corners.map(([lng, lat]) => facing(lng, lat));
      const picture = cell.corners.map(source);
      if (screen[0] && screen[1] && screen[2]) laidTriangle(context, image, [picture[0], picture[1], picture[2]], [screen[0], screen[1], screen[2]]);
      if (screen[0] && screen[2] && screen[3]) laidTriangle(context, image, [picture[0], picture[2], picture[3]], [screen[0], screen[2], screen[3]]);
    }
  }
  context.restore();
};

// The Earth in the Moon's sky. It always hangs over the middle of the Moon's
// near side (0°, 0°), so from out in space, looking at the Moon, it is behind
// the camera over the near side and behind the Moon over the far side. It is
// drawn where it can be seen instead: beside the Moon, on the side toward the
// near side's middle (over the limb there), and not at all from straight over
// the far side. A blue world with white cloud, lit from the side the Sun
// lights it from and dark on the other.
export const EARTH_BESIDE = Object.freeze({ away: 1.8, size: 0.32, hiddenBeyond: -0.35 });
export const earthBesideMoon = (cameraPosition) => {
  if (!cameraPosition) return null;
  const camera = unit([cameraPosition[0], cameraPosition[1], cameraPosition[2]]);
  const near = directionFromLngLat(0, 0);
  const facing = dot(near, camera);
  if (facing < EARTH_BESIDE.hiddenBeyond) return null;
  let side = add(near, scale(camera, -facing));
  // Straight over the near side's middle: above the Moon, northward.
  if (Math.hypot(side[0], side[1], side[2]) < 0.05) side = add([0, 1, 0], scale(camera, -camera[1]));
  return { point: scale(unit(side), EARTH_BESIDE.away), across: unit(cross(camera, side)) };
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

const drawEarthInSky = (context, { matrix, cameraPosition, width, height, opacity, sun }) => {
  const beside = earthBesideMoon(cameraPosition);
  if (!beside) return;
  const direction = directionFromLngLat(0, 0);
  const at = projectPoint(beside.point, matrix, width, height);
  const rim = projectPoint(add(beside.point, scale(beside.across, EARTH_BESIDE.size)), matrix, width, height);
  if (!at || !rim) return;
  const sunDirection = sun ? directionFromLngLat(sun.lng, sun.lat) : directionFromLngLat(90, 0);
  const toward = unit(add(direction, scale(add(sunDirection, scale(direction, -dot(direction, sunDirection))), 0.05)));
  const step = projectPoint(scale(toward, CELESTIAL_RADIUS), matrix, width, height);
  const toSun = step ? Math.atan2(step.y - at.y, step.x - at.x) : 0;
  // Seen from the Moon the Earth is lit as the Moon is not: its phase is the Moon's turned over.
  const lit = 1 - moonLitShare(direction, sunDirection);
  const px = Math.max(SPACE.earthPx * 0.4, Math.min(SPACE.earthPx * 3, Math.hypot(rim.x - at.x, rim.y - at.y)));
  context.save();
  context.translate(at.x, at.y);
  context.shadowColor = `rgba(120,170,255,${(0.45 * opacity).toFixed(3)})`;
  context.shadowBlur = 18;
  const dark = `rgba(14,22,40,${opacity.toFixed(3)})`;
  context.fillStyle = dark;
  context.beginPath();
  context.arc(0, 0, px, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;
  context.beginPath();
  context.arc(0, 0, px, 0, Math.PI * 2);
  context.clip();
  context.rotate(toSun);
  const light = `rgba(58,112,196,${opacity.toFixed(3)})`;
  context.fillStyle = light;
  context.beginPath();
  context.arc(0, 0, px, -Math.PI / 2, Math.PI / 2);
  context.fill();
  context.fillStyle = lit < 0.5 ? dark : light;
  context.beginPath();
  context.ellipse(0, 0, Math.max(0.01, px * Math.abs(1 - 2 * lit)), px, 0, 0, Math.PI * 2);
  context.fill();
  context.rotate(-toSun);
  // Land and cloud, faint over the whole disc so the dark side keeps a little of them.
  context.fillStyle = `rgba(104,138,82,${(0.5 * opacity).toFixed(3)})`;
  for (const [sx, sy, rx, ry, turn] of [[-0.32, -0.18, 0.3, 0.2, 0.6], [0.28, 0.12, 0.2, 0.3, -0.3], [-0.02, 0.5, 0.16, 0.1, 0.2], [0.1, -0.55, 0.14, 0.08, 0]]) {
    context.beginPath();
    context.ellipse(sx * px, sy * px, rx * px, ry * px, turn, 0, Math.PI * 2);
    context.fill();
  }
  // Cloud: soft white streaks, thicker toward the poles.
  context.fillStyle = `rgba(246,248,252,${(0.42 * opacity).toFixed(3)})`;
  for (const [sx, sy, rx, ry, turn] of [[0, -0.82, 0.7, 0.14, 0], [0.05, 0.84, 0.65, 0.13, 0], [-0.1, -0.35, 0.36, 0.07, -0.25], [0.3, 0.32, 0.32, 0.06, 0.3], [-0.42, 0.22, 0.22, 0.05, 0.4]]) {
    context.beginPath();
    context.ellipse(sx * px, sy * px, rx * px, ry * px, turn, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
  // Its thin atmosphere, a pale rim.
  context.strokeStyle = `rgba(150,195,255,${(0.5 * opacity).toFixed(3)})`;
  context.lineWidth = 1.2;
  context.beginPath();
  context.arc(at.x, at.y, px + 0.6, 0, Math.PI * 2);
  context.stroke();
  label(context, "Earth", at.x + px + 8, at.y, opacity);
};

export const releaseSpaceScene = (canvas) => {
  if (!canvas) return;
  canvas.width = 1;
  canvas.height = 1;
};
