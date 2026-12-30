/*! Open Historia — the laws panel © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "A laws panel would be amazing" (a player, 2026-12-07).
//
// A launcher on the dock (hudDock.js "laws") opens the player's country's laws:
// those in force, each with what it says and since when, and those repealed. The
// player may proclaim a law (a title and its text), amend one, repeal one (it is
// kept, as repealed) or strike one from the record (a mistake). Every reading that
// is told the scenario's rules is told the laws in force with them, and the time
// skip after a change is told of it (runtime/laws.js lawsBlock). Laws are kept by area, and a law the story passed
// (a time skip's, from a chat or an event) is marked as the story's. Nothing is
// written while a turn is being worked out, nor in a shared game (the host's world).

import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { EscapeCloses } from "./useEscape.js";
import React, { useMemo, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { LAW_AREAS, LAW_SUMMARY_MOST, LAW_TEXT_MOST, LAW_TITLE_MOST, lawsOf, withAmendedLaw, withProclaimedLaw, withRepealedLaw, withoutLaw } from "../../runtime/laws.js";
import { directLawCountries, domesticHome } from "../../runtime/domesticPoliticsContext.js";
import { withRecordChange } from "../../runtime/recordChanges.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";
const dayWords = (date) => formatGameDateReadable(date, "D MMM YYYY") || date;

const selectGame = (game) => ({
  country: String(game?.country ?? ""),
  gameDate: String(game?.gameDate ?? ""),
  round: Number(game?.round) || 0,
});
const NONE = Object.freeze([]);
const selectLaws = (world) => (Array.isArray(world?.laws) ? world.laws : NONE);

const soft = { color: "#bfc5cb", fontSize: "0.88rem", lineHeight: 1.5 };
const field = {
  background: "rgba(0,0,0,0.35)",
  border: "1px solid rgba(255,255,255,0.14)",
  borderRadius: "8px",
  boxSizing: "border-box",
  color: "white",
  fontFamily: "inherit",
  fontSize: "0.85rem",
  padding: "0.55rem 0.7rem",
  width: "100%",
};
const pill = (active = false) => ({
  background: active ? "var(--oh-ui-glass-active, rgba(59,130,246,0.16))" : "var(--oh-ui-glass-chip, rgba(255,255,255,0.05))",
  border: "1px solid var(--oh-ui-glass-line, rgba(255,255,255,0.12))",
  borderRadius: "999px",
  color: active ? "white" : "rgba(255,255,255,0.75)",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.78rem",
  fontWeight: 600,
  padding: "0.3rem 0.75rem",
});
const action = (tone = "plain") => ({
  background: "transparent",
  border: "none",
  color: tone === "danger" ? "#fca5a5" : "rgba(255,255,255,0.7)",
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.78rem",
  fontWeight: 600,
  padding: "0.15rem 0.35rem",
});

// A scroll with a seal: the launcher's mark, in the dock's one stroke family.
export const LawsDockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 3h11a2 2 0 0 1 2 2v12" />
    <path d="M6 3a2 2 0 0 0-2 2v1h4" />
    <path d="M6 3a2 2 0 0 1 2 2v14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-2H10" />
    <path d="M11 8h5M11 12h5" />
  </svg>
);

const LawForm = ({ initial = null, busy, error, onSave, onCancel }) => {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [text, setText] = useState(initial?.text ?? "");
  const [area, setArea] = useState(initial?.area ?? LAW_AREAS[0]);
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const ready = title.trim().length > 0 && !busy;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (ready) onSave({ title: title.trim(), text: text.trim(), area, summary: summary.trim() });
      }}
      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", marginBottom: "0.75rem", padding: "0.75rem" }}
    >
      <label htmlFor="oh-law-title" style={{ ...soft, display: "block", fontWeight: 600, marginBottom: "0.3rem" }}>Title</label>
      <input id="oh-law-title" autoFocus type="text" maxLength={LAW_TITLE_MOST} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="The Citizens' Voice Act" style={field} />
      <label htmlFor="oh-law-area" style={{ ...soft, display: "block", fontWeight: 600, margin: "0.65rem 0 0.3rem" }}>Area</label>
      <select id="oh-law-area" value={area} onChange={(event) => setArea(event.target.value)} style={field}>
        {LAW_AREAS.map((choice) => <option key={choice} value={choice}>{choice}</option>)}
      </select>
      <label htmlFor="oh-law-summary" style={{ ...soft, display: "block", fontWeight: 600, margin: "0.65rem 0 0.3rem" }}>In one line</label>
      <input id="oh-law-summary" type="text" maxLength={LAW_SUMMARY_MOST} value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="Monthly citizen votes the government must answer." style={field} />
      <div style={{ ...soft, marginTop: "0.2rem" }}>What the world is told of it once it is no longer new. Left empty, the start of its text is used.</div>
      <label htmlFor="oh-law-text" style={{ ...soft, display: "block", fontWeight: 600, margin: "0.65rem 0 0.3rem" }}>What it says</label>
      <textarea id="oh-law-text" rows={6} maxLength={LAW_TEXT_MOST} value={text} onChange={(event) => setText(event.target.value)} placeholder="Citizens vote each month on the issues that matter most to them, and the government answers the top three." style={{ ...field, resize: "vertical" }} />
      <div data-no-translate style={{ ...soft, textAlign: "right" }}>{text.length}/{LAW_TEXT_MOST}</div>
      {error && <div role="alert" style={{ color: "#fca5a5", fontSize: "0.8rem", marginTop: "0.35rem" }}>{error}</div>}
      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end", marginTop: "0.6rem" }}>
        <button type="button" onClick={onCancel} style={pill(false)}>Cancel</button>
        <button type="submit" disabled={!ready} style={{ ...pill(true), opacity: ready ? 1 : 0.5 }}>
          {busy ? <>Saving…</> : initial ? <>Save the amendment</> : <>Proclaim it</>}
        </button>
      </div>
    </form>
  );
};

const LawCard = ({ law, locked, onAmend, onRepeal, onStrike }) => {
  const [open, setOpen] = useState(false);
  const [sure, setSure] = useState("");
  const repealed = law.status === "repealed";
  return (
    <div data-oh-law={law.id} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", marginBottom: "0.5rem", opacity: repealed ? 0.6 : 1, padding: "0.65rem 0.75rem" }}>
      <button type="button" onClick={() => setOpen((value) => !value)} style={{ alignItems: "baseline", background: "transparent", border: "none", color: "white", cursor: "pointer", display: "flex", fontFamily: "inherit", gap: "0.5rem", padding: 0, textAlign: "left", width: "100%" }}>
        <span data-no-translate style={{ flex: 1, fontSize: "0.88rem", fontWeight: 700, textDecoration: repealed ? "line-through" : "none" }}>{law.title}</span>
        {law.source === "story" && <span title="Passed in the story: a chat or a time skip" style={{ ...soft, border: "1px solid rgba(255,255,255,0.14)", borderRadius: "999px", flex: "0 0 auto", fontSize: "0.75rem", padding: "0.05rem 0.45rem" }}>From the story</span>}
        <span style={{ ...soft, flex: "0 0 auto" }}>{repealed ? <>Repealed {dayWords(law.repealed)}</> : <>Since {dayWords(law.enacted)}</>}</span>
      </button>
      {!open && law.summary ? <div data-no-translate style={{ ...soft, marginTop: "0.25rem" }}>{law.summary}</div> : null}
      {open && (
        <>
          {law.text ? <div data-no-translate style={{ color: "rgba(255,255,255,0.82)", fontSize: "0.8rem", lineHeight: 1.5, marginTop: "0.45rem", whiteSpace: "pre-wrap" }}>{law.text}</div> : null}
          {!locked && (
            <div style={{ alignItems: "center", display: "flex", gap: "0.35rem", justifyContent: "flex-end", marginTop: "0.5rem" }}>
              {sure === "repeal" ? (
                <><span style={soft}>Repeal it?</span><button type="button" style={action("danger")} onClick={() => onRepeal(law)}>Repeal</button><button type="button" style={action()} onClick={() => setSure("")}>Keep it</button></>
              ) : sure === "strike" ? (
                <><span style={soft}>Strike it from the record, as if it never was?</span><button type="button" style={action("danger")} onClick={() => onStrike(law)}>Strike it</button><button type="button" style={action()} onClick={() => setSure("")}>Keep it</button></>
              ) : (
                <>
                  {!repealed && <button type="button" style={action()} onClick={() => onAmend(law)}>Amend</button>}
                  {!repealed && <button type="button" style={action("danger")} onClick={() => setSure("repeal")}>Repeal</button>}
                  <button type="button" style={action("danger")} onClick={() => setSure("strike")}>Strike from the record</button>
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

// `place`: the country whose page this stands on (power/VotesTab.jsx); without one, the one he plays or leads.
export const LawsPanel = ({ onClose = null, inPage = false, place = "" }) => {
  const game = useRuntimeState("game", selectGame);
  const all = useRuntimeState("world", selectLaws);
  const shared = inSharedGame();
  // The countries whose laws are his to make: the one he plays, or, one person, those he leads (directLawCountries). Else his home's
  // are here to read.
  const [mine, home] = useRuntimeState("world", world =>
    [directLawCountries(world, [game.country], shared), domesticHome(world, game.country)],
    JSON.stringify([game.country, shared]));
  const personal = place ? !mine.includes(place) : mine.length === 0;
  const [picked, setPicked] = useState("");
  const jurisdiction = place ? place : personal ? home : mine.find((country) => country === picked) || mine[0];
  const asLeader = !personal && jurisdiction !== game.country;
  const laws = useMemo(() => jurisdiction ? lawsOf(all, jurisdiction) : [], [all, jurisdiction]);
  const legacy = useMemo(() => personal || asLeader ? lawsOf(all, game.country) : [], [personal, asLeader, all, game.country]);
  const inForce = laws.filter((law) => law.status === "in force").reverse();
  const repealed = laws.filter((law) => law.status === "repealed").reverse();
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const locked = shared || personal;

  // Every change is one write of the world's laws, refused while a turn is being worked out.
  const write = async (change) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      let refused = "";
      await mutateWorldState((world) => {
        if (inSharedGame() || !directLawCountries(world, [game.country]).includes(jurisdiction)) {
          refused = "Only a government can change these laws.";
          return null;
        }
        const result = change(world?.laws);
        if (result.error) {
          refused = result.error;
          return null;
        }
        return withRecordChange(world, { ...world, laws: result.laws }, {
          source: "You (Laws)", player: game.country, date: game.gameDate, round: game.round,
        });
      });
      if (refused) throw new Error(refused);
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const save = async ({ title, text, area, summary }) => {
    const done = editing === "new"
      ? await write((list) => withProclaimedLaw(list, { country: jurisdiction, title, text, area, summary, enacted: game.gameDate, enactedRound: game.round }))
      : await write((list) => withAmendedLaw(list, editing.id, { title, text, area, summary, amended: game.gameDate, amendedRound: game.round }));
    if (done) setEditing(null);
  };

  const page = (
      <>
        <div style={{ ...soft, marginBottom: "0.75rem" }}>The laws your country has passed in play. Everyone in the world knows those in force, and the next time skip shows a new, amended or repealed law at work. Laws you agree in a chat, or that the story has your government pass, are filed here too.</div>
        {shared ? <div style={{ ...soft, marginBottom: "0.75rem" }}>In a shared game the host keeps the laws.</div> : null}
        {personal && <div style={{ ...soft, marginBottom: "0.75rem" }}>You can ask your Advisor about laws at home. Only a government can change them.</div>}
        {asLeader && !place && mine.length > 1 && !editing && (
          <div role="group" aria-label="Country" style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.75rem" }}>
            {mine.map((country) => <button key={country} type="button" aria-pressed={country === jurisdiction} onClick={() => setPicked(country)} style={pill(country === jurisdiction)}><span data-no-translate>{country}</span></button>)}
          </div>
        )}
        {asLeader && !shared && <div style={{ ...soft, marginBottom: "0.75rem" }}>You lead this country, so its laws are yours to make. You can also tell your Advisor what law you want.</div>}
        {!locked && editing ? (
          <LawForm key={editing === "new" ? "new" : editing.id} initial={editing === "new" ? null : editing} busy={busy} error={error} onSave={save} onCancel={() => { setEditing(null); setError(""); }} />
        ) : !locked ? (
          <button type="button" onClick={() => { setError(""); setEditing("new"); }} style={{ ...pill(true), display: "block", marginBottom: "0.85rem", padding: "0.55rem", width: "100%" }}>Proclaim a law</button>
        ) : null}
        {!editing && error && <div role="alert" style={{ color: "#fca5a5", fontSize: "0.8rem", marginBottom: "0.5rem" }}>{error}</div>}
        <div style={{ ...soft, fontWeight: 700, margin: "0.25rem 0 0.45rem" }}><span>In force</span> <span data-no-translate>({inForce.length})</span></div>
        {inForce.length === 0 && <div style={{ ...soft, marginBottom: "0.75rem" }}>No laws yet.</div>}
        {LAW_AREAS.map((area) => {
          const here = inForce.filter((law) => law.area === area);
          if (!here.length) return null;
          return (
            <section key={area} aria-label={area} style={{ marginBottom: "0.4rem" }}>
              <div style={{ ...soft, fontSize: "0.78rem", fontWeight: 600, margin: "0.35rem 0 0.3rem" }}>{area}</div>
              {here.map((law) => (
                <LawCard key={law.id} law={law} locked={locked || busy} onAmend={(chosen) => { setError(""); setEditing(chosen); }} onRepeal={(chosen) => write((list) => withRepealedLaw(list, chosen.id, { repealed: game.gameDate, repealedRound: game.round }))} onStrike={(chosen) => write((list) => withoutLaw(list, chosen.id))} />
              ))}
            </section>
          );
        })}
        {repealed.length > 0 && <div style={{ ...soft, fontWeight: 700, margin: "0.85rem 0 0.45rem" }}><span>Repealed</span> <span data-no-translate>({repealed.length})</span></div>}
        {repealed.map((law) => (
          <LawCard key={law.id} law={law} locked={locked || busy} onAmend={() => {}} onRepeal={() => {}} onStrike={(chosen) => write((list) => withoutLaw(list, chosen.id))} />
        ))}
        {legacy.length > 0 && <details>
          <summary>Earlier records under your name</summary>
          {legacy.map(law => <LawCard key={law.id} law={law} locked />)}
        </details>}
      </>
  );
  // (On the Power screen it is a part of a page: power/VotesTab.jsx.)
  if (inPage) return page;
  return (
    <div
      role="dialog"
      aria-label="Laws"
      data-oh-laws-panel=""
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
        maxHeight: "min(78vh, 760px)",
        position: "fixed",
        width: "min(560px, calc(100vw - 1rem))",
        zIndex: 9998,
      }}
    >
      <header style={{ alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", gap: "0.6rem", padding: "0.9rem 1.1rem" }}>
        <EscapeCloses onClose={onClose} />
        <LawsDockIcon />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "1.05rem", fontWeight: 700 }}>Laws</div>
          <div style={soft}>{jurisdiction ? <span data-no-translate>{jurisdiction}</span> : "Home country unknown"}</div>
        </div>
        <button type="button" aria-label="Close" onClick={onClose} style={{ ...action(), fontSize: "1rem" }}>✕</button>
      </header>
      <div style={{ overflowY: "auto", padding: "0.85rem 1.1rem 1.1rem" }}>{page}</div>
    </div>
  );
};

// The dock's launcher, and the panel it opens.
export const Laws = ({ hovered, setHovered, isOpen, onToggle }) => (
  <>
    {isOpen && <LawsPanel onClose={onToggle} />}
    <button
      type="button"
      title="Laws"
      aria-label="Laws"
      aria-pressed={isOpen}
      data-oh-dock-launcher="laws"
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
      <LawsDockIcon />
    </button>
  </>
);
