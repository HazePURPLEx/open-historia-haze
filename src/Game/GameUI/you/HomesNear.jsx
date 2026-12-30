/*! Open Historia — You, Properties: homes to rent or buy where he lives © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What there is, what each costs and what he would have over each month are runtime/homesNear.js's. The greater ones, with a place of their own on the map,
// are the card above (characterScreen.jsx HomeRise).
import React, { useMemo, useState } from "react";
import { HOME_KINDS } from "../../../runtime/homeRise.js";
import { homesNear, looksForHome, MORTGAGE, withHomeTaken } from "../../../runtime/homesNear.js";
import { himOn } from "../../../runtime/space/age/him.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { placeOf } from "../../../runtime/workAndStudy.js";
import "./workAndStudy.css";

const whole = (value) => value;

function Home({ one, place, fmt, busy, sure, onAsk, onTake, onLeave }) {
  const { party, staff } = HOME_KINDS[one.kind];
  return <article className="oh-going-one" data-fits={!one.short} data-oh-home={one.key}>
    <header><h4>{one.name}</h4><b data-no-translate>{fmt(one.rent ? one.month : one.price)}</b></header>
    <p><span data-no-translate>{place}</span>{one.rent ? <em>a month</em> : null}</p>
    {one.price && <p><span data-no-translate>{fmt(one.down)}</span> <span>down, then</span> <span data-no-translate>{fmt(Math.round(one.month))}</span> <span>a month</span></p>}
    <p className="oh-going-hours"><span>Parties for</span> <span data-no-translate>{party.guests}</span>{staff > 1 && <><span>, and your staff do</span> <span data-no-translate>{`${Math.round((staff - 1) * 100)}%`}</span> <span>more</span></>}</p>
    <p className="oh-home-left" data-under={one.left < 0}><span>{one.left < 0 ? "Short each month by" : "Left over each month"}</span> <b data-no-translate>{fmt(Math.round(Math.abs(one.left)))}</b></p>
    {one.short ? <ul><li><span>You need</span> <b data-no-translate>{fmt(one.down)}</b> <span>in the bank for the deposit</span></li></ul>
      : <footer>{sure
        ? <><button type="button" disabled={busy} onClick={onTake}>Yes, move in</button><button type="button" className="oh-home-no" onClick={onLeave}>Not now</button></>
        : <button type="button" disabled={busy} onClick={onAsk}>{one.rent ? "Rent it" : "Buy it"}</button>}</footer>}
  </article>;
}

export function HomesNear({ game, fmt, locked, busy, writeWorld }) {
  const world = useRuntimeState("world", whole), date = String(game?.gameDate || ""), player = String(game?.country || "");
  const [open, setOpen] = useState(false), [sure, setSure] = useState(""), [said, setSaid] = useState(null);
  const shown = !locked && Boolean(world && date) && looksForHome(world) && !himOn(world, date);
  const homes = useMemo(() => (shown && open ? homesNear(world, player, date) : []), [world, player, date, shown, open]);
  if (!shown && !said) return null;
  const take = async (one) => {
    let done = null;
    setSure("");
    const wrote = await writeWorld((was) => { done = withHomeTaken(was, player, one.key, date); return done.world; });
    if (wrote && done) { setSaid(done.problem ? { wrong: done.problem } : { name: one.name, gone: done.gone }); if (!done.problem) setOpen(false); }
  };
  const group = (rent) => homes.filter((one) => Boolean(one.rent) === rent);
  return <div className="oh-going oh-homes">
    {said && (said.wrong ? <p role="alert" className="oh-going-said" data-wrong="">{said.wrong}</p>
      : <p role="status" className="oh-going-said"><span>You live here now:</span> <b data-no-translate>{said.name}</b>. {said.gone && <><span>You have given up</span> <span data-no-translate>{said.gone}</span>.</>}</p>)}
    {shown && <button type="button" className="oh-going-leave" aria-expanded={open} onClick={() => { setOpen(!open); setSure(""); }}>{open ? "Close the homes near you" : "Look at homes near you"}</button>}
    {open && [["To rent", true], ["To buy", false]].map(([name, rent]) => group(rent).length > 0 && <section key={name} aria-label={name}>
      <h3>{name}{!rent && <em><span>With a mortgage over</span> <span data-no-translate>{MORTGAGE.years}</span> <span>years at</span> <span data-no-translate>{`${MORTGAGE.rate}%`}</span></em>}</h3>
      <div className="oh-going-grid">{group(rent).map((one) => <Home key={one.key} one={one} place={placeOf(world)} fmt={fmt} busy={busy} sure={sure === one.key} onAsk={() => setSure(one.key)} onLeave={() => setSure("")} onTake={() => void take(one)} />)}</div>
    </section>)}
  </div>;
}
