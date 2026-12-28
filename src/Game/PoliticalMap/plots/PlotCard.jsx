/*! Open Historia — a plot's card: its streets, its size and what is on it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";

export const sizeOf = (m2) => (m2 < 1000 ? `${Math.round(m2 / 10) * 10} square metres` : m2 < 100_000 ? `${(m2 / 10_000).toFixed(1)} hectares` : `${Math.round(m2 / 10_000)} hectares`);
// By the two streets it has the most of; land with no named street, by where it is.
export const plotName = ({ streets }, place) => (streets.length > 1 ? `${streets[0]} and ${streets[1]}` : streets[0] || (place ? `Land in ${place}` : "Land with no name"));
const STREETS = 4;

// `place`: the province it is in, by the name the map gives it.
export function PlotCard({ plot, place, onClose }) {
  const { streets, buildings, built, tallest, use, m2 } = plot, more = streets.length - STREETS;
  const rows = [
    streets.length > 0 && ["Streets", streets.slice(0, STREETS).join(", ") + (more > 0 ? ` and ${more} more` : "")],
    ["Size", sizeOf(m2)],
    ["On it now", buildings ? `${buildings.toLocaleString("en-GB")} ${buildings === 1 ? "building" : "buildings"}` : "No buildings"],
    buildings > 0 && ["Built on", built < 0.01 ? "Under 1%" : `${Math.round(built * 100)}%`],
    tallest > 0 && ["Tallest", `About ${tallest} metres`],
    use && ["Mostly", use],
  ].filter(Boolean);
  return <>
    <button type="button" className="oh-flat-close" onClick={onClose} aria-label="Close plot">✕</button>
    <h2 data-no-translate>{plotName(plot, place)}</h2>
    <p data-no-translate>{place && streets.length ? `A plot in ${place}` : "A plot"}</p>
    <dl>{rows.map(([name, say]) => <div key={name}><dt>{name}</dt><dd data-no-translate>{say}</dd></div>)}</dl>
  </>;
}
