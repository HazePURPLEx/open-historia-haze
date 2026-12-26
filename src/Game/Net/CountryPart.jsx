/*! Open Historia — a country on the Net, and breaking into it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (docs/integration/the-net/jobs.md, N3.) How well it is guarded, how much it has noticed, and its six systems: each with the days it takes, what it adds to
// Notice and a way in, or how far along he is, or that it is his. Where it has caught him, that is said first, with his three answers (Caught.jsx).
// What he does with one that is his comes with N5 and N6.
import React, { useMemo } from "react";
import { daySaid } from "../../runtime/net/kept.js";
import { withBreakIn } from "../../runtime/net/program.js";
import { NetMark } from "../PoliticalMap/NetTop.jsx";
import { NET_GOLD, NET_SYSTEMS } from "../PoliticalMap/netSystems.js";
import { Bar } from "./Bar.jsx";
import { CaughtBox } from "./Caught.jsx";
import { countrySaid } from "./countrySaid.js";
import { LastPress } from "./LastPress.jsx";
import { useNet } from "./useNet.js";
import "./net.css";

const LOOKS = Object.fromEntries(NET_SYSTEMS.map((one) => [one.key, one]));
const REST = { 2: "Take the other two", 3: "Take the other three", 4: "Take the other four", 5: "Take the other five", 6: "Take all six" };
const daysSaid = (days) => (days === 1 ? "1 day" : `${days} days`), serversSaid = (servers) => (servers === 1 ? "1 server" : `${servers} servers`);

export function CountryPart({ country, neighbours, names, onClose }) {
  const net = useNet(), { world, date, player, busy, error, write } = net;
  const said = useMemo(() => (world ? countrySaid(world, date, { country, neighbours, player }) : null), [world, date, country, neighbours, player]);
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
    {!able && rest.systems.length > 0 && <p className="warn">Put one of your AIs on the Net first.</p>}
    {short && <p className="warn">{rest.missing === 1 ? "You need 1 more server for that." : `You need ${rest.missing} more servers for that.`}</p>}
    <ul className="oh-net-six">{said.rows.map(({ system, his, coming }) => {
      const { name, colour, mark } = LOOKS[system];
      return <li key={system} data-his={his ? "" : undefined}>
        <NetMark mark={mark} colour={his ? NET_GOLD : colour} size={22} />
        <div><b>{name}</b><small>{his ? "Yours" : coming ? `Done ${daySaid(coming.done, date)}` : able ? <><span>{daysSaid(days)}</span>, <span>Notice +{one.notice}</span></> : "Not yours"}</small></div>
        {!his && !coming && <button type="button" disabled={busy || !able || one.missing > 0} aria-label={`Break in: ${name}`} onClick={() => breakIn([system])}>Break in</button>}
        {coming && <Bar share={coming.share} />}
      </li>;
    })}</ul>
    {error && <p className="warn" role="alert">{error}</p>}
  </div>;
}
