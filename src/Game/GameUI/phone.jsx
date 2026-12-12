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
import { readAdvisorMessages, readChatsState } from "../../runtime/gameState.js";
import { APP_HEIGHT, useShortTouchScreen, useTouchPrimary } from "../../runtime/mobileUi.js";
import { useIsMobile } from "../../runtime/useIsMobile.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { CHIEF_ADVISOR_THREAD, advisorContacts, advisorGroups, advisorMessagesFor, chiefAdvisorProfile } from "../../runtime/advisorThreads.js";
import { normalizeRostra } from "../../runtime/rostraPeople.js";
import { postsAfter } from "../../runtime/socialFeed.js";
import { RS, rostraLookVars } from "./rostraLooks.js";
import { SocialPanel, StatusBar, activeGameId, readSeenNumbers, writeSeenNumber, RostraMark } from "./social.jsx";
import { openPhoneAdvisorThread, openPhoneConversation } from "./phoneOpen.js";

const { INK, INK_SOFT, INK_FAINT, LINE, WASH, SCREEN, FONT } = RS;
const FRAME = "#17171a";
const FRAME_BUTTON = "#2c2c31";
const BADGE = "#ff3b30";
const WALLPAPER = "#0c1118";

// --- What he has read -----------------------------------------------------------------------
// How many of each conversation's messages from the other side he has seen on the phone, by game: a thread's badge is
// what came after. Kept in the browser, as Rostra's seen posts are (social.jsx).
const SEEN_KEY = "oh:phone-seen";
const readSeen = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(SEEN_KEY) || "{}");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
};
const writeSeen = (gameId, key, count) => {
  try {
    const all = readSeen();
    const game = { ...(all[gameId] || {}), [key]: count };
    const kept = Object.entries({ ...all, [gameId]: game }).slice(-20);
    localStorage.setItem(SEEN_KEY, JSON.stringify(Object.fromEntries(kept)));
  } catch {
    // Storage refused: the badges count from the start of the session.
  }
};

// --- His conversations ---------------------------------------------------------------------------
const text = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const chatName = (chat) => text(chat?.title) || (Array.isArray(chat?.countries) ? chat.countries.map((c) => text(typeof c === "string" ? c : c?.name)).filter(Boolean).join(", ") : "") || "Conversation";
const isMine = (message) => String(message?.role ?? message?.sender ?? "").toLowerCase() === "user";
const lastSaid = (messages) => [...messages].reverse().find((m) => text(m?.text)) || null;

// Every conversation as one list: { key, kind, name, sub, last, mine, time, theirs, open }.
// `theirs`: how many messages came from the other side, for the badge.
const conversationsOf = ({ chats, advisor, rostra }) => {
  const list = [];
  const profile = chiefAdvisorProfile(advisor);
  const chief = advisorMessagesFor(advisor, CHIEF_ADVISOR_THREAD).filter((m) => m?.role === "user" || m?.role === "advisor");
  const chiefLast = lastSaid(chief);
  list.push({ key: `advisor:${CHIEF_ADVISOR_THREAD}`, kind: "advisor", id: CHIEF_ADVISOR_THREAD, name: profile?.name || "Advisor", sub: profile?.title || "Your advisor",
    last: text(chiefLast?.text), mine: chiefLast?.role === "user", time: text(chiefLast?.time), theirs: chief.filter((m) => m.role === "advisor").length, pinned: 1 });
  for (const entry of [...advisorContacts(advisor), ...advisorGroups(advisor)]) {
    if (entry.archived) continue;
    const said = advisorMessagesFor(advisor, entry.id).filter((m) => m?.role === "user" || m?.role === "advisor");
    const last = lastSaid(said);
    list.push({ key: `advisor:${entry.id}`, kind: "advisor", id: entry.id, name: text(entry.name) || "Contact", sub: text(entry.title),
      last: text(last?.text), mine: last?.role === "user", time: text(last?.time), theirs: said.filter((m) => m.role === "advisor").length });
  }
  for (const chat of Array.isArray(chats) ? chats : []) {
    const said = (Array.isArray(chat?.messages) ? chat.messages : []).filter((m) => text(m?.text));
    const last = lastSaid(said);
    list.push({ key: `chat:${chat.id}`, kind: "chat", id: String(chat.id), name: chatName(chat), sub: "",
      last: text(last?.text), mine: isMine(last), time: text(last?.time ?? last?.date), theirs: said.filter((m) => !isMine(m)).length });
  }
  for (const thread of [...normalizeRostra(rostra).threads].reverse()) {
    const last = thread.messages.at(-1);
    list.push({ key: `rostra:${thread.author}`, kind: "rostra", thread, name: thread.author, sub: "Rostra",
      last: text(last?.text), mine: last?.from === "player", time: text(last?.date), theirs: thread.messages.length, read: thread.readTo });
  }
  return list;
};
const unreadOf = (entry, seen) => {
  if (entry.kind === "rostra") return entry.thread.messages.slice(entry.read).filter((m) => m.from !== "player").length;
  return Math.max(0, entry.theirs - (Number(seen?.[entry.key]) || 0));
};
const byNewest = (a, b) => (b.pinned || 0) - (a.pinned || 0) || String(b.time).localeCompare(String(a.time));

