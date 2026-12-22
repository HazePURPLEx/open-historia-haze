// Atlas v1. Only the installer knows which local archives passed byte and digest
// verification. The host supplies those registrations, never save data.
const SCHEMA = "protomaps-basemaps-v4";
const CREDIT = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>';

function rectangle(bounds) {
  if (!Array.isArray(bounds) || bounds.length !== 4) return false;
  const [w, s, e, n] = bounds;
  return [w, s, e, n].every(Number.isFinite) && -90 <= s && s < n && n <= 90;
}

export function isAtlasPack(pack) {
  if (!pack || pack.version !== 1 || pack.schema !== SCHEMA || !rectangle(pack.bounds)) return false;
  const { id, revision, bounds: [w, s, e, n], minZoom, maxZoom, sha256, bytes } = pack;
  return -180 <= w && w < e && e <= 180 && s >= -85.051129 && n <= 85.051129 &&
    typeof id === "string" && /^[a-z][a-z0-9-]{0,47}$/.test(id) &&
    typeof revision === "string" && /^[0-9]{8}$/.test(revision) && revision !== "00000000" &&
    pack.assetKey === id + "-" + revision && pack.attribution === CREDIT &&
    Number.isInteger(minZoom) && Number.isInteger(maxZoom) &&
    0 <= minZoom && minZoom <= maxZoom && maxZoom <= 15 &&
    Number.isSafeInteger(bytes) && bytes >= 127 &&
    typeof sha256 === "string" && /^[a-f0-9]{64}$/.test(sha256) && !/^(.)\1+$/.test(sha256);
}

// MapLibre can return longitudes outside [-180, 180] in a repeated world.
function splitView([w, s, e, n]) {
  if (Math.abs(e - w) >= 360) return [[-180, s, 180, n]];
  const west = w >= -180 && w < 180 ? w : ((w + 180) % 360 + 360) % 360 - 180;
  const east = e + (west - w) + (e < w ? 360 : 0);
  return east <= 180 ? [[west, s, east, n]] : [[west, s, 180, n], [-180, s, east - 360, n]];
}

function overlap([w, s, e, n], [left, bottom, right, top]) {
  return Math.max(0, Math.min(e, right) - Math.max(w, left)) *
    Math.max(0, Math.min(n, top) - Math.max(s, bottom));
}

// A bbox extract contains whole tiles. Even two non-overlapping boxes can
// draw the same roads. Compare half-open tile extents in normalised world units.
function tileExtent({ bounds: [w, s, e, n], maxZoom }, zoom) {
  const count = 2 ** Math.min(Math.floor(zoom), maxZoom);
  const x = lon => (lon + 180) / 360 * count;
  const y = lat => (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * count;
  return [Math.floor(x(w)), Math.floor(y(n)), Math.ceil(x(e)), Math.ceil(y(s))].map(v => v / count);
}

export function resolveAtlasSource({ packs = [], viewport, zoom, enabled } = {}) {
  const empty = (state, reason) => ({ state, sources: [], reason });
  if (enabled !== true) return empty("off", "disabled");
  if (!Array.isArray(packs)) return empty("error", "invalid-packs");
  if (!packs.length) return empty("missing", "no-packs");
  if (!rectangle(viewport) || viewport[0] === viewport[2] || !Number.isFinite(zoom) || zoom < 0) {
    return empty("error", "invalid-camera");
  }

  const latest = new Map();
  const conflicts = new Set();
  for (const pack of packs) {
    if (!isAtlasPack(pack)) continue;
    const old = latest.get(pack.id);
    if (!old || old.revision < pack.revision) latest.set(pack.id, pack);
    else if (old.revision === pack.revision &&
      (old.sha256 !== pack.sha256 || old.bytes !== pack.bytes || old.minZoom !== pack.minZoom ||
       old.maxZoom !== pack.maxZoom || old.bounds.some((v, i) => v !== pack.bounds[i]))) {
      conflicts.add(pack.assetKey);
    }
  }
  const valid = [...latest.values()].filter(pack => !conflicts.has(pack.assetKey));
  if (!valid.length) return empty("error", "invalid-packs");

  const views = splitView(viewport);
  const candidates = valid.filter(pack => zoom >= pack.minZoom)
    .map(pack => ({ pack, area: views.reduce((sum, view) => sum + overlap(view, pack.bounds), 0) }))
    .filter(item => item.area > 0)
    .sort((a, b) => b.area - a.area || (a.pack.id < b.pack.id ? -1 : 1));

  const occupied = [];
  const sources = [];
  for (const { pack } of candidates) {
    const extent = tileExtent(pack, zoom);
    if (occupied.some(other => overlap(extent, other))) continue;
    occupied.push(extent);
    const { assetKey, bounds, minZoom, maxZoom, schema, attribution } = pack;
    sources.push({
      id: "atlas-" + assetKey, url: "pmtiles:///assets/atlas/" + assetKey + ".pmtiles",
      bounds: [...bounds], minZoom, maxZoom, schema, attribution,
    });
  }
  return sources.length ? { state: "ready", sources, reason: null } : empty("missing", "outside-coverage");
}
