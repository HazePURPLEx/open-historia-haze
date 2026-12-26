/*! Open Historia — cameras on the Net, on a country's card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useState } from "react";
import { NextSecret } from "../Secrets.jsx";

// What each use of it says on its button (docs/integration/the-net/plan.md, "What he can do").
export const says = { control: "See what they see", siphon: "Secrets about people", chaos: "Every camera dark" };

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
export const Part = (props) => (props.row.use === "control" ? <Seen {...props} /> : props.row.use === "siphon" ? <NextSecret {...props} /> : null);
