/*! Open Historia — what he puts a system of his to on the Net © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Control, siphon or chaos, or nothing: one at a time for each system, changed whenever he likes, and the whole country in one press once all six are his
// (docs/integration/the-net/plan.md, "What he can do"). Each button says the Notice it adds.
import React from "react";
import { USES } from "../../runtime/net/numbers.js";
import { withUse } from "../../runtime/net/program.js";
import { PARTS } from "./uses/index.js";

const NAMES = { control: "Control", siphon: "Siphon", chaos: "Chaos" }, ALL = { control: "Control all", siphon: "Siphon all", chaos: "Chaos all" };
const Adds = ({ use, notice }) => <em>{use === "siphon" ? <>+{notice} a month</> : <>+{notice}</>}</em>;
const presses = ({ net, country }) => (systems, use) => void net.write((was, when) => withUse(was, { country, systems, use }, when));

// One system. `row`: what countrySaid.js gives for it.
export function UseIt({ row, net, country, names, seen }) {
  const { system, use, adds } = row, put = presses({ net, country }), { says, Part = null } = PARTS[system];
  return <div className="oh-net-uses">
    {USES.map((one) => <React.Fragment key={one}>
      <button type="button" data-use={one} aria-pressed={use === one} disabled={net.busy || use === one} onClick={() => put([system], one)}>
        <span><b>{NAMES[one]}</b><small>{typeof says[one] === "function" ? says[one](net.world, country) : says[one]}</small></span>{use !== one && <Adds use={one} notice={adds[one]} />}
      </button>
      {use === one && Part && <Part row={row} net={net} country={country} names={names} seen={seen} />}
    </React.Fragment>)}
    {use && <button type="button" className="oh-net-stop" disabled={net.busy} onClick={() => put([system], "")}>Stop</button>}
  </div>;
}

// The whole country. `whole`: { <use>: the Notice it adds, or null where all six are put to it already }.
export function UseAll({ whole, used, systems, net, country }) {
  const put = presses({ net, country });
  return <div className="oh-net-whole">
    {USES.map((one) => <button type="button" key={one} data-use={one} aria-pressed={whole[one] === null} disabled={net.busy || whole[one] === null} onClick={() => put(systems, one)}>
      <b>{ALL[one]}</b>{whole[one] !== null && <Adds use={one} notice={whole[one]} />}
    </button>)}
    {used && <button type="button" className="oh-net-stop" disabled={net.busy} onClick={() => put(systems, "")}>Stop all</button>}
  </div>;
}
