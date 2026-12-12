/*! Open Historia — his affairs and the Shadow Ledger © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Household's Affairs tab (runtime/affairs.js): one card per affair, as the Inner Circle's people have, with how
// it stands and every dated change, the voice it answers to, her partner and what he knows, whom he keeps it from,
// where and how they meet, what she gives him, and the pregnancies and children it made, filed under it. Above them,
// the Architect's Shadow Ledger: the families his children are raised in and what those families reach.

import React, { useMemo, useState } from "react";
import { affairsOf, ageAt, shadowLedgerOf } from "../../runtime/affairs.js";
import { AFFAIR_STATUSES, AFFAIR_VOICES, ALLOWANCE_EVERY, PARTNER_KNOWS, withAffairStatus, withRecord } from "../../runtime/household.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";

const soft = { color: "rgba(255,255,255,0.55)", fontSize: "0.75rem", lineHeight: 1.45 };
const faint = { color: "rgba(255,255,255,0.4)" };
const card = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", marginBottom: "0.5rem", padding: "0.6rem 0.75rem" };
const ledgerCard = { background: "rgba(20,184,166,0.05)", border: "1px solid rgba(20,184,166,0.35)", borderRadius: "12px", marginBottom: "0.8rem", padding: "0.7rem 0.8rem" };
const field = { background: "rgba(0,0,0,0.35)", border: "1px solid rgba(255,255,255,0.14)", borderRadius: "8px", boxSizing: "border-box", color: "white", fontFamily: "inherit", fontSize: "0.8rem", padding: "0.4rem 0.55rem", width: "100%" };
const action = (tone = "plain") => ({
  background: "transparent", border: "none", color: tone === "danger" ? "#fca5a5" : tone === "go" ? "#5eead4" : "rgba(255,255,255,0.7)",
  cursor: "pointer", fontFamily: "inherit", fontSize: "0.72rem", fontWeight: 600, padding: "0.15rem 0.35rem",
});
const pill = (active = false) => ({
  background: active ? "var(--oh-ui-glass-active, rgba(59,130,246,0.16))" : "var(--oh-ui-glass-chip, rgba(255,255,255,0.05))",
  border: "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.12))", borderRadius: "999px", color: active ? "white" : "rgba(255,255,255,0.75)",
  cursor: "pointer", fontFamily: "inherit", fontSize: "0.72rem", fontWeight: 600, padding: "0.3rem 0.75rem", whiteSpace: "nowrap",
});
const STATUS_TONE = { ongoing: "#4ade80", paused: "#fbbf24", ended: "#9ca3af", "found out": "#f87171" };
const STATUS_LABEL = { ongoing: "Ongoing", paused: "Paused", ended: "Ended", "found out": "Found out" };
const VOICE_TONE = { warlord: "#f87171", architect: "#2dd4bf", paragon: "#93c5fd" };
const VOICE_LABEL = { warlord: "Warlord", architect: "Architect", paragon: "Paragon" };
const KNOWS_LABEL = { nothing: "knows nothing", suspects: "suspects", knows: "knows" };
const REACH_LABEL = { money: "Money", politics: "Politics", police: "Police", media: "Media", business: "Business", crime: "Crime" };

const Tag = ({ tone, children }) => (
  <span style={{ border: `1px solid ${tone}`, borderRadius: "999px", color: tone, fontSize: "0.62rem", fontWeight: 700, padding: "0.05rem 0.45rem", whiteSpace: "nowrap" }}>{children}</span>
);
const Line = ({ label, value }) => (value ? <div data-no-translate style={{ ...soft, marginTop: "0.15rem" }}><span style={faint}>{label}: </span>{value}</div> : null);

const ageText = (born, date) => {
  const age = ageAt(born, date);
  return age === null ? "" : age === 0 ? "under a year" : `${age}`;
};

const ChildRow = ({ child, date, fmt }) => (
  <div data-oh-affair-child="" style={{ borderLeft: "2px solid rgba(255,255,255,0.12)", marginTop: "0.25rem", paddingLeft: "0.5rem" }}>
    <div style={{ fontSize: "0.76rem", fontWeight: 700 }}><span data-no-translate>{child.name || "Not yet named"}</span>{child.born ? <span style={{ ...soft, fontWeight: 400 }}> · born <span data-no-translate>{child.born}</span>{ageText(child.born, date) ? <>, <span data-no-translate>{ageText(child.born, date)}</span></> : null}</span> : null}</div>
    <div data-no-translate style={soft}>{[child.raisedBy ? `raised by ${child.raisedBy}${child.secret ? " as his own" : ""}` : "", child.secret ? `suspicion ${child.suspicion}/100` : "", child.path ? `heading for ${child.path}` : ""].filter(Boolean).join(" · ")}</div>
  </div>
);

const AffairForm = ({ lover, identities, busy, onSave, onCancel }) => {
  const [values, setValues] = useState(() => ({ ...lover, allowanceEvery: lover.allowanceEvery || "month", reach: (lover.reach || []).join(", "), why: "" }));
  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const text = (key, label, wide = false) => (
    <label style={{ ...soft, display: "grid", gap: "0.15rem", gridColumn: wide ? "1 / -1" : "auto" }}>
      <span>{label}</span>
      <input value={values[key] ?? ""} onChange={(event) => set(key, event.target.value)} style={field} data-no-translate />
    </label>
  );
  const choice = (key, label, options) => (
    <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
      <span>{label}</span>
      <select value={values[key] ?? ""} onChange={(event) => set(key, event.target.value)} style={field}>
        {options.map(([value, shown]) => <option key={value} value={value}>{shown}</option>)}
      </select>
    </label>
  );
  return (
    <form onSubmit={(event) => { event.preventDefault(); onSave(values); }} style={{ ...card, display: "grid", gap: "0.4rem", gridTemplateColumns: "repeat(auto-fill, minmax(9.5rem, 1fr))" }}>
      {choice("status", "How it stands", AFFAIR_STATUSES.map((status) => [status, STATUS_LABEL[status]]))}
      {text("why", "Why it changed (if it did)")}
      {choice("voice", "The voice it answers to", [["", "None yet"], ...AFFAIR_VOICES.map((voice) => [voice, VOICE_LABEL[voice]])])}
      {text("cheatingOn", "Her partner")}
      {text("partnerRole", "Who he is")}
      {choice("partnerKnows", "What he knows", PARTNER_KNOWS.map((knows) => [knows, KNOWS_LABEL[knows]]))}
      {text("deceiving", "Kept from (his own women)")}
      {text("meets", "Where they meet")}
      {text("cover", "How they keep it quiet")}
      <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
        <span>She gives him</span>
        <input type="number" min={0} step="any" value={values.allowance ?? ""} onChange={(event) => set("allowance", event.target.value)} style={field} />
      </label>
      {choice("allowanceEvery", "Every", ALLOWANCE_EVERY.map((every) => [every, every]))}
      {choice("allowanceTo", "Paid into", [["", "His own Fortune"], ...identities.map((identity) => [identity.name, identity.name])])}
      {text("reach", "Her family reaches (money, politics, police…)", true)}
      {text("standing", "Where the family stands", true)}
      {text("notes", "Notes", true)}
      <div style={{ display: "flex", gap: "0.5rem", gridColumn: "1 / -1", justifyContent: "flex-end" }}>
        <button type="button" onClick={onCancel} style={pill(false)}>Cancel</button>
        <button type="submit" disabled={busy} style={pill(true)}>Save</button>
      </div>
    </form>
  );
};

const AffairCard = ({ affair, date, fmt, locked, busy, write, identities }) => {
  const { lover, pregnancies, children, times, lastNight, monthly } = affair;
  const [editing, setEditing] = useState(false);
  const [timeline, setTimeline] = useState(false);
  const move = (status) => write((h) => withAffairStatus(h, lover.id, status, { date }));
  if (editing) {
    return (
      <AffairForm lover={lover} identities={identities} busy={busy} onCancel={() => setEditing(false)} onSave={async ({ why, ...values }) => {
        const statusChanged = values.status !== lover.status;
        const ok = await write((h) => {
          const kept = withRecord(h, "lovers", { ...values, status: lover.status });
          return statusChanged ? withAffairStatus(kept, lover.id, values.status, { date, why }) : kept;
        });
        if (ok) setEditing(false);
      }} />
    );
  }
  return (
    <div style={card} data-oh-affair="">
      <div style={{ alignItems: "baseline", display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
        <span data-no-translate style={{ fontSize: "0.9rem", fontWeight: 700 }}>{lover.name}</span>
        <Tag tone={STATUS_TONE[lover.status]}>{STATUS_LABEL[lover.status]}</Tag>
        {lover.voice ? <Tag tone={VOICE_TONE[lover.voice]}>{VOICE_LABEL[lover.voice]}</Tag> : null}
      </div>
      <Line label="Her partner" value={lover.cheatingOn ? `${lover.cheatingOn}${lover.partnerRole ? `, ${lover.partnerRole}` : ""} (${KNOWS_LABEL[lover.partnerKnows]})` : ""} />
      <Line label="Kept from" value={lover.deceiving} />
      <Line label="They meet" value={lover.meets} />
      <Line label="Kept quiet by" value={lover.cover} />
      <Line label="Together" value={[lover.firstNight ? `since ${lover.firstNight}` : "", lastNight ? `last ${lastNight}` : "", times ? `${times} times` : ""].filter(Boolean).join(" · ")} />
      <Line label="She gives him" value={lover.allowance ? `${fmt(lover.allowance)} a ${lover.allowanceEvery}${lover.allowanceTo ? `, into ${lover.allowanceTo}'s account` : ""}${lover.status !== "ongoing" ? " (stopped while it is not ongoing)" : monthly ? ` (${fmt(monthly)} a month)` : ""}` : ""} />
      {pregnancies.map((pregnancy) => (
        <div key={pregnancy.id} style={{ color: "#f9a8d4", fontSize: "0.74rem", fontWeight: 700, marginTop: "0.3rem" }}>Pregnant by him{pregnancy.due ? <>, due <span data-no-translate>{pregnancy.due}</span></> : null}{pregnancy.raisedBy ? <>, to be raised by <span data-no-translate>{pregnancy.raisedBy}</span> as his own</> : null}</div>
      ))}
      {children.length > 0 && (
        <div style={{ marginTop: "0.35rem" }}>
          <div style={{ ...soft, fontWeight: 700 }}>His children with her</div>
          {children.map((child) => <ChildRow key={child.id} child={child} date={date} fmt={fmt} />)}
        </div>
      )}
      {lover.notes ? <div data-no-translate style={{ ...soft, marginTop: "0.2rem" }}>{lover.notes}</div> : null}
      {timeline && (
        <div style={{ marginTop: "0.35rem" }}>
          {lover.stages.length === 0 && <div style={soft}>No changes recorded yet.</div>}
          {[...lover.stages].reverse().map((stage, index) => (
            <div key={`${stage.date}${stage.status}${index}`} style={{ ...soft, display: "flex", gap: "0.5rem" }}>
              <span data-no-translate style={{ ...faint, minWidth: "4.8rem" }}>{stage.date || "—"}</span>
              <span style={{ color: STATUS_TONE[stage.status], fontWeight: 700, minWidth: "4.6rem" }}>{STATUS_LABEL[stage.status]}</span>
              <span data-no-translate style={{ flex: 1 }}>{stage.why}</span>
            </div>
          ))}
        </div>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.2rem", marginTop: "0.35rem" }}>
        <button type="button" style={action()} onClick={() => setTimeline((was) => !was)}>{timeline ? "Hide its story" : "Its story"}</button>
        {!locked && lover.status === "ongoing" && <button type="button" disabled={busy} style={action()} onClick={() => move("paused")}>Pause</button>}
        {!locked && lover.status !== "ongoing" && <button type="button" disabled={busy} style={action("go")} onClick={() => move("ongoing")}>Resume</button>}
        {!locked && (lover.status === "ongoing" || lover.status === "paused") && <button type="button" disabled={busy} style={action("danger")} onClick={() => move("ended")}>End it</button>}
        {!locked && <button type="button" style={action()} onClick={() => setEditing(true)}>Edit</button>}
      </div>
    </div>
  );
};

const ShadowLedger = ({ ledger, date, fmt }) => {
  if (!ledger.families.length) return null;
  const reach = Object.entries(ledger.reach);
  return (
    <div style={ledgerCard} data-oh-shadow-ledger="">
      <div style={{ alignItems: "baseline", display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
        <span style={{ color: "#5eead4", fontSize: "0.82rem", fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>The Shadow Ledger</span>
        <span style={soft}>kept by the Architect</span>
      </div>
      <div style={{ ...soft, marginTop: "0.2rem" }}>
        {ledger.families.length} {ledger.families.length === 1 ? "family" : "families"} · {ledger.children} {ledger.children === 1 ? "child" : "children"}{ledger.monthly ? <> · <span data-no-translate>{fmt(ledger.monthly)}</span> a month</> : null}
      </div>
      {reach.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem", marginTop: "0.35rem" }}>
          {reach.map(([kind, n]) => <span key={kind} style={{ background: "rgba(20,184,166,0.12)", borderRadius: "999px", color: "#99f6e4", fontSize: "0.66rem", fontWeight: 700, padding: "0.1rem 0.5rem" }}>{REACH_LABEL[kind]} <span data-no-translate>{n}</span></span>)}
        </div>
      )}
      {ledger.families.map(({ lover, seeded, pregnancies }) => (
        <div key={lover.id} style={{ borderTop: "1px solid rgba(20,184,166,0.18)", marginTop: "0.45rem", paddingTop: "0.4rem" }}>
          <div style={{ fontSize: "0.8rem", fontWeight: 700 }}><span data-no-translate>{lover.cheatingOn || lover.name}</span>{lover.partnerRole ? <span style={{ ...soft, fontWeight: 400 }}> · <span data-no-translate>{lover.partnerRole}</span></span> : null}</div>
          <div data-no-translate style={soft}>{[`through ${lover.name}`, lover.standing, (lover.reach || []).map((kind) => REACH_LABEL[kind]).join(", ")].filter(Boolean).join(" · ")}</div>
          {seeded.map((child) => <ChildRow key={child.id} child={child} date={date} fmt={fmt} />)}
          {pregnancies.length > 0 && <div style={{ color: "#f9a8d4", fontSize: "0.72rem", marginTop: "0.2rem" }}>A child on the way{pregnancies[0].due ? <>, due <span data-no-translate>{pregnancies[0].due}</span></> : null}</div>}
        </div>
      ))}
    </div>
  );
};

const selectIdentities = (world) => (Array.isArray(world?.character?.identities) ? world.character.identities : []);
const money = (value) => (Number.isFinite(Number(value)) ? Number(value).toLocaleString("en-GB", { maximumFractionDigits: 2 }) : "—");

export const AffairsTab = ({ household, date = "", locked, busy, write, fmt = money }) => {
  const identities = useRuntimeState("world", selectIdentities);
  const affairs = useMemo(() => affairsOf(household), [household]);
  const ledger = useMemo(() => shadowLedgerOf(household, { date }), [household, date]);
  const live = affairs.filter(({ lover }) => lover.status === "ongoing" || lover.status === "paused");
  const past = affairs.filter((entry) => !live.includes(entry));
  return (
    <>
      <ShadowLedger ledger={ledger} date={date} fmt={fmt} />
      {affairs.length === 0 && <div style={{ ...soft, margin: "0.5rem 0" }}>No affairs. A lover who is neither his Bride nor his girlfriend shows here, with how it stands and any children by her.</div>}
      {live.map((affair) => <AffairCard key={affair.lover.id} affair={affair} date={date} fmt={fmt} locked={locked} busy={busy} write={write} identities={identities} />)}
      {past.length > 0 && <div style={{ ...soft, fontWeight: 700, letterSpacing: "0.06em", margin: "0.7rem 0 0.4rem", textTransform: "uppercase" }}>Ended or found out</div>}
      {past.map((affair) => <AffairCard key={affair.lover.id} affair={affair} date={date} fmt={fmt} locked={locked} busy={busy} write={write} identities={identities} />)}
    </>
  );
};
