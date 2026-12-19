/*! Open Historia — the Warlord's Ledger tab © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Character screen's Warlord's Ledger (runtime/warlordsLedger.js): the Blood Roll, one card per enemy, and his
// Turf, one card per place he holds, each with how it stands and every dated change ("Its story"), as the Affairs
// tab's cards have. It only reads his sheet and writes it through the screen's own `write`.
//
// Flat colours, a war-red accent: no gradient, nothing purple.

import React, { useState } from "react";
import { Command } from "./pathOrders.jsx";
import { withCharacterRecord, withoutCharacterRecord } from "../../runtime/character.js";
import { turfMonthly } from "../../runtime/warlordsLedger.js";
import { LEDGER_VOICES, PAY_PERIODS, RIVAL_STATUSES, TURF_STATUSES, withStage } from "../../runtime/warlordsLedgerRecords.js";

const RED = "#ef4444";
const INK = "#f4f1ea";
const soft = { color: "rgba(244,241,234,0.6)", fontSize: "0.75rem", lineHeight: 1.45 };
const faint = { color: "rgba(244,241,234,0.42)" };
const LINE = "rgba(244,241,234,0.09)";
const card = { background: "rgba(244,241,234,0.035)", border: `1px solid ${LINE}`, borderRadius: "12px", padding: "0.75rem 0.85rem" };
const field = { background: "rgba(0,0,0,0.35)", border: "1px solid rgba(255,255,255,0.14)", borderRadius: "8px", boxSizing: "border-box", color: "white", fontFamily: "inherit", fontSize: "0.8rem", padding: "0.4rem 0.55rem", width: "100%" };
const action = (tone = "plain") => ({
  background: "transparent", border: "none", color: tone === "danger" ? "#fca5a5" : tone === "war" ? "#fca5a5" : tone === "go" ? "#86efac" : "rgba(244,241,234,0.72)",
  cursor: "pointer", fontFamily: "inherit", fontSize: "0.72rem", fontWeight: 600, padding: "0.15rem 0.35rem",
});
const pill = (active = false) => ({
  background: active ? "rgba(239,68,68,0.18)" : "transparent", border: `1px solid ${active ? "rgba(239,68,68,0.55)" : "rgba(255,255,255,0.14)"}`, borderRadius: "999px",
  color: active ? INK : "rgba(244,241,234,0.75)", cursor: "pointer", fontFamily: "inherit", fontSize: "0.72rem", fontWeight: 700, padding: "0.3rem 0.8rem", whiteSpace: "nowrap",
});

const TONE = {
  crossed: "#fbbf24", warned: "#fb923c", "at war": RED, broken: "#a8a29e", bowed: "#5eead4", ended: "#9ca3af",
  held: "#4ade80", contested: "#fbbf24", lost: "#9ca3af",
};
const LABEL = {
  crossed: "Crossed him", warned: "Warned", "at war": "At war", broken: "Broken", bowed: "Bowed", ended: "Ended",
  held: "Held", contested: "Contested", lost: "Lost",
};
const VOICE_LABEL = { warlord: "Warlord", architect: "Architect", paragon: "Paragon" };
const VOICE_TONE = { warlord: RED, architect: "#2dd4bf", paragon: "#93c5fd" };

const Tag = ({ tone, children }) => (
  <span style={{ border: `1px solid ${tone}`, borderRadius: "999px", color: tone, fontSize: "0.62rem", fontWeight: 700, padding: "0.05rem 0.45rem", whiteSpace: "nowrap" }}>{children}</span>
);
const Line = ({ label, value }) => (value ? <div data-no-translate style={{ ...soft, marginTop: "0.15rem" }}><span style={faint}>{label}: </span>{value}</div> : null);

// The dated stages, newest first.
const Story = ({ record }) => (
  <div style={{ marginTop: "0.35rem" }}>
    {record.stages.length === 0 && <div style={soft}>No changes recorded yet.</div>}
    {[...record.stages].reverse().map((stage, index) => (
      <div key={`${stage.date}${stage.status}${index}`} style={{ ...soft, display: "flex", gap: "0.5rem" }}>
        <span data-no-translate style={{ ...faint, minWidth: "4.8rem" }}>{stage.date || "—"}</span>
        <span style={{ color: TONE[stage.status], fontWeight: 700, minWidth: "5.2rem" }}>{LABEL[stage.status]}</span>
        <span data-no-translate style={{ flex: 1 }}>{stage.why}</span>
      </div>
    ))}
  </div>
);

const LedgerForm = ({ kind, initial, identities, rivals, busy, onSave, onCancel }) => {
  const [values, setValues] = useState(() => ({ ...initial, why: "" }));
  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const text = (key, label, { wide = false, list = "" } = {}) => (
    <label style={{ ...soft, display: "grid", gap: "0.15rem", gridColumn: wide ? "1 / -1" : "auto" }}>
      <span>{label}</span>
      <input value={values[key] ?? ""} onChange={(event) => set(key, event.target.value)} style={field} list={list || undefined} data-no-translate />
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
  const rival = kind === "rival";
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (String(values.name || "").trim()) onSave(values); }}
      style={{ ...card, display: "grid", gap: "0.4rem", gridColumn: "1 / -1", gridTemplateColumns: "repeat(auto-fill, minmax(10rem, 1fr))" }}>
      {text("name", rival ? "Name" : "What it is called")}
      {rival ? text("who", "Who they are") : text("kind", "What it is (streets, a club, a port…)")}
      {rival ? null : text("where", "Where")}
      {choice("status", "How it stands", (rival ? RIVAL_STATUSES : TURF_STATUSES).map((status) => [status, LABEL[status]]))}
      {text("why", "Why it changed (if it did)")}
      {rival && text("wronged", "What they did to him", { wide: true })}
      {rival && text("taken", "What he has taken from them", { wide: true })}
      {rival && text("allies", "Who stands with them")}
      {rival && choice("voice", "The voice it answers to", LEDGER_VOICES.map((voice) => [voice, VOICE_LABEL[voice]]))}
      {!rival && text("runBy", "Run for him by (empty: himself)", { list: "oh-ledger-identities" })}
      {!rival && (
        <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
          <span>It pays him</span>
          <input type="number" min={0} step="any" value={values.pays ?? ""} onChange={(event) => set("pays", event.target.value)} style={field} />
        </label>
      )}
      {!rival && choice("per", "Every", PAY_PERIODS.map((period) => [period, period]))}
      {!rival && text("contestedBy", "Contested by", { list: "oh-ledger-rivals" })}
      {text("notes", "Notes", { wide: true })}
      <datalist id="oh-ledger-identities">{identities.map((identity) => <option key={identity.id} value={identity.name} />)}</datalist>
      <datalist id="oh-ledger-rivals">{rivals.map((entry) => <option key={entry.id} value={entry.name} />)}</datalist>
      <div style={{ display: "flex", gap: "0.5rem", gridColumn: "1 / -1", justifyContent: "flex-end" }}>
        <button type="button" onClick={onCancel} style={pill(false)}>Cancel</button>
        <button type="submit" disabled={busy} style={pill(true)}>Save</button>
      </div>
    </form>
  );
};

const LedgerCard = ({ kind, record, sheet, date, fmt, locked, busy, write }) => {
  const collection = kind === "rival" ? "rivals" : "turf";
  const [editing, setEditing] = useState(false);
  const [story, setStory] = useState(false);
  const [sure, setSure] = useState(false);
  const move = (status) => write((c) => withCharacterRecord(c, collection, withStage(kind, record, status, { date })));
  if (editing) {
    return (
      <LedgerForm kind={kind} initial={record} identities={sheet.identities} rivals={sheet.rivals} busy={busy} onCancel={() => setEditing(false)} onSave={async ({ why, status, ...values }) => {
        const kept = { ...record, ...values, pays: Number(values.pays) || 0 };
        if (await write((c) => withCharacterRecord(c, collection, withStage(kind, kept, status, { date, why })))) setEditing(false);
      }} />
    );
  }
  const identity = kind === "turf" && sheet.identities.some((entry) => entry.name.toLowerCase() === record.runBy.toLowerCase());
  const paying = record.status === "held" || record.status === "contested";
  return (
    <div style={{ ...card, display: "flex", flexDirection: "column", gap: "0.1rem" }} data-oh-ledger-card={kind}>
      <div style={{ alignItems: "baseline", display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
        <span data-no-translate style={{ fontSize: "0.9rem", fontWeight: 700 }}>{record.name}</span>
        <Tag tone={TONE[record.status]}>{LABEL[record.status]}</Tag>
        {kind === "rival" && record.voice !== "warlord" ? <Tag tone={VOICE_TONE[record.voice]}>{VOICE_LABEL[record.voice]}</Tag> : null}
      </div>
      {kind === "rival" ? (
        <>
          <Line label="Who" value={record.who} />
          <Line label="Crossed him by" value={record.wronged} />
          <Line label="He has taken" value={record.taken} />
          <Line label="With them" value={record.allies} />
        </>
      ) : (
        <>
          <Line label="What" value={[record.kind, record.where].filter(Boolean).join(", ")} />
          <div data-no-translate style={{ ...soft, marginTop: "0.15rem" }}><span style={faint}>Run by: </span>{record.runBy ? `${record.runBy}${identity ? " (identity)" : ""}` : "himself"}</div>
          <Line label="Pays" value={record.pays ? `${fmt(record.pays)} a ${record.per}${paying ? identity ? `, in cash to ${record.runBy}` : ", in cash" : " (stopped: it is lost)"}` : ""} />
          <Line label="Contested by" value={record.contestedBy} />
        </>
      )}
      {record.notes ? <div data-no-translate style={{ ...soft, marginTop: "0.2rem" }}>{record.notes}</div> : null}
      {story && <Story record={record} />}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.15rem", marginTop: "auto", paddingTop: "0.35rem" }}>
        <button type="button" style={action()} onClick={() => setStory((was) => !was)}>{story ? "Hide its story" : "Its story"}</button>
        {!locked && !sure && kind === "rival" && record.status !== "at war" && record.status !== "ended" && <button type="button" disabled={busy} style={action("war")} onClick={() => move("at war")}>At war</button>}
        {!locked && !sure && kind === "rival" && record.status !== "ended" && <button type="button" disabled={busy} style={action()} onClick={() => move("ended")}>End it</button>}
        {!locked && !sure && kind === "turf" && record.status !== "contested" && record.status !== "lost" && <button type="button" disabled={busy} style={action("war")} onClick={() => move("contested")}>Contested</button>}
        {!locked && !sure && kind === "turf" && record.status !== "held" && <button type="button" disabled={busy} style={action("go")} onClick={() => move("held")}>Held</button>}
        {!locked && !sure && kind === "turf" && record.status !== "lost" && <button type="button" disabled={busy} style={action()} onClick={() => move("lost")}>Lost</button>}
        {!locked && !sure && <button type="button" style={action()} onClick={() => setEditing(true)}>Edit</button>}
        {!locked && !sure && <button type="button" style={action("danger")} onClick={() => setSure(true)}>Remove</button>}
        {!locked && sure && (
          <>
            <span style={{ ...soft, marginRight: "auto" }}>Strike it off?</span>
            <button type="button" disabled={busy} style={action("danger")} onClick={() => { setSure(false); write((c) => withoutCharacterRecord(c, collection, record.id)); }}>Remove</button>
            <button type="button" style={action()} onClick={() => setSure(false)}>Keep</button>
          </>
        )}
      </div>
    </div>
  );
};

const Half = ({ kind, title, records, empty, adding, setAdding, sheet, date, fmt, locked, busy, write }) => {
  const collection = kind === "rival" ? "rivals" : "turf";
  const add = async ({ why, ...values }) => {
    const status = values.status || (kind === "rival" ? "crossed" : "held");
    const record = { ...values, status, pays: Number(values.pays) || 0, stages: [{ date, status, why }] };
    if (await write((c) => withCharacterRecord(c, collection, record))) setAdding("");
  };
  return (
    <section aria-label={title} style={{ marginBottom: "1.2rem" }}>
      <div style={{ alignItems: "baseline", borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.6rem", marginBottom: "0.6rem", paddingBottom: "0.3rem" }}>
        <span style={{ color: INK, flex: 1, fontSize: "0.82rem", fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase" }}>{title}</span>
        {!locked && adding !== kind && <button type="button" onClick={() => setAdding(kind)} style={pill(false)}>{kind === "rival" ? "Add an enemy" : "Add turf"}</button>}
      </div>
      <div className="ohc-cards">
        {adding === kind && <LedgerForm kind={kind} initial={kind === "rival" ? { status: "crossed", voice: "warlord" } : { status: "held", per: "month" }} identities={sheet.identities} rivals={sheet.rivals} busy={busy} onCancel={() => setAdding("")} onSave={add} />}
        {records.map((record) => <LedgerCard key={record.id} kind={kind} record={record} sheet={sheet} date={date} fmt={fmt} locked={locked} busy={busy} write={write} />)}
      </div>
      {!records.length && adding !== kind && <div style={soft}>{empty}</div>}
    </section>
  );
};

const ORDER = { "at war": 0, warned: 1, crossed: 2, bowed: 3, broken: 4, ended: 5, contested: 0, held: 1, lost: 2 };
const byStanding = (a, b) => ORDER[a.status] - ORDER[b.status];

// `children`: his women, as this form keeps them (threeForms.jsx), under its heading.
export const WarlordsLedgerTab = ({ children = null, sheet, date = "", fmt, locked, busy, write }) => {
  const [adding, setAdding] = useState("");
  const atWar = sheet.rivals.filter((rival) => rival.status === "at war").length;
  const held = sheet.turf.filter((piece) => piece.status === "held" || piece.status === "contested").length;
  const monthly = turfMonthly(sheet);
  const common = { adding, setAdding, sheet, date, fmt, locked, busy, write };
  return (
    <div data-oh-warlords-ledger="">
      <Command />
      <div style={{ ...card, alignItems: "center", background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.35)", display: "flex", flexWrap: "wrap", gap: "0.4rem 1.2rem", marginBottom: "1rem" }}>
        <div style={{ flex: "1 1 14rem" }}>
          <div style={{ color: "#fca5a5", fontSize: "0.82rem", fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>The Warlord's Ledger</div>
          <div style={soft}>Kept by the Warlord: who has crossed him, and what he holds.</div>
        </div>
        <div><div style={soft}>Enemies</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 800 }}>{sheet.rivals.length}{atWar ? <span style={{ color: RED, fontSize: "0.75rem" }}>{` · ${atWar} at war`}</span> : null}</div></div>
        <div><div style={soft}>Turf held</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 800 }}>{held}</div></div>
        <div><div style={soft}>Turf brings a month</div><div data-no-translate style={{ fontSize: "1rem", fontWeight: 800 }}>{fmt(monthly)}</div></div>
      </div>
      {children}
      <Half kind="rival" title="The Blood Roll" records={[...sheet.rivals].sort(byStanding)} empty="No enemies yet. Someone who crosses him goes here, with how the feud stands and what he has taken." {...common} />
      <Half kind="turf" title="Turf" records={[...sheet.turf].sort(byStanding)} empty="No turf yet. A place he holds goes here; the game pays what it brings every time skip while it is held or contested." {...common} />
    </div>
  );
};
