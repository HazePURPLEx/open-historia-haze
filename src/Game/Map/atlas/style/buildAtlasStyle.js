/*! Open Historia — Living Atlas cartography, AGPL-3.0-or-later. */
import { protomapsV4 } from "./protomapsV4.js";

export const ramp = (...stops) => ["interpolate", ["linear"], ["zoom"], ...stops];

// Host overrides for EXISTING layers. Keep live ownership, selection and glyph placement.
export function atlasWorldPaint({ fonts = {}, reducedMotion = false } = {}) {
  return {
    ocean: "#073953",
    relief: {
      "raster-saturation": -0.27, "raster-contrast": 0.18, "raster-hue-rotate": -11,
      "raster-brightness-min": 0.015, "raster-brightness-max": 0.86,
      "raster-opacity": ramp(2, 0.72, 5, 0.82, 9, 0.58),
      "raster-fade-duration": reducedMotion ? 0 : 180,
    },
    border: {
      "line-color": "#253036", "line-width": ramp(2, 0.65, 5, 1.12, 11, 1.65),
      "line-opacity": ramp(2, 0.82, 9, 0.76, 14, 0.48),
    },
    internal: {
      "line-color": "#463F36", "line-width": ramp(3, 0.35, 8, 0.8),
      "line-opacity": ramp(3, 0, 5, 0.28, 9, 0.38, 13, 0),
    },
    country: {
      family: fonts.country || "Cinzel", ink: "#F8F3E7", halo: "rgba(15,24,29,0.88)",
      minSize: 16, maxSize: 23, tracking: 0.19, padding: 9,
    },
    city: { family: fonts.city || "EB Garamond", ink: "#252B2D", halo: "#F8F3E7" },
  };
}

// RGB in, new CSS value out. Never write this value back to the scenario palette.
export function atlasTint([r, g, b]) {
  const light = 0.25 * r + 0.6 * g + 0.15 * b;
  const channel = c => Math.round(0.68 * c + 0.09 * light + 0.23 * 245);
  return "rgb(" + [r, g, b].map(channel).join(",") + ")";
}

// Only pass loaded, covering packs when applying the returned opacity globally.
// The host may attach layers before loading while still using the no-pack opacity.
export function buildAtlasStyle({ sources = [] } = {}) {
  const layers = [];
  const seen = new Set();
  for (const source of Array.isArray(sources) ? sources : []) {
    if (source?.schema !== "protomaps-basemaps-v4" || typeof source.id !== "string" ||
        !source.id.trim() || seen.has(source.id)) continue;
    seen.add(source.id);
    layers.push(...protomapsV4(source, ramp));
  }
  // Fonts and transitions belong to atlasWorldPaint. Packs carry no labels.
  return {
    layers,
    politicalOpacity: ramp(2, 0.45, 5, 0.34, 9, 0.18, 12, layers.length ? 0.04 : 0.14,
      14, layers.length ? 0 : 0.14),
    labelRules: { countryFade: [4.75, 6.5], cityFade: [4.25, 5.75], selectedOnlyAt: 14 },
  };
}
