/*! Open Historia — phones on the Net, on a country's card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useMemo } from "react";
import { getActiveWorldDirection } from "../../../runtime/gameFeatures.js";
import { heardOf } from "../../../runtime/net/phones.js";
import { NextSecret } from "../Secrets.jsx";

// What each use of it says on its button (docs/integration/the-net/plan.md, "What he can do").
export const says = { control: "What the government will do next", siphon: "Secrets to use or sell", chaos: "Every phone dead" };

// What he hears there (runtime/net/phones.js).
function Heard({ net: { world, date }, country, names }) {
  const heard = useMemo(() => heardOf(world, country, { date, beats: getActiveWorldDirection()?.scriptedEvents || [], names }), [world, country, date, names]);
  if (!heard.length) return <p className="oh-net-part">Its government has nothing planned that you'd hear of today.</p>;
  return <div className="oh-net-part oh-net-heard">{heard.map(({ key, title, lines }) => <section key={key} data-kind={key}><h4>{title}</h4>{lines.map((line) => <p key={line}>{line}</p>)}</section>)}</div>;
}
export const Part = (props) => (props.row.use === "control" ? <Heard {...props} /> : props.row.use === "siphon" ? <NextSecret {...props} /> : null);
