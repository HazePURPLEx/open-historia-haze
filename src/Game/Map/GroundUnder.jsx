/*! Open Historia — MapLibre's world as the ground of the flat map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where a game has the flat map, this world lies under it (PoliticalMap/ground.js): it goes wherever that map is, further out and nearer than its own
// limits, and shows the sea, the hills and the streets alone. The countries, names, people and marks are the flat map's own.
import { useEffect } from "react";
import { useMap } from "react-map-gl/maplibre";
import { giveGround } from "../PoliticalMap/ground.js";

const anywhere = (lngLat, zoom) => ({ center: lngLat, zoom });

// `ids`: the layers of the basemap itself; the Atlas's are its own by their name.
export default function GroundUnder({ ids }) {
  const { current } = useMap(), map = current?.getMap();
  useEffect(() => {
    if (!map) return undefined;
    map.setTransformConstrain(anywhere);
    const taken = giveGround(map);
    return () => { taken(); if (!map._removed) map.setTransformConstrain(null); };
  }, [map]);
  useEffect(() => {
    if (!map) return undefined;
    const hidden = new Set(), mine = (id) => ids.has(id) || id.startsWith("atlas-");
    const hide = () => { for (const id of map.style?._order || []) if (!mine(id) && map.getLayoutProperty(id, "visibility") !== "none") { hidden.add(id); map.setLayoutProperty(id, "visibility", "none"); } };
    hide();
    map.on("styledata", hide);
    return () => { map.off("styledata", hide); if (!map._removed) for (const id of hidden) if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", "visible"); };
  }, [map, ids]);
  return null;
}
