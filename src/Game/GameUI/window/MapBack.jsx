/*! Open Historia — Back on the maps that have no title to put it beside © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The globe, the Moon and Mars, and any map of a game played as a country. (The flat map has its own: PoliticalMap/PoliticalMap.jsx.)
import React from "react";
import { useMapBack } from "./trail.js";
import "./window.css";

export function MapBack() {
  const back = useMapBack();
  return back && <button type="button" className="oh-map-back" aria-label="Back" onClick={back.go}><span aria-hidden="true">‹ </span><span data-no-translate>{back.said}</span></button>;
}
