/*! Open Historia — Living Atlas cartography, AGPL-3.0-or-later. */
import { SEA, ramp } from "./streets.js";

// The world beneath the countries. With the network: the land's height and the sea's depth, in their own colours and
// as sharp as the ground they were measured on (HEIGHTS). Without it: the small relief the game carries.
// Land is one plain ground, so that a country's colour is its own whatever lies under it, and so that ground below the
// sea's level (the Netherlands, the Caspian's shore) is land all the same: what is water, the water's own shapes say.
export const HEIGHTS = ["interpolate", ["linear"], ["elevation"],
  -8000, "#052E46", -3000, "#0C4A69", -400, "#2B7F9E", -140, "#CFC5B0", 1500, "#D3C6AC", 4000, "#DCD6CB", 5500, "#F4F2EE"];

// The same without the water's shapes to tell shallow sea from low ground: under 30 metres down is sea.
export const HEIGHTS_FAR = ["interpolate", ["linear"], ["elevation"],
  -8000, "#052E46", -3000, "#0C4A69", -700, "#2B7F9E", -160, SEA, -30, SEA, -20, "#CFC5B0", 1500, "#D3C6AC", 4000, "#DCD6CB", 5500, "#F4F2EE"];

// Over the countries and the water: the sea's depths, clear over its shelves, and the snow of the highest mountains.
export const DEPTHS = ["interpolate", ["linear"], ["elevation"],
  -8000, "#052E46", -5000, "#073953", -3500, "#0B4765", -1800, "#135A7B", -700, "rgba(24,97,128,0.9)",
  -160, "rgba(44,122,152,0)", 4500, "rgba(250,250,248,0)", 5700, "rgba(250,250,248,0.72)"];

// The countries' own colours, deeper: on the ground's they would otherwise read as grey. For the eye alone: nothing
// is written back. `color`: any colour expression.
export const deepened = (color) => {
  const part = (index) => ["at", index, ["var", "own"]];
  const light = ["+", ["*", 0.3, part(0)], ["*", 0.59, part(1)], ["*", 0.11, part(2)]];
  const channel = (index) => ["max", 0, ["min", 255, ["*", 0.88, ["+", ["var", "light"], ["*", 1.5, ["-", part(index), ["var", "light"]]]]]]];
  return ["let", "own", ["to-rgba", ["to-color", color]], ["let", "light", light, ["rgba", channel(0), channel(1), channel(2), part(3)]]];
};

export const atlasWorldPaint = ({ reducedMotion = false, online = true } = {}) => ({
  ocean: "#073953",
  heights: { "color-relief-color": HEIGHTS, "color-relief-opacity": 1 },
  // Seen only until the near ones and the water come, so here the shallow sea has to be sea by itself.
  heightsFar: { "color-relief-color": HEIGHTS_FAR, "color-relief-opacity": 1 },
  depths: { "color-relief-color": DEPTHS, "color-relief-opacity": ramp(6, 1, 11, 0.55) },
  // The same from the far tiles, until the near ones come. Gone close in, where they are too coarse for a steep coast.
  depthsFar: { "color-relief-color": DEPTHS, "color-relief-opacity": ramp(4, 1, 5, 0) },
  hills: {
    "hillshade-exaggeration": ramp(2, 0.5, 6, 0.42, 9, 0.34, 12, 0.24, 15, 0.12),
    "hillshade-shadow-color": "#1B2A2E", "hillshade-highlight-color": "#FFF7E2", "hillshade-accent-color": "#3A4436",
  },
  land: { "background-color": ramp(9, "#CFC5B0", 13, "#D3CAB9"), "background-opacity": ramp(8.5, 0, 11, 0.9, 12.5, 1) },
  relief: {
    "raster-saturation": -0.27, "raster-contrast": 0.18, "raster-hue-rotate": -11,
    "raster-brightness-min": 0.015, "raster-brightness-max": 0.86,
    "raster-opacity": online ? 0 : ramp(2, 0.72, 5, 0.82, 9, 0.58),
    "raster-fade-duration": reducedMotion ? 0 : 180,
  },
});

// How strongly the countries' colours lie on it, as [zoom, opacity] stops: strong from afar, and gone among streets.
// Where the streets cannot be had the colours stay, so a close view is never empty.
export const COUNTRY_STOPS = Object.freeze({
  streets: [[2, 0.8], [5, 0.74], [8, 0.55], [10, 0.26], [12, 0.06], [13, 0]],
  world: [[2, 0.8], [5, 0.74], [9, 0.6], [14, 0.5]],
});
