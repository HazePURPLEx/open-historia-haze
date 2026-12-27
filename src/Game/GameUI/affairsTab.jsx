/*! Open Historia — his affairs and the Shadow Ledger © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The People screen's lovers (runtime/affairs.js; people/HouseholdTabs.jsx, and each on her own page): one card per affair, with how
// it stands and every dated change, the voice it answers to, her partner and what he knows, whom he keeps it from,
// where and how they meet, what she gives him, and the pregnancies and children it made, filed under it, and a button to
// add one. The Architect's Shadow Ledger, built from these affairs, has its own tab on the Character screen beside the
// Warlord's and the Paragon's (shadowLedgerTab.jsx; moved there 2026-12-13 at HazePURPLEx's request).

import React, { useMemo, useState } from "react";
import { DateInput } from "./dateInput.jsx";
import { affairsOf, ageAt } from "../../runtime/affairs.js";
import { AFFAIR_STATUSES, AFFAIR_VOICES, ALLOWANCE_EVERY, PARTNER_KNOWS, PARTNER_TIES, partnerTieOf, withAffairStatus, withRecord, withoutRecord } from "../../runtime/household.js";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { action, card, faint, field, nameLink, pill, soft, tag } from "./window/kit.js";
import { Expecting } from "./expecting.jsx";

const STATUS_TONE = { ongoing: "#4ade80", paused: "#fbbf24", ended: "#9ca3af", "found out": "#f87171" };
const STATUS_LABEL = { ongoing: "Ongoing", paused: "Paused", ended: "Ended", "found out": "Found out" };
const VOICE_TONE = { warlord: "#f87171", architect: "#2dd4bf", paragon: "#93c5fd" };
const VOICE_LABEL = { warlord: "Warlord", architect: "Architect", paragon: "Paragon" };
const KNOWS_LABEL = { nothing: "knows nothing", suspects: "suspects", knows: "knows" };
const TIE_LABEL = { dating: "Dating", engaged: "Engaged", married: "Married" };
export const REACH_LABEL = { money: "Money", politics: "Politics", police: "Police", media: "Media", business: "Business", crime: "Crime" };

const Tag = ({ tone, children }) => (
  <span style={tag(tone)}>{children}</span>
);
const Line = ({ label, value }) => (value ? <div data-no-translate style={{ ...soft, marginTop: "0.15rem" }}><span style={faint}>{label}: </span>{value}</div> : null);

const day = (date) => formatGameDateReadable(date, "D MMM YYYY") || date;
const ageText = (child, date) => {
  const age = ageAt(child.born, date, child);
  return age === null ? "" : age === 0 ? "under a year" : `${age}`;
};

export const ChildRow = ({ child, date, fmt }) => (
  <div data-oh-affair-child="" style={{ borderLeft: "2px solid rgba(244,241,234,0.12)", marginTop: "0.25rem", paddingLeft: "0.5rem" }}>
    <div style={{ fontSize: "0.95rem", fontWeight: 700 }}><span data-no-translate>{child.name || "Not yet named"}</span>{child.born ? <span style={{ ...soft, fontWeight: 400 }}> · born <span data-no-translate>{day(child.born)}</span>{ageText(child, date) ? <>, <span data-no-translate>{ageText(child, date)}</span></> : null}</span> : null}</div>
    <div data-no-translate style={soft}>{[child.raisedBy ? `raised by ${child.raisedBy}${child.secret ? " as his own" : ""}` : "", child.secret ? `suspicion ${child.suspicion}/100` : "", child.path ? `heading for ${child.path}` : ""].filter(Boolean).join(" · ")}</div>
  </div>
);

// `adding`: a new affair, with her name to give.
const AffairForm = ({ lover, identities, busy, onSave, onCancel, adding = false }) => {
  const [values, setValues] = useState(() => ({ ...lover, allowanceEvery: lover.allowanceEvery || "month", tie: partnerTieOf(lover) || "dating", reach: (lover.reach || []).join(", "), why: "" }));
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
    <form onSubmit={(event) => { event.preventDefault(); if (!adding || String(values.name || "").trim()) onSave(values); }} style={{ ...card, display: "grid", gap: "0.4rem", gridTemplateColumns: "repeat(auto-fill, minmax(9.5rem, 1fr))" }}>
      {adding && text("name", "Her name")}
      {text("met", "Where they met")}
      <label style={{ ...soft, display: "grid", gap: "0.15rem" }}><span>First night</span><DateInput value={values.firstNight ?? ""} onChange={(date) => set("firstNight", date)} style={field} /></label>
      <label style={{ ...soft, alignItems: "center", display: "flex", gap: "0.4rem" }}><input type="checkbox" checked={values.bride === true} onChange={(event) => { const on = event.target.checked; set("bride", on); }} /><span>She is a Bride</span></label>
      {choice("status", "How it stands", AFFAIR_STATUSES.map((status) => [status, STATUS_LABEL[status]]))}
      {text("why", "Why it changed (if it did)")}
      {choice("voice", "The voice it answers to", [["", "None yet"], ...AFFAIR_VOICES.filter((voice) => voice !== "architect" || values.voice === voice).map((voice) => [voice, VOICE_LABEL[voice]])])}
      {text("cheatingOn", "Her partner")}
      {text("partnerRole", "Who he is")}
      {choice("tie", "They are", PARTNER_TIES.map((tie) => [tie, TIE_LABEL[tie]]))}
      {choice("partnerKnows", "What he knows", PARTNER_KNOWS.map((knows) => [knows, KNOWS_LABEL[knows]]))}
      {text("deceiving", "Kept from (your own women)")}
      {text("meets", "Where they meet")}
      {text("cover", "How they keep it quiet")}
      <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
        <span>She gives you</span>
        <input type="number" min={0} step="any" value={values.allowance ?? ""} onChange={(event) => set("allowance", event.target.value)} style={field} />
      </label>
      {choice("allowanceEvery", "Every", ALLOWANCE_EVERY.map((every) => [every, every]))}
      {choice("allowanceTo", "Paid into", [["", "Your own Fortune"], ...identities.map((identity) => [identity.name, identity.name])])}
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

const AffairCard = ({ affair, date, fmt, locked, busy, write, identities, onOpen = null }) => {
  const { lover, pregnancies, children, times, lastNight, monthly } = affair;
  const [editing, setEditing] = useState(false);
  const [timeline, setTimeline] = useState(false);
  const [sure, setSure] = useState(false);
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
        {onOpen ? <button type="button" data-no-translate title="Open her page" onClick={() => onOpen(lover.name)} style={nameLink}>{lover.name}</button> : <span data-no-translate style={{ fontSize: "1rem", fontWeight: 700 }}>{lover.name}</span>}
        <Tag tone={STATUS_TONE[lover.status]}>{STATUS_LABEL[lover.status]}</Tag>
        {lover.voice ? <Tag tone={VOICE_TONE[lover.voice]}>{VOICE_LABEL[lover.voice]}</Tag> : null}
      </div>
      <Line label="Met" value={lover.met} />
      <Line label="Her partner" value={lover.cheatingOn ? `${lover.cheatingOn}${lover.partnerRole ? `, ${lover.partnerRole}` : ""} (${KNOWS_LABEL[lover.partnerKnows]})` : ""} />
      {lover.cheatingOn ? <div style={{ ...soft, marginTop: "0.15rem" }}><span style={faint}>They are: </span>{TIE_LABEL[partnerTieOf(lover)]}</div> : null}
      <Line label="Kept from" value={lover.deceiving} />
      <Line label="They meet" value={lover.meets} />
      <Line label="Kept quiet by" value={lover.cover} />
      <Line label="Together" value={[lover.firstNight ? `since ${day(lover.firstNight)}` : "", lastNight ? `last ${day(lastNight)}` : "", times ? `${times} ${times === 1 ? "time" : "times"}` : ""].filter(Boolean).join(" · ")} />
      <Line label="She gives you" value={lover.allowance ? `${fmt(lover.allowance)} a ${lover.allowanceEvery}${lover.allowanceTo ? `, into ${lover.allowanceTo}'s account` : ""}${lover.status !== "ongoing" ? " (stopped while it is not ongoing)" : monthly ? ` (${fmt(monthly)} a month)` : ""}` : ""} />
      {pregnancies.map((pregnancy) => (
        <div key={pregnancy.id} style={{ color: "#f9a8d4", fontSize: "0.92rem", fontWeight: 700, marginTop: "0.3rem" }}>Pregnant by you{pregnancy.due ? <>, due <span data-no-translate>{day(pregnancy.due)}</span></> : null}{pregnancy.raisedBy ? <>, to be raised by <span data-no-translate>{pregnancy.raisedBy}</span> as his own</> : null}</div>
      ))}
      {children.length > 0 && (
        <div style={{ marginTop: "0.35rem" }}>
          <div style={{ ...soft, fontWeight: 700 }}>Your children with her</div>
          {children.map((child) => <ChildRow key={child.id} child={child} date={date} fmt={fmt} />)}
        </div>
      )}
      {/* (On her own page it stands by itself: people/PersonPage.jsx.) */}
      {onOpen && (pregnancies.length > 0 || children.length > 0) && <div style={{ marginTop: "0.4rem" }}><Expecting mother={lover.name} /></div>}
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
        {!locked && (sure ? <><span style={{ ...soft, alignSelf: "center" }}>Remove it?</span><button type="button" disabled={busy} style={action("danger")} onClick={() => { setSure(false); write((h) => withoutRecord(h, "lovers", lover.id)); }}>Remove</button><button type="button" style={action()} onClick={() => setSure(false)}>Keep it</button></>
          : <button type="button" style={action("danger")} onClick={() => setSure(true)}>Remove</button>)}
      </div>
    </div>
  );
};

