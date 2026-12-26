/*! Open Historia — cameras on the Net, on a country's card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useMemo, useState } from "react";
import { blankFirst } from "../../../runtime/net/blanked.js";
import { fold } from "../../../runtime/net/kept.js";
import { withUse } from "../../../runtime/net/program.js";
import { NextSecret } from "../Secrets.jsx";

// What each use of it says on its button (docs/integration/the-net/plan.md, "What he can do").
export const says = { control: "See what they see, blank any", siphon: "Secrets about people", chaos: "Every camera dark" };

// Who they see there (runtime/net/cameras.js), the same people the map shows: his own first, then those in power.
const FIRST = 6;
function Seen({ country, seen = [] }) {
  const [all, setAll] = useState(false);
  const here = seen.filter((one) => one.country === country), shown = all ? here : here.slice(0, FIRST);
  if (!here.length) return <p className="oh-net-part">Nobody you know of is there today.</p>;
  return <div className="oh-net-part">
    <ul>{shown.map((one) => <li key={one.name} data-his={one.his ? "" : undefined}><b data-no-translate>{one.name}</b><small>{[one.job, one.where].filter(Boolean).join(", ")}</small></li>)}</ul>
    {here.length > FIRST && <button type="button" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${here.length}`}</button>}
  </div>;
}
// Its cities, for him to blank: any he has, the one he is in, and then the biggest.
const CITIES = 10, MORE = 60;
function Blank({ row, net: { world, busy, write }, country }) {
  const [more, setMore] = useState(false), cities = useMemo(() => blankFirst(world, country, row.at), [world, country, row.at]), on = (name) => row.at.some((one) => fold(one) === fold(name));
  const press = (name) => void write((was, when) => withUse(was, { country, systems: ["cameras"], use: "control", at: on(name) ? row.at.filter((one) => fold(one) !== fold(name)) : [...row.at, name] }, when));
  return <div className="oh-net-part">
    <p>Blank a city, and the police there can&apos;t arrest you or break up your marches.</p>
    <div>{cities.slice(0, more ? MORE : Math.max(CITIES, row.at.length + 1)).map((name) => <button type="button" key={name} aria-pressed={on(name)} disabled={busy} data-no-translate onClick={() => press(name)}>{name}</button>)}
      {cities.length > CITIES && <button type="button" className="oh-net-more" aria-expanded={more} onClick={() => setMore(!more)}>{more ? "Show fewer" : "More cities"}</button>}</div>
  </div>;
}
export const Part = (props) => (props.row.use === "control" ? <><Seen {...props} /><Blank {...props} /></> : props.row.use === "siphon" ? <NextSecret {...props} /> : null);
