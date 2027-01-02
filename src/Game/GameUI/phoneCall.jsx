/*! Open Historia — a call on his phone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He rings someone: they pick up or they do not, then each says a line at a time, one request a line (phoneText.js
// speakOnPhone). What is said stays in their conversation as a call (CallCard), so they remember it as they do a text.
import React, { useEffect, useRef, useState } from "react";
import { isComposerSendKey } from "../../runtime/composerKeys.js";
import { useTouchPrimary } from "../../runtime/mobileUi.js";
import { textThreadWith } from "../../runtime/phoneTexts.js";
import { speakOnPhone } from "./phoneText.js";
import { ACCENT, Avatar, EDGE, FONT, INK, INK_FAINT, LINE, ON_ACCENT, WASH } from "./phoneKit.jsx";

const Said = ({ message }) => (
  <div data-no-translate style={{ alignSelf: message.from === "player" ? "flex-end" : "flex-start", background: message.from === "player" ? ACCENT : WASH, borderRadius: "14px", color: message.from === "player" ? ON_ACCENT : INK, fontSize: "0.82rem", fontStyle: message.done ? "italic" : "normal", lineHeight: 1.45, maxWidth: "85%", padding: "0.45rem 0.75rem", whiteSpace: "pre-wrap" }}>{message.text}</div>
);
export const CallScreen = ({ person, phone, onEnd }) => {
  const [call] = useState(() => `call-${Date.now().toString(36)}`);
  // ringing → talking, missed or ended; `busy` while they are speaking.
  const [state, setState] = useState("ringing");
  const [busy, setBusy] = useState(true);
  const [problem, setProblem] = useState("");
  const [draft, setDraft] = useState("");
  const isTouch = useTouchPrimary();
  const endRef = useRef(null);
  const rang = useRef(false);
  // (Their lines in the call; the first of his, the ringing itself, is not a thing he said.)
  const lines = (textThreadWith(phone, person.author)?.messages || []).filter((message) => message.call === call).slice(1);
  useEffect(() => {
    if (rang.current) return;
    rang.current = true;
    speakOnPhone({ person, call, ringing: true })
      .then((answer) => setState(answer.replied ? (answer.ended ? "ended" : "talking") : "missed"))
      .catch((failure) => { setProblem(String(failure?.message || failure)); setState("missed"); })
      .finally(() => setBusy(false));
  }, [person, call]);
  useEffect(() => { endRef.current?.scrollIntoView?.({ block: "end" }); }, [lines.length, busy]);
  const say = async () => {
    const said = draft.trim();
    if (!said || busy || state !== "talking") return;
    setBusy(true);
    setProblem("");
    setDraft("");
    try {
      const answer = await speakOnPhone({ person, text: said, call });
      if (answer.ended) setState("ended");
    } catch (failure) {
      setProblem(String(failure?.message || failure));
    } finally {
      setBusy(false);
    }
  };
  const word = { ringing: "Ringing…", talking: "On the phone", missed: "No answer", ended: "Call ended" }[state];
  return (
    <div data-oh-phone-call={state} style={{ display: "flex", flex: 1, flexDirection: "column", minHeight: 0 }}>
      <div style={{ alignItems: "center", display: "flex", flexDirection: "column", gap: "0.35rem", padding: "1.2rem 1rem 0.8rem", textAlign: "center" }}>
        <Avatar name={person.author} size={state === "ringing" || state === "missed" ? 5 : 3} />
        <div data-no-translate style={{ color: INK, fontSize: "1.1rem", fontWeight: 800 }}>{person.author}</div>
        <div role="status" style={{ color: state === "talking" ? "#4ade80" : INK_FAINT, fontSize: "0.78rem" }}>{word}</div>
      </div>
      <div className="rostra-scroll" style={{ display: "flex", flex: 1, flexDirection: "column", gap: "0.45rem", minHeight: 0, overflowY: "auto", padding: "0.3rem 0.9rem" }}>
        {lines.map((message, index) => <Said key={index} message={message} />)}
        {busy && state === "talking" && <div style={{ color: INK_FAINT, fontSize: "0.76rem" }}>Listening…</div>}
        {problem && <div role="alert" style={{ color: "#fca5a5", fontSize: "0.75rem" }}>{problem}</div>}
        <div ref={endRef} />
      </div>
      {state === "talking" && (
        <div style={{ borderTop: `1px solid ${LINE}`, display: "flex", gap: "0.5rem", padding: "0.55rem 0.75rem" }}>
          <textarea rows={2} value={draft} disabled={busy} aria-label="What you say" placeholder="What you say" onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => { if (isComposerSendKey(event, { touch: isTouch })) { event.preventDefault(); void say(); } }}
            style={{ background: WASH, border: `1px solid ${EDGE}`, borderRadius: "14px", boxSizing: "border-box", color: INK, flex: 1, fontFamily: FONT, fontSize: "0.8rem", minWidth: 0, padding: "0.45rem 0.65rem", resize: "none" }} />
          <button type="button" className="oh-tap" disabled={busy || !draft.trim()} onClick={() => void say()} style={{ background: "#16a34a", border: "none", borderRadius: 999, color: "white", cursor: "pointer", fontFamily: FONT, fontSize: "0.78rem", fontWeight: 800, opacity: busy || !draft.trim() ? 0.5 : 1, padding: "0.5rem 0.9rem" }}>Say</button>
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "center", padding: "0.5rem 0 0.7rem" }}>
        <button type="button" className="oh-tap" onClick={onEnd} style={{ background: state === "ringing" || state === "talking" ? "#dc2626" : WASH, border: "none", borderRadius: 999, color: "white", cursor: "pointer", fontFamily: FONT, fontSize: "0.8rem", fontWeight: 800, padding: "0.6rem 1.5rem" }}>{state === "ringing" || state === "talking" ? "Hang up" : "Back to texts"}</button>
      </div>
    </div>
  );
};

// A call in their conversation: how it went, and every line of it when opened.
export const CallCard = ({ messages }) => {
  const [open, setOpen] = useState(false);
  // (Face to face there was no ringing first: every line of it was said.)
  const here = messages[0]?.here, lines = here ? messages : messages.slice(1);
  return (
    <div style={{ alignSelf: "center", background: WASH, border: `1px solid ${EDGE}`, borderRadius: "14px", maxWidth: "94%", padding: "0.4rem 0.7rem", width: lines.length && open ? "94%" : "auto" }}>
      <button type="button" className="oh-tap" disabled={!lines.length} aria-expanded={open} onClick={() => setOpen((was) => !was)} style={{ background: "none", border: "none", color: INK, cursor: lines.length ? "pointer" : "default", fontFamily: FONT, fontSize: "0.75rem", fontWeight: 700, padding: 0, width: "100%" }}>
        {here ? (open ? "Hide the talk" : "You talked face to face. Show the talk") : lines.length ? (open ? "Hide the call" : "You spoke on the phone. Show the call") : "You called. No answer"}
      </button>
      {open && <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", marginTop: "0.45rem" }}>{lines.map((message, index) => <Said key={index} message={message} />)}</div>}
    </div>
  );
};
