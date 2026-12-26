/*! Open Historia — power on the Net, on a country's card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What each use of it says on its button (docs/integration/the-net/plan.md, "What he can do"), which of its cities have light, and which companies of his
// it helps: runtime/net/power.js.
import React, { useMemo, useState } from "react";
import { fold } from "../../../runtime/net/kept.js";
import { citiesOf, powersCompanies } from "../../../runtime/net/power.js";
import { withUse } from "../../../runtime/net/program.js";
import "./uses.css";

export const says = { control: "Which cities have light", siphon: "Free power for your companies", chaos: "The country dark" };

const FIRST = 6;
function Lights({ row, net, country }) {
  const { world, busy, write } = net, { at } = row, [all, setAll] = useState(false);
  const cities = useMemo(() => citiesOf(world, country), [world, country]), dark = new Set(at.map(fold)), lit = (name) => !dark.has(fold(name));
  // (One that is dark is never out of sight.)
  const shown = all ? cities : cities.filter(({ name }, index) => index < FIRST || !lit(name));
  const turn = (name) => void write((was, when) => withUse(was, { country, systems: ["power"], use: "control", at: lit(name) ? [...at, name] : at.filter((one) => fold(one) !== fold(name)) }, when));
  if (!cities.length) return <p>No city of its own is on the map.</p>;
  return <>
    <ul>{shown.map(({ name }) => <li key={name} data-dark={lit(name) ? undefined : ""}><label><input type="checkbox" checked={lit(name)} disabled={busy} onChange={() => turn(name)} /><b data-no-translate>{name}</b><small>{lit(name) ? "Has light" : "Dark"}</small></label></li>)}</ul>
    {cities.length > FIRST && <button type="button" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "The biggest only" : `All ${cities.length} cities`}</button>}
  </>;
}
function Spared({ net, country }) {
  const { world } = net;
  // (Those in this country: with its power gone they are the ones that would lose it.)
  const count = useMemo(() => { const here = powersCompanies(world), without = powersCompanies(withUse(world, { country, systems: ["power"], use: "" }, { date: net.date }).world); return Object.keys(here).filter((id) => !(id in without)).length; }, [world, country, net.date]);
  return <p>{count === 0 ? "You have no companies there yet." : count === 1 ? "Your company there costs a tenth less to run." : `Your ${count} companies there cost a tenth less to run.`}</p>;
}
export function Part(props) {
  const { use } = props.row;
  return use === "chaos" ? null : <div className="oh-net-part">{use === "control" ? <Lights {...props} /> : <Spared {...props} />}</div>;
}
