/*! Open Historia — who goes to a battle, and what came of the last ones © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same everywhere he is asked who goes (runtime/space/age/bands.js): on the card of a raid a month ahead (Choices.jsx) and on that of the star the pirates live at (Roads.jsx). He ticks fleets and
// himself, and sees at once how strong that is beside them.
import React, { useMemo, useState } from "react";
import { diffGameDays } from "../../runtime/gameDates.js";
import { foeOf, oddsSaid, whoCouldGo, withSent } from "../../runtime/space/age/bands.js";
import { shareSaid } from "../../runtime/space/age/loot.js";
import { battlesOf, broughtBy, forceOf, forceSaid, hisAt, lastFoughtAt, worthOf } from "../../runtime/space/age/battles.js";
import { fleetsOf } from "../../runtime/space/age/fleets.js";
import { knows } from "../../runtime/space/age/knows.js";
import { POWERS } from "../../runtime/space/age/others.js";
import { partyRead, YOU } from "../../runtime/space/age/parties.js";
import { flownShip, shipNamed } from "../../runtime/space/age/pilot.js";
import { isArmed } from "../../runtime/space/age/raids.js";
import { starSaid } from "../../runtime/space/age/pirates.js";
import { creditSaid, daySaid } from "./spaceView.js";
import "./battles.css";

const NEWS_DAYS = 31;
const without = (all, one) => all.filter((each) => each !== one);
const dueSaid = ({ due, here }, date) => (here ? "There already" : due <= date ? "There today" : `There on ${daySaid(due)}`);
// `band`, `kind`: whose ships and where (bands.js foeOf); `by`: the day they have to be there before, "" where there is none; `onGo(fleets, lead)`: he has chosen.
export function WhoGoes({ world, player, when, said, star, by = "", band, kind, onGo, onYard }) {
  const { date } = when, { fleets, him } = useMemo(() => whoCouldGo(world, player, star, by, date), [world, player, star, by, date]), foe = foeOf(world, band, kind, date), [off, setOff] = useState([]), [leads, setLeads] = useState(false), lead = leads && Boolean(him);
  const goes = fleets.filter(({ id }) => !off.includes(id)), ours = forceOf(world, fleetsOf(world).filter(({ id }) => goes.some((one) => one.id === id)), date, { beside: lead }), ship = shipNamed(world, flownShip(world)?.kind), moves = lead ? !him.here || goes.some(({ here }) => !here) : goes.some(({ here }) => !here);
  const last = [...goes, ...(lead ? [him] : [])].reduce((day, one) => (one.due > day ? one.due : day), date);
  return <div className="oh-who-goes">
    {fleets.map((one) => <label className="oh-space-tick" key={one.id}><input type="checkbox" checked={!off.includes(one.id)} disabled={said.busy} onChange={(event) => setOff(event.target.checked ? without(off, one.id) : [...off, one.id])} /><span><span data-no-translate="">{one.name}</span><i>{forceSaid(forceOf(world, [one], date).ships)}. {dueSaid(one, date)}</i></span></label>)}
    {him && <label className="oh-space-tick"><input type="checkbox" checked={lead} disabled={said.busy} onChange={(event) => setLeads(event.target.checked)} /><span>You, in your own ship<i>{ship.name}. {dueSaid(him, date)}</i></span></label>}
    {!fleets.length && <><p>{by ? "No warship of yours can be there in time." : "You have no warships free to go."}</p>{onYard && !fleetsOf(world).some(({ ships }) => isArmed(ships)) && <button type="button" className="oh-win-quiet" onClick={onYard}>{knows(world, "Cruisers", date) ? "Build a Cruiser" : "Research Cruisers"}</button>}</>}
    {goes.length > 0 ? <p className="oh-who-odds">{`${oddsSaid(ours, foe)}.`}{lead ? " And you fly with them, which counts for more." : worthOf(ours) < worthOf(foe) * 0.9 ? " They would lose without you." : ""}</p> : lead ? <p className="oh-who-odds">You go alone.</p> : null}
    {/* (No order is needed for those who stand at their base: bands.js, foughtBySum.) */}
    {kind === "base" && !lead && fleets.some(({ here }) => here) && <p>Those who are there attack as soon as time goes on.</p>}
    {(fleets.length > 0 || him) && moves && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => onGo(goes.map(({ id }) => id), lead)}>{lead ? goes.length ? `Lead them, there on ${daySaid(last)}` : `Go yourself, there on ${daySaid(last)}` : goes.length === 1 ? "Send it" : "Send them"}</button>}
  </div>;
}

