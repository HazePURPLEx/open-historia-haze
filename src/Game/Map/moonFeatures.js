/*! Open Historia — the bases on the Moon as map features © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the Moon view (MoonLayer.jsx) draws: the world's Moon bases, each where
// it stands on the Moon (runtime/spaceSurface.js). Pure; loads in plain Node.

import { spaceBodyOf } from "../../runtime/markerFamily.js";
import { surfacePlaceOf } from "../../runtime/spaceSurface.js";

export const UNOWNED = "rgb(235, 240, 255)";
// The bodies the map can show besides the Earth, and their radius in km.
export const BODY_RADIUS_KM = Object.freeze({ moon: 1737.4, mars: 3389.5 });
export const MOON_BASE_LAYER_ID = "moon-bases-marks";
// The map reaches 85° from the equator; a base nearer a pole (Shackleton Crater is
// at 89.9° south, runtime/spaceSites.js) is drawn a little short of that edge, above the bar along the bottom of the screen.
export const DRAWN_LAT_LIMIT = 82;
const drawnPlaceOf = (marker) => {
  const own = surfacePlaceOf(marker);
  return own ? { lng: own.lng, lat: Math.max(-DRAWN_LAT_LIMIT, Math.min(DRAWN_LAT_LIMIT, own.lat)) } : null;
};

// The world's Moon bases as map features: where each stands on the Moon. Not
// one only planned, abandoned or destroyed.
export const moonBaseFeatures = (markers, colourOf = () => UNOWNED, body = "moon") => ({
  type: "FeatureCollection",
  features: (Array.isArray(markers) ? markers : []).flatMap((marker) => {
    if (spaceBodyOf(marker) !== body || !marker?.name) return [];
    const status = String(marker.status || "active").toLowerCase();
    if (["planned", "abandoned", "destroyed"].includes(status)) return [];
    const place = drawnPlaceOf(marker);
    if (!place) return [];
    return [{
      type: "Feature",
      id: marker.id,
      geometry: { type: "Point", coordinates: [place.lng, place.lat] },
      properties: {
        id: marker.id,
        name: marker.name,
        kind: marker.kind || `${body} base`,
        ownerCode: marker.ownerCode || "",
        note: marker.note || "",
        rgb: colourOf(marker.ownerCode),
        faint: status === "under_construction" || status === "inactive" ? 1 : 0,
      },
    }];
  }),
});


// ---- Claim zones ---------------------------------------------------------------------
//
// "do you think we need territories on the moon?" ... claim zones round the
// bases instead (HazePURPLEx, 2026-12-07). Each base holds a circle of the Moon
// round it in its owner's colour: a small one while it is being built or lies
// idle, a larger one once it is working, larger again for a base of strategic
// weight. Where two powers' circles overlap the ground is contested, and is
// striped. All of it is read from the bases themselves: nothing new is kept.

export const MOON_RADIUS_KM = 1737.4;
export const CLAIM_KM = Object.freeze({ building: 90, damaged: 120, active: 160, strategic: 90 });
const STEPS = 72;
const RAD = Math.PI / 180;

// How far a base's claim reaches, in km over the Moon's surface.
export const claimRadiusKm = (marker) => {
  const status = String(marker?.status || "active").toLowerCase();
  const own = status === "under_construction" || status === "inactive" ? CLAIM_KM.building
    : status === "damaged" ? CLAIM_KM.damaged
      : CLAIM_KM.active;
  return own + (marker?.strategic === true ? CLAIM_KM.strategic : 0);
};

// The angle between two places on the Moon, in radians.
const between = (a, b) => {
  const [lng1, lat1, lng2, lat2] = [a[0] * RAD, a[1] * RAD, b[0] * RAD, b[1] * RAD];
  const h = Math.sin((lat2 - lat1) / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin((lng2 - lng1) / 2) ** 2;
  return 2 * Math.asin(Math.min(1, Math.sqrt(h)));
};
// The place `angle` radians from `from` on a bearing (degrees from north), its longitude kept near `from`'s.
const toward = (from, bearing, angle) => {
  const [lng1, lat1] = [from[0] * RAD, from[1] * RAD];
  const b = bearing * RAD;
  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(angle) + Math.cos(lat1) * Math.sin(angle) * Math.cos(b));
  const lng2 = lng1 + Math.atan2(Math.sin(b) * Math.sin(angle) * Math.cos(lat1), Math.cos(angle) - Math.sin(lat1) * Math.sin(lat2));
  return [lng2 / RAD, lat2 / RAD];
};
// A claim's edge: a ring of places round its base, on a body of `radius` km.
export const claimRing = (centre, km, radius = MOON_RADIUS_KM) => {
  const angle = km / radius;
  const ring = [];
  for (let step = 0; step < STEPS; step += 1) ring.push(toward(centre, (step * 360) / STEPS, angle));
  ring.push(ring[0]);
  return ring;
};

// The ground two claims both hold, as a ring round it, or null where they do not meet:
// the edge of each that lies inside the other, in order round the middle of the overlap.
export const contestedRing = (a, b, radius = MOON_RADIUS_KM) => {
  const reachA = a.km / radius;
  const reachB = b.km / radius;
  if (between(a.centre, b.centre) >= reachA + reachB) return null;
  const inside = (place, claim, reach) => between(place, claim.centre) <= reach + 1e-9;
  const points = [
    ...claimRing(a.centre, a.km, radius).slice(0, -1).filter((place) => inside(place, b, reachB)),
    ...claimRing(b.centre, b.km, radius).slice(0, -1).filter((place) => inside(place, a, reachA)),
  ].map(([lng, lat]) => [lng - 360 * Math.round((lng - a.centre[0]) / 360), lat]);
  if (points.length < 3) return null;
  const middle = [points.reduce((sum, p) => sum + p[0], 0) / points.length, points.reduce((sum, p) => sum + p[1], 0) / points.length];
  points.sort((p, q) => Math.atan2(p[1] - middle[1], p[0] - middle[0]) - Math.atan2(q[1] - middle[1], q[0] - middle[0]));
  return [...points, points[0]];
};

// Whether a place lies inside a ring (in longitude and latitude, as drawn).
const insideRing = (place, ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if ((yi > place[1]) !== (yj > place[1]) && place[0] < ((xj - xi) * (place[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
// Stripes over contested ground: parallel diagonal lines across the ring, each
// cut to the stretches inside it. Drawn as lines rather than a repeated
// picture, so they show the moment the ground does.
export const hatchLines = (ring, spacing = null) => {
  const lngs = ring.map((p) => p[0]);
  const lats = ring.map((p) => p[1]);
  const [west, east, south, north] = [Math.min(...lngs), Math.max(...lngs), Math.min(...lats), Math.max(...lats)];
  const span = Math.max(east - west, north - south);
  const step = spacing ?? Math.max(span / 9, 0.05);
  const lines = [];
  for (let offset = -span; offset <= span * 2; offset += step) {
    let run = [];
    for (let k = 0; k <= 60; k += 1) {
      const t = (k / 60) * (north - south);
      const place = [west + offset + t * ((east - west) / Math.max(north - south, 1e-9)) * 0.6, south + t];
      if (insideRing(place, ring)) run.push(place);
      else if (run.length) {
        if (run.length > 1) lines.push(run);
        run = [];
      }
    }
    if (run.length > 1) lines.push(run);
  }
  return lines;
};

// The claims and the contested ground, as map features:
//   claims     a polygon for each base: { id, owner, rgb, faint }
//   contested  a polygon for each piece two powers both claim: { owners }
// A power's own claims never contest each other, and one without an owner claims nothing.
// The same on Mars, with `body` "mars": the same claims, on its own larger globe.
export const moonClaimFeatures = (markers, colourOf = () => UNOWNED, body = "moon") => {
  const radius = BODY_RADIUS_KM[body] ?? MOON_RADIUS_KM;
  const claims = [];
  for (const marker of Array.isArray(markers) ? markers : []) {
    if (spaceBodyOf(marker) !== body || !marker?.name || !marker?.ownerCode) continue;
    const status = String(marker.status || "active").toLowerCase();
    if (["planned", "abandoned", "destroyed"].includes(status)) continue;
    const place = drawnPlaceOf(marker);
    if (!place) continue;
    claims.push({ id: marker.id, owner: marker.ownerCode, centre: [place.lng, place.lat], km: claimRadiusKm(marker), faint: status === "under_construction" || status === "inactive" ? 1 : 0 });
  }
  const contested = [];
  for (let i = 0; i < claims.length; i += 1) {
    for (let j = i + 1; j < claims.length; j += 1) {
      if (claims[i].owner === claims[j].owner) continue;
      const ring = contestedRing(claims[i], claims[j], radius);
      if (!ring) continue;
      const owners = `${claims[i].owner} / ${claims[j].owner}`;
      contested.push({ type: "Feature", geometry: { type: "Polygon", coordinates: [ring] }, properties: { owners } });
      const hatch = hatchLines(ring);
      if (hatch.length) contested.push({ type: "Feature", geometry: { type: "MultiLineString", coordinates: hatch }, properties: { owners, hatch: 1 } });
    }
  }
  return {
    claims: {
      type: "FeatureCollection",
      features: claims.map((claim) => ({
        type: "Feature",
        id: claim.id,
        geometry: { type: "Polygon", coordinates: [claimRing(claim.centre, claim.km, radius)] },
        properties: { id: claim.id, owner: claim.owner, rgb: colourOf(claim.owner), faint: claim.faint },
      })),
    },
    contested: { type: "FeatureCollection", features: contested },
  };
};
