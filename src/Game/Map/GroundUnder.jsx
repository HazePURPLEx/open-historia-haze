/*! Open Historia — MapLibre's world as the ground of the flat map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where a game has the flat map, this world lies under it (PoliticalMap/ground.js): it goes wherever that map is, further out and nearer than its own
// limits, and shows the sea, the hills and the streets alone (MapScene.jsx). The countries, names, people and marks are the flat map's own.
import { useEffect } from "react";
import { useMap } from "react-map-gl/maplibre";
import { giveGround } from "../PoliticalMap/ground.js";

const anywhere = (lngLat, zoom) => ({ center: lngLat, zoom });

export default function GroundUnder() {
  const { current } = useMap(), map = current?.getMap();
  useEffect(() => {
    if (!map) return undefined;
    map.setTransformConstrain(anywhere);
    const taken = giveGround(map);
    return () => { taken(); if (!map._removed) map.setTransformConstrain(null); };
  }, [map]);
  return null;
}