/** Pirates are making for a road that nobody guards: his answer (Choices.jsx). */
export function Raid({ one, world, player, when, said, answer }) {
  const foe = foeOf(world, one.band, "raid", when.date), there = whoCouldGo(world, player, one.about, one.by, when.date).fleets.filter(({ here }) => here);
  return <>
    <h3>Pirates are making for <span data-no-translate="">{one.where}</span></h3>
    <p>{forceSaid(foe.ships)}, at <span data-no-translate="">{one.name}</span> on <span data-no-translate="">{daySaid(one.by)}</span>. Whoever is there before that day meets them. If you go yourself, you can fight them any day until then.</p>
    <WhoGoes {...{ world, player, when, said }} star={one.about} by={one.by} band={one.band} kind="raid" onGo={(ids, lead) => answer(`${lead ? "lead" : "send"}:${ids.join(",")}`)} />
    {there.length > 0 && <button type="button" className="oh-space-go" disabled={said.busy} onClick={() => answer(`send:${there.map(({ id }) => id).join(",")}`)}>Let those who are there meet them</button>}
    <button type="button" className="oh-win-row oh-space-find" disabled={said.busy} onClick={() => answer("leave")}><span>Leave it</span><em>They take the load of that month. Never a ship, and nobody is hurt</em></button>
  </>;
}

/** At their base: who goes there, or that he is there himself and has only to fight. */
export function AtTheirBase({ world, player, when, said, go, onTree, star, band }) {
  if (hisAt(world, star, when.date)) return <p>You are there in your own ship, or on your way. Whatever warships of yours are there wait for you: take the controls, and fight.</p>;
  return <WhoGoes {...{ world, player, when, said, star, band }} kind="base" onYard={() => (knows(world, "Cruisers", when.date) ? go({ page: "fleets", pick: "yard:cruiser" }) : onTree("Cruisers"))} onGo={(fleets, lead) => void said.write((was) => withSent(was, player, { star, fleets, lead }, when))} />;
}

const LAST = 5;
// (A people of the sky he flew with: "the Liss".)
const sideIn = (party) => (POWERS[partyRead(party)?.id]?.name || "another people").replace(/^The/, "the");
/** What came of the last fight at a star, and what it brought in all. `near`: on the small card, where it is news for a month; under More it stays. */
export function LastFight({ world, date, star, near = false }) {
  const one = lastFoughtAt(world, star, date); if (!one || (near && diffGameDays(one.on, date) > NEWS_DAYS)) return null;
  return <article className="oh-last-fight"><small>What happened here</small><p className="oh-space-under" data-no-translate="">{daySaid(one.on)}</p><p>{one.says}.</p>{one.brought > 0 && <p>It brought you {creditSaid(one.brought)} in all.</p>}</article>;
}

/** The last battles, on the page of his fleets. */
export function LastBattles({ world }) {
  const [all, setAll] = useState(false), rows = battlesOf(world); if (!rows.length) return null;
  return <article className="oh-battles">
    <small>Battles</small>
    {(all ? rows : rows.slice(0, LAST)).map((one) => { const foes = one.sides.at(-1), mine = one.sides.filter(({ party }) => party === YOU), lost = (one.downed || []).filter(({ party }) => party === YOU), won = one.won === YOU; return <div key={one.id} data-won={won ? "" : undefined}>
      <b>{won ? "Won" : "Lost"} at <span data-no-translate="">{starSaid(one.at.star)}</span></b><em data-no-translate="">{daySaid(one.on)}</em>
      <i><span data-no-translate="">{[...(one.flew ? ["You"] : []), ...mine.filter(({ fleet }) => fleet).map(({ name }) => name)].join(" and ")}</span>{one.beside ? ` beside ${sideIn(one.beside)}` : ""} against {forceSaid(foes.ships)}.{lost.length > 0 ? ` ${forceSaid(Object.fromEntries(lost.map(({ ship, many }) => [ship, many])))} dropped out.` : ""}{broughtBy(one) ? ` It brought you ${creditSaid(broughtBy(one))}${one.stores ? " in all, with what was in their stores" : ""}.` : ""}{one.share ? `${shareSaid(one.share).slice(1)}.` : ""}</i>
    </div>; })}
    {rows.length > LAST && <button type="button" className="oh-win-quiet" onClick={() => setAll(!all)}>{all ? "Show only the last ones" : "Show all of them"}</button>}
  </article>;
}
