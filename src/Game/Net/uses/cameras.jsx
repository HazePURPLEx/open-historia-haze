/*! Open Historia — cameras on the Net, on a country's card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useMemo, useState } from "react";
import { citiesToBlank } from "../../../runtime/net/blanked.js";
import { fold } from "../../../runtime/net/kept.js";
import { withUse } from "../../../runtime/net/program.js";
import { NextSecret } from "../Secrets.jsx";
import "./uses.css";

// What each use of it says on its button (docs/integration/the-net/plan.md, "What he can do").
export const says = { control: "See what they see, blank any", siphon: "Secrets about people", chaos: "Every camera dark" };

// Who they see there (runtime/net/cameras.js), the same people the map shows: his own first, then those in power.
const FIRST = 6;
function Seen({ country, seen = [] }) {
  const [all, setAll] = useState(false);
  const here = seen.filter((one) => one.country === country), shown = all ? here : here.slice(0, FIRST);
  if (!here.length) return <p className="oh-net-told">Nobody you know of is there today.</p>;
  return <div className="oh-net-told">
    <ul>{shown.map((one) => <li key={one.name} data-his={one.his ? "" : undefined}><b data-no-translate>{one.name}</b><small>{[one.job, one.where].filter(Boolean).join(", ")}</small></li>)}</ul>
    {here.length > FIRST && <button type="button" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Show fewer" : `Show all ${here.length}`}</button>}
  </div>;
}
// Its cities, for him to blank (runtime/net/blanked.js): the one he is in first, and then the biggest.
const CITIES = 6;
function Blank({ row, net: { world, busy, write }, country }) {
  const { at } = row, [all, setAll] = useState(false), cities = useMemo(() => citiesToBlank(world, country), [world, country]), blank = (name) => at.some((one) => fold(one) === fold(name));
  // (One that is blank is never out of sight.)
  const shown = all ? cities : cities.filter((name, index) => index < CITIES || blank(name));
  const turn = (name) => void write((was, when) => withUse(was, { country, systems: ["cameras"], use: "control", at: blank(name) ? at.filter((one) => fold(one) !== fold(name)) : [...at, name] }, when));
  if (!cities.length) return null;
  return <div className="oh-net-part">
    <p>Blank a city, and the police there can&apos;t arrest you or break up your marches.</p>
    <ul>{shown.map((name) => <li key={name} data-dark={blank(name) ? "" : undefined}><label><input type="checkbox" checked={blank(name)} disabled={busy} onChange={() => turn(name)} /><b data-no-translate>{name}</b><small>{blank(name) ? "Blank" : "Watching"}</small></label></li>)}</ul>
    {cities.length > CITIES && <button type="button" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "The biggest only" : `All ${cities.length} cities`}</button>}
  </div>;
}
export const Part = (props) => (props.row.use === "control" ? <><Seen {...props} /><Blank {...props} /></> : props.row.use === "siphon" ? <NextSecret {...props} /> : null);
