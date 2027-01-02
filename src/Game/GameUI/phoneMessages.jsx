/*! Open Historia — his phone's Messages: every conversation he has, and a text conversation © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Part of his phone (phone.jsx), kept apart so each piece stays readable (the review of 2026-12-12).

import React, { useEffect, useRef, useState } from "react";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { shortDay } from "./shortDay.js";
import { readAdvisorMessages, readChatsState, readEventsState } from "../../runtime/gameState.js";
import { useTouchPrimary } from "../../runtime/mobileUi.js";
import { CHIEF_ADVISOR_THREAD, advisorContacts, advisorGroups, advisorMessagesFor, chiefAdvisorProfile, withIdentityNames } from "../../runtime/advisorThreads.js";
import { normalizeRostra } from "../../runtime/rostraPeople.js";
import { markOf, newSince } from "./phoneSeen.js";
import { answerPhoneGift, answerPhoneText } from "./phoneText.js";
import { useAnswering, useWhyNoAnswer } from "./phoneAnswering.js";
import { RetryButton } from "./RetryButton.jsx";
import { askForEvening } from "./evening/eveningOpen.js";
import { toYou } from "./household.jsx";
import { keepUnsent, unsentTo } from "./phoneUnsent.js";
import { Link } from "./window/Link.jsx";
import { canTextDirty, dirtyLines, heatNow, heatWord } from "../../runtime/dirtyTexts.js";
import { CallCard } from "./phoneCall.jsx";
import { useTurnRunning } from "./useTurnRunning.js";
import { isComposerSendKey } from "../../runtime/composerKeys.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";
import { normalizePhone, textThreadWith, withTextsRead } from "../../runtime/phoneTexts.js";
import { normalizeSchedule, whenInDay, withoutPlan } from "../../runtime/schedule.js";
import { assertNoTurnRunning } from "../AI/simulationStatus.js";
import { DM_MAX_CHARS } from "../../runtime/rostraPeople.js";
import { useAiOff } from "../../runtime/aiSwitch.js";
import { AiOffNote } from "./aiOffNote.jsx";
import { ACCENT, AppBar, Avatar, BADGE, BackGlyph, EDGE, FONT, INK, INK_FAINT, INK_SOFT, LINE, ON_ACCENT, PenGlyph, WASH, text, weekdayOf, when } from "./phoneKit.jsx";

// --- His conversations ---------------------------------------------------------------------------
const chatName = (chat) => text(chat?.title) || (Array.isArray(chat?.countries) ? chat.countries.map((c) => text(typeof c === "string" ? c : c?.name)).filter(Boolean).join(", ") : "") || "Conversation";
const isMine = (message) => String(message?.role ?? message?.sender ?? "").toLowerCase() === "user";
const lastSaid = (messages) => [...messages].reverse().find((m) => text(m?.text)) || null;
const theirMarks = (messages, theirs) => messages.filter(theirs).slice(-60).map((m) => markOf(m?.time ?? m?.date, m?.text));

// Every conversation as one list: { key, kind, name, sub, last, mine, time, marks }.
// `marks`: the other side's messages (markOf), for the badge.
// In a game where he is one person the Advisor is the voice the game is played through, not someone who texts
// him, so its own thread is left out (its contacts and groups are people and stay).
export const conversationsOf = ({ chats, advisor, rostra, phone, identities = [], person = false, onPhone = false }) => {
  const list = [];
  // His texts with the people in his life (runtime/phoneTexts.js), opened here on the phone.
  for (const thread of normalizePhone(phone).threads) {
    const last = thread.messages.at(-1);
    list.push({ key: `text:${thread.author}`, kind: "text", person: { author: thread.author, role: thread.role }, name: thread.author, sub: thread.role || thread.country,
      last: text(last?.text), mine: last?.from === "player", time: text(last?.date), marks: [], read: thread.readTo, messages: thread.messages });
  }
  // And his group chats (runtime/phoneGroups.js).
  for (const group of normalizePhone(phone).groups || []) {
    const last = group.messages.at(-1);
    list.push({ key: `group:${group.id}`, kind: "group", id: group.id, name: group.name, sub: group.members.join(", "),
      last: last ? `${last.from === "player" ? "" : `${last.from.split(" ")[0]}: `}${text(last.text)}` : "", mine: last?.from === "player", time: text(last?.date), marks: [], read: group.readTo, messages: group.messages });
  }
  const profile = chiefAdvisorProfile(advisor);
  const chief = advisorMessagesFor(advisor, CHIEF_ADVISOR_THREAD).filter((m) => m?.role === "user" || m?.role === "advisor");
  const chiefLast = lastSaid(chief);
  if (!person) list.push({ key: `advisor:${CHIEF_ADVISOR_THREAD}`, kind: "advisor", id: CHIEF_ADVISOR_THREAD, name: profile?.name || "Advisor", sub: profile?.title || "Your advisor",
    last: text(chiefLast?.text), mine: chiefLast?.role === "user", time: text(chiefLast?.time), marks: theirMarks(chief, (m) => m.role === "advisor"), pinned: 1 });
  for (const entry of [...withIdentityNames(advisorContacts(advisor), identities), ...advisorGroups(advisor)]) {
    if (entry.archived) continue;
    const said = advisorMessagesFor(advisor, entry.id).filter((m) => m?.role === "user" || m?.role === "advisor");
    const last = lastSaid(said);
    list.push({ key: `advisor:${entry.id}`, kind: "advisor", id: entry.id, name: text(entry.name) || "Contact", sub: text(entry.title),
      last: text(last?.text), mine: last?.role === "user", time: text(last?.time), marks: theirMarks(said, (m) => m.role === "advisor") });
  }
  // (Where he is one person they are on his phone as texts and group chats already: runtime/phoneChats.js.)
  for (const chat of Array.isArray(chats) && !onPhone ? chats : []) {
    const said = (Array.isArray(chat?.messages) ? chat.messages : []).filter((m) => text(m?.text));
    const last = lastSaid(said);
    // Nothing said in it yet: in a one-person game that is only a chat once opened with someone he texts ("Rosalind is
    // in Messages twice, and one of them is empty", the phone plan, 2026-12-16).
    if (person && !said.length) continue;
    list.push({ key: `chat:${chat.id}`, kind: "chat", id: String(chat.id), name: chatName(chat), sub: "",
      last: text(last?.text), mine: isMine(last), time: text(last?.time ?? last?.date), marks: theirMarks(said, (m) => !isMine(m)) });
  }
  for (const thread of [...normalizeRostra(rostra).threads].reverse()) {
    const last = thread.messages.at(-1);
    list.push({ key: `rostra:${thread.author}`, kind: "rostra", thread, name: thread.author, sub: "Rostra",
      last: text(last?.text), mine: last?.from === "player", time: text(last?.date), marks: [], read: thread.readTo });
  }
  return list;
};
export const unreadOf = (entry, seen) => {
  if (entry.kind === "rostra") return entry.thread.messages.slice(entry.read).filter((m) => m.from !== "player").length;
  if (entry.kind === "text" || entry.kind === "group") return entry.messages.slice(entry.read).filter((m) => m.from !== "player").length;
  return newSince(entry.marks, seen?.[entry.key]);
};
export const byNewest = (a, b) => (b.pinned || 0) - (a.pinned || 0) || String(b.time).localeCompare(String(a.time));

// Read the conversations as the game keeps them, again every few seconds while `live`.
export const useConversations = (live) => {
  const [data, setData] = useState({ chats: null, advisor: [], events: [] });
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [chats, advisor, events] = await Promise.all([readChatsState({ force: false }), readAdvisorMessages({ force: false }), readEventsState({ force: false }).catch(() => [])]);
        if (!cancelled) setData({ chats, advisor, events: Array.isArray(events) ? events : [] });
      } catch {
        // Unreadable for now (no game, a save in flight): the last list stays.
      }
    };
    void load();
    const timer = window.setInterval(load, live ? 4000 : 15000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [live]);
  return data;
};

export const MessagesApp = ({ conversations, seen, onOpen, onNew, onNewGroup = null, onHome }) => (
  <>
    <AppBar title="Messages" onHome={onHome} actions={(<>
      {onNewGroup && <button type="button" className="oh-tap" onClick={onNewGroup} aria-label="New group chat" title="New group chat" style={{ alignItems: "center", background: WASH, border: "none", borderRadius: 999, color: INK_SOFT, cursor: "pointer", display: "inline-flex", height: "2rem", justifyContent: "center", width: "2rem" }}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true"><circle cx="9" cy="9" r="3" /><path d="M3.5 19c.7-3 2.800-4.600 5.500-4.600s4.800 1.600 5.500 4.600M16 6.400a3 3 0 0 1 0 5.400M17.500 14.800c1.600.700 2.600 2.100 3 4.200" /></svg>
      </button>}
      <button type="button" className="oh-tap" onClick={onNew} aria-label="New text" title="New text" style={{ alignItems: "center", background: WASH, border: "none", borderRadius: 999, color: INK_SOFT, cursor: "pointer", display: "inline-flex", height: "2rem", justifyContent: "center", width: "2rem" }}><PenGlyph /></button>
    </>)} />
    <div className="rostra-scroll" style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
      {conversations.length === 0 && <p style={{ color: INK_FAINT, fontSize: "0.78rem", padding: "1.2rem 1rem" }}>No conversations yet.</p>}
      {conversations.map((entry) => {
        const unread = unreadOf(entry, seen);
        return (
          <button key={entry.key} type="button" className="oh-tap-row" onClick={() => onOpen(entry)}
            style={{ alignItems: "center", background: "none", border: "none", borderBottom: `1px solid ${LINE}`, color: INK, cursor: "pointer", display: "flex", fontFamily: FONT, gap: "0.65rem", padding: "0.65rem 0.9rem", textAlign: "left", width: "100%" }}>
            <Avatar name={entry.name} />
            <span style={{ display: "flex", flex: 1, flexDirection: "column", gap: "0.12rem", minWidth: 0 }}>
              <span style={{ alignItems: "baseline", display: "flex", gap: "0.4rem" }}>
                <span data-no-translate style={{ flex: 1, fontSize: "0.86rem", fontWeight: unread ? 800 : 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{entry.name}</span>
                <span data-no-translate style={{ color: INK_FAINT, flex: "0 0 auto", fontSize: "0.75rem" }}>{when(entry.time)}</span>
              </span>
              <span style={{ alignItems: "center", display: "flex", gap: "0.4rem" }}>
                <span data-no-translate style={{ color: unread ? INK : INK_FAINT, flex: 1, fontSize: "0.75rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {entry.last ? `${entry.mine ? "You: " : ""}${entry.last}` : entry.sub || "No messages yet"}
                </span>
                {unread > 0 && <span data-no-translate style={{ background: BADGE, borderRadius: 999, color: "white", flex: "0 0 auto", fontSize: "0.62rem", fontWeight: 800, minWidth: "1.1rem", padding: "0.05rem 0.35rem", textAlign: "center" }}>{unread > 99 ? "99+" : unread}</span>}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  </>
);

// --- A text conversation ----------------------------------------------------------------------------
// As Rostra's private messages are drawn (social.jsx ThreadView): who it is with, the bubbles, and a box to text in.
// He presses Send, and they answer in ONE request (phoneText.js), or leave it on read.
const PhotoGlyph = ({ size = 13 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 8h3.500l1.500-2.500h6L16.500 8H20v11H4z" /><circle cx="12" cy="13" r="3.200" /></svg>;
// What a text settled, under it, while the plan stands: when and where, and a way to take it off again.
export const PlanChip = ({ plan }) => {
  const [busy, setBusy] = useState(false);
  const remove = async () => {
    setBusy(true);
    try {
      assertNoTurnRunning({ kind: "date" });
      await mutateWorldState((world) => ({ ...world, schedule: withoutPlan(world.schedule, plan.id) }));
    } catch (failure) {
      console.warn("[phone] the plan stays:", failure?.message || failure);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div data-oh-phone-plan="" style={{ alignItems: "center", background: "rgba(56,189,248,0.1)", border: "1px solid rgba(56,189,248,0.35)", borderRadius: "12px", display: "flex", gap: "0.5rem", marginTop: "0.3rem", padding: "0.35rem 0.6rem" }}>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ color: "#7dd3fc", display: "block", fontSize: "0.75rem", fontWeight: 700 }}>In your calendar</span>
        <span data-no-translate style={{ color: INK, display: "block", fontSize: "0.75rem" }}>{[plan.what, [`${weekdayOf(plan.date)} ${shortDay(plan.date) || plan.date}`, whenInDay(plan)].filter(Boolean).join(", "), plan.where && !plan.what.toLowerCase().includes(plan.where.toLowerCase()) ? plan.where : ""].filter(Boolean).join(" · ")}</span>
      </span>
      <button type="button" className="oh-tap" disabled={busy} onClick={() => void remove()} style={{ background: "none", border: "none", color: INK_FAINT, cursor: "pointer", fontFamily: FONT, fontSize: "0.75rem", fontWeight: 700, padding: "0.15rem" }}>Remove</button>
    </div>
  );
};

export const TextThread = ({ person, phone, world = null, date = "", schedule = null, gone = false, start = "", waiting = false, isOpen, onBack, onCall = null }) => {
  const thread = textThreadWith(phone, person.author);
  // The Advisor's draft his text came from, told once.
  const unsent = useRef(unsentTo(person.author).fromDraft || person.fromDraft || "");
  // (What he left in this box: phoneUnsent.js.)
  const [draft, setWords] = useState(() => unsentTo(person.author).text || start);
  const setDraft = (text) => { setWords(text); keepUnsent(person.author, text, unsent.current); };
  const [sending, setSending] = useState(false);
  // (Asked from here before he left this screen, or from another: an offer, wornPanel.jsx.)
  const answering = useAnswering(person.author), whyNot = useWhyNoAnswer(person.author);
  const [note, setNote] = useState("");
  // Sending a photo: what it shows, in his words.
  const [photo, setPhoto] = useState(false);
  const endRef = useRef(null);
  const turnRunning = useTurnRunning(isOpen);
  const isTouch = useTouchPrimary();
  const messages = thread?.messages ?? [];
  const off = useAiOff();
  const canAct = !turnRunning && !inSharedGame() && !gone && !off;
  // The last text that settled each plan still on his schedule.
  const plans = new Map(normalizeSchedule(schedule).plans.filter((plan) => plan.status === "planned").map((plan) => [plan.id, plan]));
  const planAt = new Map(messages.map((message, index) => [message.plan, index]).filter(([id]) => id && plans.has(id)).map(([id, index]) => [index, plans.get(id)]));
  // (Only the newest one of a plan shows it.)
  const shownPlans = new Set();
  for (const [index, plan] of [...planAt].reverse()) { if (shownPlans.has(plan.id)) planAt.delete(index); else shownPlans.add(plan.id); }
  useEffect(() => { endRef.current?.scrollIntoView?.({ block: "end" }); }, [messages.length, sending, waiting, answering]);
  // Read once it is open.
  useEffect(() => {
    if (thread && thread.readTo < thread.messages.length) {
      void mutateWorldState((world) => ({ ...world, phone: withTextsRead(world.phone, person.author) })).catch(() => null);
    }
  }, [thread, person.author]);
  // Dirty texting (runtime/dirtyTexts.js), with a grown woman he has had or is seeing: how worked up she is, and lines.
  const dirty = !gone && canTextDirty(world, person.author, date);
  const heat = dirty ? heatNow(thread, date) : 0;
  const [winding, setWinding] = useState(false);
  const ready = canAct && !sending && Boolean(draft.trim()) && Array.from(draft.trim()).length <= DM_MAX_CHARS;
  // His last text, where its answer was cut off (the page was closed, the AI failed): it can be asked for again. One read and left is not waiting.
  const cutOff = !gone && !sending && !waiting && !answering && messages.at(-1)?.waits ? messages.at(-1) : null;
  const retry = async () => {
    if (!cutOff || !canAct) return;
    const said = cutOff.text;
    setSending(true);
    setNote("");
    try {
      // (A gift is bought and sent already: only the word about it is asked for.)
      const them = { author: person.author, role: person.role || thread?.role || "" };
      const answer = cutOff.gift ? await answerPhoneGift({ person: them, gift: cutOff.gift }) : await answerPhoneText({ person: them, text: said, photo: cutOff.photo === true, offer: cutOff.waits === true ? "" : cutOff.waits, again: true });
      // (His words are in the box still where it failed while he was here.)
      if (!cutOff.gift && draft.trim() === said) { unsent.current = ""; setDraft(""); setPhoto(false); }
      if (!answer.replied) setNote("Read.");
    } catch (failure) {
      console.error("[phone] the text could not be answered:", failure);
      setNote(String(failure?.message || failure) || "The text could not be sent. Try again.");
    } finally {
      setSending(false);
    }
  };
  const send = async () => {
    if (!ready) return;
    const said = draft.trim();
    setSending(true);
    setNote("");
    try {
      const answer = await answerPhoneText({ person: { author: person.author, role: person.role || thread?.role || "" }, text: said, photo, fromDraft: unsent.current, again: Boolean(cutOff && !cutOff.gift) });   // (The same words sent again don't stand there twice.)
      unsent.current = "";
      setDraft("");
      setPhoto(false);
      if (!answer.replied) setNote("Read.");
    } catch (failure) {
      console.error("[phone] the text could not be answered:", failure);
      setNote(String(failure?.message || failure) || "The text could not be sent. Try again.");
    } finally {
      setSending(false);
    }
  };
  const role = person.role || thread?.role || "";
  return (
    <div data-oh-phone-thread="" style={{ display: "flex", flex: 1, flexDirection: "column", minHeight: 0 }}>
      <div style={{ alignItems: "center", borderBottom: `1px solid ${LINE}`, display: "flex", flex: "0 0 auto", gap: "0.55rem", padding: "0.4rem 0.75rem 0.55rem" }}>
        <button type="button" className="oh-tap" onClick={onBack} aria-label="Back to Messages" style={{ alignItems: "center", background: WASH, border: "none", borderRadius: 999, color: INK_SOFT, cursor: "pointer", display: "inline-flex", height: "1.9rem", justifyContent: "center", width: "1.9rem" }}><BackGlyph /></button>
        <Avatar name={person.author} size={1.95} />
        <span style={{ minWidth: 0 }}>
          <span data-oh-phone-name="" style={{ color: INK, display: "block", fontSize: "0.88rem", fontWeight: 800 }}><Link to={{ kind: "person", name: person.author }}>{person.author}</Link></span>
          {role && <span data-no-translate style={{ color: INK_FAINT, display: "block", fontSize: "0.75rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{toYou(role)}</span>}
        </span>
        {onCall && !gone && <button type="button" className="oh-tap" disabled={!canAct || sending} onClick={onCall} aria-label={`Call ${person.author}`} title="Call" style={{ alignItems: "center", background: WASH, border: "none", borderRadius: 999, color: "#4ade80", cursor: "pointer", display: "inline-flex", flex: "0 0 auto", height: "2rem", justifyContent: "center", marginLeft: "auto", width: "2rem" }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.500 3.500l3 .7 1.200 3.800-2 1.700a12 12 0 0 0 5.600 5.600l1.700-2 3.800 1.200.7 3c.1 1-.7 2-1.800 2C10.500 19.500 4.500 13.500 4.500 5.300c0-1.100 1-1.900 2-1.800z" /></svg>
        </button>}
      </div>
      <div className="rostra-scroll" style={{ display: "flex", flex: 1, flexDirection: "column", gap: "0.45rem", minHeight: 0, overflowY: "auto", padding: "0.8rem 0.9rem" }}>
        {messages.length === 0 && <p style={{ color: INK_FAINT, fontSize: "0.76rem", fontStyle: "italic", lineHeight: 1.5, margin: "0 0 0.4rem" }}>Say something. They answer as themselves, as who they are to you.</p>}
        {messages.map((message, index) => {
          const mine = message.from === "player";
          // A call's lines stand together, as the call.
          if (message.call) {
            if (messages[index - 1]?.call === message.call) return null;
            const agreed = messages.map((entry, at) => (entry.call === message.call ? planAt.get(at) : null)).filter(Boolean);
            return (
              <React.Fragment key={index}>
                <CallCard messages={messages.filter((entry) => entry.call === message.call)} />
                {agreed.map((plan) => <div key={plan.id} style={{ alignSelf: "center" }}><PlanChip plan={plan} /></div>)}
              </React.Fragment>
            );
          }
          return (
            <div key={index} style={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: "82%" }}>
              <div data-no-translate style={{ background: mine ? ACCENT : WASH, border: mine ? "none" : `1px solid ${EDGE}`, borderRadius: mine ? "16px 16px 4px 16px" : "16px 16px 16px 4px", color: mine ? ON_ACCENT : INK, fontSize: "0.8rem", lineHeight: 1.45, padding: "0.45rem 0.75rem", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                {/* What came with it (phoneLife.js): money, a gift. */}
                {message.sent && <span style={{ display: "block", fontSize: "1.05rem", fontWeight: 800 }}>{message.sent}</span>}
                {message.gift && <span style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, opacity: 0.75 }}>{`Gift: ${message.gift}`}</span>}
                {message.photo && <span style={{ alignItems: "center", display: "flex", fontSize: "0.75rem", fontWeight: 700, gap: "0.3rem", marginBottom: "0.15rem", opacity: 0.75 }}><PhotoGlyph />Photo</span>}
                {(message.sent && message.text === `Sent ${message.sent}`) || (message.gift && message.text === message.gift) ? null : message.text}
              </div>
              {planAt.has(index) && <PlanChip plan={planAt.get(index)} />}
              {message.date && (index === messages.length - 1 || messages[index + 1]?.date !== message.date) && (
                <div data-no-translate style={{ color: INK_FAINT, fontSize: "0.75rem", marginTop: "0.15rem", textAlign: mine ? "right" : "left" }}>{formatGameDateReadable(message.date, "D MMM YYYY") || message.date}</div>
              )}
            </div>
          );
        })}
        {cutOff && <div data-oh-phone-retry="" style={{ alignSelf: "flex-end" }}><RetryButton onRetry={() => void retry()} disabled={!canAct} font={FONT} /></div>}
        {(sending || waiting || answering) && (
          <div aria-live="polite" style={{ alignSelf: "flex-start", background: WASH, border: `1px solid ${EDGE}`, borderRadius: "16px 16px 16px 4px", color: INK_FAINT, fontSize: "0.76rem", padding: "0.45rem 0.75rem" }}>
            <span data-no-translate>{person.author}</span> <span>is typing…</span>
          </div>
        )}
        {(note || (cutOff && whyNot)) && <div role="status" style={{ color: INK_FAINT, fontSize: "0.75rem", fontStyle: "italic" }}>{note || whyNot}</div>}
        <div ref={endRef} />
      </div>
      {dirty && (
        <div data-oh-dirty="" style={{ borderTop: `1px solid ${LINE}`, display: "flex", flex: "0 0 auto", flexDirection: "column", gap: "0.4rem", padding: "0.45rem 0.75rem" }}>
          <div style={{ alignItems: "center", display: "flex", gap: "0.5rem" }}>
            <button type="button" className="oh-tap" aria-expanded={winding} onClick={() => setWinding((was) => !was)} style={{ background: winding ? "#be123c" : WASH, border: "none", borderRadius: 999, color: winding ? "white" : INK_SOFT, cursor: "pointer", fontFamily: FONT, fontSize: "0.75rem", fontWeight: 800, minHeight: "2.5rem", padding: "0 0.75rem" }}>Wind her up</button>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ color: heat >= 35 ? "#fda4af" : INK_FAINT, display: "block", fontSize: "0.75rem", fontWeight: 700 }}>{heatWord(heat)}</span>
              <span role="img" aria-label={`Worked up: ${heat} of 100`} style={{ background: WASH, borderRadius: 999, display: "block", height: 5, marginTop: "0.2rem", overflow: "hidden" }}><span style={{ background: "#fb7185", display: "block", height: "100%", width: `${heat}%` }} /></span>
            </span>
          </div>
          {winding && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
              {dirtyLines(world?.household, person.author).map((line) => <button key={line.label} type="button" className="oh-tap" disabled={!canAct || sending} onClick={() => setDraft(line.text)} style={{ background: "none", border: "1px solid rgba(251,113,133,0.55)", borderRadius: 999, color: INK, cursor: "pointer", fontFamily: FONT, fontSize: "0.75rem", fontWeight: 700, minHeight: "1.9rem", padding: "0 0.65rem" }}>{line.label}</button>)}
              <button type="button" className="oh-tap" disabled={!canAct || sending} onClick={() => askForEvening({ with: person.author, drawn: "her" })} style={{ background: "#be123c", border: "none", borderRadius: 999, color: "white", cursor: "pointer", fontFamily: FONT, fontSize: "0.75rem", fontWeight: 800, minHeight: "1.9rem", padding: "0 0.75rem" }}>Spend the evening with her</button>
            </div>
          )}
        </div>
      )}
      {!gone && <AiOffNote style={{ flex: "0 0 auto", margin: "0 0.75rem 0.5rem" }} />}
      <div style={{ alignItems: "flex-end", borderTop: `1px solid ${LINE}`, display: "flex", flex: "0 0 auto", gap: "0.5rem", padding: "0.55rem 0.75rem" }}>
        <button type="button" className="oh-tap" disabled={!canAct || sending} aria-pressed={photo} aria-label="Send a photo" title="Send a photo" onClick={() => setPhoto((was) => !was)}
          style={{ alignItems: "center", background: photo ? "#2563eb" : WASH, border: "none", borderRadius: 999, color: photo ? "white" : INK_SOFT, cursor: "pointer", display: "inline-flex", flex: "0 0 auto", height: "2rem", justifyContent: "center", width: "2rem" }}><PhotoGlyph size={16} /></button>
        <textarea
          value={draft}
          disabled={!canAct || sending}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (isComposerSendKey(event, { touch: isTouch })) {
              event.preventDefault();
              void send();
            }
          }}
          rows={2}
          placeholder={canAct ? (photo ? "What's in the photo?" : "Text message") : gone ? "They have passed away." : off ? "" : "You can text again once the time skip has ended."}
          aria-label="Your text"
          style={{ background: WASH, border: `1px solid ${EDGE}`, borderRadius: "14px", boxSizing: "border-box", color: INK, flex: 1, fontFamily: FONT, fontSize: "0.8rem", lineHeight: 1.4, minWidth: 0, padding: "0.45rem 0.65rem", resize: "none" }}
        />
        <button type="button" className="oh-tap" disabled={!ready} onClick={() => void send()}
          style={{ background: ready ? "#16a34a" : WASH, border: "none", borderRadius: 999, color: "white", cursor: ready ? "pointer" : "default", fontFamily: FONT, fontSize: "0.78rem", fontWeight: 800, opacity: ready ? 1 : 0.5, padding: "0.5rem 0.9rem" }}>
          {sending ? "Sending…" : "Send"}
        </button>
      </div>
    </div>
  );
};
