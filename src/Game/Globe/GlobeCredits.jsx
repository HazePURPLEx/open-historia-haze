/*! Open Historia — whose pictures the Globe is made of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";

// Asked for by their licences; in Settings, Map. The whole list: public/earth/globe/CREDITS.md.
const OWED = [
  ["Contains modified Copernicus Sentinel data 2019", "https://sentinels.copernicus.eu"], ["Sentinel Hub, CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"],
  ["Mapzen, USGS, NOAA", "https://github.com/tilezen/joerd/blob/master/docs/attribution.md"], ["Natural Earth", "https://www.naturalearthdata.com"],
];

export default function GlobeCredits() {
  return <div>{OWED.map(([name, href], at) => <React.Fragment key={name}>{at > 0 && " · "}<a href={href} style={{ color: "inherit" }} target="_blank" rel="noreferrer">{name}</a></React.Fragment>)}</div>;
}