const selectIdentities = (world) => (Array.isArray(world?.character?.identities) ? world.character.identities : []);
const money = (value) => (Number.isFinite(Number(value)) ? Number(value).toLocaleString("en-GB", { maximumFractionDigits: 2 }) : "—");

// `only`: the one of somebody's own page (people/PersonPage.jsx).
const FIND_FROM = 8;
export const AffairsTab = ({ household, date = "", locked, busy, write, fmt = money, only = "", onOpen = null }) => {
  const identities = useRuntimeState("world", selectIdentities);
  const every = useMemo(() => affairsOf(household).filter(({ lover }) => !only || lover.name.toLowerCase() === only.toLowerCase()), [household, only]);
  const [find, setFind] = useState("");
  const affairs = every.filter(({ lover }) => !find.trim() || [lover.name, lover.cheatingOn, lover.met, lover.meets, lover.notes].filter(Boolean).join(" ").toLowerCase().includes(find.trim().toLowerCase()));
  const [adding, setAdding] = useState(false);
  const live = affairs.filter(({ lover }) => lover.status === "ongoing" || lover.status === "paused");
  const past = affairs.filter((entry) => !live.includes(entry));
  return (
    <>
      {every.length >= FIND_FROM && <input type="search" aria-label="Find" placeholder="Find (a name, a place, a word)" value={find} onChange={(event) => setFind(event.target.value)} style={{ ...field, marginBottom: "0.6rem" }} />}
      {!locked && !adding && !only && (
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "0.5rem" }}>
          <button type="button" onClick={() => setAdding(true)} style={pill(false)}>Add an affair</button>
        </div>
      )}
      {adding && (
        <AffairForm adding lover={{ status: "ongoing", partnerKnows: "nothing", allowanceEvery: "month" }} identities={identities} busy={busy} onCancel={() => setAdding(false)} onSave={async ({ why, ...values }) => {
          const status = values.status || "ongoing";
          if (await write((h) => withRecord(h, "lovers", { ...values, name: String(values.name).trim(), status, stages: [{ date, status, why: why || "" }] }))) setAdding(false);
        }} />
      )}
      {every.length === 0 && !adding && <div style={{ ...soft, margin: "0.5rem 0" }}>No affairs yet. Add one here, or your Advisor files one when it starts in the story; a lover who is neither your Bride nor your girlfriend shows here too. Put her on your web, on the Architect's page, and her family stands there too.</div>}
      {live.map((affair) => <AffairCard key={affair.lover.id} affair={affair} date={date} fmt={fmt} locked={locked} busy={busy} write={write} identities={identities} onOpen={onOpen} />)}
      {past.length > 0 && <div style={{ ...soft, fontWeight: 700, margin: "0.9rem 0 0.5rem" }}>Ended or found out</div>}
      {past.map((affair) => <AffairCard key={affair.lover.id} affair={affair} date={date} fmt={fmt} locked={locked} busy={busy} write={write} identities={identities} onOpen={onOpen} />)}
    </>
  );
};
