/*! Open Historia — "Your network", the first card on the Net © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His servers and the AIs that work them (docs/integration/the-net/plan.md, "Effort"): what he has, building a data centre in a town he picks on
// the map, which of his AIs are on the Net, and the break-ins on their way. The sums are all runtime/net/network.js's.
import React, { useMemo, useState } from "react";
import { AI_TIERS } from "../../runtime/ais.js";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { KEEPER } from "../../runtime/net/ais.js";
import { SYSTEMS } from "../../runtime/net/numbers.js";
import { networkOf, priceSaid, withAiOnNet, withDataCentre } from "../../runtime/net/network.js";
import { polityDisplayName } from "../../runtime/polityNames.js";
import { openScience } from "../GameUI/science/openScience.js";
import { NET_SYSTEMS } from "../PoliticalMap/netSystems.js";
import { CaughtLines } from "./Caught.jsx";
import { LastPress } from "./LastPress.jsx";
import { useNet } from "./useNet.js";
import "./net.css";

const TIER = Object.fromEntries(AI_TIERS), NAME = Object.fromEntries(NET_SYSTEMS.map(({ key, name }) => [key, name]));
const count = (value) => value.toLocaleString("en-GB"), named = (rows) => (rows.length > 1 ? `${rows.slice(0, -1).join(", ")} and ${rows.at(-1)}` : rows[0]);
// (The year only where it is another one.)
const daySaid = (day, today) => formatGameDateReadable(day, day.slice(0, 4) === today.slice(0, 4) ? "D MMMM" : "D MMMM YYYY");
const Bar = ({ share }) => <span className="oh-flat-bar" aria-hidden="true"><i style={{ width: `${Math.max(0, Math.min(1, share)) * 100}%` }} /></span>;
const Row = ({ name, say, children = null }) => <div><dt>{name}</dt><dd data-no-translate>{say}</dd>{children}</div>;
const whereSaid = ({ town, country }) => [town, polityDisplayName(country)].filter(Boolean).join(", ");

// `onPlace(then)`: he picks a town on the map, and `then` is given { town, country, lng, lat }, or null where he gives up (NetCard.jsx).
// `onOpen(country)`: he goes to a country that has caught him.
export function YourNetwork({ onPlace, onOpen }) {
  const net = useNet(), { world, date, player, busy, error, write } = net, now = useMemo(() => (world ? networkOf(world, date) : null), [world, date]);
  // `place`: the town he picked, till he pays or thinks better of it.
  const [place, setPlace] = useState(null), short = useMemo(() => (place && world ? withDataCentre(world, player, place, { date }).problem || "" : ""), [place, world, player, date]);
  if (!now) return null;
  const { servers } = now, price = priceSaid(world, now.price), pick = () => onPlace((at) => setPlace(at || null));
  const build = async () => { if (await write((was, when) => withDataCentre(was, when.player, place, when))) setPlace(null); };
  return <div className="oh-net">
    <h2>Your network</h2>
    <p>Press a country to get in.</p>
    <CaughtLines net={net} names={polityDisplayName} onOpen={onOpen} />
    <LastPress net={net} />
    <dl>
      <Row name="Countries you're in" say={count(now.in)} />
      <Row name="All yours" say={count(now.allHis)} />
      <Row name="Servers in use" say={`${count(servers.busy)} of ${count(servers.has)}`}>
        <Bar share={servers.has ? servers.busy / servers.has : 0} />
        <p>{now.centres.length ? <><span>{now.centres.length === 1 ? "1 data centre" : `${now.centres.length} data centres`}</span><span data-no-translate>{`: ${named([...new Set(now.centres.map((one) => one.town || polityDisplayName(one.country)))])}`}</span></> : "Each system you hold keeps one busy, and so does each break-in. You have none yet."}</p>
        {servers.free < 0 && <p className="warn">You need more than you have. Nothing stops, but you can&apos;t start anything new.</p>}
      </Row>
    </dl>
    {!place && <button type="button" className="oh-flat-more" disabled={busy} onClick={pick}>Build a data centre: <span data-no-translate>{price}</span>, {now.runs} more</button>}
    {place && <div className="oh-net-build" role="group" aria-label="Build a data centre">
      <b data-no-translate>{whereSaid(place)}</b>
      {short ? <p className="warn" role="alert">{short}</p> : <p>It costs {price} and runs {now.runs} servers from today.</p>}
      <div>
        {!short && <button type="button" className="oh-net-go" disabled={busy} onClick={() => void build()}>Build it, {price}</button>}
        <button type="button" disabled={busy} onClick={pick}>Another town</button>
        <button type="button" disabled={busy} onClick={() => setPlace(null)}>Not now</button>
      </div>
    </div>}
    {error && <p className="warn" role="alert">{error}</p>}
    <h3>AI network</h3>
    {now.ais.length > 0 ? <>
      <ul className="oh-net-ais">{now.ais.map((ai) => <li key={ai.id}><label>
        <input type="checkbox" checked={ai.on} disabled={busy} onChange={() => void write((was, when) => withAiOnNet(was, ai.id, !ai.on, when))} />
        <span><span data-no-translate>{ai.count > 1 ? `${ai.name} ×${count(ai.count)}` : ai.name}</span>, <span>{TIER[ai.tier]}</span>{ai.paused ? <small>Paused, so it adds nothing</small> : ai.idle > 0 && <small>{count(ai.idle)} idle, with nothing above them to run them</small>}</span>
        <b data-no-translate>{count(ai.power)}</b>
      </label></li>)}</ul>
      <dl><Row name="Strength" say={count(now.strength)} />{now.days !== null && <Row name="Breaks into an ordinary country" say={now.days === 1 ? "1 day" : `${now.days} days`} />}</dl>
      <p>{now.days === null ? "Tick one to put it on the Net. It keeps its other job." : now.ais.length === 1 ? "It keeps its other job. Any AI you build can join it." : "They keep their other jobs."}</p>
      {now.ais.length === 1 && now.ais[0].id === KEEPER && <button type="button" className="oh-flat-more" onClick={() => openScience("ais")}>Your AIs</button>}
    </> : <><p>You have no AIs yet, and it takes one to break in.</p><button type="button" className="oh-flat-more" onClick={() => openScience("ais")}>Your AIs</button></>}
    {now.coming.length > 0 && <><h3>Breaking in now</h3>
      <ul className="oh-net-coming">{now.coming.map((one) => <li key={`${one.country}:${one.from}:${one.done}`}>
        <b><span data-no-translate>{polityDisplayName(one.country)}</span>, {one.systems.length === SYSTEMS.length ? "all six" : named(one.systems.map((key) => NAME[key]))}</b>
        <span>Done {daySaid(one.done, date)}</span><Bar share={one.share} />
      </li>)}</ul></>}
  </div>;
}
