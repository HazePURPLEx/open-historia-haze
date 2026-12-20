/*! Open Historia — recorded seats, AGPL-3.0-or-later. */
import React, { useState } from "react";
import { allocation } from "./model.js";

// Proportional arcs keep the chart readable for both small councils and large chambers.
export function Chamber({ view }) {
  const rows = allocation(view);
  const [selected, select] = useState(null);
  const { chamber, government } = view;
  if (!rows.length) return <article className="ohc-card">
    <h3>{government.legislature || "Parliament"}</h3>
    <p>{chamber?.status === "overallocated" ? "The recorded seats exceed the chamber size." : "A complete seat allocation is not available."}</p>
    {chamber?.capacity > 0 && <p>Chamber size · {chamber.capacity}</p>}
    {view.parties.filter(p => Number.isInteger(p.seats)).map(p =>
      <div className="pol-line" key={p.id || p.name}>{p.name}<b>{p.seats} seats</b></div>)}
  </article>;
  const total = chamber.capacity;
  const active = rows.findIndex(row => row.name === selected);
  const toggle = name => select(name === selected ? null : name);
  const arcs = rows.map((row, i) => {
    const offset = rows.slice(0, i).reduce((n, r) => n + r.seats, 0);
    return <path key={i} d="M 32 156 A 128 128 0 0 1 288 156" pathLength={total}
      fill="none" stroke={row.color} strokeWidth={active === i ? 49 : 40}
      strokeDasharray={row.seats + " " + total} strokeDashoffset={-offset}
      opacity={active < 0 || active === i ? 1 : 0.28} onClick={() => toggle(row.name)} />;
  });
  return <article className="ohc-card">
    <h3>{government.legislature || "Parliament"}</h3>
    <div className="pol-grid">
      <div className="pol-chart">
        <svg viewBox="0 0 320 170" role="img" aria-label={active < 0 ? "Total seats · " + total : rows[active].name + " · " + rows[active].seats + " / " + total}>{arcs}
          <text x="160" y="116" textAnchor="middle" fill="currentColor" fontSize="32" fontWeight="800">{rows[active]?.seats ?? total}</text>
          <text x="160" y="138" textAnchor="middle" fill="currentColor" fontSize="13">{active < 0 ? "Total seats" : "of " + total + " seats"}</text>
        </svg>
        <div role="status">{rows[active]?.name || "Select a group to highlight its seats"}</div>
      </div>
      <div role="group" aria-label="Seat allocation">
        {rows.map((row, i) => <button type="button" key={i} className="pol-line" aria-pressed={i === active}
          onClick={() => toggle(row.name)}><i style={{ backgroundColor: row.color }} />{row.name}<b>{row.seats} seats</b></button>)}
      </div>
    </div>
  </article>;
}
