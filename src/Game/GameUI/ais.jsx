/*! Open Historia — his AIs, on the Workshop tab © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a system that allows us to build AI's that we can put to work" (HazePURPLEx, 2026-12-18): each AI he builds, what it
// runs on, and its one job; one running a venture makes it grow as if worked on every day (runtime/ais.js).
import React from "react";
import { AI_JOBS, AI_PERMISSIONS, AI_POWER, AI_SPECIALTIES, AI_TIERS, SPECIALTY_ROLE, TIER_RATING, aisAtWork, aisOf, withAi, withNewAi, withoutAi } from "../../runtime/ais.js";
import { normalizeVentures } from "../../runtime/ventures.js";
import { researchForecast } from "../../runtime/capabilities.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";

// What each permission lets it do, in his words.
const PERMISSION_LABEL = { research: "Research", manage: "Run things", trade: "Trade", hire: "Hire", spend: "Spend" };
const selectScience = (world) => world?.science ?? null;
const selectPerson = (world) => world?.person ?? null;
const selectGame = (game) => game ?? null;

const soft = { fontSize: "0.8rem", color: "#9ca3af" };
const card = { border: "1px solid #2a2f3a", borderRadius: 12, padding: "0.7rem", background: "#12151c", marginBottom: "0.6rem", display: "grid", gap: "0.45rem" };
const field = { background: "#0d1017", border: "1px solid #2a2f3a", borderRadius: 8, color: "#e5e7eb", padding: "0.35rem 0.5rem", fontSize: "0.8rem", minWidth: 0 };
const pill = { border: "1px solid #374151", background: "#1b1f29", color: "#e5e7eb", borderRadius: 8, padding: "0.35rem 0.7rem", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" };
const row = { display: "flex", flexWrap: "wrap", gap: "0.45rem", alignItems: "center" };

const AiCard = ({ ai, working, builds, ventures, companies = [], locked, busy, write }) => {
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
          <select aria-label="Tier" value={ai.tier} disabled={off} style={field} onChange={(event) => { const value = event.target.value; write((c) => withAi(c, ai.id, { tier: value })); }}>
            {AI_TIERS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label style={{ ...soft, ...row }}>How many
          <input aria-label="How many" type="number" min="1" value={ai.count} disabled={off} style={{ ...field, width: 90 }} onChange={(event) => { const value = event.target.value; write((c) => withAi(c, ai.id, { count: value })); }} />
        </label>
        <span data-no-translate style={{ ...soft, color: working < ai.count ? "#fca5a5" : "#86efac" }}>{working < ai.count ? `${working.toLocaleString("en-GB")} at work, ${(ai.count - working).toLocaleString("en-GB")} idle: build more above them` : `All at work · power ${(working * AI_POWER[ai.tier]).toLocaleString("en-GB")}`}</span>
      </div>
      <div style={row}>
        <label style={{ ...soft, ...row }}>Job
          <select aria-label="Job" value={ai.job.kind} disabled={off} style={field} onChange={(event) => { const value = event.target.value; write((c) => withAi(c, ai.id, { job: { kind: value } })); }}>
            {AI_JOBS.map(([kind, label]) => <option key={kind || "none"} value={kind}>{label}</option>)}
          </select>
        </label>
        {ai.job.kind === "venture" ? (
          <select aria-label="Which venture" value={ai.job.venture} disabled={off} style={field} onChange={(event) => { const value = event.target.value; write((c) => withAi(c, ai.id, { job: { venture: value } })); }}>
            <option value="">Pick one</option>
            {ventures.map((venture) => <option key={venture.id || venture.name} value={venture.name}>{venture.name}</option>)}
          </select>
        ) : null}
        {ai.job.kind === "company" ? (
          <select aria-label="Which company" value={ai.job.company || ""} disabled={off} style={field} onChange={(event) => { const value = event.target.value; write((c) => withAi(c, ai.id, { job: { company: value } })); }}>
            <option value="">Pick one</option>
            {companies.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        ) : null}
      </div>
      <div style={row}>
        <label style={{ ...soft, ...row }}>Specialty
          <select aria-label="Specialty" value={ai.specialty} disabled={off} style={field} onChange={(event) => { const value = event.target.value; write((c) => withAi(c, ai.id, { specialty: value })); }}>
            {AI_SPECIALTIES.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        {AI_PERMISSIONS.map((key) => (
          <label key={key} style={{ ...soft, ...row, gap: "0.2rem" }}>
            <input type="checkbox" aria-label={`May ${PERMISSION_LABEL[key].toLowerCase()}`} checked={ai.permissions[key] !== false} disabled={off} onChange={(event) => { const value = event.target.checked; write((c) => withAi(c, ai.id, { permissions: { ...ai.permissions, [key]: value } })); }} />
            {PERMISSION_LABEL[key]}
          </label>
        ))}
        <button type="button" disabled={off} style={pill} onClick={() => write((c) => withAi(c, ai.id, { paused: !ai.paused }))}>{ai.paused ? "Resume" : "Pause"}</button>
      </div>
      {ai.paused ? <div style={{ ...soft, color: "#fca5a5" }}>Paused: it does nothing, and the work handed to it waits, until you resume it.</div> : null}
      {SPECIALTY_ROLE[ai.specialty] && (ai.job.kind === "company" || ai.job.kind === "everything") ? <div style={soft}>{`Works as the company's ${SPECIALTY_ROLE[ai.specialty].toUpperCase()} at a rating of ${TIER_RATING[ai.tier]} (the best person is 5), paid nothing.`}</div> : null}
      {ai.job.kind ? (
        <input aria-label="What it does in the job" placeholder={ai.job.kind === "company" ? "Its role (optional): CEO, director, support…" : "What it does in the job (optional)"} value={what} disabled={off} style={field}
          onChange={(event) => setWhat(event.target.value)} onBlur={() => { if (what !== ai.job.what) write((c) => withAi(c, ai.id, { job: { what } })); }} />
      ) : null}
      {ai.job.kind === "venture" && ai.job.venture ? <div style={soft}>{ai.tier === "core" ? "Grows it up to 5 times as fast, takes its quality to 100 and covers its staff." : ai.tier === "advanced" ? "Grows it up to 3 times as fast, takes its quality up to 95 and covers its staff." : "Grows it twice as fast and covers its staff."}</div> : null}
      {ai.job.kind === "everything" ? <div style={soft}>Runs every venture and company you have, like JAX: each grows faster, and Advanced or Core raise their quality too.</div> : null}
      {ai.job.kind === "company" && ai.job.company ? <div style={soft}>Runs the whole company: every venture it owns grows faster, and Advanced or Core raise their quality too.</div> : null}
      {ai.job.kind === "trading" ? <div style={soft}>Earns money at every time skip, more the more power is at work.</div> : null}
      {ai.memory?.length ? <div data-no-translate style={soft}>{ai.memory.slice(-3).map((entry) => `${entry.date}: ${entry.text}`).join(" · ")}</div> : null}
    </div>
  );
};

// His research under way, as an ordinary lab would do it and as his AIs and his foresight do it.
const ResearchForecast = ({ sheet }) => {
  const science = useRuntimeState("world", selectScience);
  const person = useRuntimeState("world", selectPerson);
  const game = useRuntimeState("game", selectGame);
  const today = String(game?.gameDate || "");
  const rows = React.useMemo(() => (today ? researchForecast({ science, person, character: sheet }, String(game?.country || ""), today) : []), [science, person, sheet, today, game?.country]);
  const faster = rows.filter((one) => one.boosted.days !== null && one.ordinary.days !== null && one.boosted.days < one.ordinary.days);
  if (!faster.length) return null;
  return (
    <div style={{ ...card, marginTop: "0.6rem" }}>
      <strong style={{ fontSize: "0.85rem" }}>What your AIs do for your research</strong>
      {faster.map((one) => (
        <div key={one.tech} data-no-translate style={soft}>{`${one.tech}: done ${one.boosted.date} instead of ${one.ordinary.date}${one.skip ? `, ${Math.round(one.skip)}% already understood` : ""}.`}</div>
      ))}
    </div>
  );
};

export const AisPanel = ({ sheet, ventures, locked = false, busy = false, write }) => {
  const ais = aisOf(sheet);
  const working = aisAtWork(sheet);
  const builds = (sheet.builds || []).filter((build) => build.status === "ready");
  const going = normalizeVentures(ventures).ventures.filter((venture) => venture.stage !== "closed");
  const [name, setName] = React.useState("");
  const [good, setGood] = React.useState("");
  const add = () => { if (!name.trim()) return; write((c) => withNewAi(c, { name, good })); setName(""); setGood(""); };
  return (
    <section aria-label="Your AIs" style={{ marginTop: "1rem" }}>
      <h3 style={{ margin: "0 0 0.3rem", fontSize: "0.8rem", letterSpacing: "0.08em", textTransform: "uppercase", color: "#9ca3af" }}>Your AIs</h3>
      <div style={{ ...soft, marginBottom: "0.5rem" }}>AIs you build from what you know, no machine needed. Minor: a decent computer model. Medium: a person. Advanced: a superintelligence. Core: JAX. A Medium runs up to 20 Minor, an Advanced up to 5 Medium, a Core up to 5 Advanced; without enough above them, the rest sit idle. Give each line a job.</div>
      <div style={{ ...row, marginBottom: "0.6rem" }}>
        <input aria-label="AI name" placeholder="Name it" value={name} disabled={locked || busy} style={{ ...field, flex: "1 1 120px" }} onChange={(event) => setName(event.target.value)} />
        <input aria-label="What it is good at" placeholder="What it is good at" value={good} disabled={locked || busy} style={{ ...field, flex: "2 1 200px" }} onChange={(event) => setGood(event.target.value)} />
        <button type="button" disabled={locked || busy || !name.trim()} style={pill} onClick={add}>Build it</button>
      </div>
      {ais.length ? ais.map((ai) => <AiCard key={`${ai.id}-${ai.job.what}`} ai={ai} working={working[ai.id] || 0} companies={(sheet.businesses || []).filter((b) => !["closed", "sold"].includes(b.status)).map((b) => b.name)} builds={builds} ventures={going} locked={locked} busy={busy} write={write} />) : <div style={soft}>No AIs yet.</div>}
      <ResearchForecast sheet={sheet} />
    </section>
  );
};
