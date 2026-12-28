/*! Open Historia — talking to the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On their page, and only while TOLD.liss (dials.js) is on. What was said is kept with the Advisor's chats under a name of its own (advisorThreads.js LISS_THREAD), and never told to the
// Advisor or anything else that asks an AI. Nothing said here changes anything in the game: trades, presents and treaties are the buttons beside it.
import React, { useEffect, useRef, useState } from "react";
import { advisorMessagesFor, LISS_THREAD, replaceAdvisorThread } from "../../../runtime/advisorThreads.js";
import { JSON_URLS, readJson } from "../../../runtime/assets.js";
import { mutatePlayerAdvisorState, readPlayerAdvisorMessages } from "../../../runtime/gameState.js";
import { getLibraryState } from "../../../runtime/library.js";
import { playerWriteOptions } from "../../../runtime/playerControlActions.js";
import { getRuntimeValue } from "../../../runtime/runtimeStore.js";
import { askLiss } from "../../AI/lissTalk.js";
import { assertNoTurnRunning } from "../../AI/simulationStatus.js";

const LAST = 12, newId = () => `liss-${globalThis.crypto?.randomUUID?.() || Date.now().toString(36)}`;
export function LissTalk() {
  const [messages, setMessages] = useState(null), [text, setText] = useState(""), [busy, setBusy] = useState(false), [problem, setProblem] = useState(""), asking = useRef(null);
  useEffect(() => { let gone = false; readPlayerAdvisorMessages({ force: true }).then((all) => { if (!gone) setMessages(advisorMessagesFor(all, LISS_THREAD)); }, () => { if (!gone) setProblem("Could not load this chat."); }); return () => { gone = true; asking.current?.abort(); }; }, []);
  const send = async () => {
    const said = text.trim(); if (!said || busy || !messages) return;
    const stop = new AbortController(), campaign = String(getLibraryState()?.activeGameId || ""), left = () => stop.signal.aborted || String(getLibraryState()?.activeGameId || "") !== campaign; asking.current = stop; setBusy(true); setProblem("");
    try {
      assertNoTurnRunning({ kind: "space" });
      const game = await readJson(JSON_URLS.game, { force: true }), date = String(game?.gameDate ?? "").slice(0, 10); if (left()) return;
      const answer = await askLiss({ world: getRuntimeValue("world"), player: String(game?.country ?? ""), date, text: said, messages, signal: stop.signal }); if (left()) return;
      const next = [...messages, { id: newId(), role: "user", text: said, time: date }, { id: newId(), role: "advisor", text: answer, time: date }];
      await mutatePlayerAdvisorState((stored) => replaceAdvisorThread(stored, LISS_THREAD, next), playerWriteOptions(game, campaign)); if (!left()) { setMessages(next); setText(""); }
    } catch (caught) { if (!left()) setProblem(String(caught?.message || caught)); } finally { if (asking.current === stop) { asking.current = null; setBusy(false); } }
  };
  return <article className="oh-liss-talk">
    <small>Talk to them</small>
    {(messages || []).slice(-LAST).map((one) => <p key={one.id} data-his={one.role === "user" ? "" : undefined} data-no-translate="">{one.text}</p>)}
    <textarea rows={2} value={text} disabled={busy || !messages} aria-label="What you say to them" placeholder="Say something" onChange={(event) => setText(event.target.value)} />
    <button type="button" className="oh-space-go" data-quiet="" disabled={busy || !messages || !text.trim()} onClick={() => void send()}>{busy ? "They are thinking" : "Say it"}</button>
    <p className="oh-space-under">Each thing you say is one request to your AI. Nothing said here signs or trades anything.</p>
    {problem && <p role="alert" className="oh-space-no">{problem}</p>}
  </article>;
}
