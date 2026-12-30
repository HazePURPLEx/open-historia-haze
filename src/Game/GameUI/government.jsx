/*! Open Historia — the Government screen: the player's state's institutions © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The player's own institutions (runtime/government.js): a charter, courts, a register, a treasury, a foreign office, a
// legislature and anything else, one card each, set up as he likes: active at once, or planned to become real with
// the next time skip. The Advisor keeps them up to date; each time skip has every active one act and records what it
// did. Every change here enters the history of changes as the player's own, with its Undo. Not while a turn is being
// worked out, nor in a shared game. In a game played as one person they are set up country by country, on the Power
// screen (`place`), while he leads that country; otherwise they are only read.

import React, { useMemo, useState } from "react";
import { DateInput } from "./dateInput.jsx";
import { EscapeCloses } from "./useEscape.js";
import { useIsMobile } from "../../runtime/useIsMobile.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { INSTITUTION_KINDS, INSTITUTION_STATUSES, governmentHand, bodiesOf, institutionNameTaken, normalizeGovernment, withInstitution, withoutInstitution } from "../../runtime/government.js";
import { withContact } from "../../runtime/contacts.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";
import { requestDiplomaticChat } from "./chat.jsx";
import { RecordChangesList } from "./recordChanges.jsx";
import { dayOf } from "./window/kit.js";

const selectGovernment = (world) => world?.government ?? null;
const selectGame = (game) => ({ country: String(game?.country ?? ""), gameDate: String(game?.gameDate ?? ""), round: Number(game?.round) || 0 });

const soft = { color: "rgba(255,255,255,0.55)", fontSize: "0.75rem", lineHeight: 1.45 };
const field = {
  background: "rgba(0,0,0,0.35)",
  border: "1px solid rgba(255,255,255,0.14)",
  borderRadius: "8px",
  boxSizing: "border-box",
  color: "white",
  fontFamily: "inherit",
  fontSize: "0.8rem",
  padding: "0.4rem 0.55rem",
  width: "100%",
};
const area = { ...field, lineHeight: 1.45, minHeight: "5rem", resize: "vertical" };
const pill = (active = false) => ({
  background: active ? "var(--oh-ui-glass-active, rgba(59,130,246,0.16))" : "var(--oh-ui-glass-chip, rgba(255,255,255,0.05))",
  border: "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.12))",
  borderRadius: "999px",
  color: active ? "white" : "rgba(255,255,255,0.75)",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.72rem",
  fontWeight: 600,
  padding: "0.3rem 0.75rem",
  whiteSpace: "nowrap",
});
const action = (tone = "plain") => ({
  background: "transparent",
  border: "none",
  color: tone === "danger" ? "#fca5a5" : "rgba(255,255,255,0.7)",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.72rem",
  fontWeight: 600,
  padding: "0.15rem 0.35rem",
});
const card = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", padding: "0.6rem 0.75rem" };

const KIND_LABEL = { charter: "Charter", court: "Court", register: "Register", treasury: "Treasury", "foreign office": "Foreign office", legislature: "Legislature", ministry: "Ministry", agency: "Agency", council: "Council", other: "Other" };
const STATUS_LABEL = { planned: "Planned", active: "Active", suspended: "Suspended", abolished: "Abolished" };
const STATUS_TONE = { planned: "#fcd34d", active: "#86efac", suspended: "#fdba74", abolished: "#fca5a5" };

export const GovernmentDockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 10 12 4l9 6" />
    <path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8" />
    <path d="M3 20h18" />
  </svg>
);

const InstitutionForm = ({ initial, busy, onSave, onCancel }) => {
  const [values, setValues] = useState(() => ({ kind: "other", status: "active", ...(initial || {}) }));
  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const ready = String(values.name ?? "").trim().length > 0 && !busy;
  const input = (key, label, type = "text") => (
    <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
      <span>{label}</span>
      {type === "date"
        ? <DateInput value={values[key] ?? ""} onChange={(value) => set(key, value)} style={field} />
        : <input type={type} value={values[key] ?? ""} onChange={(event) => set(key, event.target.value)} style={field} data-no-translate={type === "text" ? "" : undefined} />}
    </label>
  );
  const text = (key, label) => (
    <label style={{ ...soft, display: "grid", gap: "0.15rem", gridColumn: "1 / -1" }}>
      <span>{label}</span>
      <textarea value={values[key] ?? ""} onChange={(event) => set(key, event.target.value)} style={area} data-no-translate />
    </label>
  );
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (ready) onSave(values); }} style={{ ...card, display: "grid", gap: "0.45rem", gridTemplateColumns: "repeat(auto-fill, minmax(10rem, 1fr))" }}>
      {input("name", "Name")}
      <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
        <span>Kind</span>
        <select value={values.kind} onChange={(event) => set("kind", event.target.value)} style={field}>
          {INSTITUTION_KINDS.map((kind) => <option key={kind} value={kind}>{KIND_LABEL[kind]}</option>)}
        </select>
      </label>
      <label style={{ ...soft, display: "grid", gap: "0.15rem" }}>
        <span>Status</span>
        <select value={values.status} onChange={(event) => set("status", event.target.value)} style={field}>
          {INSTITUTION_STATUSES.map((status) => <option key={status} value={status}>{status === "planned" ? "Planned (real after the next time skip)" : STATUS_LABEL[status]}</option>)}
        </select>
      </label>
      {input("head", "Who leads it")}
      {input("founded", "Founded", "date")}
      <label style={{ ...soft, alignItems: "center", display: "flex", gap: "0.4rem", gridColumn: "1 / -1" }}>
        <input type="checkbox" checked={values.alone !== false} onChange={(event) => set("alone", event.target.checked)} />
        <span>Acts on its own every time skip (untick for one that acts only when you order it, like a law office)</span>
      </label>
      <label style={{ ...soft, display: "grid", gap: "0.15rem", gridColumn: "1 / -1" }}>
        <span>Who sits in it (judges, members, staff)</span>
        <input value={values.officials ?? ""} onChange={(event) => set("officials", event.target.value)} style={field} data-no-translate />
      </label>
      {text("powers", "What it may decide or do alone")}
      {text("needs", "What waits for your own word")}
      {text("rules", "How it works (its procedure, or a charter's articles)")}
      <label style={{ ...soft, display: "grid", gap: "0.15rem", gridColumn: "1 / -1" }}>
        <span>Notes</span>
        <input value={values.notes ?? ""} onChange={(event) => set("notes", event.target.value)} style={field} data-no-translate />
      </label>
      <div style={{ display: "flex", gap: "0.5rem", gridColumn: "1 / -1", justifyContent: "flex-end" }}>
        <button type="button" onClick={onCancel} style={pill(false)}>Cancel</button>
        <button type="submit" disabled={!ready} style={{ ...pill(true), opacity: ready ? 1 : 0.5 }}>Save</button>
      </div>
    </form>
  );
};

const InstitutionCard = ({ entry, locked, onEdit, onRemove, onTalk }) => {
  const [sure, setSure] = useState(false);
  const [open, setOpen] = useState(false);
  const line = (label, value) => (value ? <div data-no-translate style={{ ...soft, marginTop: "0.2rem", whiteSpace: "pre-wrap" }}><span style={{ color: "rgba(255,255,255,0.4)" }}>{label}: </span>{value}</div> : null);
  return (
    <div style={card} data-oh-institution="">
      <div style={{ alignItems: "baseline", display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
        <span data-no-translate style={{ fontSize: "0.9rem", fontWeight: 700 }}>{entry.name}</span>
        <span style={{ ...soft, fontSize: "0.7rem" }}>{KIND_LABEL[entry.kind]}</span>
        <span style={{ border: `1px solid ${STATUS_TONE[entry.status]}`, borderRadius: "999px", color: STATUS_TONE[entry.status], fontSize: "0.62rem", fontWeight: 700, padding: "0.05rem 0.45rem" }}>{STATUS_LABEL[entry.status]}</span>
      </div>
      {line("Led by", entry.head)}
      {line("Who sits in it", entry.officials)}
      {line("Since", entry.founded)}
      {entry.alone === false && entry.status === "active" && <div style={{ ...soft, fontSize: "0.72rem", marginTop: "0.2rem" }}>Acts only when you order it.</div>}
      {line("Decides alone", entry.powers)}
      {line("Waits for you", entry.needs)}
      {entry.rules ? (
        open ? line("How it works", entry.rules) : <button type="button" style={{ ...action(), paddingLeft: 0 }} onClick={() => setOpen(true)}>Show how it works</button>
      ) : null}
      {line("Notes", entry.notes)}
      {entry.quiet && entry.status === "active" && <div style={{ color: "#fcd34d", fontSize: "0.72rem", marginTop: "0.2rem" }}>Nothing came of it in the time skip to <span data-no-translate>{entry.quiet}</span>. The next skip is told to answer it first.</div>}
      {entry.deeds.length > 0 && (
        <div style={{ marginTop: "0.35rem" }}>
          {[...entry.deeds].reverse().slice(0, 3).map((deed, index) => (
            <div key={`${deed.date}${index}`} data-no-translate style={{ ...soft, display: "flex", gap: "0.5rem" }}>
              <span style={{ color: "rgba(255,255,255,0.4)", minWidth: "4.8rem" }}>{dayOf(deed.date)}</span>
              <span style={{ flex: 1 }}>{deed.text}</span>
            </div>
          ))}
        </div>
      )}
      {!locked && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.2rem", marginTop: "0.35rem" }}>
          {entry.status !== "abolished" && <button type="button" onClick={onTalk} style={action()}>Open its channel</button>}
          {sure ? (
            <><span style={soft}>Remove it?</span><button type="button" style={action("danger")} onClick={() => { setSure(false); onRemove(); }}>Remove</button><button type="button" style={action()} onClick={() => setSure(false)}>Keep it</button></>
          ) : (
            <><button type="button" style={action()} onClick={onEdit}>Edit</button><button type="button" style={action("danger")} onClick={() => setSure(true)}>Remove</button></>
          )}
        </div>
      )}
    </div>
  );
};

export const GovernmentPanel = ({ onClose = null, inPage = false, place = "" }) => {
  const mobile = useIsMobile();
  const game = useRuntimeState("game", selectGame);
  const world = useRuntimeState("world", (value) => value);
  const hand = useMemo(() => governmentHand(world, game.country), [world, game.country]);
  const all = useMemo(() => normalizeGovernment(selectGovernment(world)), [world]);
  const government = useMemo(() => (hand && place ? bodiesOf(world, game.country, place, hand) : all), [all, hand, world, game.country, place]);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("institutions");
  const leading = hand && (place ? hand.find(place) : hand.countries[0] || "");
  const locked = inSharedGame() || Boolean(hand && !leading);

  const write = async (change) => {
    if (locked) return false;
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      await mutateWorldState((world) => {
        const now = governmentHand(world, game.country);
        if (inSharedGame() || (now && !(place ? now.find(place) : now.countries.length))) throw new Error("This government is read-only.");
        return withRecordChange(world, { ...world, government: change(normalizeGovernment(world?.government)) }, { source: "You (Government)", date: game.gameDate, round: game.round, player: game.country });
      });
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const talk = async (entry) => {
    setError("");
    try {
      assertNoTurnRunning();
      let target = "";
      await mutateWorldState((world) => {
        // An institution, not a person: never on the household's contacts (runtime/contacts.js kind, review, 2026-12-10).
        const made = withContact(world, { name: entry.name, who: `${entry.kind === "other" ? "an institution" : `the ${entry.kind}`} of his government${entry.head ? `, led by ${entry.head}` : ""}`, player: game.country, kind: "institution" });
        target = made.name;
        return made.made ? made.world : null;
      });
      if (target) requestDiplomaticChat(target);
    } catch (caught) {
      setError(String(caught?.message || caught));
    }
  };

  const page = (
      <>
        {locked ? <div style={{ ...soft, marginBottom: "0.5rem" }}>{inSharedGame() ? "In a shared game the host keeps the government." : "You can set up and change institutions here once you lead this country."}</div> : null}
        {error && <div role="alert" style={{ color: "#fca5a5", fontSize: "0.75rem", marginBottom: "0.5rem" }}>{error}</div>}
        {tab === "changes" ? <RecordChangesList sections={["government"]} /> : (
          <>
            {editing && !editing.id && <div style={{ marginBottom: "0.8rem" }}><InstitutionForm initial={editing} busy={busy} onCancel={() => setEditing(null)} onSave={async (values) => { if (await write((g) => withInstitution(g, leading ? { ...values, country: leading } : values))) setEditing(null); }} /></div>}
            {!locked && !editing && <button type="button" onClick={() => setEditing({})} style={{ ...pill(false), marginBottom: "0.8rem" }}>Set up an institution</button>}
            {government.institutions.length === 0 && !editing && <div style={soft}>{locked ? "No institutions yet." : "No institutions yet. Set one up here, or tell the Advisor what you want built."}</div>}
            <div style={{ display: "grid", gap: "0.8rem", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
              {government.institutions.map((entry) => (editing?.id === entry.id
                ? <InstitutionForm key={entry.id} initial={entry} busy={busy} onCancel={() => setEditing(null)} onSave={async (values) => {
                  // A rename onto another card's name is refused, never written over that card (review, 2026-12-10).
                  const taken = institutionNameTaken(all, { ...values, id: entry.id });
                  if (taken) { setError(`Institution ${taken.name} already exists.`); return; }
                  if (await write((g) => withInstitution(g, { ...values, id: entry.id }))) setEditing(null);
                }} />
                : <InstitutionCard key={entry.id} entry={entry} locked={locked || Boolean(hand && !hand.has(entry))} onEdit={() => setEditing(entry)} onRemove={() => write((g) => withoutInstitution(g, entry.id))} onTalk={() => talk(entry)} />))}
            </div>
          </>
        )}
      </>
  );
  // (On the Power screen it is a part of a page: power/PowerScreen.jsx.)
  if (inPage) return page;
  return (
    <div
      role="dialog"
      aria-label="Government"
      data-oh-government-panel=""
      style={{
        background: "var(--oh-ui-glass-panel, rgba(13,18,27,0.94))",
        backdropFilter: "blur(14px)",
        border: "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.1))",
        borderRadius: "14px",
        bottom: "calc(4.75rem + env(safe-area-inset-bottom, 0px))",
        boxShadow: "0 18px 48px rgba(0,0,0,0.45)",
        color: "white",
        display: "flex",
        flexDirection: "column",
        left: "0.5rem",
        maxHeight: "min(80vh, 780px)",
        position: "fixed",
        width: "min(1000px, calc(100vw - 1rem))",
        zIndex: 9998,
      }}
    >
      <header style={{ alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", flexWrap: mobile ? "wrap" : "nowrap", gap: "0.6rem", padding: "0.85rem 1.1rem" }}>
        <EscapeCloses onClose={onClose} />
        <GovernmentDockIcon />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "1.05rem", fontWeight: 700 }}>Government</div>
          <div style={soft}>Your state's institutions, kept by the game. Each active one acts on its own in every time skip, within what its card says it may do.</div>
        </div>
        {/* (On a phone under the words beside them, which have the whole width.) */}
        <div style={{ display: "flex", gap: "0.6rem", ...(mobile && { flexBasis: "100%", order: 1 }) }}>
          <button type="button" onClick={() => setTab("institutions")} aria-pressed={tab === "institutions"} style={pill(tab === "institutions")}>Institutions</button>
          <button type="button" onClick={() => setTab("changes")} aria-pressed={tab === "changes"} style={pill(tab === "changes")}>Changes</button>
        </div>
        <button type="button" aria-label="Close" onClick={onClose} style={{ ...action(), fontSize: "1rem" }}>✕</button>
      </header>
      <div style={{ overflowY: "auto", padding: "0.6rem 1.1rem 1.1rem" }}>{page}</div>
    </div>
  );
};

// The dock's launcher, and the panel it opens.
export const Government = ({ hovered, setHovered, isOpen, onToggle }) => (
  <>
    {isOpen && <GovernmentPanel onClose={onToggle} />}
    <button
      type="button"
      title="Government"
      aria-label="Government"
      aria-pressed={isOpen}
      data-oh-dock-launcher="government"
      style={{
        alignItems: "center",
        background: isOpen
          ? "var(--oh-ui-glass-active, rgba(59,130,246,0.16))"
          : hovered
            ? "var(--oh-ui-glass-hover, rgba(255,255,255,0.08))"
            : "var(--oh-ui-glass-chip, rgba(255,255,255,0.04))",
        border: isOpen ? "1px solid var(--oh-ui-glass-active-line, rgba(96,165,250,0.34))" : "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.1))",
        borderRadius: "10px",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)",
        color: "white",
        cursor: "pointer",
        display: "flex",
        fontFamily: "inherit",
        height: "3.3rem",
        justifyContent: "center",
        outline: "none",
        transform: hovered ? "translateY(-1px)" : "translateY(0)",
        transition: "all 0.12s ease",
        width: "3.3rem",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onToggle}
    >
      <GovernmentDockIcon />
    </button>
  </>
);
