/*! Open Historia — a country's or a province's card on the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What a place is like, a few rows at a time. It writes out what it is given (src/runtime/regions/, provinceView and countryView2)
// and names no stat of its own, so a new one shows here by being there.
import React, { useState } from "react";

const ROWS = 6;
const ARROW = { up: " ↑", down: " ↓" };

const Row = ({ row }) => <div data-row={row.key}>
  <dt>{row.name}</dt><dd data-no-translate className={row.warn ? "warn" : undefined}>{row.say}{ARROW[row.change] || ""}</dd>
  {Number.isFinite(row.bar) && <span className="oh-flat-bar" data-low={row.bar < 45 ? "" : undefined} aria-hidden="true"><i style={{ width: `${row.bar}%` }} /></span>}
</div>;

// `within`: the provinces of a country, to pick from by name; `back`: its country's name, on a province's card.
export function PlaceCard({ view, within = [], back = "", names, onPick, onBack, onClose }) {
  const [all, setAll] = useState(false);
  const bars = view.rows.filter((row) => Number.isFinite(row.bar)), rest = view.rows.filter((row) => !Number.isFinite(row.bar));
  const rows = all ? rest : rest.slice(0, ROWS);
  return <>
    <button type="button" className="oh-flat-close" onClick={onClose} aria-label={back ? "Close province" : "Back to the world"}>✕</button>
    <h2 data-no-translate>{names(view.name)}</h2>
    {view.note && <p data-no-translate>{view.note}</p>}
    <dl>
      {view.holder !== view.country && view.country && view.holder && <Row row={{ key: "holder", name: "Held by", say: names(view.holder), warn: true }} />}
      {view.war && <Row row={{ key: "war", name: "Right now", say: view.war, warn: true }} />}
      {view.damage && <div><dt>Damage</dt><dd data-no-translate>{`${view.damage.word}, ${Math.round(view.damage.value)}%`}</dd><span className="oh-flat-bar" data-hit="" aria-hidden="true"><i style={{ width: `${view.damage.value}%` }} /></span></div>}
      {[...bars, ...rows].map((row) => <Row key={row.key} row={row} />)}
      {view.his.map((one, at) => <div key={`${one.kind}:${one.name}:${at}`}><dt data-no-translate>{one.name}</dt><dd data-no-translate>{one.say}</dd></div>)}
    </dl>
    {rest.length > ROWS && <button type="button" className="oh-flat-more" onClick={() => setAll(!all)}>{all ? "Show fewer" : "Show all"}</button>}
    {within.length > 1 && <select aria-label="Pick a province" value="" onChange={(event) => event.target.value && onPick(event.target.value)}>
      <option value="">Or pick a province</option>
      {within.map(({ id, name }) => <option key={id} value={id} data-no-translate="">{name}</option>)}
    </select>}
    {back && <button type="button" className="oh-flat-more" onClick={onBack}>All of <span data-no-translate>{names(back)}</span></button>}
  </>;
}
