/*! Open Historia — path orders. AGPL-3.0-or-later (see LICENSE). */
import React, { useState } from "react";
import { availableSponsors, candidates, officers } from "../../runtime/pathChapters.js";
import { getRuntimeSlice } from "../../runtime/runtimeStore.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";
import { commanders, commandOf, activeRivals, agentsOf, pathsOf, issuePath, revisePath } from "../../runtime/pathOrders.js";

const row = { display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" };
const control = { background: "#16282b", color: "#ecf6f3", padding: 8, border: "1px solid #496166", borderRadius: 7, maxWidth: "100%", minWidth: 0 };
const selectWorld = w => w;
const selectDate = g => g?.gameDate;

export function Orders({ kind, title, agents, tasks, children, details, scope, hint }) {
  const world = useRuntimeState("world", selectWorld);
  const date = useRuntimeState("game", selectDate);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (!world || !date || inSharedGame()) return null;
  const people = agents(world, date);
  const paths = pathsOf(world);
  const orders = paths.orders.filter(o => o.kind === kind && (!scope || o.scope === scope));
  const write = async change => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      await mutateWorldState(current => {
        assertNoTurnRunning();
        if (getRuntimeSlice("game", selectDate) !== date) throw Error("The date changed. Review this order.");
        const after = change(current);
        return after === current ? current : withRecordChange(current, after, { source: "You (Path orders)", date });
      });
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  const send = e => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const fields = { ...Object.fromEntries(form), volunteers: form.getAll("volunteers") };
    const id = globalThis.crypto?.randomUUID?.() || "path-" + Date.now() + "-" + Math.random().toString(36).slice(2);
    write(w => issuePath(w, { ...fields, kind, scope, id }, date));
  };
  return <section style={{ padding: 12, margin: "12px 0", border: "1px solid #476360", borderRadius: 12, color: "#ddeae9", fontSize: 13, lineHeight: 1.55, overflowWrap: "anywhere" }}>
    <strong style={{ color: "#82e6d5", fontSize: 15 }}>{title}</strong>
    <div style={{ margin: "6px 0 10px" }}>{hint}</div>
    {details?.(world)}
    {!people.length && <div role="status">{kind === "network" ? "No eligible ally yet. Check Circle for an active adult with a recorded birth year and an agreement." : "Add a member to appoint an officer."}</div>}
    {people.length > 0 && <form onSubmit={send} style={row}>
      <select style={control} name="agent" aria-label="Delegate">{people.map(p => <option key={p.id} value={p.id}>{p.name} · {p.role}</option>)}</select>
      <select style={control} name="task" aria-label="Assignment">{tasks.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select>
      {children(world, date, control)}
      <button style={control} disabled={busy}>Give order</button>
    </form>}
    {error && <div role="alert" style={{ color: "#fca5a5" }}>{error}</div>}
    {orders.reverse().map(o => <div key={o.id} style={{ ...row, borderTop: "1px solid #425054", marginTop: 10, paddingTop: 8 }}>
      <span data-no-translate="">{o.name} · {o.target}</span>
      <span>{tasks.find(t => t[0] === o.task)?.[1]} · {o.status} · {o.status === "active" ? o.due : o.ended}</span>
      {o.rivalName && <span>Challenge · {o.rivalName}</span>}
      {o.history?.length > 0 && <details style={{ width: "100%" }}>
        <summary>Recent meetings</summary>
        {o.history.map(h => <div key={h.date}>{h.date} · {h.progress} points
          {h.supported && " · Backed"} {h.joined.length > 0 && " · Joined " + h.joined.join(", ")}
          {h.promoted.length > 0 && " · Promoted " + h.promoted.join(", ")}</div>)}
      </details>}
      {o.result && <span>{o.result}</span>}
      {(o.status === "active" || commandOf(world).posts.some(p => p.id === o.id)) && <button type="button" style={control} disabled={busy} onClick={() => write(w => revisePath(w, o.id, date))}>Recall</button>}
      {kind === "network" && people.filter(p => p.id !== o.agent).map(p => <button type="button" key={p.id} style={control}
        disabled={busy || o.informed.includes(p.id)} onClick={() => write(w => revisePath(w, o.id, date, p.id))}>
        {o.informed.includes(p.id) ? "Informed" : "Brief"} · {p.name}</button>)}
    </div>)}
  </section>;
}

export function Network() {
  return <Orders kind="network" title="Confidential network" agents={(w,d) => agentsOf(w,d,"architect")}
    hint="Choose a returned Architect, a secret agent with a deal or a close, loyal adult ally. Only your delegate and those you brief know the order."
    tasks={[["access","Open a channel"],["audience","Arrange a private audience"],["backing","Secure backing"]]}
    details={w => pathsOf(w).access.map(a => <p key={JSON.stringify([a.agent,a.target])}>
      {pathsOf(w).orders.find(o => o.agent === a.agent)?.name} · {a.target} · Trust {a.trust} · Audiences {a.audiences} · Endorsements {a.backing}
    </p>)}>
    {(_w,_d,style) => <input style={style} name="target" placeholder="Office or organisation" aria-label="Office or organisation" maxLength={100} required />}
  </Orders>;
}

export function Command() {
  return <Orders kind="command" title="Protection detail" agents={commanders}
    hint="Escort once or leave protection in place. To secure a holding, select it below. Choose a rival only if you want them confronted. A returned Warlord, an existing post or your active Bubble shield starts at strength 5. Other details start at 1."
    tasks={[["escort","Escort"],["guard","Stand guard"],["secure","Secure a holding"]]}
    details={world => {
      const c = commandOf(world);
      return <div style={{ marginBottom: 10 }}>
        Authority {c.authority} · Escorts {c.escorts} · Rivals deterred {c.deterred}
        <div>At 3 strength routine rivals stand down. At 5 even an active feud can end. Authority adds to your strength.</div>
        {c.posts.map(p => <div key={p.id}>{p.name} · Guarding {p.target} since {p.since}</div>)}
      </div>;
    }}>
    {(w,_d,style) => <>
      <input name="target" style={style} placeholder="Person or place" aria-label="Person or place" maxLength={100} />
      <select name="turf" style={style} aria-label="Holding"><option value="">Select holding</option>
        {w.character?.turf?.filter(t => t.status !== "lost").map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
      <select name="rival" style={style} aria-label="Rival"><option value="">Protection only</option>
        {activeRivals(w).map(r => <option key={r.id} value={r.id}>{r.name} · {r.status}</option>)}</select>
    </>}
  </Orders>;
}

export function Chapter({ scope }) {
  return <Orders kind="chapter" scope={scope} title="Chapter duties" agents={w => officers(w,scope)}
    hint="Appoint a member or the returned Paragon. Gatherings welcome volunteers, mentoring raises devotion and trains officers, and service triples progress. Shared interests add progress. Each 25 points lets another volunteer join per gathering."
    tasks={[["gather","Hold a gathering"],["mentor","Mentor members"],["service","Community service"]]}>
    {(w,date,style) => <>
      <input name="target" style={style} required maxLength={100} placeholder="Shared goal" aria-label="Shared goal" />
      <select name="cadence" style={style} aria-label="Repeat"><option value="0">Once</option><option value="7">Weekly</option><option value="30">Every 30 days</option></select>
      {availableSponsors(w).length > 0 && <select name="sponsor" style={style} aria-label="Confidential endorsement">
        <option value="">No endorsement</option>
        {availableSponsors(w).map(a => <option key={a.id} value={a.id}>{a.target} · +5 at first meeting</option>)}
      </select>}
      <details style={{ width: "100%" }}><summary>Record volunteers for gatherings</summary>
        <div>Only select adult contacts who have agreed to join. Warm and close contacts with a recorded age appear here.</div>
        {candidates(w,scope,date).map(p => <label key={p.id} style={{ display: "block" }}>
          <input type="checkbox" name="volunteers" value={p.id} /> {p.name} · {p.role}</label>)}
      </details>
    </>}
  </Orders>;
}
