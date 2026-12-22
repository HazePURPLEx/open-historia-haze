/*! Open Historia — whose maps the Living Atlas is drawn from. AGPL-3.0-or-later. */
import React from "react";

// Asked for by their licences: on the map when it first comes on (AtlasControl.jsx), and always in Settings, Map.
// Names, never translated.
const OWED = [
  [["© OpenStreetMap contributors", "https://www.openstreetmap.org/copyright"]],
  [["© OpenMapTiles", "https://www.openmaptiles.org/"], ["OpenFreeMap", "https://openfreemap.org"], ["Mapzen"], ["NOAA"]],
];

export default function AtlasCredits() {
  return OWED.map((row) => (
    <div key={row[0][0]}>
      {row.map(([name, href], at) => (
        <React.Fragment key={name}>
          {at > 0 && " · "}
          {href ? <a href={href} style={{ color: "inherit" }} target="_blank" rel="noreferrer">{name}</a> : name}
        </React.Fragment>
      ))}
    </div>
  ));
}
