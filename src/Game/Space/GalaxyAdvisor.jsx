/*! Open Historia — the galaxy's own chat in the Advisor's window © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a new advisor tab that only is unlocked in galaxy mode so chat is separate so rules aren't just added to" (jj, 2026-12-26). It is there from the day his
// galaxy is open (runtime/space/age/galaxy.js), and keeps its own talk (advisorThreads.js GALAXY_THREAD). Whoever is his Advisor speaks here too, and is
// told only what is his up there (runtime/space/age/galaxyAdvisor.js). What he orders is done by the same functions his buttons call
// (runtime/space/age/orders.js), all of one answer as one entry in his history of changes; what came of each stands under the answer, with its Undo.
import React, { useCallback, useEffect, useRef, useState } from "react";
import { GALAXY_THREAD, advisorMessagesFor, replaceAdvisorThread } from "../../runtime/advisorThreads.js";
import { observeAdvisorCampaign } from "../../runtime/advisorCampaign.js";
import { isComposerSendKey } from "../../runtime/composerKeys.js";
import { JSON_URLS, readJson } from "../../runtime/assets.js";
import { mutatePlayerAdvisorState, mutateWorldState, readPlayerAdvisorMessages } from "../../runtime/gameState.js";
import { getLibraryState, subscribeToLibraryState } from "../../runtime/library.js";
import { useTouchPrimary } from "../../runtime/mobileUi.js";
import { useIsMobile } from "../../runtime/useIsMobile.js";
import COUNTRY_NAMES from "../../runtime/generated/countryNames.js";
import { playerWriteOptions } from "../../runtime/playerControlActions.js";
import { undoPlanFor, undoRecordChange, withRecordChange } from "../../runtime/recordChanges.js";
import { getRuntimeValue } from "../../runtime/runtimeStore.js";
import { advisorNamed } from "../../runtime/space/age/galaxyAdvisor.js";
import { dayIn, withOrders, withoutOrders } from "../../runtime/space/age/orders.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { askGalaxyAdvisor } from "../AI/galaxyAdvisor.js";
import { assertNoTurnRunning, isSimulationBusy } from "../AI/simulationStatus.js";
import AdvisorMic from "../GameUI/AdvisorMic.jsx";
import { AdvisorTurn, LongWords, Newest, readScroll, toNewest } from "../GameUI/AdvisorWindow.jsx";
import Markdown from "../GameUI/markdown.jsx";
import { useUnseenEventIds } from "../GameUI/useUnseenEvents.js";
import { landsFor } from "./OverCountry.jsx";
import { sized } from "../../runtime/interfaceSize.js";
import "./galaxyAdvisor.css";

const LANDS = [...new Set(Object.values(COUNTRY_NAMES))], FIRST = 14, MORE = 20, MOVED_ON = "The date has moved on since you asked. Tell me again and it is done.";
const selectChanges = (world) => world?.recordChanges ?? null, newId = (kind) => `${kind}-${globalThis.crypto?.randomUUID?.() || Date.now().toString(36)}`;
const undoneIn = (changes, id) => Boolean((Array.isArray(changes) ? changes : []).find((row) => row?.id === id)?.undone);
const gameNow = async () => { const game = await readJson(JSON_URLS.game, { force: true }); return { game, player: String(game?.country ?? ""), date: String(game?.gameDate ?? "").slice(0, 10), round: Number(game?.round) || 0 }; };

// What the game made of the orders in one answer.
const CameOf = ({ msg, changes, wait }) => {
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), entry = (Array.isArray(changes) ? changes : []).find((row) => row?.id === msg.changeId), plan = entry && !entry.undone ? undoPlanFor({ recordChanges: changes }, entry.id) : null, later = plan ? Math.max(0, plan.entries.length - 1) : 0;
  const undo = async () => {
    setBusy(true); setError("");
    try { assertNoTurnRunning({ kind: "space" }); let why = ""; await mutateWorldState((world) => { const back = undoRecordChange(world, msg.changeId); why = back.blocked || ""; return why ? null : back.world; }, { asItWas: true }); if (why) setError(why); } catch (caught) { setError(String(caught?.message || caught)); } finally { setBusy(false); }
  };
  return (
    <div className="oh-ga-came" data-undone={entry?.undone ? "" : undefined}>
      <ul>{msg.orders.map((row, n) => <li key={n} data-done={row.done ? "" : undefined}><i aria-hidden="true">{row.done ? "✓" : "✕"}</i><span data-no-translate="">{row.says}</span></li>)}</ul>
      {entry?.undone ? <p>Undone.</p> : plan ? <p>{plan.blocked || <button type="button" disabled={busy || wait} onClick={undo} title={later ? `This also takes back ${later} later change${later === 1 ? "" : "s"} to the same records.` : "Put it all back as it was before this answer."}>{busy ? "Undoing…" : later ? `Undo (and ${later} later)` : "Undo"}</button>}</p> : null}
      {error && <p role="alert">{error}</p>}
    </div>
  );
};

export const GalaxyAdvisor = ({ hidden = false, called = "", onClose }) => {
  const phone = useIsMobile(), [away, setAway] = useState(false), [messages, setMessages] = useState([]), [ready, setReady] = useState(false), [problem, setProblem] = useState(""), [busy, setBusy] = useState(false), [input, setInput] = useState(""), [shown, setShown] = useState(FIRST), [clearing, setClearing] = useState(false), [typed, setTyped] = useState(false);
  const live = useRef(messages), epoch = useRef(0), asking = useRef(null), list = useRef(null), lastTop = useRef(0), field = useRef(null), follow = useRef(true), touch = useTouchPrimary(), unread = useUnseenEventIds().size > 0, changes = useRuntimeState("world", selectChanges);
  const speaker = useRuntimeState("world", (world) => advisorNamed(world, called)) || "Advisor";
  const put = useCallback((next) => { live.current = next; setMessages(next); return next; }, []);

  useEffect(() => observeAdvisorCampaign(epoch, getLibraryState, subscribeToLibraryState), []);
  useEffect(() => () => asking.current?.abort(), []);
  const load = useCallback(async () => { try { put(advisorMessagesFor(await readPlayerAdvisorMessages({ force: true }), GALAXY_THREAD)); setReady(true); setProblem(""); } catch { setProblem("Could not load this chat."); } }, [put]);
  useEffect(() => { void load(); }, [load]);
  // (A turn rolled back, or a save loaded, changes what is kept of it.)
  useEffect(() => {
    const changed = (event) => { if (event?.detail?.url === JSON_URLS.advisor && !asking.current) put(advisorMessagesFor(event.detail.value, GALAXY_THREAD)); };
    window.addEventListener("oh:runtime-json-updated", changed); return () => window.removeEventListener("oh:runtime-json-updated", changed);
  }, [put]);
  useEffect(() => { if (!hidden && follow.current) toNewest(list.current); }, [messages, busy, hidden]);
  useEffect(() => { if (!clearing) return undefined; const timer = setTimeout(() => setClearing(false), 4000); return () => clearTimeout(timer); }, [clearing]);
  useEffect(() => { const box = field.current; if (box && !hidden) { box.style.height = "0"; box.style.height = `${Math.min(box.scrollHeight, sized(220))}px`; } }, [input, hidden]);

  const send = async (typed, { again = false } = {}) => {
    const text = String(typed ?? "").trim(); if (!text || asking.current || !ready || unread) return;
    const stop = new AbortController(), from = epoch.current, campaign = String(getLibraryState()?.activeGameId || ""), left = () => epoch.current !== from || stop.signal.aborted;
    asking.current = stop; setBusy(true); setProblem(""); follow.current = true;
    const before = again ? live.current.slice(0, live.current.findLastIndex((one) => one.role === "user")) : live.current;
    let options;
    try {
      assertNoTurnRunning({ kind: "space" });
      const { game, player, date, round } = await gameNow(); if (left()) return;
      const world = getRuntimeValue("world"), save = (rows) => mutatePlayerAdvisorState((stored) => replaceAdvisorThread(stored, GALAXY_THREAD, rows), options);
      options = playerWriteOptions(game, campaign);
      const asked = put([...before, { id: newId("galaxy-ask"), role: "user", text, time: date, at: new Date().toISOString() }]); setInput((now) => (again || now.trim() !== text ? now : "")); await save(asked); if (left()) return;
      const said = before.map((one) => (one.changeId && undoneIn(world?.recordChanges, one.changeId) ? { ...one, undone: true } : one));
      let reply;
      try { reply = await askGalaxyAdvisor({ world, player, date, text, messages: said, name: advisorNamed(world, called), signal: stop.signal, onChunk: (_part, full) => { if (!left()) put([...asked, { role: "advisor", text: withoutOrders(full), time: date, streaming: true }]); } }); } catch (caught) {
        if (left()) return;
        await save(put([...asked, { id: newId("galaxy-reply"), role: "error", text: String(caught?.message || caught), time: date }])); return;
      }
      if (left()) return;
      // Done in the world as it stands now, and only on the day he said it.
      const changeId = newId("change"), now = await gameNow(); if (left()) return;
      let answers = [];
      const order = (on) => withOrders(on, player, reply, { date, round }, { countries: landsFor(on, LANDS) });
      if (now.date !== date || now.round !== round || now.player !== player || isSimulationBusy()) answers = order(getRuntimeValue("world")).answers.map((one) => ({ ...one, done: false, says: MOVED_ON }));
      else if (order(getRuntimeValue("world")).answers.length) await mutateWorldState((on) => { if (left()) return null; const next = order(on); answers = next.answers; return next.world === on ? null : withRecordChange(on, next.world, { id: changeId, source: "Advisor (Galaxy)", date, round, player }); }, options);
      if (left()) return;
      await save(put([...asked, { id: newId("galaxy-reply"), role: "advisor", text: withoutOrders(reply), time: date, at: new Date().toISOString(), ...(answers.length ? { orders: answers, ...(answers.some((one) => one.done) ? { changeId } : {}) } : {}) }]));
    } catch (caught) { if (!left()) { setProblem(String(caught?.message || caught)); put(live.current.filter((one) => !one.streaming)); } } finally { if (asking.current === stop) { asking.current = null; setBusy(false); } }
  };
  const clear = async () => {
    if (!clearing) { setClearing(true); return; }
    setClearing(false);
    try { const { game } = await gameNow(); await mutatePlayerAdvisorState((stored) => replaceAdvisorThread(stored, GALAXY_THREAD, []), playerWriteOptions(game, String(getLibraryState()?.activeGameId || ""))); put([]); } catch (caught) { setProblem(String(caught?.message || caught)); }
  };

  const last = messages.at(-1), hiddenAbove = Math.max(0, messages.length - shown), shut = busy || !ready || unread;
  return (
    <section className="oh-ga" hidden={hidden} aria-label="The galaxy">
      <header className="oh-ga-head">
        <h2 data-no-translate="">{speaker}</h2>
        {messages.length > 0 && <button type="button" className="oh-tap" disabled={busy} onClick={clear}>{clearing ? "Press again to clear" : "Clear chat"}</button>}
        {!phone && <AdvisorTurn />}
        {onClose && <button type="button" className="oh-tap oh-ga-shut" onClick={onClose} aria-label="Close advisor" title="Close advisor">✕</button>}
      </header>
      <div className="oh-advisor-messages" ref={list} onScroll={(event) => { const read = readScroll(event.currentTarget, lastTop.current, follow.current); lastTop.current = read.top; follow.current = read.following; setAway(read.away && !read.following); }}>
        {ready && !messages.length && <p className="oh-ga-none">This chat is for what you have among the stars. Ask how it stands, or say what you want done, and it is done as you say it. Your life on Earth stays in the other chat.</p>}
        {hiddenAbove > 0 && <button type="button" className="oh-tap-row oh-advisor-message-history" onClick={() => { follow.current = false; setShown(shown + MORE); }}>Show earlier messages</button>}
        {messages.slice(hiddenAbove).map((msg, at) => (
          <div className="oh-advisor-message-row" data-role={msg.role} key={msg.id || `now-${at}`}>
            {msg.role !== "user" && <span className="oh-advisor-speaker" data-no-translate={msg.role === "error" ? undefined : ""}>{msg.role === "error" ? "That didn't work" : speaker}</span>}
            <div className="oh-advisor-message-body" data-role={msg.role} data-no-translate={msg.role === "user" ? "" : undefined}>
              {msg.role === "advisor" ? <Markdown className="advisor-markdown" written>{msg.text}</Markdown> : msg.role === "user" ? <LongWords text={msg.text} /> : msg.text}
              {msg.orders?.length > 0 && <CameOf msg={msg} changes={changes} wait={busy || unread} />}
              {msg.role === "error" && msg === last && <p className="oh-ga-again"><button type="button" disabled={shut} onClick={() => void send(messages.findLast((one) => one.role === "user")?.text, { again: true })}>Try again</button></p>}
            </div>
            {msg.time && msg.role === "advisor" && !msg.streaming && <span className="oh-advisor-message-time">{dayIn(msg.time)}</span>}
          </div>
        ))}
        {busy && !last?.streaming && <div className="oh-advisor-message-row" role="status"><span className="oh-advisor-speaker" data-no-translate="">{speaker}</span><div className="oh-advisor-message-body" data-role="advisor">Thinking…</div></div>}
      </div>
      <Newest shown={away} onPress={() => { follow.current = true; setAway(false); toNewest(list.current, true); }} />
      {problem && <p className="oh-ga-problem" role="alert">{problem}{!ready && <button type="button" onClick={() => void load()}>Try again</button>}</p>}
      {unread && <p className="oh-ga-problem">Finish reading the latest events first.</p>}
      <div className="oh-advisor-composer">
        <div className="oh-advisor-composer-field">
          <textarea ref={field} className="oh-advisor-composer-input" rows={1} value={input} disabled={!ready} aria-label="Your message" placeholder="Ask, or say what to do up there" enterKeyHint="enter" onChange={(event) => { setInput(event.target.value); setTyped(Boolean(event.target.value.trim())); }} onKeyDown={(event) => { if (isComposerSendKey(event, { touch })) { event.preventDefault(); void send(input); } }} />
          <AdvisorMic disabled={shut} hidden={typed && Boolean(input.trim())} input={input} onInput={(text) => { setTyped(false); setInput(text); }} onSend={(heard) => void send(heard)} threadKey={GALAXY_THREAD} />
        </div>
        <button type="button" className="oh-advisor-send" aria-label="Send message" title="Send message" disabled={shut || !input.trim()} onClick={() => void send(input)}>
          <svg aria-hidden="true" focusable="false" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5m-7 7 7-7 7 7" /></svg>
        </button>
      </div>
    </section>
  );
};
