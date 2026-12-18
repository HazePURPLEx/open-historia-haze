/*! Open Historia — his AIs, on the Workshop tab © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a system that allows us to build AI's that we can put to work" (HazePURPLEx, 2026-12-18): each AI he builds, what it
// runs on, and its one job; one running a venture makes it grow as if worked on every day (runtime/ais.js).
import React from "react";
import { AI_JOBS, AI_TIERS, aisOf, withAi, withNewAi, withoutAi } from "../../runtime/ais.js";
import { normalizeVentures } from "../../runtime/ventures.js";

const soft = { fontSize: "0.8rem", color: "#9ca3af" };
const card = { border: "1px solid #2a2f3a", borderRadius: 12, padding: "0.7rem", background: "#12151c", marginBottom: "0.6rem", display: "grid", gap: "0.45rem" };
const field = { background: "#0d1017", border: "1px solid #2a2f3a", borderRadius: 8, color: "#e5e7eb", padding: "0.35rem 0.5rem", fontSize: "0.8rem", minWidth: 0 };
const pill = { border: "1px solid #374151", background: "#1b1f29", color: "#e5e7eb", borderRadius: 8, padding: "0.35rem 0.7rem", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" };
const row = { display: "flex", flexWrap: "wrap", gap: "0.45rem", alignItems: "center" };

const AiCard = ({ ai, builds, ventures, locked, busy, write }) => {
  const [what, setWhat] = React.useState(ai.job.what);
  const off = locked || busy;
  return (
    <div style={card}>
      <div style={row}>
        <strong data-no-translate style={{ color: "#7dd3fc", fontSize: "0.95rem" }}>{ai.name}</strong>
        {ai.good ? <span data-no-translate style={soft}>{ai.good}</span> : null}
        <span style={{ flex: 1 }} />
        <button type="button" disabled={off} style={pill} onClick={() => write((c) => withoutAi(c, ai.id))}>Remove</button>
      </div>
      <div style={row}>
        <label style={{ ...soft, ...row }}>Tier
          <select aria-label="Tier" value={ai.tier} disabled={off} style={field} onChange={(event) => write((c) => withAi(c, ai.id, { tier: event.target.value }))}>
            {AI_TIERS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label style={{ ...soft, ...row }}>Agents under it
          <input aria-label="Agents under it" type="number" min="0" value={ai.agents} disabled={off} style={{ ...field, width: 90 }} onChange={(event) => write((c) => withAi(c, ai.id, { agents: event.target.value }))} />
        </label>
      </div>
      <div style={row}>
        <label style={{ ...soft, ...row }}>Runs on
          <select aria-label="Runs on" value={ai.on} disabled={off} style={field} onChange={(event) => write((c) => withAi(c, ai.id, { on: event.target.value }))}>
            <option value="">Nothing built yet</option>
            {builds.map((build) => <option key={build.id || build.name} value={build.name}>{build.name}</option>)}
          </select>
        </label>
        <label style={{ ...soft, ...row }}>Job
          <select aria-label="Job" value={ai.job.kind} disabled={off} style={field} onChange={(event) => write((c) => withAi(c, ai.id, { job: { kind: event.target.value } }))}>
            {AI_JOBS.map(([kind, label]) => <option key={kind || "none"} value={kind}>{label}</option>)}
          </select>
        </label>
        {ai.job.kind === "venture" ? (
          <select aria-label="Which venture" value={ai.job.venture} disabled={off} style={field} onChange={(event) => write((c) => withAi(c, ai.id, { job: { venture: event.target.value } }))}>
            <option value="">Pick one</option>
            {ventures.map((venture) => <option key={venture.id || venture.name} value={venture.name}>{venture.name}</option>)}
          </select>
        ) : null}
      </div>
      {ai.job.kind ? (
        <input aria-label="What it does in the job" placeholder="What it does in the job (optional)" value={what} disabled={off} style={field}
          onChange={(event) => setWhat(event.target.value)} onBlur={() => { if (what !== ai.job.what) write((c) => withAi(c, ai.id, { job: { what } })); }} />
      ) : null}
      {ai.job.kind === "venture" && ai.job.venture ? <div style={soft}>Works on it every day: it grows as fast as work can make it.</div> : null}
    </div>
  );
};

export const AisPanel = ({ sheet, ventures, locked = false, busy = false, write }) => {
  const ais = aisOf(sheet);
  const builds = (sheet.builds || []).filter((build) => build.status === "ready");
  const going = normalizeVentures(ventures).ventures.filter((venture) => venture.stage !== "closed");
  const [name, setName] = React.useState("");
  const [good, setGood] = React.useState("");
  const add = () => { if (!name.trim()) return; write((c) => withNewAi(c, { name, good })); setName(""); setGood(""); };
  return (
    <section aria-label="Your AIs" style={{ marginTop: "1rem" }}>
      <h3 style={{ margin: "0 0 0.3rem", fontSize: "0.8rem", letterSpacing: "0.08em", textTransform: "uppercase", color: "#9ca3af" }}>Your AIs</h3>
      <div style={{ ...soft, marginBottom: "0.5rem" }}>AIs you build and put to work. Give each one a job: one running a venture makes it grow as if you worked on it every day. The story knows what each one does.</div>
      <div style={{ ...row, marginBottom: "0.6rem" }}>
        <input aria-label="AI name" placeholder="Name it" value={name} disabled={locked || busy} style={{ ...field, flex: "1 1 120px" }} onChange={(event) => setName(event.target.value)} />
        <input aria-label="What it is good at" placeholder="What it is good at" value={good} disabled={locked || busy} style={{ ...field, flex: "2 1 200px" }} onChange={(event) => setGood(event.target.value)} />
        <button type="button" disabled={locked || busy || !name.trim()} style={pill} onClick={add}>Build it</button>
      </div>
      {ais.length ? ais.map((ai) => <AiCard key={`${ai.id}-${ai.job.what}`} ai={ai} builds={builds} ventures={going} locked={locked} busy={busy} write={write} />) : <div style={soft}>No AIs yet.</div>}
    </section>
  );
};
