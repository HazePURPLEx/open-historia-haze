/*! Open Historia — a country on the Net, and breaking into it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (docs/integration/the-net/jobs.md, N3.) How well it is guarded, how much it has noticed, and its six systems: each with the days it takes, what it adds to
// Notice and a way in, or how far along he is, or that it is his. Where it has caught him, that is said first, with his three answers (Caught.jsx).
// What he puts one that is his to is UseIt.jsx's.
import React, { useMemo, useState } from "react";
import { daySaid } from "../../runtime/net/kept.js";
import { withBreakIn } from "../../runtime/net/program.js";
import { NetMark } from "../PoliticalMap/NetTop.jsx";
import { NET_CHAOS, NET_GOLD, NET_SYSTEMS } from "../PoliticalMap/netSystems.js";
import { Above } from "./Above.jsx";
import { Bar } from "./Bar.jsx";
import { CaughtBox } from "./Caught.jsx";
import { countrySaid } from "./countrySaid.js";
import { LastPress } from "./LastPress.jsx";
import { Secrets } from "./Secrets.jsx";
import { UseAll, UseIt } from "./UseIt.jsx";
import { useNet } from "./useNet.js";
import "./net.css";

const LOOKS = Object.fromEntries(NET_SYSTEMS.map((one) => [one.key, one]));
const REST = { 2: "Take the other two", 3: "Take the other three", 4: "Take the other four", 5: "Take the other five", 6: "Take all six" };
const PUT = { "": "Yours", control: "Yours, control", siphon: "Yours, siphon", chaos: "Yours, chaos" };
const daysSaid = (days) => (days === 1 ? "1 day" : `${days} days`), serversSaid = (servers) => (servers === 1 ? "1 server" : `${servers} servers`);

export function CountryPart({ country, neighbours, names, seen, onClose }) {
  const net = useNet(), { world, date, player, busy, error, write } = net;
  const said = useMemo(() => (world ? countrySaid(world, date, { country, neighbours, player }) : null), [world, date, country, neighbours, player]);
  // The system whose uses are open, one at a time.
  const [open, setOpen] = useState("");
  if (!said) return null;
  const { days, one, rest } = said, able = days !== null, short = able && rest.systems.length > 0 && rest.missing > 0;
  const breakIn = (systems) => void write((was, when) => withBreakIn(was, { country, systems, neighbours }, when));
  return <div className="oh-net">
    <button type="button" className="oh-flat-close" onClick={onClose} aria-label="Back to your network">✕</button>
    <h2 data-no-translate>{names(country)}</h2>
    <p data-his={said.allHis ? "" : undefined}>{said.allHis ? "All yours" : said.defences}</p>
    <dl className="oh-net-notice" data-caught={said.caught ? "" : undefined}><div><dt>Notice</dt><dd>{said.notice} of 100</dd><Bar share={said.notice / 100} /></div></dl>
    {said.leads && <p>You lead this country, so it can&apos;t catch you.</p>}
    {said.caught && <CaughtBox caught={said.caught} net={net} names={names} />}
    <LastPress net={net} />
    {rest.systems.length > 1 && <div className="oh-net-all">
      <button type="button" className="oh-net-go" disabled={busy || !able || rest.missing > 0} onClick={() => breakIn(rest.systems)}>{REST[rest.systems.length]}</button>
      {able && <p><span>{serversSaid(rest.servers)}</span>, <span>{daysSaid(days)}</span><br /><span>Notice +{rest.notice}</span></p>}
    </div>}
    {!said.allHis && <Above above={said.above} days={days} would={said.would} />}
    {said.whole && <UseAll whole={said.whole} used={said.rows.some((row) => row.use)} systems={said.rows.map((row) => row.system)} net={net} country={country} />}
    {!able && rest.systems.length > 0 && <p className="warn">Put one of your AIs on the Net first.</p>}
    {short && <p className="warn">{rest.missing === 1 ? "You need 1 more server for that." : `You need ${rest.missing} more servers for that.`}</p>}
    <ul className="oh-net-six">{said.rows.map((row) => {
      const { system, his, use, coming } = row;
      const { name, colour, mark } = LOOKS[system];
      return <li key={system} data-his={his ? "" : undefined} data-use={use || undefined}>
        <NetMark mark={mark} colour={use === "chaos" ? NET_CHAOS : his ? NET_GOLD : colour} size={22} />
        <div><b>{name}</b><small>{his ? PUT[use] : coming ? `Done ${daySaid(coming.done, date)}` : able ? <><span>{daysSaid(days)}</span>, <span>Notice +{one.notice}</span></> : "Not yours"}</small></div>
        {!his && !coming && <button type="button" disabled={busy || !able || one.missing > 0} aria-label={`Break in: ${name}`} onClick={() => breakIn([system])}>Break in</button>}
        {his && <button type="button" aria-expanded={open === system} aria-label={open === system ? `Close: ${name}` : `Use: ${name}`} onClick={() => setOpen(open === system ? "" : system)}>{open === system ? "Close" : "Use"}</button>}
        {his && open === system && <UseIt row={row} net={net} country={country} names={names} seen={seen} />}
        {coming && <Bar share={coming.share} />}
      </li>;
    })}</ul>
    <Secrets net={net} country={country} names={names} />
    {error && <p className="warn" role="alert">{error}</p>}
  </div>;
}
