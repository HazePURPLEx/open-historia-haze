/*! Open Historia — the bases on the Moon as map features © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the Moon view (MoonLayer.jsx) draws: the world's Moon bases, each where
// it stands on the Moon (runtime/spaceSurface.js). Pure; loads in plain Node.

import { spaceBodyOf } from "../../runtime/markerFamily.js";
import { surfacePlaceOf } from "../../runtime/spaceSurface.js";

export const UNOWNED = "rgb(235, 240, 255)";
export const MOON_BASE_LAYER_ID = "moon-bases-marks";

// The world's Moon bases as map features: where each stands on the Moon. Not
// one only planned, abandoned or destroyed.
export const moonBaseFeatures = (markers, colourOf = () => UNOWNED) => ({
  type: "FeatureCollection",
  features: (Array.isArray(markers) ? markers : []).flatMap((marker) => {
    if (spaceBodyOf(marker) !== "moon" || !marker?.name) return [];
    const status = String(marker.status || "active").toLowerCase();
    if (["planned", "abandoned", "destroyed"].includes(status)) return [];
    const place = surfacePlaceOf(marker);
    if (!place) return [];
    return [{
      type: "Feature",
      id: marker.id,
      geometry: { type: "Point", coordinates: [place.lng, place.lat] },
      properties: {
        id: marker.id,
        name: marker.name,
        kind: marker.kind || "moon base",
        ownerCode: marker.ownerCode || "",
        note: marker.note || "",
        rgb: colourOf(marker.ownerCode),
        faint: status === "under_construction" || status === "inactive" ? 1 : 0,
      },
    }];
  }),
});