// Read the conversations as the game keeps them, again every few seconds while `live`.
const useConversations = (live) => {
  const [data, setData] = useState({ chats: [], advisor: [] });
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [chats, advisor] = await Promise.all([readChatsState({ force: false }), readAdvisorMessages({ force: false })]);
        if (!cancelled) setData({ chats, advisor });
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
// Each: key, name, tone (its tile), Glyph. `badge` is worked out by the panel.
const APPS = [
  { key: "messages", name: "Messages", tone: "#16a34a", Glyph: BubbleGlyph },
  { key: "rostra", name: "Rostra", tone: "#0b0b0d", Glyph: () => <RostraMark size={30} />, needsRostra: true },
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
      <button type="button" className="oh-tap" onClick={onNew} aria-label="New conversation" title="New conversation" style={{ alignItems: "center", background: WASH, border: "none", borderRadius: 999, color: INK_SOFT, cursor: "pointer", display: "inline-flex", height: "2rem", justifyContent: "center", width: "2rem" }}><PenGlyph /></button>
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

// --- The phone ----------------------------------------------------------------------------------
const selectGame = (game) => `${String(game?.country ?? "")}\u0000${String(game?.gameDate ?? "")}`;
const selectFeed = (world) => (Array.isArray(world?.socialFeed) ? world.socialFeed : []);
const NO_ROSTRA = normalizeRostra({});
const selectRostra = (world) => world?.rostra ?? NO_ROSTRA;
// The private channel that keeps his records, if the game has one ("Fate": JAX), for the phone's dock.
const selectKeeper = (world) => String(world?.household?.settings?.recordsKeeper || "").trim();

export const PhonePanel = ({ isOpen, onClose, onOpenAdvisor, rostraOn = true, conversations, seen, onSeenThread, newPosts, onPostsSeen }) => {
  const [country, gameDate] = useRuntimeState("game", selectGame).split("\u0000");
  const keeper = useRuntimeState("world", selectKeeper);
  const isMobile = useIsMobile();
  const shortTouch = useShortTouchScreen();
  const isTouch = useTouchPrimary();
  const framed = !isMobile && !shortTouch;
  const [screen, setScreen] = useState("home");
  const [rostraThread, setRostraThread] = useState(null);
  const unreadMessages = conversations.reduce((sum, entry) => sum + unreadOf(entry, seen), 0);
  const notified = unreadMessages + newPosts;
  // Each time it is taken out: the lock screen when something is new, else straight home.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (isOpen && !wasOpen.current) {
      setScreen(notified > 0 ? "lock" : "home");
      setRostraThread(null);
    }
    wasOpen.current = isOpen;
  }, [isOpen, notified]);

  const apps = APPS.filter((app) => !app.needsRostra || rostraOn);
  const badgeOf = (key) => (key === "messages" ? unreadMessages : key === "rostra" ? newPosts : 0);
  const openApp = (key) => { setRostraThread(null); setScreen(key); };

  const openConversation = (entry) => {
    if (entry.kind === "rostra") {
      setRostraThread(entry.thread);
      setScreen("rostra");
      return;
    }
    onSeenThread(entry.key, entry.theirs);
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
    if (thread) { onSeenThread(thread.key, thread.theirs); openPhoneConversation({ chatId: thread.id }); }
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
  const wallpaper = screen === "home" || screen === "lock";
  const lockItems = [
    ...conversations.filter((entry) => unreadOf(entry, seen) > 0).slice(0, 4).map((entry) => ({ key: entry.key, app: "Messages", title: entry.name, body: entry.last, count: unreadOf(entry, seen), open: () => openConversation(entry) })),
    ...(newPosts > 0 && rostraOn ? [{ key: "rostra", app: "Rostra", title: `${newPosts} new post${newPosts === 1 ? "" : "s"}`, body: "What the world is saying.", count: 0, open: () => openApp("rostra") }] : []),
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
      <div style={{ background: wallpaper ? WALLPAPER : SCREEN, borderRadius: framed ? "2.1rem" : 0, display: "flex", flex: 1, flexDirection: "column", minHeight: 0, minWidth: 0, overflow: "hidden", position: "relative" }}>
        {wallpaper && <Wallpaper />}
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
              {apps.map((app) => <AppTile key={app.key} app={app} badge={badgeOf(app.key)} onOpen={() => openApp(app.key)} />)}
            </div>
            <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: "1.6rem", display: "flex", gap: "1rem", justifyContent: "center", margin: "0 0.6rem 0.6rem", padding: "0.6rem" }}>
              <AppTile app={APPS[0]} badge={unreadMessages} onOpen={() => openApp("messages")} label={false} />
              {keeper && <AppTile app={{ key: "keeper", name: keeper, tone: "#0369a1", Glyph: CoreGlyph }} badge={0} onOpen={openKeeper} label={false} />}
              {rostraOn && <AppTile app={APPS[1]} badge={newPosts} onOpen={() => openApp("rostra")} label={false} />}
            </div>
          </div>
        )}

        {screen === "messages" && (
          <MessagesApp conversations={conversations} seen={seen} onOpen={openConversation} onNew={() => openPhoneConversation({})} onHome={() => setScreen("home")} />
        )}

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
const Wallpaper = () => (
  <svg aria-hidden="true" viewBox="0 0 90 190" preserveAspectRatio="xMidYMid slice" style={{ height: "100%", inset: 0, position: "absolute", width: "100%" }}>
    <rect width="90" height="190" fill={WALLPAPER} />
    <circle cx="78" cy="30" r="46" fill="#123049" opacity="0.55" />
    <circle cx="8" cy="150" r="52" fill="#0f2a2e" opacity="0.6" />
    <circle cx="60" cy="120" r="22" fill="#1b3a5c" opacity="0.35" />
  </svg>
);

