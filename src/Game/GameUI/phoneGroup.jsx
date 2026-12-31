/*! Open Historia — his phone's group chats © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A group of the people in his life (runtime/phoneGroups.js): he picks who is in it, writes, and whoever would answer
// does, all in one request (phoneText.js answerPhoneGroup).
import React, { useEffect, useRef, useState } from "react";
import { isComposerSendKey } from "../../runtime/composerKeys.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { useTouchPrimary } from "../../runtime/mobileUi.js";
import { GROUP_MEMBERS_MOST, groupOf, withGroupRead, withNewGroup, withoutGroup } from "../../runtime/phoneGroups.js";
import { normalizePhone } from "../../runtime/phoneTexts.js";
import { normalizeSchedule } from "../../runtime/schedule.js";
import { PlanChip } from "./phoneMessages.jsx";
import { answerPhoneGroup } from "./phoneText.js";
import { useAnswering, useWhyNoAnswer } from "./phoneAnswering.js";
import { RetryButton } from "./RetryButton.jsx";
import { usePhoneWrite } from "./phoneWrite.js";
import { useTurnRunning } from "./useTurnRunning.js";
import { keepUnsent, unsentTo } from "./phoneUnsent.js";
import { Link } from "./window/Link.jsx";
import { useAiOff } from "../../runtime/aiSwitch.js";
import { AiOffNote } from "./aiOffNote.jsx";
import { ACCENT, Act, AppBar, Avatar, Buttons, EDGE, FONT, Form, INK, INK_FAINT, INPUT, LINE, Labelled, ON_ACCENT, Problem, Scroll, WASH } from "./phoneKit.jsx";

export const NewGroup = ({ people, onMade, onBack }) => {
  const [name, setName] = useState("");
  const [picked, setPicked] = useState([]);
  const { busy, error, write } = usePhoneWrite();
  const flip = (who) => setPicked((was) => (was.includes(who) ? was.filter((entry) => entry !== who) : was.length < GROUP_MEMBERS_MOST ? [...was, who] : was));
  const make = async () => {
    const id = `group-${Date.now().toString(36)}`;
    if (await write((world) => ({ ...world, phone: withNewGroup(normalizePhone(world.phone), { id, name, members: picked }) }))) onMade(id);
  };
  return (
    <>
      <AppBar title="New group" onHome={onBack} back="Messages" />
      <Scroll>
        <Form onSubmit={() => { if (picked.length > 1) void make(); }}>
          <Labelled label="Name (optional)"><input value={name} maxLength={60} onChange={(event) => setName(event.target.value)} style={INPUT} /></Labelled>
          <div style={{ color: INK_FAINT, fontSize: "0.75rem" }}>Pick two to six people</div>
          {people.map((person) => (
            <label key={person.name} style={{ alignItems: "center", color: INK, cursor: "pointer", display: "flex", fontSize: "0.82rem", gap: "0.55rem", minHeight: "2.5rem" }}>
              <input type="checkbox" checked={picked.includes(person.name)} onChange={() => flip(person.name)} /><Avatar name={person.name} size={1.7} /><span data-no-translate>{person.name}</span>
            </label>
          ))}
          <Problem>{error}</Problem>
          <Buttons><Act type="submit" tone="#16a34a" disabled={busy || picked.length < 2}>Start the group</Act></Buttons>
        </Form>
      </Scroll>
    </>
  );
};

export const GroupThread = ({ id, phone, schedule, isOpen, onBack }) => {
  const group = groupOf(phone, id);
  const [draft, setWords] = useState(() => unsentTo(id).text);
  const setDraft = (text) => { setWords(text); keepUnsent(id, text); };
  const [sending, setSending] = useState(false);
  // (Asked before he left this screen.)
  const answering = useAnswering(`group:${id}`), whyNot = useWhyNoAnswer(`group:${id}`);
  const [note, setNote] = useState("");
  const [sure, setSure] = useState(false);
  const endRef = useRef(null);
  const isTouch = useTouchPrimary();
  const turnRunning = useTurnRunning(isOpen);
  const off = useAiOff();
  const { write } = usePhoneWrite();
  const unread = group ? group.messages.length - group.readTo : 0;
  useEffect(() => { endRef.current?.scrollIntoView?.({ block: "end" }); }, [group?.messages.length, sending, answering]);
  useEffect(() => { if (unread > 0) void mutateWorldState((world) => ({ ...world, phone: withGroupRead(normalizePhone(world.phone), id) })).catch(() => null); }, [unread, id]);
  if (!group) return <AppBar title="Group" onHome={onBack} back="Messages" />;
  const plans = new Map(normalizeSchedule(schedule).plans.filter((plan) => plan.status === "planned").map((plan) => [plan.id, plan]));
  const ready = Boolean(draft.trim()) && !sending && !turnRunning && !off;
  // His last message, where their answer was cut off: it can be asked for again (as phoneMessages.jsx).
  const cutOff = !sending && !answering && group.messages.at(-1)?.waits ? group.messages.at(-1) : null;
  const ask = async (said) => {
    setSending(true);
    setNote("");
    try {
      const answer = await answerPhoneGroup({ id, text: said, again: Boolean(cutOff) });
      // (His words stay in the box until they are answered, as phoneMessages.jsx: one that never went out was gone.)
      if (draft.trim() === said) setDraft("");
      if (!answer.replied) setNote("Seen by everyone.");
    } catch (failure) {
      setNote(String(failure?.message || failure));
    } finally {
      setSending(false);
    }
  };
  const send = async () => {
    if (ready) await ask(draft.trim());
  };
  return (
    <div data-oh-phone-group="" style={{ display: "flex", flex: 1, flexDirection: "column", minHeight: 0 }}>
      <AppBar title={<span data-no-translate>{group.name}</span>} onHome={onBack} back="Messages" actions={sure
        ? <><Act tone="#b91c1c" onClick={async () => { if (await write((world) => ({ ...world, phone: withoutGroup(normalizePhone(world.phone), id) }))) onBack(); }}>Leave</Act></>
        : <Act quiet onClick={() => setSure(true)}>Leave</Act>} />
      <div style={{ borderBottom: `1px solid ${LINE}`, color: INK_FAINT, fontSize: "0.8rem", lineHeight: 1.6, padding: "0.3rem 0.95rem" }}>{group.members.map((name, index) => <React.Fragment key={name}>{index > 0 && ", "}<Link to={{ kind: "person", name }}>{name}</Link></React.Fragment>)}</div>
      <div className="rostra-scroll" style={{ display: "flex", flex: 1, flexDirection: "column", gap: "0.4rem", minHeight: 0, overflowY: "auto", padding: "0.8rem 0.9rem" }}>
        {!group.messages.length && <p style={{ color: INK_FAINT, fontSize: "0.76rem", fontStyle: "italic", margin: 0 }}>Say something to everyone.</p>}
        {group.messages.map((message, index) => {
          const mine = message.from === "player";
          return (
            <div key={index} style={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: "84%" }}>
              {!mine && group.messages[index - 1]?.from !== message.from && <div data-no-translate style={{ color: "#7dd3fc", fontSize: "0.75rem", fontWeight: 700, margin: "0.15rem 0 0.1rem 0.3rem" }}>{message.from}</div>}
              <div data-no-translate style={{ background: mine ? ACCENT : WASH, border: mine ? "none" : `1px solid ${EDGE}`, borderRadius: "16px", color: mine ? ON_ACCENT : INK, fontSize: "0.8rem", lineHeight: 1.45, padding: "0.42rem 0.72rem", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{message.text}</div>
              {plans.has(message.plan) && <PlanChip plan={plans.get(message.plan)} />}
            </div>
          );
        })}
        {cutOff && <div data-oh-phone-retry="" style={{ alignSelf: "flex-end" }}><RetryButton onRetry={() => void ask(cutOff.text)} disabled={turnRunning || off} font={FONT} /></div>}
        {(sending || answering) && <div aria-live="polite" style={{ color: INK_FAINT, fontSize: "0.76rem" }}>Someone is typing…</div>}
        {(note || (cutOff && whyNot)) && <div role="status" style={{ color: INK_FAINT, fontSize: "0.75rem", fontStyle: "italic" }}>{note || whyNot}</div>}
        <div ref={endRef} />
      </div>
      <AiOffNote style={{ margin: "0 0.75rem 0.5rem" }} />
      <div style={{ alignItems: "flex-end", borderTop: `1px solid ${LINE}`, display: "flex", gap: "0.5rem", padding: "0.55rem 0.75rem" }}>
        <textarea rows={2} value={draft} disabled={sending || turnRunning || off} aria-label="Your message" placeholder="Message everyone" onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => { if (isComposerSendKey(event, { touch: isTouch })) { event.preventDefault(); void send(); } }}
          style={{ background: WASH, border: `1px solid ${EDGE}`, borderRadius: "14px", boxSizing: "border-box", color: INK, flex: 1, fontFamily: FONT, fontSize: "0.8rem", minWidth: 0, padding: "0.45rem 0.65rem", resize: "none" }} />
        <button type="button" className="oh-tap" disabled={!ready} onClick={() => void send()} style={{ background: "#16a34a", border: "none", borderRadius: 999, color: "white", cursor: "pointer", fontFamily: FONT, fontSize: "0.78rem", fontWeight: 800, opacity: ready ? 1 : 0.5, padding: "0.5rem 0.9rem" }}>Send</button>
      </div>
    </div>
  );
};
