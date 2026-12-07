/*! Open Historia — where a Divine Shield was struck, as the map draws it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run the tests: node --test src/Game/Map/shieldFeatures.test.js
//
// Pure, and loads in plain Node (ShieldLayers.jsx draws what this places).

const EMPTY = Object.freeze({ type: "FeatureCollection", features: [] });
// How long one flash takes, in seconds.
export const FLASH_SECONDS = 1.6;

// The places struck, as points: each with how often it was struck and a phase of its own, so that they do not
// flash together; with `seconds`, how far into its flash each is (0 to 1), the most struck the more often.
export const shieldHitFeatures = (targets, seconds = null) => {
  const features = [];
  for (const target of Array.isArray(targets) ? targets : []) {
    const hits = target?.record?.brief?.shield?.hits;
    if (!Array.isArray(hits)) continue;
    hits.forEach(([lng, lat, n], at) => {
      if (!Number.isFinite(lng) || !Number.isFinite(lat)) return;
      const most = Math.max(1, Number(hits[0]?.[2]) || 1);
      const phase = (at * 0.618) % 1;
      // The most struck flashes every flash; the least, every third or so.
      const every = 1 + 2 * (1 - Math.min(1, (Number(n) || 1) / most));
      const turn = seconds === null ? 0 : (seconds / (FLASH_SECONDS * every) + phase) % 1;
      const flash = seconds === null ? 1 : turn * every < 1 ? turn * every : 1;
      features.push({ type: "Feature", properties: { n: Number(n) || 1, flash: Math.round(flash * 1000) / 1000 }, geometry: { type: "Point", coordinates: [lng, lat] } });
    });
  }
  return features.length > 0 ? { type: "FeatureCollection", features } : EMPTY;
};


// The stretches of battlefield line that run along a shield (shield.js `edge`), as lines for the map to light.
export const shieldEdgeFeatures = (targets) => {
  const features = [];
  for (const target of Array.isArray(targets) ? targets : []) {
    const edge = target?.record?.brief?.shield?.edge;
    if (!Array.isArray(edge) || edge.length === 0) continue;
    const lines = edge.filter((line) => Array.isArray(line) && line.length >= 2);
    if (lines.length > 0) features.push({ type: "Feature", properties: {}, geometry: { type: "MultiLineString", coordinates: lines } });
  }
  return features.length > 0 ? { type: "FeatureCollection", features } : EMPTY;
};

// The map's filter for a shielded country's regions in the scenario's shapes (which carry who each was drawn for, as
// `owner`): those drawn for it that nobody else holds now, and those it holds now that it was not drawn with
// (`overrides`, the world's regionOwnershipOverrides).
export const shieldRegionFilter = (names, overrides) => {
  const wanted = new Set(names.map((name) => String(name).trim().toLowerCase()));
  const won = [];
  const lost = [];
  for (const [id, owner] of Object.entries(overrides && typeof overrides === "object" && !Array.isArray(overrides) ? overrides : {})) {
    (wanted.has(String(owner ?? "").trim().toLowerCase()) ? won : lost).push(String(id));
  }
  const id = ["to-string", ["get", "id"]];
  return ["all", ["!", ["in", id, ["literal", lost]]], ["any", ["in", ["get", "owner"], ["literal", names]], ["in", id, ["literal", won]]]];
};