// --- The launcher -------------------------------------------------------------------------------
export const Phone = ({ hovered, setHovered, isOpen, onToggle, onOpenAdvisor, rostraOn = true }) => {
  const [hasOpened, setHasOpened] = useState(false);
  const feed = useRuntimeState("world", selectFeed);
  const rostra = useRuntimeState("world", selectRostra);
  const { chats, advisor } = useConversations(isOpen);
  const gameId = activeGameId();
  const [seen, setSeenState] = useState({});
  const [postsSeen, setPostsSeen] = useState(0);
  useEffect(() => { if (isOpen) setHasOpened(true); }, [isOpen]);
  useEffect(() => {
    setSeenState(readSeen()[gameId] || {});
    setPostsSeen(Number(readSeenNumbers()[gameId]) || 0);
  }, [gameId]);
  const onSeenThread = useCallback((key, count) => {
    writeSeen(gameId, key, count);
    setSeenState((current) => ({ ...current, [key]: count }));
  }, [gameId]);
  const onPostsSeen = useCallback((number) => {
    if (!number) return;
    writeSeenNumber(gameId, number);
    setPostsSeen((current) => Math.max(current, number));
  }, [gameId]);
  const conversations = useMemo(() => conversationsOf({ chats, advisor, rostra }).sort(byNewest), [chats, advisor, rostra]);
  const newPosts = rostraOn ? postsAfter(feed, postsSeen) : 0;
  const unread = conversations.reduce((sum, entry) => sum + unreadOf(entry, seen), 0);
  const badge = unread + newPosts;

  return (
    <>
      {hasOpened && (
        <PhonePanel isOpen={isOpen} onClose={onToggle} onOpenAdvisor={onOpenAdvisor} rostraOn={rostraOn}
          conversations={conversations} seen={seen} onSeenThread={onSeenThread} newPosts={newPosts} onPostsSeen={onPostsSeen} />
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
