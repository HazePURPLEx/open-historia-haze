/*! Open Historia — whose maps the Living Atlas is drawn from. AGPL-3.0-or-later. */
import React from "react";

// Asked for by their licences: on the map when it first comes on (AtlasControl.jsx), and always in Settings, Map.
// Names, never translated.
const OWED = [
  [["© OpenStreetMap contributors", "https://www.openstreetmap.org/copyright"]],
  [["© OpenMapTiles", "https://www.openmaptiles.org/"], ["OpenFreeMap", "https://openfreemap.org"], ["Mapzen"], ["NOAA"]],
];

// Those of the streets alone, on one line: a city from above has none of the rest in it (PoliticalMap/city/CityView.jsx).
const STREETS = [[...OWED[0], ...OWED[1].slice(0, 2)]];
export const StreetCredits = () => <AtlasCredits rows={STREETS} />;

export default function AtlasCredits({ rows = OWED }) {
  return rows.map((row) => (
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
