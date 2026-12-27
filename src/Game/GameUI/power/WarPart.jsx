/*! Open Historia — his part in a war, on its card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he has put into a war and what he can tell one today (runtime/hisPart.js; docs/integration/war-rework/plan.md, "What an order
// from you does"). He gives orders and never plays it: each is a line of his own, the same his Advisor would write for him, with its
// Undo in the history of changes, and the war decides how it goes in the next time skip.
import React, { useMemo, useState } from "react";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { normalizeFormations } from "../../../runtime/formations.js";
import { forcesOf, saysIn, whoGoes, withWarOrder } from "../../../runtime/hisPart.js";
import { withThe } from "../../../runtime/hisOffice.js";
import { withRecordChange } from "../../../runtime/recordChanges.js";
import { fromAbove, isOwn, sideIn } from "../../../runtime/wars.js";
import { assertNoTurnRunning } from "../../AI/simulationStatus.js";
import { FormationsAtWar } from "./Formations.jsx";

const ORDERS = [["attack", "Attack"], ["hold", "Hold"], ["leave", "Go home"], ["talk", "Ask for peace"]];
const WHY = { yours: "It's your army.", leads: "You lead it.", his: "Its leader is yours.", grip: "They do what you ask there.", owes: "Its leader owes you one. This spends it." };

export function WarPart({ world, war, date, player, beats, round, home, names, onAsk }) {
  const [open, setOpen] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const forces = useMemo(() => forcesOf(world, { date }).filter((one) => one.free > 0), [world, date]);
  const [side, setSide] = useState((war.own ? war.leads[0] : war.leads[1]) || war.leads[0] || ""), [name, setName] = useState(""), [count, setCount] = useState("");
  const together = useMemo(() => normalizeFormations(world?.hisFormations).filter((one) => whoGoes(world, { name: one.name }, date).length > 0), [world, date]);
  const formation = together.find((one) => one.name === name) || null, chosen = formation ? null : forces.find((one) => one.name === name) || forces[0];
  const [first, second] = war.leads, own = isOwn(war, 0);
  // Whose army would do as he says: the two that lead it, and his own country, in it or not.
  const armies = useMemo(() => [...new Set([first, second, home].filter(Boolean))].filter((country) => !own || country !== second).map((country) => ({ country, leads: country === first || country === second, inIt: sideIn((world?.wars || []).find((one) => one.id === war.id), country) >= 0, ...saysIn(world, country, { date, beats, player }) })), [world, war.id, first, second, own, home, date, beats, player]);
  // His fleets over either side of it: told what to do on the Space screen, and never moved from here.
  const fleets = useMemo(() => fromAbove(world, (world?.wars || []).find((one) => one.id === war.id) || {}, date), [world, war.id, date]);
  const say = async (row) => {
    setBusy(true); setError("");
    try {
      assertNoTurnRunning();
      let problem = "";
      await mutateWorldState((now) => {
        const done = withWarOrder(now, { war: war.id, ...row }, { date, player, beats });
        problem = done.problem || "";
        return done.world === now ? now : withRecordChange(now, done.world, { source: "You (Wars)", date, round, player });
      });
      if (problem) setError(problem); else setOpen("");
    } catch (caught) { setError(String(caught?.message || caught)); } finally { setBusy(false); }
  };
  const listening = armies.filter((one) => one.how), deaf = armies.filter((one) => !one.how);
  return <div className="oh-war-part">
    <small>Your part</small>
    {war.yours.map((one, at) => <div className="pol-line" key={at}>
      <span><b data-no-translate>{one.order ? names(one.country) : one.text}</b><em data-no-translate>{one.order ? `${one.text}, from the next day` : own && one.country === first ? (one.coming ? "on the way" : "in it") + (one.coming ? "" : `, since ${formatGameDateReadable(one.since, "D MMM")}`) : `${one.word === "on the way" ? "for" : "beside"} ${names(one.country)}${one.coming ? "" : `, since ${formatGameDateReadable(one.since, "D MMM")}`}`}</em></span>
      <b>{one.force ? <button type="button" className="oh-win-quiet" disabled={busy} onClick={() => void say({ do: "home", name: one.force.name })}>Bring them home</button> : null}{one.word && <span className="oh-win-badge">{one.word}</span>}</b>
    </div>)}
    {fleets.map((one) => <div className="pol-line" key={`${one.force.id}:${one.side}`}><span><b data-no-translate>{one.what}</b><em>{war.told ? "Over it now. Write an Action to say what it does here." : <>{one.guards ? "Guards from above" : "Fights from above"}{", worth "}{Math.round(one.thousands * 1000).toLocaleString("en-GB")}{" soldiers"}</>}</em></span></div>)}
    {!war.yours.length && !fleets.length && <p>{war.told ? "Nothing yet. Send help, and the story says what comes of it." : "Nothing yet. You give orders and send help; the war decides how it goes."}</p>}
    <FormationsAtWar world={world} yours={war.yours} busy={busy} onSay={(row) => void say(row)} />
    <div className="oh-person-press">
      <button type="button" aria-expanded={open === "send"} onClick={() => setOpen(open === "send" ? "" : "send")}>Send help</button>
      {!war.told && <button type="button" aria-expanded={open === "tell"} onClick={() => setOpen(open === "tell" ? "" : "tell")}>Tell an army</button>}
    </div>
    {open === "send" && <div className="oh-war-form">
      <div className="oh-win-top" role="group" aria-label="Whose side">{war.leads.map((country) => <button type="button" key={country} aria-pressed={country === side} onClick={() => setSide(country)} data-no-translate>{names(country)}</button>)}</div>
      {chosen || formation ? <form onSubmit={(event) => { event.preventDefault(); void say(formation ? { do: "send", country: side, name: formation.name } : { do: "send", country: side, name: chosen.name, count: count || String(chosen.free) }); }}>
        <select aria-label="Who goes" value={(formation || chosen).name} onChange={(event) => { setName(event.target.value); setCount(""); }}>{together.map((one) => <option key={one.id} value={one.name}>{one.name}</option>)}{forces.map((one) => <option key={one.id} value={one.name}>{one.name} ({one.free.toLocaleString("en-GB")})</option>)}</select>
        {chosen?.free > 1 && <input aria-label="How many" inputMode="numeric" value={count} placeholder={String(chosen.free)} onChange={(event) => setCount(event.target.value.replace(/\D/g, ""))} />}
        <button type="submit" disabled={busy}>Send them</button>
      </form> : <p>You have nobody of your own to send yet. Robots come from your Workshop, guards from a security firm, and you can design a unit of your own.</p>}
      <button type="button" className="oh-win-quiet" onClick={() => onAsk(`I send help to ${names(side)} in ${war.title}: `)}>Send money, arms, food or people instead</button>
    </div>}
    {open === "tell" && <div className="oh-war-form">
      {listening.map((one) => <div className="oh-war-army" key={one.country}>
        <p><b data-no-translate>{names(one.country)}</b> <span>{WHY[one.how]}</span></p>
        <div className="oh-person-press">{one.inIt ? ORDERS.filter(([key]) => one.leads || key !== "talk").map(([key, label]) => <button type="button" key={key} disabled={busy} onClick={() => void say({ do: key, country: one.country, ...(key === "attack" ? { size: "large" } : {}) })}>{label}</button>)
          : (own ? [first] : war.leads).map((lead) => <button type="button" key={lead} disabled={busy} onClick={() => void say({ do: "join", country: one.country, beside: lead })}><span>Come in beside</span> <span data-no-translate>{names(lead)}</span></button>)}</div>
      </div>)}
      {deaf.map((one) => <p key={one.country}><span data-no-translate>{one.leader}</span> <span>doesn't do what you ask yet. Your say in</span> <span data-no-translate>{withThe(names(one.country))}</span>: {one.value} <span>of the 60 it takes, or do them a favour.</span></p>)}
    </div>}
    {error && <p role="alert" className="oh-war-error" data-no-translate>{error}</p>}
  </div>;
}
