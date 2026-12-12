/*! Open Historia — his phone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "I actually like the phone idea", "Replace the rostra", "yes they should all messages" (HazePURPLEx, 2026-12-12):
// in a game where the player is one person (runtime/person.js keepsPerson, e.g. "Fate") the dock's Rostra button is his
// phone. It rises from the dock as Rostra did (social.jsx), in the same frame, and holds apps:
//   Rostra    the network itself, drawn inside the phone (SocialPanel embedded);
//   Messages  every conversation he has: the Advisor and its contacts and groups (advisor.jsx), every thread with a
//             person (chat.jsx: his family, friends, JAX, the women), and Rostra's direct messages. A conversation is
//             still had where the game keeps it: the phone opens that panel on it (phoneOpen.js), so nothing about
//             how they are written or answered changes, and no request is made here.
// The lock screen shows what is new since he last looked: unread messages and new posts. The other apps (Bank,
// Calendar, Contacts, News, Maps) are added to APPS as they are built.

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { diffGameDays, formatGameDateReadable } from "../../runtime/gameDates.js";
import { readAdvisorMessages, readChatsState, readEventsState } from "../../runtime/gameState.js";
import { fortuneOf, normalizeCharacter, yearlyIncome, yearlyPay, yearlyUpkeep } from "../../runtime/character.js";
import { homeOf, normalizePerson, personStatRow } from "../../runtime/person.js";
import { normalizeSchedule, weekPlan } from "../../runtime/schedule.js";
import { normalizeHousehold } from "../../runtime/household.js";
import { normalizeCircle } from "../../runtime/circle.js";
import { APP_HEIGHT, useShortTouchScreen, useTouchPrimary } from "../../runtime/mobileUi.js";
import { useIsMobile } from "../../runtime/useIsMobile.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { CHIEF_ADVISOR_THREAD, advisorContacts, advisorGroups, advisorMessagesFor, chiefAdvisorProfile } from "../../runtime/advisorThreads.js";
import { normalizeRostra } from "../../runtime/rostraPeople.js";
import { postsAfter } from "../../runtime/socialFeed.js";
import { RS, rostraLookVars } from "./rostraLooks.js";
import { SocialPanel, StatusBar, activeGameId, readSeenNumbers, writeSeenNumber, RostraMark } from "./social.jsx";
import { openPhoneAdvisorThread, openPhoneConversation } from "./phoneOpen.js";
import { markOf, newSince, seenOf } from "./phoneSeen.js";
import { answerPhoneText, sendPhoneTextFirst } from "./phoneText.js";
import { useTurnRunning } from "./useTurnRunning.js";
import { isComposerSendKey } from "../../runtime/composerKeys.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";
import { createPlayerActivity, PLAYER_ACTIVITY_EVENTS } from "../../runtime/playerActivity.js";
import { TEXT_OFTEN_LEVELS, normalizePhone, textChancePerMinute, textThreadWith, withSeen, withSeenAll, withTextOften, withTextsRead, withWallpaper } from "../../runtime/phoneTexts.js";
import { DM_MAX_CHARS } from "../../runtime/rostraPeople.js";

const { INK, INK_SOFT, INK_FAINT, LINE, WASH, SCREEN, FONT, ACCENT, ON_ACCENT, EDGE } = RS;
const FRAME = "#17171a";
const FRAME_BUTTON = "#2c2c31";
const BADGE = "#ff3b30";
const WALLPAPER = "#0c1118";

// --- What he has read -----------------------------------------------------------------------
// What he has seen on the phone is kept with the game (runtime/phoneTexts.js `seen`), so every device shows the same.
// It was kept in the browser before; a game that still has it there carries it over into the save once.
const SEEN_KEY = "oh:phone-seen";
const readLegacySeen = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(SEEN_KEY) || "{}");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
};
// Saved as a small change to the world; refused while a time skip writes it (it is only what he has seen).
const saveToPhone = (change) => { void mutateWorldState((world) => ({ ...world, phone: change(world.phone) })).catch(() => null); };

// --- His conversations ---------------------------------------------------------------------------
const text = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const chatName = (chat) => text(chat?.title) || (Array.isArray(chat?.countries) ? chat.countries.map((c) => text(typeof c === "string" ? c : c?.name)).filter(Boolean).join(", ") : "") || "Conversation";
const isMine = (message) => String(message?.role ?? message?.sender ?? "").toLowerCase() === "user";
const lastSaid = (messages) => [...messages].reverse().find((m) => text(m?.text)) || null;
const theirMarks = (messages, theirs) => messages.filter(theirs).slice(-60).map((m) => markOf(m?.time ?? m?.date, m?.text));

// Every conversation as one list: { key, kind, name, sub, last, mine, time, marks }.
// `marks`: the other side's messages (markOf), for the badge.
const conversationsOf = ({ chats, advisor, rostra, phone }) => {
  const list = [];
  // His texts with the people in his life (runtime/phoneTexts.js), opened here on the phone.
  for (const thread of normalizePhone(phone).threads) {
    const last = thread.messages.at(-1);
    list.push({ key: `text:${thread.author}`, kind: "text", person: { author: thread.author, role: thread.role }, name: thread.author, sub: thread.role,
      last: text(last?.text), mine: last?.from === "player", time: text(last?.date), marks: [], read: thread.readTo, messages: thread.messages });
  }
  const profile = chiefAdvisorProfile(advisor);
  const chief = advisorMessagesFor(advisor, CHIEF_ADVISOR_THREAD).filter((m) => m?.role === "user" || m?.role === "advisor");
  const chiefLast = lastSaid(chief);
  list.push({ key: `advisor:${CHIEF_ADVISOR_THREAD}`, kind: "advisor", id: CHIEF_ADVISOR_THREAD, name: profile?.name || "Advisor", sub: profile?.title || "Your advisor",
    last: text(chiefLast?.text), mine: chiefLast?.role === "user", time: text(chiefLast?.time), marks: theirMarks(chief, (m) => m.role === "advisor"), pinned: 1 });
  for (const entry of [...advisorContacts(advisor), ...advisorGroups(advisor)]) {
    if (entry.archived) continue;
    const said = advisorMessagesFor(advisor, entry.id).filter((m) => m?.role === "user" || m?.role === "advisor");
    const last = lastSaid(said);
    list.push({ key: `advisor:${entry.id}`, kind: "advisor", id: entry.id, name: text(entry.name) || "Contact", sub: text(entry.title),
      last: text(last?.text), mine: last?.role === "user", time: text(last?.time), marks: theirMarks(said, (m) => m.role === "advisor") });
  }
  for (const chat of Array.isArray(chats) ? chats : []) {
    const said = (Array.isArray(chat?.messages) ? chat.messages : []).filter((m) => text(m?.text));
    const last = lastSaid(said);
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
const unreadOf = (entry, seen) => {
  if (entry.kind === "rostra") return entry.thread.messages.slice(entry.read).filter((m) => m.from !== "player").length;
  if (entry.kind === "text") return entry.messages.slice(entry.read).filter((m) => m.from !== "player").length;
  return newSince(entry.marks, seen?.[entry.key]);
};
const byNewest = (a, b) => (b.pinned || 0) - (a.pinned || 0) || String(b.time).localeCompare(String(a.time));

// Read the conversations as the game keeps them, again every few seconds while `live`.
const useConversations = (live) => {
  const [data, setData] = useState({ chats: [], advisor: [], events: [] });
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

// --- Glyphs -----------------------------------------------------------------------------------
const stroke = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
export const PhoneDockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth="1.9" {...stroke}>
    <rect x="6" y="2.5" width="12" height="19" rx="2.6" />
    <path d="M10.5 5h3" />
    <path d="M11 18.5h2" />
  </svg>
);
const BubbleGlyph = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" strokeWidth="1.8" {...stroke}>
    <path d="M4 5.5h16v10H10l-4.5 3.5V15.5H4z" fill="currentColor" stroke="none" />
  </svg>
);
const CoreGlyph = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" strokeWidth="1.8" {...stroke}>
    <circle cx="12" cy="12" r="7.5" />
    <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" />
    <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" />
  </svg>
);
const BackGlyph = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="2.2" {...stroke}><path d="M15 5l-7 7 7 7" /></svg>
);
const PenGlyph = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" strokeWidth="1.9" {...stroke}><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></svg>
);
const CloseGlyph = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" strokeWidth="2.2" {...stroke}><path d="M6 6l12 12M18 6L6 18" /></svg>
);

const Badge = ({ count, edge = SCREEN }) => (count > 0 ? (
  <span data-no-translate style={{ alignItems: "center", background: BADGE, border: `1.5px solid ${edge}`, borderRadius: 999, color: "white", display: "inline-flex", fontSize: ".6rem", fontWeight: 800, height: "1.15rem", justifyContent: "center", minWidth: "1.15rem", padding: "0 0.25rem", position: "absolute", right: "-0.4rem", top: "-0.4rem" }}>
    {count > 99 ? "99+" : count}
  </span>
) : null);

const initialsOf = (name) => text(name).split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]?.toUpperCase() || "").join("") || "?";
const AVATAR_TONES = ["#2563eb", "#059669", "#d97706", "#dc2626", "#0891b2", "#65a30d", "#c2410c", "#0f766e"];
const toneOf = (name) => AVATAR_TONES[[...text(name)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % AVATAR_TONES.length];
const Avatar = ({ name, size = 2.6 }) => (
  <span aria-hidden="true" data-no-translate style={{ alignItems: "center", background: toneOf(name), borderRadius: "999px", color: "white", display: "inline-flex", flex: "0 0 auto", fontSize: `${size * 0.36}rem`, fontWeight: 800, height: `${size}rem`, justifyContent: "center", width: `${size}rem` }}>
    {initialsOf(name)}
  </span>
);

// The day of the week of a game date (2001-01-01 was a Monday), as schedule.js counts it.
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const weekdayOf = (date) => {
  const days = diffGameDays("2001-01-01", date);
  return days === null ? "" : WEEKDAYS[((days % 7) + 7) % 7];
};
const when = (time) => {
  const day = String(time || "").slice(0, 10);
  return formatGameDateReadable(day, "D MMM") || "";
};

// --- The apps -----------------------------------------------------------------------------------
const tileGlyph = (paths) => function TileGlyph() {
  return <svg width="27" height="27" viewBox="0 0 24 24" strokeWidth="1.9" {...stroke}>{paths}</svg>;
};
const BankGlyph = tileGlyph(<><path d="M3 9.5L12 4l9 5.5" /><path d="M5 10v7M9.5 10v7M14.5 10v7M19 10v7" /><path d="M3.5 19.5h17" /></>);
const ContactsGlyph = tileGlyph(<><circle cx="12" cy="9" r="3.4" /><path d="M5.5 19.5c1.1-3.2 3.6-4.8 6.5-4.8s5.4 1.6 6.5 4.8" /></>);
const NewsGlyph = tileGlyph(<><rect x="4" y="5" width="16" height="14" rx="1.6" /><path d="M7.5 9h9M7.5 12.5h9M7.5 16h5" /></>);
const MapsGlyph = tileGlyph(<><path d="M12 21s-6-5.4-6-10.5a6 6 0 0 1 12 0C18 15.6 12 21 12 21z" /><circle cx="12" cy="10.5" r="2.2" /></>);
const SettingsGlyph = tileGlyph(<><circle cx="12" cy="12" r="3" /><path d="M12 3.5v2.3M12 18.2v2.3M3.5 12h2.3M18.2 12h2.3M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6" /></>);
// The Calendar's tile shows the game's day, as a phone's does.
const calendarTile = (day) => function CalendarGlyph() {
  return (
    <span style={{ alignItems: "center", display: "flex", flexDirection: "column", lineHeight: 1 }}>
      <span style={{ color: "#ef4444", fontSize: "0.5rem", fontWeight: 800, letterSpacing: "0.04em", textTransform: "uppercase" }}>{day.slice(0, 3)}</span>
      <span style={{ color: "#111", fontSize: "1.25rem", fontWeight: 400 }}>{day ? day.split(" ")[1] || "" : ""}</span>
    </span>
  );
};

// Each: key, name, tone (its tile), Glyph. Badges are worked out by the panel.
const APPS = [
  { key: "messages", name: "Messages", tone: "#16a34a", Glyph: BubbleGlyph },
  { key: "rostra", name: "Rostra", tone: "#0b0b0d", Glyph: () => <RostraMark size={30} />, needsRostra: true },
  { key: "bank", name: "Bank", tone: "#0f766e", Glyph: BankGlyph },
  { key: "calendar", name: "Calendar", tone: "#f8fafc", Glyph: null },
  { key: "contacts", name: "Contacts", tone: "#64748b", Glyph: ContactsGlyph },
  { key: "news", name: "News", tone: "#b91c1c", Glyph: NewsGlyph },
  { key: "maps", name: "Maps", tone: "#2563eb", Glyph: MapsGlyph },
  { key: "settings", name: "Settings", tone: "#3f3f46", Glyph: SettingsGlyph },
  { key: "character", name: "Character", tone: "#a16207", Glyph: tileGlyph(<><circle cx="12" cy="8" r="3.4" /><path d="M5 20c.8-4 3.6-6.2 7-6.2s6.2 2.2 7 6.2" /><path d="M16.5 4.5l2 2" /></>) },
];

const AppTile = ({ app, badge, onOpen, size = 3.3, label = true }) => (
  <button type="button" className="oh-tap" onClick={onOpen} aria-label={badge ? `${app.name}, ${badge} new` : app.name}
    style={{ alignItems: "center", background: "none", border: "none", color: "white", cursor: "pointer", display: "flex", flexDirection: "column", fontFamily: FONT, gap: "0.3rem", padding: 0 }}>
    <span style={{ alignItems: "center", background: app.tone, borderRadius: `${size * 0.27}rem`, boxShadow: "0 2px 8px rgba(0,0,0,0.35), inset 0 0 0 1px rgba(255,255,255,0.08)", display: "inline-flex", height: `${size}rem`, justifyContent: "center", position: "relative", width: `${size}rem` }}>
      <app.Glyph />
      <Badge count={badge} edge={WALLPAPER} />
    </span>
    {label && <span style={{ fontSize: "0.66rem", fontWeight: 600, textShadow: "0 1px 2px rgba(0,0,0,0.6)" }}>{app.name}</span>}
  </button>
);

const AppBar = ({ title, onHome, actions = null }) => (
  <div style={{ alignItems: "center", borderBottom: `1px solid ${LINE}`, display: "flex", flex: "0 0 auto", gap: "0.4rem", padding: "0.35rem 0.75rem 0.6rem" }}>
    <button type="button" className="oh-tap" onClick={onHome} aria-label="Home screen" style={{ alignItems: "center", background: "none", border: "none", color: INK_SOFT, cursor: "pointer", display: "inline-flex", fontFamily: FONT, fontSize: "0.78rem", gap: "0.1rem", padding: "0.2rem 0.1rem" }}>
      <BackGlyph /><span>Home</span>
    </button>
    <span style={{ color: INK, flex: 1, fontSize: "1.05rem", fontWeight: 800, textAlign: "center" }}>{title}</span>
    <span style={{ display: "inline-flex", gap: "0.3rem", justifyContent: "flex-end", minWidth: "3.6rem" }}>{actions}</span>
  </div>
);

const MessagesApp = ({ conversations, seen, onOpen, onNew, onHome }) => (
  <>
    <AppBar title="Messages" onHome={onHome} actions={(
      <button type="button" className="oh-tap" onClick={onNew} aria-label="New text" title="New text" style={{ alignItems: "center", background: WASH, border: "none", borderRadius: 999, color: INK_SOFT, cursor: "pointer", display: "inline-flex", height: "2rem", justifyContent: "center", width: "2rem" }}><PenGlyph /></button>
    )} />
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
                <span data-no-translate style={{ color: INK_FAINT, flex: "0 0 auto", fontSize: "0.66rem" }}>{when(entry.time)}</span>
              </span>
              <span style={{ alignItems: "center", display: "flex", gap: "0.4rem" }}>
                <span data-no-translate style={{ color: unread ? INK : INK_FAINT, flex: 1, fontSize: "0.74rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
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

// --- Bank, Calendar, Contacts, News, Maps, Settings ------------------------------------------------
const Section = ({ title, children }) => (
  <section style={{ padding: "0.2rem 0 0.6rem" }}>
    {title && <div style={{ color: INK_FAINT, fontSize: "0.62rem", fontWeight: 800, letterSpacing: "0.07em", padding: "0.5rem 0.95rem 0.3rem", textTransform: "uppercase" }}>{title}</div>}
    {children}
  </section>
);
const Row = ({ left, right, sub, tone }) => (
  <div style={{ alignItems: "baseline", borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.6rem", padding: "0.5rem 0.95rem" }}>
    <span style={{ display: "flex", flex: 1, flexDirection: "column", minWidth: 0 }}>
      <span data-no-translate style={{ color: INK, fontSize: "0.8rem", overflow: "hidden", textOverflow: "ellipsis" }}>{left}</span>
      {sub && <span data-no-translate style={{ color: INK_FAINT, fontSize: "0.66rem", marginTop: "0.1rem" }}>{sub}</span>}
    </span>
    {right !== undefined && <span data-no-translate style={{ color: tone || INK, flex: "0 0 auto", fontSize: "0.8rem", fontWeight: 700 }}>{right}</span>}
  </div>
);
const Scroll = ({ children }) => <div className="rostra-scroll" style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>{children}</div>;
const Empty = ({ children }) => <p style={{ color: INK_FAINT, fontSize: "0.76rem", lineHeight: 1.5, padding: "1rem 0.95rem" }}>{children}</p>;

// His money in the currency of his Fortune stat (£ in "Fate"): a whole number, signed when asked.
const moneyWith = (cur) => (value, { signed = false } = {}) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  const plain = Math.abs(number).toLocaleString("en-GB", { maximumFractionDigits: 0 });
  const sign = number < 0 ? "−" : signed && number > 0 ? "+" : "";
  return `${sign}${cur.prefix}${plain}${cur.suffix}`;
};

const BankApp = ({ fortune, sheet, fmt, onHome }) => {
  const income = yearlyIncome(sheet) + yearlyPay(sheet);
  const costs = yearlyUpkeep(sheet);
  const monthly = (income - costs) / 12;
  const lasts = fortune !== null && monthly < 0 ? fortune / -monthly : null;
  const runway = fortune === null ? "" : monthly >= 0 ? "Money in covers money out." : lasts < 1 ? "At this rate his money runs out within a month." : `At this rate his money lasts about ${Math.floor(lasts)} month${Math.floor(lasts) === 1 ? "" : "s"}.`;
  return (
    <>
      <AppBar title="Bank" onHome={onHome} />
      <Scroll>
        <div style={{ padding: "1rem 0.95rem 0.6rem" }}>
          <div style={{ color: INK_FAINT, fontSize: "0.7rem" }}>Balance</div>
          <div data-no-translate style={{ color: INK, fontSize: "1.9rem", fontWeight: 800, letterSpacing: "-0.01em" }}>{fortune === null ? "—" : fmt(fortune)}</div>
          {runway && <div style={{ color: lasts !== null && lasts < 3 ? "#f87171" : INK_SOFT, fontSize: "0.74rem", marginTop: "0.25rem" }}>{runway}</div>}
        </div>
        <Section title="Each year">
          <Row left="Coming in (jobs, businesses)" right={fmt(income)} tone="#4ade80" />
          <Row left="Going out (living costs, upkeep)" right={fmt(-costs)} tone="#f87171" />
          <Row left="Each month, all told" right={fmt(Math.round(monthly), { signed: true })} tone={monthly < 0 ? "#f87171" : "#4ade80"} />
        </Section>
        <Section title="Money in and out">
          {sheet.ledger.length === 0 && <Empty>Nothing yet.</Empty>}
          {[...sheet.ledger].reverse().slice(0, 40).map((line, index) => (
            <Row key={`${line.date}${index}`} left={line.text} sub={formatGameDateReadable(line.date, "D MMM YYYY") || line.date} right={fmt(line.amount, { signed: true })} tone={line.amount < 0 ? "#f87171" : "#4ade80"} />
          ))}
        </Section>
      </Scroll>
    </>
  );
};

const KIND_WORDS = { work: "Work", appearance: "Appearance", routine: "Routine" };
const CalendarApp = ({ week, onHome }) => (
  <>
    <AppBar title="Calendar" onHome={onHome} />
    <Scroll>
      {week.length === 0 && <Empty>Nothing on his schedule.</Empty>}
      {week.map((day, index) => (
        <Section key={day.date} title={`${index === 0 ? "Today · " : index === 1 ? "Tomorrow · " : ""}${weekdayOf(day.date)} ${formatGameDateReadable(day.date, "D MMM")}`}>
          {day.where && <Row left={day.away ? `Away: ${day.where}` : `In ${day.where}`} />}
          {day.items.map((item) => <Row key={item.id || item.what} left={item.what} sub={[KIND_WORDS[item.kind], item.where, item.with && `with ${item.with}`].filter(Boolean).join(" · ")} />)}
          {!day.items.length && !day.away && <Row left="Nothing planned" />}
        </Section>
      ))}
    </Scroll>
  </>
);

const ContactsApp = ({ household, circle, onMessage, onHome }) => {
  const [find, setFind] = useState("");
  const groups = [
    ["Family and friends", circle.people.filter((p) => p.group === "friend")],
    ["Inner circle", circle.people.filter((p) => p.group === "circle")],
    ["Secret", circle.people.filter((p) => p.group === "secret")],
    ["Wives", household.brides.map((p) => ({ ...p, title: p.job }))],
    ["Girlfriends", household.girlfriends.map((p) => ({ ...p, title: p.job }))],
    ["Contacts", household.contacts.map((p) => ({ ...p, title: p.met || p.status }))],
  ];
  const wanted = find.trim().toLocaleLowerCase();
  const shown = groups.map(([title, people]) => [title, people.filter((p) => !wanted || p.name.toLocaleLowerCase().includes(wanted))]).filter(([, people]) => people.length);
  return (
    <>
      <AppBar title="Contacts" onHome={onHome} />
      <div style={{ padding: "0.5rem 0.8rem" }}>
        <input value={find} onChange={(event) => setFind(event.target.value)} placeholder="Search" aria-label="Search contacts"
          style={{ background: WASH, border: "none", borderRadius: "0.6rem", boxSizing: "border-box", color: INK, fontFamily: FONT, fontSize: "0.8rem", padding: "0.45rem 0.7rem", width: "100%" }} />
      </div>
      <Scroll>
        {!shown.length && <Empty>{wanted ? "Nobody by that name." : "Nobody yet. People he meets are added as the story goes."}</Empty>}
        {shown.map(([title, people]) => (
          <Section key={title} title={title}>
            {people.map((person) => (
              <div key={`${title}${person.name}`} style={{ alignItems: "center", borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.6rem", padding: "0.5rem 0.95rem" }}>
                <Avatar name={person.name} size={2.2} />
                <span style={{ display: "flex", flex: 1, flexDirection: "column", minWidth: 0 }}>
                  <span data-no-translate style={{ color: INK, fontSize: "0.82rem", fontWeight: 700 }}>{person.name}</span>
                  {(person.title || person.role) && <span data-no-translate style={{ color: INK_FAINT, fontSize: "0.68rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{[person.title, person.role].filter(Boolean).join(" · ")}</span>}
                </span>
                <button type="button" className="oh-tap" onClick={() => onMessage(person)} aria-label={`Text ${person.name}`} title="Text"
                  style={{ alignItems: "center", background: "#16a34a", border: "none", borderRadius: 999, color: "white", cursor: "pointer", display: "inline-flex", height: "1.9rem", justifyContent: "center", width: "1.9rem" }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v10H10l-4.5 3.5V15.5H4z" fill="currentColor" /></svg>
                </button>
              </div>
            ))}
          </Section>
        ))}
      </Scroll>
    </>
  );
};

const NewsApp = ({ events, onHome }) => {
  const sorted = [...events].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 60);
  return (
    <>
      <AppBar title="News" onHome={onHome} />
      <Scroll>
        {!sorted.length && <Empty>No news yet. Each time skip brings the headlines.</Empty>}
        {sorted.map((event) => (
          <article key={event.id} style={{ borderBottom: `1px solid ${LINE}`, padding: "0.7rem 0.95rem" }}>
            <div data-no-translate style={{ color: INK_FAINT, fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase" }}>{formatGameDateReadable(event.date, "D MMMM YYYY") || event.date}</div>
            <div data-no-translate style={{ color: INK, fontSize: "0.88rem", fontWeight: 800, lineHeight: 1.3, marginTop: "0.15rem" }}>{event.title}</div>
            {event.description && <div data-no-translate style={{ color: INK_SOFT, display: "-webkit-box", fontSize: "0.74rem", lineHeight: 1.45, marginTop: "0.25rem", overflow: "hidden", WebkitBoxOrient: "vertical", WebkitLineClamp: 4 }}>{event.description}</div>}
          </article>
        ))}
      </Scroll>
    </>
  );
};

// His places, drawn as pins on a plain street grid: where he is today, his home, and every place his schedule takes
// him, with what happens there.
const MapsApp = ({ home, today, schedule, onHome }) => {
  const places = new Map();
  const add = (name, note) => {
    const key = text(name).toLocaleLowerCase();
    if (!key) return;
    const entry = places.get(key) || { name: text(name), notes: [] };
    if (note && !entry.notes.includes(note)) entry.notes.push(note);
    places.set(key, entry);
  };
  if (home) add(home, "Home");
  for (const entry of schedule.entries.filter((e) => e.active)) {
    if (entry.kind === "place") add(entry.what, `Stays here ${entry.every}`);
    else if (entry.where) add(entry.where, `${entry.what} (${entry.every})`);
  }
  if (today) add(today, "");
  const list = [...places.values()];
  const spot = (name, index) => {
    const n = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) + index * 37;
    return { x: 12 + (n * 13) % 66, y: 14 + (n * 7) % 58 };
  };
  return (
    <>
      <AppBar title="Maps" onHome={onHome} />
      <div style={{ flex: "0 0 auto", padding: "0.5rem 0.8rem" }}>
        <svg viewBox="0 0 90 86" style={{ background: "#1b2330", borderRadius: "0.8rem", display: "block", width: "100%" }} role="img" aria-label="His places">
          {[10, 26, 44, 62, 78].map((x) => <path key={`v${x}`} d={`M${x} 0V86`} stroke="#283244" strokeWidth={x === 44 ? 3 : 1.4} />)}
          {[12, 30, 50, 70].map((y) => <path key={`h${y}`} d={`M0 ${y}H90`} stroke="#283244" strokeWidth={y === 50 ? 3 : 1.4} />)}
          <path d="M0 64 C20 58 30 76 52 70 S80 60 90 66" stroke="#1d4e6e" strokeWidth="5" fill="none" />
          {list.map((place, index) => {
            const { x, y } = spot(place.name, index);
            const here = today && place.name.toLocaleLowerCase() === text(today).toLocaleLowerCase();
            return (
              <g key={place.name}>
                <circle cx={x} cy={y} r={here ? 3.4 : 2.4} fill={here ? "#38bdf8" : place.notes.includes("Home") ? "#f59e0b" : "#ef4444"} stroke="#0b0f15" strokeWidth="0.8" />
                <text x={x > 45 ? x - 4 : x + 4} y={y + 1.4} fontSize="4" fill="#e5e7eb" textAnchor={x > 45 ? "end" : "start"} style={{ fontFamily: "inherit" }}>{place.name.slice(0, 18)}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <Scroll>
        {today && <Section title="Today"><Row left={`He is in ${today}`} /></Section>}
        <Section title="His places">
          {!list.length && <Empty>No places yet. His home and the places on his schedule show here.</Empty>}
          {list.map((place) => <Row key={place.name} left={place.name} sub={place.notes.join(" · ")} />)}
        </Section>
      </Scroll>
    </>
  );
};

// The phone's look: a wallpaper of his choosing, kept in the browser.
const WALLPAPERS = [
  { key: "night", name: "Night", base: "#0c1118", shapes: ["#123049", "#0f2a2e", "#1b3a5c"] },
  { key: "ember", name: "Ember", base: "#140d0b", shapes: ["#4a1f12", "#2e1a0f", "#6b2d14"] },
  { key: "moss", name: "Moss", base: "#0b130e", shapes: ["#1d3b26", "#12291a", "#2c5236"] },
  { key: "slate", name: "Slate", base: "#121315", shapes: ["#2a2d33", "#1d1f23", "#3a3e46"] },
  { key: "tide", name: "Tide", base: "#081317", shapes: ["#0e3a44", "#0b2a33", "#145160"] },
];
const WALLPAPER_KEY = "oh:phone-wallpaper";
const readWallpaper = () => {
  try { return WALLPAPERS.find((w) => w.key === localStorage.getItem(WALLPAPER_KEY)) || WALLPAPERS[0]; } catch { return WALLPAPERS[0]; }
};
const OFTEN_WORDS = { often: "Often", sometimes: "Sometimes", rarely: "Rarely", never: "Never" };
const SettingsApp = ({ wallpaper, onWallpaper, often, onOften, onHome }) => (
  <>
    <AppBar title="Settings" onHome={onHome} />
    <Scroll>
      <Section title="People text him">
        <div role="radiogroup" aria-label="How often people text him" style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", padding: "0.3rem 0.95rem 0.2rem" }}>
          {TEXT_OFTEN_LEVELS.map((level) => (
            <button key={level} type="button" role="radio" aria-checked={often === level} className="oh-tap" onClick={() => onOften(level)}
              style={{ background: often === level ? "#16a34a" : WASH, border: "none", borderRadius: 999, color: often === level ? "white" : INK_SOFT, cursor: "pointer", fontFamily: FONT, fontSize: "0.74rem", fontWeight: 700, padding: "0.35rem 0.75rem" }}>
              {OFTEN_WORDS[level]}
            </button>
          ))}
        </div>
        <p style={{ color: INK_FAINT, fontSize: "0.68rem", lineHeight: 1.45, margin: "0.3rem 0.95rem 0" }}>How often his family, friends, partners and people from work or school text him first while you play. Each text is one request to your AI.</p>
      </Section>
      <Section title="Wallpaper">
        <div style={{ display: "grid", gap: "0.6rem", gridTemplateColumns: "repeat(3, 1fr)", padding: "0.3rem 0.95rem" }}>
          {WALLPAPERS.map((w) => (
            <button key={w.key} type="button" className="oh-tap" onClick={() => onWallpaper(w)} aria-pressed={wallpaper.key === w.key}
              style={{ background: "none", border: "none", color: INK, cursor: "pointer", display: "flex", flexDirection: "column", fontFamily: FONT, gap: "0.3rem", padding: 0 }}>
              <svg viewBox="0 0 90 190" style={{ border: `2px solid ${wallpaper.key === w.key ? "#38bdf8" : "transparent"}`, borderRadius: "0.6rem", display: "block", width: "100%" }} aria-hidden="true">
                <WallpaperShapes w={w} />
              </svg>
              <span style={{ fontSize: "0.68rem" }}>{w.name}</span>
            </button>
          ))}
        </div>
      </Section>
    </Scroll>
  </>
);

// --- A text conversation ----------------------------------------------------------------------------
// As Rostra's private messages are drawn (social.jsx ThreadView): who it is with, the bubbles, and a box to text in.
// He presses Send, and they answer in ONE request (phoneText.js), or leave it on read.
const TextThread = ({ person, phone, isOpen, onBack }) => {
  const thread = textThreadWith(phone, person.author);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState("");
  const endRef = useRef(null);
  const turnRunning = useTurnRunning(isOpen);
  const isTouch = useTouchPrimary();
  const messages = thread?.messages ?? [];
  const canAct = !turnRunning && !inSharedGame();
  useEffect(() => { endRef.current?.scrollIntoView?.({ block: "end" }); }, [messages.length, sending]);
  // Read once it is open.
  useEffect(() => {
    if (thread && thread.readTo < thread.messages.length) {
      void mutateWorldState((world) => ({ ...world, phone: withTextsRead(world.phone, person.author) })).catch(() => null);
    }
  }, [thread, person.author]);
  const ready = canAct && !sending && Boolean(draft.trim()) && Array.from(draft.trim()).length <= DM_MAX_CHARS;
  const send = async () => {
    if (!ready) return;
    const said = draft.trim();
    setSending(true);
    setNote("");
    try {
      const answer = await answerPhoneText({ person: { author: person.author, role: person.role || thread?.role || "" }, text: said });
      setDraft("");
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
          <span data-no-translate style={{ color: INK, display: "block", fontSize: "0.84rem", fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{person.author}</span>
          {role && <span data-no-translate style={{ color: INK_FAINT, display: "block", fontSize: "0.66rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{role}</span>}
        </span>
      </div>
      <div className="rostra-scroll" style={{ display: "flex", flex: 1, flexDirection: "column", gap: "0.45rem", minHeight: 0, overflowY: "auto", padding: "0.8rem 0.9rem" }}>
        {messages.length === 0 && <p style={{ color: INK_FAINT, fontSize: "0.76rem", fontStyle: "italic", lineHeight: 1.5, margin: "0 0 0.4rem" }}>A text. They answer as themselves, as who they are to him.</p>}
        {messages.map((message, index) => {
          const mine = message.from === "player";
          return (
            <div key={index} style={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: "82%" }}>
              <div data-no-translate style={{ background: mine ? ACCENT : WASH, border: mine ? "none" : `1px solid ${EDGE}`, borderRadius: mine ? "16px 16px 4px 16px" : "16px 16px 16px 4px", color: mine ? ON_ACCENT : INK, fontSize: "0.8rem", lineHeight: 1.45, padding: "0.45rem 0.75rem", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                {message.text}
              </div>
              {message.date && (index === messages.length - 1 || messages[index + 1]?.date !== message.date) && (
                <div data-no-translate style={{ color: INK_FAINT, fontSize: "0.6rem", marginTop: "0.15rem", textAlign: mine ? "right" : "left" }}>{formatGameDateReadable(message.date, "D MMM YYYY") || message.date}</div>
              )}
            </div>
          );
        })}
        {sending && (
          <div aria-live="polite" style={{ alignSelf: "flex-start", background: WASH, border: `1px solid ${EDGE}`, borderRadius: "16px 16px 16px 4px", color: INK_FAINT, fontSize: "0.76rem", padding: "0.45rem 0.75rem" }}>
            <span data-no-translate>{person.author}</span> <span>is typing…</span>
          </div>
        )}
        {note && <div role="status" style={{ color: INK_FAINT, fontSize: "0.72rem", fontStyle: "italic" }}>{note}</div>}
        <div ref={endRef} />
      </div>
      <div style={{ alignItems: "flex-end", borderTop: `1px solid ${LINE}`, display: "flex", flex: "0 0 auto", gap: "0.5rem", padding: "0.55rem 0.75rem" }}>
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
          placeholder={canAct ? "Text message" : "You can text again once the time skip has ended."}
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

// --- The phone ----------------------------------------------------------------------------------
const selectGame = (game) => `${String(game?.country ?? "")}\u0000${String(game?.gameDate ?? "")}`;
const selectFeed = (world) => (Array.isArray(world?.socialFeed) ? world.socialFeed : []);
const NO_ROSTRA = normalizeRostra({});
const selectRostra = (world) => world?.rostra ?? NO_ROSTRA;
const selectCharacter = (world) => world?.character ?? null;
const selectPersonRecord = (world) => world?.person ?? null;
const selectCountryStats = (world) => world?.countryStats ?? null;
const selectSchedule = (world) => world?.schedule ?? null;
const selectHousehold = (world) => world?.household ?? null;
const selectCircle = (world) => world?.circle ?? null;
// The private channel that keeps his records, if the game has one ("Fate": JAX), for the phone's dock.
const selectPhone = (world) => world?.phone ?? null;
const selectPersonGame = (world) => Boolean(world?.person);
const selectKeeper = (world) => String(world?.household?.settings?.recordsKeeper || "").trim();

export const PhonePanel = ({ isOpen, onClose, onOpenAdvisor, onOpenCharacter = null, rostraOn = true, conversations, events, seen, onSeenThread, newPosts, onPostsSeen, phone, openWith = null }) => {
  const [country, gameDate] = useRuntimeState("game", selectGame).split("\u0000");
  const keeper = useRuntimeState("world", selectKeeper);
  const storedSheet = useRuntimeState("world", selectCharacter);
  const personRecord = useRuntimeState("world", selectPersonRecord);
  const countryStats = useRuntimeState("world", selectCountryStats);
  const storedSchedule = useRuntimeState("world", selectSchedule);
  const storedHousehold = useRuntimeState("world", selectHousehold);
  const storedCircle = useRuntimeState("world", selectCircle);
  const sheet = useMemo(() => normalizeCharacter(storedSheet), [storedSheet]);
  const schedule = useMemo(() => normalizeSchedule(storedSchedule), [storedSchedule]);
  const household = useMemo(() => normalizeHousehold(storedHousehold), [storedHousehold]);
  const circle = useMemo(() => normalizeCircle(storedCircle), [storedCircle]);
  const fortune = fortuneOf({ character: storedSheet, person: personRecord, countryStats }, country);
  const fortuneRow = personStatRow(personRecord, sheet.settings.fortuneStat);
  const fmt = useMemo(() => moneyWith({ prefix: fortuneRow?.prefix || "", suffix: fortuneRow?.suffix || "" }), [fortuneRow?.prefix, fortuneRow?.suffix]);
  const week = useMemo(() => weekPlan({ schedule: storedSchedule, household: storedHousehold }, gameDate), [storedSchedule, storedHousehold, gameDate]);
  const home = homeOf({ person: personRecord }) || normalizePerson(personRecord).home || schedule.settings.home;
  // His wallpaper, kept with the game; one chosen in this browser before is the fallback.
  const [picked, setPicked] = useState(null);
  const wallpaper = picked || WALLPAPERS.find((w) => w.key === normalizePhone(phone).wallpaper) || readWallpaper();
  const chooseWallpaper = (w) => { setPicked(w); saveToPhone((p) => withWallpaper(p, w.key)); };
  // What came since he last looked: money in and out (the ledger) and the news (the events).
  const ledgerMarks = sheet.ledger.map((line) => markOf(line.date, `${line.text} ${line.amount}`));
  const newMoney = sheet.ledger.slice(sheet.ledger.length - newSince(ledgerMarks, seen.ledger));
  const newsMarks = useMemo(() => [...events].sort((a, b) => String(a.date).localeCompare(String(b.date))).map((event) => markOf(event.date, event.title)), [events]);
  const seenNews = new Set(Array.isArray(seen.news) ? seen.news : []);
  const newNews = Array.isArray(seen.news) ? newsMarks.filter((mark) => !seenNews.has(mark)).length : newsMarks.length;
  const isMobile = useIsMobile();
  const shortTouch = useShortTouchScreen();
  const isTouch = useTouchPrimary();
  const framed = !isMobile && !shortTouch;
  const [screen, setScreen] = useState("home");
  const [rostraThread, setRostraThread] = useState(null);
  const [textPerson, setTextPerson] = useState(null);
  const openText = (person) => { setTextPerson(person); setScreen("text"); };
  // Opened from a text's pop-up: straight to that conversation.
  useEffect(() => {
    if (isOpen && openWith?.author) { setTextPerson({ author: openWith.author, role: openWith.role || "" }); setScreen("text"); }
  }, [isOpen, openWith]);
  const unreadMessages = conversations.reduce((sum, entry) => sum + unreadOf(entry, seen), 0);
  const notified = unreadMessages + newPosts + newMoney.length + newNews;
  // Each time it is taken out: the lock screen when something is new, else straight home.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (isOpen && !wasOpen.current && !openWith?.author) {
      setScreen(notified > 0 ? "lock" : "home");
      setRostraThread(null);
    }
    wasOpen.current = isOpen;
  }, [isOpen, notified, openWith]);

  const apps = APPS.filter((app) => (!app.needsRostra || rostraOn) && (app.key !== "character" || onOpenCharacter));
  const badgeOf = (key) => (key === "messages" ? unreadMessages : key === "rostra" ? newPosts : key === "bank" ? newMoney.length : key === "news" ? newNews : 0);
  const openApp = (key) => {
    // His Character screen opens in the phone's place.
    if (key === "character") { onOpenCharacter?.(); return; }
    setRostraThread(null);
    setScreen(key);
    if (key === "bank") onSeenThread("ledger", seenOf(ledgerMarks));
    if (key === "news") onSeenThread("news", newsMarks.slice(-400));
  };

  const openConversation = (entry) => {
    if (entry.kind === "rostra") {
      setRostraThread(entry.thread);
      setScreen("rostra");
      return;
    }
    if (entry.kind === "text") {
      openText(entry.person);
      return;
    }
    onSeenThread(entry.key, seenOf(entry.marks));
    if (entry.kind === "advisor") {
      openPhoneAdvisorThread(entry.id);
      onOpenAdvisor?.();
      onClose();
      return;
    }
    // The Diplomacy panel opens on it, in the phone's place.
    openPhoneConversation({ chatId: entry.id });
  };
  const openKeeper = () => {
    const thread = conversations.find((entry) => entry.kind === "chat" && entry.name.toLocaleLowerCase() === keeper.toLocaleLowerCase());
    if (thread) { onSeenThread(thread.key, seenOf(thread.marks)); openPhoneConversation({ chatId: thread.id }); }
    else openPhoneConversation({ country: keeper });
  };

  const rising = {
    bottom: isOpen ? "4.25rem" : "-50rem",
    color: INK,
    display: "flex",
    fontFamily: FONT,
    left: "0rem",
    maxWidth: "calc(100vw - 1rem)",
    opacity: isOpen ? 1 : 0,
    pointerEvents: isOpen ? "auto" : "none",
    position: "fixed",
    transition: "bottom 0.35s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.35s ease",
    zIndex: 9998,
  };
  const frameStyle = framed
    ? { ...rising, aspectRatio: "9 / 19", background: FRAME, borderRadius: "2.6rem", boxShadow: "0 0 0 1px #3a3a40, 0 0 0 3px #0e0e10, 0 24px 60px rgba(0,0,0,0.55)", boxSizing: "border-box", height: `min(46rem, calc(${APP_HEIGHT} - 9rem))`, minHeight: "24rem", minWidth: "min(17.5rem, calc(100vw - 1rem))", padding: "0.5rem" }
    : { ...rising, backgroundColor: "rgba(11, 11, 13, 0.97)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "16px", boxShadow: "-4px 0 24px rgba(0,0,0,0.4)", height: `min(calc(${APP_HEIGHT} - 9rem), max(calc(${APP_HEIGHT} - 16rem), 30rem))`, minHeight: "10rem", overflow: "hidden", width: isMobile ? "calc(100vw - 1rem)" : "24rem" };
  const day = weekdayOf(gameDate);
  const date = formatGameDateReadable(gameDate, "D MMMM YYYY") || gameDate;
  const short = formatGameDateReadable(gameDate, "D MMM YYYY") || "";
  const showWallpaper = screen === "home" || screen === "lock";
  const lockItems = [
    ...conversations.filter((entry) => unreadOf(entry, seen) > 0).slice(0, 4).map((entry) => ({ key: entry.key, app: "Messages", title: entry.name, body: entry.last, count: unreadOf(entry, seen), open: () => openConversation(entry) })),
    ...(newPosts > 0 && rostraOn ? [{ key: "rostra", app: "Rostra", title: `${newPosts} new post${newPosts === 1 ? "" : "s"}`, body: "What the world is saying.", count: 0, open: () => openApp("rostra") }] : []),
    ...(newMoney.length ? [(() => {
      const income = newMoney.filter((line) => line.amount > 0).reduce((sum, line) => sum + line.amount, 0);
      const spent = newMoney.filter((line) => line.amount < 0).reduce((sum, line) => sum + line.amount, 0);
      return { key: "bank", app: "Bank", title: [income ? `${fmt(income, { signed: true })} in` : "", spent ? `${fmt(spent)} out` : ""].filter(Boolean).join(", ") || "Money moved", body: newMoney.at(-1)?.text || "", count: newMoney.length, open: () => openApp("bank") };
    })()] : []),
    ...(newNews ? [{ key: "news", app: "News", title: events.length ? text([...events].sort((a, b) => String(b.date).localeCompare(String(a.date)))[0]?.title) : "", body: newNews > 1 ? `and ${newNews - 1} more` : "", count: newNews, open: () => openApp("news") }] : []),
    ...((week[0]?.items.length || week[1]?.items.length) && notified > 0 ? [{ key: "calendar", app: "Calendar", title: week[0]?.items.length ? `Today: ${week[0].items.map((item) => item.what).slice(0, 2).join(", ")}` : `Tomorrow: ${week[1].items.map((item) => item.what).slice(0, 2).join(", ")}`, body: "", count: 0, open: () => openApp("calendar") }] : []),
  ];

  return (
    <div role="dialog" aria-label="Phone" data-oh-phone="" style={{ ...rostraLookVars("phone"), ...frameStyle }}>
      {framed && (
        <>
          <span aria-hidden="true" style={{ background: FRAME_BUTTON, borderRadius: "2px 0 0 2px", height: "1.8rem", left: "-3px", position: "absolute", top: "6.2rem", width: "3px" }} />
          <span aria-hidden="true" style={{ background: FRAME_BUTTON, borderRadius: "2px 0 0 2px", height: "3rem", left: "-3px", position: "absolute", top: "9rem", width: "3px" }} />
          <span aria-hidden="true" style={{ background: FRAME_BUTTON, borderRadius: "0 2px 2px 0", height: "4.4rem", position: "absolute", right: "-3px", top: "9.6rem", width: "3px" }} />
        </>
      )}
      <div style={{ background: showWallpaper ? wallpaper.base : SCREEN, borderRadius: framed ? "2.1rem" : 0, display: "flex", flex: 1, flexDirection: "column", minHeight: 0, minWidth: 0, overflow: "hidden", position: "relative" }}>
        {showWallpaper && <Wallpaper w={wallpaper} />}
        {framed ? <div style={{ position: "relative" }}><StatusBar date={screen === "lock" ? "" : short} /></div> : (
          <div style={{ alignItems: "center", display: "flex", flex: "0 0 auto", justifyContent: "space-between", padding: isTouch ? "0.55rem 0.9rem 0.3rem" : "0.7rem 1rem 0.35rem", position: "relative" }}>
            <span data-no-translate style={{ color: INK_SOFT, fontSize: "0.72rem", fontWeight: 700 }}>{short}</span>
            <button type="button" className="oh-tap" onClick={onClose} aria-label="Put the phone away" style={{ alignItems: "center", background: WASH, border: "none", borderRadius: 999, color: INK_SOFT, cursor: "pointer", display: "inline-flex", height: "1.9rem", justifyContent: "center", width: "1.9rem" }}><CloseGlyph /></button>
          </div>
        )}

        {screen === "lock" && (
          <div style={{ display: "flex", flex: 1, flexDirection: "column", minHeight: 0, position: "relative" }}>
            <div style={{ color: "white", padding: "1.2rem 1rem 0.8rem", textAlign: "center" }}>
              <div data-no-translate style={{ fontSize: "0.92rem", fontWeight: 600, opacity: 0.85 }}>{day}</div>
              <div data-no-translate style={{ fontSize: "1.9rem", fontWeight: 300, letterSpacing: "0.01em", lineHeight: 1.15 }}>{date}</div>
            </div>
            <div className="rostra-scroll" style={{ display: "flex", flex: 1, flexDirection: "column", gap: "0.45rem", minHeight: 0, overflowY: "auto", padding: "0.3rem 0.7rem" }}>
              {lockItems.map((item) => (
                <button key={item.key} type="button" className="oh-tap-row" onClick={item.open}
                  style={{ background: "rgba(30,34,42,0.82)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "1rem", color: "white", cursor: "pointer", fontFamily: FONT, padding: "0.6rem 0.75rem", textAlign: "left" }}>
                  <span style={{ display: "flex", fontSize: "0.62rem", fontWeight: 700, justifyContent: "space-between", letterSpacing: "0.04em", opacity: 0.7, textTransform: "uppercase" }}>
                    <span>{item.app}</span>{item.count > 1 && <span data-no-translate>{item.count}</span>}
                  </span>
                  <span data-no-translate style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, marginTop: "0.15rem" }}>{item.title}</span>
                  {item.body && <span data-no-translate style={{ display: "-webkit-box", fontSize: "0.74rem", opacity: 0.85, overflow: "hidden", WebkitBoxOrient: "vertical", WebkitLineClamp: 2 }}>{item.body}</span>}
                </button>
              ))}
            </div>
            <button type="button" className="oh-tap" onClick={() => setScreen("home")} style={{ background: "none", border: "none", color: "white", cursor: "pointer", fontFamily: FONT, fontSize: "0.74rem", fontWeight: 600, opacity: 0.8, padding: "0.8rem 0 0.4rem" }}>
              Open
            </button>
          </div>
        )}

        {screen === "home" && (
          <div style={{ display: "flex", flex: 1, flexDirection: "column", minHeight: 0, position: "relative" }}>
            <div style={{ color: "white", padding: "0.9rem 1rem 0.4rem" }}>
              <div data-no-translate style={{ fontSize: "0.8rem", fontWeight: 600, opacity: 0.8 }}>{day}</div>
              <div data-no-translate style={{ fontSize: "1.25rem", fontWeight: 700 }}>{date}</div>
              {country && <div data-no-translate style={{ fontSize: "0.7rem", opacity: 0.6, marginTop: "0.1rem" }}>{country}</div>}
            </div>
            <div style={{ display: "grid", flex: 1, gap: "1rem 0.4rem", gridAutoRows: "min-content", gridTemplateColumns: "repeat(4, 1fr)", padding: "0.9rem 0.7rem" }}>
              {apps.map((app) => <AppTile key={app.key} app={app.Glyph ? app : { ...app, Glyph: calendarTile(`${weekdayOf(gameDate)} ${formatGameDateReadable(gameDate, "D")}`) }} badge={badgeOf(app.key)} onOpen={() => openApp(app.key)} />)}
            </div>
            <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: "1.6rem", display: "flex", gap: "1rem", justifyContent: "center", margin: "0 0.6rem 0.6rem", padding: "0.6rem" }}>
              <AppTile app={APPS[0]} badge={unreadMessages} onOpen={() => openApp("messages")} label={false} />
              {keeper && <AppTile app={{ key: "keeper", name: keeper, tone: "#0369a1", Glyph: CoreGlyph }} badge={0} onOpen={openKeeper} label={false} />}
              {rostraOn && <AppTile app={APPS[1]} badge={newPosts} onOpen={() => openApp("rostra")} label={false} />}
            </div>
          </div>
        )}

        {screen === "messages" && (
          <MessagesApp conversations={conversations} seen={seen} onOpen={openConversation} onNew={() => openApp("contacts")} onHome={() => setScreen("home")} />
        )}

        {screen === "bank" && <BankApp fortune={fortune} sheet={sheet} fmt={fmt} onHome={() => setScreen("home")} />}
        {screen === "calendar" && <CalendarApp week={week} onHome={() => setScreen("home")} />}
        {screen === "contacts" && <ContactsApp household={household} circle={circle} onMessage={(person) => openText({ author: person.name, role: [person.title, person.role].filter(Boolean).join(", ") })} onHome={() => setScreen("home")} />}
        {screen === "text" && textPerson && <TextThread key={textPerson.author} person={textPerson} phone={phone} isOpen={isOpen} onBack={() => setScreen("messages")} />}
        {screen === "news" && <NewsApp events={events} onHome={() => setScreen("home")} />}
        {screen === "maps" && <MapsApp home={home} today={week[0]?.where || home} schedule={schedule} onHome={() => setScreen("home")} />}
        {screen === "settings" && <SettingsApp wallpaper={wallpaper} onWallpaper={chooseWallpaper} often={normalizePhone(phone).settings.often} onOften={(often) => void mutateWorldState((world) => ({ ...world, phone: withTextOften(world.phone, often) })).catch(() => null)} onHome={() => setScreen("home")} />}
        {screen === "rostra" && rostraOn && (
          <SocialPanel key={rostraThread?.author || "feed"} embedded isOpen={isOpen} onClose={() => setScreen("home")} onSeen={onPostsSeen} startThread={rostraThread} />
        )}

        {framed && (
          <button type="button" aria-label={screen === "home" ? "Put the phone away" : "Home screen"} onClick={() => (screen === "home" || screen === "lock" ? onClose() : setScreen("home"))}
            style={{ background: "none", border: "none", cursor: "pointer", display: "flex", flex: "0 0 auto", justifyContent: "center", padding: "0.3rem 0 0.45rem", position: "relative" }}>
            <span style={{ background: "rgba(244,244,245,0.85)", borderRadius: "999px", height: "0.26rem", width: "6.6rem" }} />
          </button>
        )}
      </div>
    </div>
  );
};

// A wallpaper of flat colour and soft shapes (no gradients: noGradients.test.js).
const WallpaperShapes = ({ w }) => (
  <>
    <rect width="90" height="190" fill={w.base} />
    <circle cx="78" cy="30" r="46" fill={w.shapes[0]} opacity="0.55" />
    <circle cx="8" cy="150" r="52" fill={w.shapes[1]} opacity="0.6" />
    <circle cx="60" cy="120" r="22" fill={w.shapes[2]} opacity="0.35" />
  </>
);
const Wallpaper = ({ w }) => (
  <svg aria-hidden="true" viewBox="0 0 90 190" preserveAspectRatio="xMidYMid slice" style={{ height: "100%", inset: 0, position: "absolute", width: "100%" }}>
    <WallpaperShapes w={w} />
  </svg>
);

// --- The launcher -------------------------------------------------------------------------------
// Someone texting him first while he plays: each minute he is at the game, a roll at the chance his setting gives
// (runtime/phoneTexts.js textChancePerMinute); at most one text in flight, none during a time skip (the AI side checks).
// A text that comes shows a pop-up above the dock for a few seconds: tapped, the phone opens on it.
const useTextsFirst = (phone, onText) => {
  const personGame = useRuntimeState("world", selectPersonGame);
  const chance = textChancePerMinute(phone);
  const latest = useRef(onText);
  useEffect(() => { latest.current = onText; }, [onText]);
  useEffect(() => {
    if (!personGame || !(chance > 0) || inSharedGame()) return undefined;
    const activity = createPlayerActivity();
    const note = () => activity.note();
    for (const name of PLAYER_ACTIVITY_EVENTS) window.addEventListener(name, note, { passive: true });
    const timer = window.setInterval(() => {
      if (document.hidden || !activity.isPresent() || Math.random() >= chance) return;
      void sendPhoneTextFirst().then((text) => { if (text) latest.current(text); }).catch((failure) => console.warn("[phone] no text this time:", failure?.message || failure));
    }, 60 * 1000);
    return () => {
      window.clearInterval(timer);
      for (const name of PLAYER_ACTIVITY_EVENTS) window.removeEventListener(name, note);
    };
  }, [personGame, chance]);
};
const TextPopup = ({ text, onOpen, onDismiss }) => (
  <div role="status" aria-live="polite" style={{ alignItems: "center", background: "rgba(22,26,33,0.97)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "14px", bottom: "5rem", boxShadow: "0 10px 30px rgba(0,0,0,0.45)", color: "white", display: "flex", gap: "0.6rem", left: "50%", maxWidth: "calc(100vw - 2rem)", padding: "0.55rem 0.7rem", position: "fixed", transform: "translateX(-50%)", width: "22rem", zIndex: 10000 }}>
    <button type="button" onClick={onOpen} style={{ alignItems: "center", background: "none", border: "none", color: "inherit", cursor: "pointer", display: "flex", flex: 1, fontFamily: FONT, gap: "0.6rem", minWidth: 0, padding: 0, textAlign: "left" }}>
      <span style={{ alignItems: "center", background: "#16a34a", borderRadius: "0.55rem", display: "inline-flex", flex: "0 0 auto", height: "2rem", justifyContent: "center", width: "2rem" }}><BubbleGlyph /></span>
      <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        <span data-no-translate style={{ fontSize: "0.78rem", fontWeight: 800 }}>{text.from}</span>
        <span data-no-translate style={{ fontSize: "0.74rem", opacity: 0.85, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{text.text}</span>
      </span>
    </button>
    <button type="button" aria-label="Dismiss" onClick={onDismiss} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.6)", cursor: "pointer", flex: "0 0 auto", padding: "0.2rem" }}><CloseGlyph /></button>
  </div>
);

export const Phone = ({ hovered, setHovered, isOpen, onToggle, onOpenAdvisor, onOpenCharacter = null, rostraOn = true }) => {
  const [hasOpened, setHasOpened] = useState(false);
  const phone = useRuntimeState("world", selectPhone);
  const [popup, setPopup] = useState(null);
  const [openWith, setOpenWith] = useState(null);
  useTextsFirst(phone, (text) => setPopup(text));
  useEffect(() => {
    if (!popup) return undefined;
    const timer = window.setTimeout(() => setPopup(null), 8000);
    return () => window.clearTimeout(timer);
  }, [popup]);
  useEffect(() => { if (!isOpen) setOpenWith(null); }, [isOpen]);
  const feed = useRuntimeState("world", selectFeed);
  const rostra = useRuntimeState("world", selectRostra);
  const { chats, advisor, events } = useConversations(isOpen);
  const gameId = activeGameId();
  // What he has seen: the save's, with what was just marked shown at once while it is saved.
  const stored = useMemo(() => normalizePhone(phone).seen, [phone]);
  const [marked, setMarked] = useState({});
  const seen = useMemo(() => ({ ...stored, ...marked }), [stored, marked]);
  const [postsSeen, setPostsSeen] = useState(0);
  useEffect(() => { if (isOpen) setHasOpened(true); }, [isOpen]);
  useEffect(() => { setMarked({}); setPostsSeen(Number(readSeenNumbers()[gameId]) || 0); }, [gameId]);
  // A game whose phone kept what he had seen in this browser carries it into its save, once.
  const carried = useRef("");
  useEffect(() => {
    if (!gameId || carried.current === gameId || Object.keys(stored).length) return;
    carried.current = gameId;
    const legacy = readLegacySeen()[gameId];
    if (legacy && typeof legacy === "object" && Object.keys(legacy).length) saveToPhone((p) => withSeenAll(p, legacy));
  }, [gameId, stored]);
  const onSeenThread = useCallback((key, value) => {
    setMarked((current) => ({ ...current, [key]: value }));
    saveToPhone((p) => withSeen(p, key, value));
  }, []);
  const onPostsSeen = useCallback((number) => {
    if (!number) return;
    writeSeenNumber(gameId, number);
    setPostsSeen((current) => Math.max(current, number));
    if (number > (Number(stored.rostraPosts) || 0)) saveToPhone((p) => withSeen(p, "rostraPosts", number));
  }, [gameId, stored.rostraPosts]);
  const conversations = useMemo(() => conversationsOf({ chats, advisor, rostra, phone }).sort(byNewest), [chats, advisor, rostra, phone]);
  const newPosts = rostraOn ? postsAfter(feed, Math.max(postsSeen, Number(stored.rostraPosts) || 0)) : 0;
  const unread = conversations.reduce((sum, entry) => sum + unreadOf(entry, seen), 0);
  const badge = unread + newPosts;

  return (
    <>
      {hasOpened && (
        <PhonePanel isOpen={isOpen} onClose={onToggle} onOpenAdvisor={onOpenAdvisor} onOpenCharacter={onOpenCharacter} rostraOn={rostraOn}
          conversations={conversations} events={events} seen={seen} onSeenThread={onSeenThread} newPosts={newPosts} onPostsSeen={onPostsSeen} phone={phone} openWith={openWith} />
      )}
      {popup && !isOpen && (
        <TextPopup text={popup} onDismiss={() => setPopup(null)} onOpen={() => { setOpenWith({ author: popup.from, role: popup.role }); setPopup(null); setHasOpened(true); onToggle(); }} />
      )}
      <button
        type="button"
        title="Phone"
        aria-label={badge > 0 ? `Phone, ${badge} new` : "Phone"}
        aria-pressed={isOpen}
        data-oh-dock-launcher="phone"
        style={{
          alignItems: "center",
          background: isOpen ? "var(--oh-ui-glass-active, rgba(59,130,246,0.16))" : hovered ? "var(--oh-ui-glass-hover, rgba(255,255,255,0.08))" : "var(--oh-ui-glass-chip, rgba(255,255,255,0.04))",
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
        <span style={{ display: "inline-flex", position: "relative" }}>
          <PhoneDockIcon />
          {badge > 0 && (
            <span data-no-translate style={{ alignItems: "center", background: BADGE, border: "1px solid rgba(255,255,255,0.35)", borderRadius: "999px", boxShadow: "0 1px 4px rgba(0,0,0,0.5)", color: "white", display: "flex", fontSize: "0.6rem", fontWeight: 800, height: "1.05rem", justifyContent: "center", minWidth: "1.05rem", padding: "0 0.2rem", position: "absolute", right: "-0.65rem", top: "-0.55rem" }}>
              {badge > 9 ? "9+" : badge}
            </span>
          )}
        </span>
      </button>
    </>
  );
};

export default Phone;
