/*! Open Historia — banks on the Net, on a country's card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What each use of it says on its button (docs/integration/the-net/plan.md, "What he can do"), and who is frozen: runtime/net/banks.js, freeze.js.
import React, { useMemo } from "react";
import { siphonMonth } from "../../../runtime/net/banks.js";
import { couldFreeze } from "../../../runtime/net/freeze.js";
import { fold } from "../../../runtime/net/kept.js";
import { priceSaid } from "../../../runtime/net/network.js";
import { withUse } from "../../../runtime/net/program.js";
import "./uses.css";

export const says = { control: "Freeze any person or company", siphon: (world, country) => `${priceSaid(world, siphonMonth(world, country))} a month`, chaos: "A run on the banks" };

const Group = ({ label, names }) => names.length > 0 && <optgroup label={label}>{names.map((name) => <option key={name} value={name} data-no-translate="">{name}</option>)}</optgroup>;

export function Part({ row, net, country, names }) {
  const { world, date, player, busy, write } = net, { use, at } = row;
  const could = useMemo(() => (use === "control" && world ? couldFreeze(world, country, { date, player }) : null), [use, world, country, date, player]);
  if (!could) return null;
  const put = (frozen) => void write((was, when) => withUse(was, { country, systems: ["banks"], use, at: frozen }, when)), left = (all) => all.filter((name) => !at.some((one) => fold(one) === fold(name)));
  return <div className="oh-net-part">
    {at.length > 0 ? <ul>{at.map((name) => <li key={name}><b data-no-translate>{name}</b><small>Frozen</small><button type="button" disabled={busy} aria-label={`Unfreeze ${name}`} onClick={() => put(at.filter((one) => one !== name))}>Unfreeze</button></li>)}</ul> : <p>Nobody is frozen yet.</p>}
    <select aria-label="Freeze a person or company" value="" disabled={busy} onChange={(event) => event.target.value && put([...at, event.target.value])}>
      <option value="">Freeze a person or company</option>
      <Group label={`Who runs ${names(country)}`} names={left(could.leaders)} />
      <Group label="People you know" names={left(could.known)} />
      <Group label="Companies there" names={left(could.companies)} />
    </select>
  </div>;
}
