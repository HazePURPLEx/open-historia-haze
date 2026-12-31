/*! Open Historia — Rostra, the world's social network © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The dock's third launcher opens Rostra: the posts of the people who make the
// news, written by each time skip in the answer it already gives, and the
// player's own, written as their country's leader (runtime/socialFeed.js has
// the rules, AI/gameplay.js the skip's side). Named after the speakers'
// platform of the Roman Forum: where a leader spoke to the city in public.
//
// "i want it to work like a proper social media" (2026-12-17): a feed of posts, photos and stories that can
// be liked, reposted, quoted and answered (rostraParts.jsx PostCard), each opening on its replies, his profile and
// followers, Explore and notifications (rostraPages.jsx). All of it answers by time skips (runtime/rostraLife.js).
//
// Posting costs no request. A post is kept on the world (world.socialFeed), and
// the next time skip reads it as a public statement by the player's leader: the
// world answers it then, in posts that quote it and in what happens. A post is
// written only between skips (the skip writes the feed back with the world),
// and in a shared game through the host, as the leader of the seat's own country.
//
// Quoting works as it does on the networks people know: Quote under a post puts
// it in the box, and what is posted carries it embedded. The skip quotes the
// same way, by a post's id.
//
// It is drawn as a phone, as Listen in was, but one that rises from the dock as
// the dock's other windows do, not one in the middle of the screen: "I want it
// to look like a phone like before. dont have it in the middle of the screen
// like it was tho, make it popup like the other menus in that section" (the
// owner, 2026-11-02). On a real phone, or a touch screen on its side, the frame
// is already in the player's hand: there it is the app alone, risen from the
// dock as wide as the screen.

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { getNationFlags } from "../../runtime/assets.js";
import { isComposerSendKey } from "../../runtime/composerKeys.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { getLibraryState } from "../../runtime/library.js";
import { logDebugEvent } from "../../runtime/debugLog.js";
import { APP_HEIGHT, useShortTouchScreen, useTouchPrimary } from "../../runtime/mobileUi.js";
import { toCountryName } from "../../runtime/ownerNames.js";
import {
  POLL_CHOICES_MAX,
  POLL_CHOICES_MIN,
  POLL_CHOICE_MAX_CHARS,
  postMost,
  PHOTO_MAX_CHARS,
  mentionsPlayer,
  newestPostNumber,
  playerAccount,
  postsAfter,
  readSkipPostAmount,
  socialFeedView,
  withPlayerPost,
  writeSkipPostAmount,
} from "../../runtime/socialFeed.js";
import { useIsMobile } from "../../runtime/useIsMobile.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { inSharedGame, requestFromHost } from "../../multiplayer/client/sharedGameBridge.js";
import { useTurnRunning } from "./useTurnRunning.js";
import RostraSearch from "./rostraSearch.jsx";
import CharacterLimitCounter from "./CharacterLimitCounter.jsx";
import { onRostraPlace, takeRostraPlace } from "./rostraOpen.js";
import EmptyFeedRefresh, { MissingPosts } from "./rostraRefresh.jsx";
import { RS, rostraFrame, rostraLookVars } from "./rostraLooks.js";
import { LookMark, LookMaterial, LookRule, NewspaperMasthead, ScrollRoll, ensureLookStyles } from "./rostraDress.jsx";
import { useRostraLook } from "../../runtime/gameFeatures.js";
import { playerIsPerson } from "../../runtime/groups.js";
import { mainPosts, notificationsOf, repliesTo, storiesUp, unseenNotifications, withAccountsKept, withBio, withMarked } from "../../runtime/rostraNetwork.js";
import { rostraAccounts, rostraPeopleOf } from "../../runtime/rostraLife.js";
import { roleNow } from "../../runtime/rostraNow.js";
import { wornIdentity } from "../../runtime/character.js";
import { DM_MAX_CHARS, followingPosts, normalizeRostra, threadWith, threadsByNewest, unreadThreads, withFollow, withThreadRead } from "../../runtime/rostraPeople.js";
import { answerRostraMessage } from "./rostraMessage.js";
import { useAnswering, useWhyNoAnswer } from "./phoneAnswering.js";
import { EARTH_WAITS, isEarthStopped } from "../../runtime/space/age/earthWaits.js";
import { RetryButton } from "./RetryButton.jsx";
import { useAiOff } from "../../runtime/aiSwitch.js";
import { AiOffNote } from "./aiOffNote.jsx";
import { AccountChips, ExplorePage, MyProfile, NotificationsPage, PostPage, ProfileView, StoriesStrip, StoryViewer, Tabs } from "./rostraPages.jsx";
import { Avatar, BackIcon, BellIcon, CloseIcon, HomeIcon, MailIcon, PenIcon, PersonIcon, PhotoIcon, PollIcon, PostCard, QuotedPost, SearchIcon, StoryIcon, flagFor, personButton, pillButton, postDate } from "./rostraParts.jsx";

// Rostra's own colours, from the look the scenario gives it (rostraLooks.js):
// on a phone, the game's grey and the accent for what is the player's and what
// can be pressed; ink on newsprint, sepia on parchment, letters cut in stone.
const { ACCENT, ACCENT_SOFT, ACCENT_EDGE, ON_ACCENT, INK, INK_SOFT, INK_FAINT, LINE, EDGE, WASH, WASH_FAINT, SCREEN, WARN, FONT, TITLE_FONT, CARVE } = RS;
// The phone's frame round its screen.
const FRAME = "#17171a";
const FRAME_BUTTON = "#2c2c31";

const STYLE_ID = "rostra-styles";
const ensureStyles = () => {
  if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
  @keyframes rostraIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
  .rostra-post { animation: rostraIn 0.28s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
  .rostra-scroll { scrollbar-width: thin; scrollbar-color: ${EDGE} transparent; }
  .rostra-action:hover { color: ${ACCENT}; }
  .rostra-composer::placeholder { color: ${INK_FAINT}; }
  @media (prefers-reduced-motion: reduce) { .rostra-post { animation: none; } }
  `;
  document.head.appendChild(style);
};

// --- Glyphs (the launchers' stroke family) -------------------------------------

const stroke = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

// The dock's mark, in the look Rostra has: a modern smartphone, a folded
// newspaper, a scroll, or a tablet with a rounded top.
const RostraDockIcon = ({ look = "phone" }) => {
  if (look === "newspaper") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="1.8" {...stroke}>
        <path d="M4 4.5h13v15H6a2 2 0 0 1-2-2z" />
        <path d="M17 8.5h3v9a2 2 0 0 1-2 2h-1" />
        <path d="M7 8h7M7 11.5h7M7 15h4" />
      </svg>
    );
  }
  if (look === "scroll") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="1.8" {...stroke}>
        <path d="M6 4h12M6 20h12" />
        <path d="M7.5 4v16M16.5 4v16" />
        <path d="M10 8.5h4M10 12h4M10 15.5h3" />
      </svg>
    );
  }
  if (look === "tablet") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="1.8" {...stroke}>
        <path d="M5 21V9.5a7 6 0 0 1 14 0V21z" />
        <path d="M9 11h6M9 14.5h6M9 18h4" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="1.9" {...stroke}>
      <rect x="5.5" y="2" width="13" height="20" rx="3" />
      <path d="M10.5 5h3" />
      <path d="M9.5 19h5" />
    </svg>
  );
};

// Rostra's mark: the lectern in a speech bubble, in the accent.
const RostraMark = ({ size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
    <path d="M6 3h20a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H13l-6 5v-5H6a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z" fill={ACCENT} />
    <path d="M12 21h8l-1.2-7.5h-5.6z" fill={ON_ACCENT} />
    <path d="M9.5 13.5h13" stroke={ON_ACCENT} strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="16" cy="9" r="2" fill={ON_ACCENT} />
  </svg>
);
// The status bar of the phone it is drawn as: the day, the camera, and the signal, wireless and battery marks. Only
// drawn inside the frame.
const StatusBar = ({ date }) => (
  <div aria-hidden="true" style={{ alignItems: "center", color: INK, display: "grid", flex: "0 0 auto", fontSize: "0.78rem", fontWeight: 700, gridTemplateColumns: "1fr auto 1fr", height: "2.5rem", padding: "0.3rem 1.35rem 0" }}>
    <span data-no-translate style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{date}</span>
    <span style={{ background: "#000", borderRadius: "999px", boxShadow: "0 0 0 1px rgba(255,255,255,0.05)", height: "1.45rem", width: "5.2rem" }} />
    <span style={{ alignItems: "center", display: "flex", gap: "0.28rem", justifyContent: "flex-end" }}>
      <svg width="16" height="10" viewBox="0 0 17 11" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx="0.7" /><rect x="4.6" y="5" width="3" height="6" rx="0.7" /><rect x="9.2" y="2.6" width="3" height="8.4" rx="0.7" /><rect x="13.8" y="0" width="3" height="11" rx="0.7" /></svg>
      <svg width="14" height="10" viewBox="0 0 15 11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M1 4.2a9.2 9.2 0 0 1 13 0" /><path d="M3.4 6.7a5.8 5.8 0 0 1 8.2 0" /><circle cx="7.5" cy="9.3" r="0.9" fill="currentColor" stroke="none" /></svg>
      <svg width="22" height="10" viewBox="0 0 24 11" fill="none"><rect x="0.5" y="0.5" width="20" height="10" rx="2.6" stroke="currentColor" opacity="0.45" /><rect x="2" y="2" width="14" height="7" rx="1.4" fill="currentColor" /><rect x="21.6" y="3.4" width="1.6" height="4.2" rx="0.8" fill="currentColor" opacity="0.5" /></svg>
    </span>
  </div>
);

// --- People: profiles, follows and direct messages (runtime/rostraPeople.js) -------------
// The player's conversations, newest first, and a new one with anyone by name.
const MessagesList = ({ rostra, flags, onOpen, canAct }) => {
  const [starting, setStarting] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const threads = threadsByNewest(rostra);
  const field = { background: WASH, border: `1px solid ${EDGE}`, borderRadius: "10px", boxSizing: "border-box", color: INK, fontFamily: FONT, fontSize: "0.86rem", padding: "0.45rem 0.6rem", width: "100%" };
  return (
    <div data-rostra-messages="">
      <div style={{ alignItems: "center", borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.5rem", padding: "0.6rem 1rem" }}>
        <span style={{ color: INK, fontSize: "0.9rem", fontWeight: 900 }}>Messages</span>
        <button type="button" className="oh-tap" disabled={!canAct} onClick={() => setStarting((open) => !open)} style={{ ...pillButton(starting), marginLeft: "auto", opacity: canAct ? 1 : 0.5 }}>
          {starting ? "Cancel" : "New message"}
        </button>
      </div>
      {starting && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!name.trim()) return;
            onOpen({ author: name.trim(), role: role.trim(), country: "" });
            setStarting(false);
            setName("");
            setRole("");
          }}
          style={{ borderBottom: `1px solid ${LINE}`, display: "grid", gap: "0.45rem", padding: "0.7rem 1rem" }}
        >
          <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Who to write to: their full name" aria-label="Who to write to" style={field} maxLength={60} />
          <input value={role} onChange={(event) => setRole(event.target.value)} placeholder="Who they are, if you like: Prime Minister of India" aria-label="Who they are" style={field} maxLength={90} />
          <button type="submit" disabled={!name.trim()} style={{ ...pillButton(false), justifySelf: "end", opacity: name.trim() ? 1 : 0.5 }}>Write</button>
        </form>
      )}
      {threads.length === 0 && !starting && (
        <p style={{ color: INK_FAINT, fontSize: "0.84rem", fontStyle: "italic", lineHeight: 1.5, margin: 0, padding: "1.2rem 1.1rem" }}>
          No messages yet. Open anyone's profile and press Message, or start a new one. They answer straight away, and what is said in private stays between you, unless someone leaks it.
        </p>
      )}
      {threads.map((thread) => {
        const last = thread.messages.at(-1);
        const unread = thread.readTo < thread.messages.length;
        return (
          <button key={thread.id} type="button" className="oh-tap-row" onClick={() => onOpen(thread)} style={{ alignItems: "center", background: "none", border: "none", borderBottom: `1px solid ${LINE}`, color: INK, cursor: "pointer", display: "flex", fontFamily: FONT, gap: "0.65rem", padding: "0.7rem 1rem", textAlign: "left", width: "100%" }}>
            <Avatar name={thread.author} flagUrl={flagFor(thread.country, flags.custom, flags.polities)} />
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ alignItems: "baseline", display: "flex", gap: "0.4rem" }}>
                <span data-no-translate style={{ fontSize: "0.88rem", fontWeight: unread ? 900 : 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{thread.author}</span>
                {last?.date && <span style={{ color: INK_FAINT, flexShrink: 0, fontSize: "0.76rem", marginLeft: "auto" }}>{postDate(last.date)}</span>}
              </span>
              <span data-no-translate style={{ color: unread ? INK : INK_FAINT, display: "block", fontSize: "0.8rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {last ? `${last.from === "player" ? "You: " : ""}${last.text}` : ""}
              </span>
            </span>
            {unread && <span aria-label="Unread" style={{ background: ACCENT, borderRadius: "999px", flexShrink: 0, height: "0.55rem", width: "0.55rem" }} />}
          </button>
        );
      })}
    </div>
  );
};

// One conversation: the messages, and the box. Sent, the person answers straight away (one request), or leaves it on read.
const ThreadView = ({ person, rostra, flags, author, playerFlag, onBack, onProfile, canAct: mayWrite, isTouch }) => {
  const off = useAiOff(), canAct = mayWrite && !off;
  const thread = threadWith(rostra, person.author);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState("");
  // (Asked before he left this conversation.)
  const answering = useAnswering(`rostra:${person.author}`), whyNot = useWhyNoAnswer(`rostra:${person.author}`);
  const endRef = useRef(null);
  const messages = thread?.messages ?? [];
  useEffect(() => { endRef.current?.scrollIntoView?.({ block: "end" }); }, [messages.length, sending, answering]);
  // Seen once it is open.
  useEffect(() => {
    if (thread && thread.readTo < thread.messages.length) {
      void mutateWorldState((world) => ({ ...world, rostra: withThreadRead(world.rostra, person.author) })).catch(() => null);
    }
  }, [thread, person.author]);
  const length = Array.from(draft.trim()).length;
  const ready = canAct && !sending && Boolean(draft.trim()) && length <= DM_MAX_CHARS;
  // His last message, where its answer was cut off: it can be asked for again (as phoneMessages.jsx).
  const cutOff = !sending && !answering && messages.at(-1)?.waits ? messages.at(-1) : null;
  const ask = async (text) => {
    setSending(true);
    setNote("");
    try {
      const answer = await answerRostraMessage({ person: { author: person.author, role: person.role || thread?.role || "", country: person.country || thread?.country || "" }, text, again: Boolean(cutOff) });   // (The same words sent again don't stand there twice.)
      if (draft.trim() === text) setDraft("");
      if (!answer.replied) setNote("Seen. No answer.");
    } catch (failure) {
      console.error("[social] the message could not be answered:", failure);
      setNote(String(failure?.message || failure) || "The message could not be sent. Try again.");
    } finally {
      setSending(false);
    }
  };
  const send = async () => { if (ready) await ask(draft.trim()); };
  const role = person.role || thread?.role || "";
  const country = person.country || thread?.country || "";
  return (
    <div data-rostra-thread="" style={{ display: "flex", flexDirection: "column", minHeight: "100%" }}>
      <div style={{ alignItems: "center", borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.55rem", padding: "0.5rem 0.75rem" }}>
        <button type="button" className="oh-tap rostra-btn" onClick={onBack} aria-label="Back" style={{ alignItems: "center", background: WASH, border: "none", borderRadius: "999px", color: INK_SOFT, cursor: "pointer", display: "inline-flex", height: "1.9rem", justifyContent: "center", padding: 0, width: "1.9rem" }}>
          <BackIcon />
        </button>
        <button type="button" className="oh-tap" onClick={() => onProfile({ author: person.author, role, country })} style={{ ...personButton, alignItems: "center", display: "flex", gap: "0.5rem" }}>
          <Avatar name={person.author} flagUrl={flagFor(country, flags.custom, flags.polities)} size={1.9} />
          <span style={{ minWidth: 0 }}>
            <span data-no-translate style={{ color: INK, display: "block", fontSize: "0.88rem", fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{person.author}</span>
            {(role || country) && <span data-no-translate style={{ color: INK_FAINT, display: "block", fontSize: "0.76rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{[role, country].filter(Boolean).join(" · ")}</span>}
          </span>
        </button>
      </div>
      <div style={{ display: "flex", flex: 1, flexDirection: "column", gap: "0.45rem", padding: "0.8rem 0.9rem" }}>
        {messages.length === 0 && <p style={{ color: INK_FAINT, fontSize: "0.82rem", fontStyle: "italic", lineHeight: 1.5, margin: "0 0 0.4rem" }}>A private message. They answer straight away, as themselves.</p>}
        {messages.map((message, index) => {
          const mine = message.from === "player";
          return (
            <div key={index} style={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: "82%" }}>
              <div data-no-translate style={{ background: mine ? ACCENT : WASH, border: mine ? "none" : `1px solid ${EDGE}`, borderRadius: mine ? "16px 16px 4px 16px" : "16px 16px 16px 4px", color: mine ? ON_ACCENT : INK, fontSize: "0.86rem", lineHeight: 1.45, overflowWrap: "anywhere", padding: "0.5rem 0.75rem", whiteSpace: "pre-wrap" }}>
                {message.text}
              </div>
              {message.date && (index === messages.length - 1 || messages[index + 1]?.date !== message.date) && (
                <div style={{ color: INK_FAINT, fontSize: "0.75rem", marginTop: "0.15rem", textAlign: mine ? "right" : "left" }}>{postDate(message.date)}</div>
              )}
            </div>
          );
        })}
        {cutOff && <div data-rostra-retry="" style={{ alignSelf: "flex-end" }}><RetryButton onRetry={() => void ask(cutOff.text)} disabled={!canAct} font={FONT} /></div>}
        {(sending || answering) && (
          <div className="rostra-typing" aria-live="polite" style={{ alignSelf: "flex-start", background: WASH, border: `1px solid ${EDGE}`, borderRadius: "16px 16px 16px 4px", color: INK_FAINT, fontSize: "0.82rem", padding: "0.45rem 0.75rem" }}>
            <span data-no-translate>{person.author}</span> <span>is typing…</span>
          </div>
        )}
        {(note || (cutOff && whyNot)) && <div role="status" style={{ color: INK_FAINT, fontSize: "0.8rem", fontStyle: "italic" }}>{note || whyNot}</div>}
        <div ref={endRef} />
      </div>
      <AiOffNote style={{ margin: "0 0.75rem 0.5rem" }} />
      <div style={{ alignItems: "flex-end", background: SCREEN, borderTop: `1px solid ${LINE}`, bottom: 0, display: "flex", gap: "0.5rem", padding: "0.55rem 0.75rem", position: "sticky" }}>
        <Avatar name={author} flagUrl={playerFlag} mine size={1.9} />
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
          placeholder={canAct ? "Write a private message" : off ? "" : "You can write again once the time skip has ended."}
          aria-label="Your message"
          style={{ background: WASH, border: `1px solid ${EDGE}`, borderRadius: "14px", boxSizing: "border-box", color: INK, flex: 1, fontFamily: FONT, fontSize: "0.86rem", lineHeight: 1.4, minWidth: 0, padding: "0.45rem 0.65rem", resize: "none" }}
        />
        <button type="button" className="oh-tap" disabled={!ready} onClick={() => void send()} style={{ ...pillButton(false), opacity: ready ? 1 : 0.5 }}>
          {sending ? "Sending…" : "Send"}
        </button>
      </div>
    </div>
  );
};

// --- The panel -------------------------------------------------------------------

const selectGame = (game) => ({
  country: String(game?.country ?? ""),
  gameDate: String(game?.gameDate ?? ""),
  round: Number(game?.round) || 0,
});
const selectFeed = (world) => (Array.isArray(world?.socialFeed) ? world.socialFeed : []);
const selectPolities = (world) => world?.polityOverrides ?? {};
const NO_ROSTRA = normalizeRostra({});
const selectRostra = (world) => world?.rostra ?? NO_ROSTRA;
// The last time skip, where it was one (a scene is no period): whether its posts came is seen from the feed.
const lastSkipOf = (world) => (Array.isArray(world?.simulationHistory) ? world.simulationHistory : [])[0] ?? null;
// What his accounts and the people he knows are drawn from, so that a write elsewhere does not redraw the panel.
const selectPerson = (world) => world?.person;
const selectCharacter = (world) => world?.character;
const selectCircle = (world) => world?.circle;
const selectVentures = (world) => world?.ventures;
const selectGroups = (world) => world?.groups;
const selectActors = (world) => world?.politicalActors;
const selectVotes = (world) => world?.votes;
const selectCareers = (world) => world?.domesticPolitics;
// The stories looked at since the game was opened, by post id.
const seenStories = new Set();
// The player's account, as a pair of strings, so a world write elsewhere does
// not redraw the panel unless the leader changed.
const accountOf = (country) => (world) => {
  const account = playerAccount(world, country);
  return `${account.author}\u0000${account.role}`;
};

// The tab bar along the foot of the screen, as such apps have it. Explore is a search of the network and what is
// trending, with what the people of any place say beside it (rostraSearch.jsx).
// Home opens on For you, with Following beside it at the top; Messages holds the player's direct messages.
const TABS = [
  ["all", "Home", HomeIcon],
  ["search", "Explore", SearchIcon],
  ["messages", "Messages", MailIcon],
  ["mentions", "Alerts", BellIcon],
  ["mine", "Profile", PersonIcon],
];

const EMPTY_TEXTS = {
  following: "You follow nobody yet, or they have not posted. Open anyone's profile and press Follow.",
};

// The box's own buttons: a photo, a story, a poll.
const composerTool = (on, able) => ({ alignItems: "center", background: on ? ACCENT_SOFT : "none", border: "none", borderRadius: "999px", color: on ? ACCENT : INK_SOFT, cursor: able ? "pointer" : "default", display: "inline-flex", padding: "0.35rem 0.45rem" });

// A poll's choices as the box starts them: two, both blank.
const NEW_CHOICES = Object.freeze(["", ""]);

// `embedded`: drawn as an app inside the phone (phone.jsx), which gives it its frame, status bar and home bar: the
// phone look, filling the screen it is given, its close going back to the phone's home screen ("Replace the rostra",
// the owner, 2026-12-12). `startTab` and `startThread` open it on Messages and a conversation.
// `startWith`: somebody to open it on (a Back from their page), and `onReading` told whose profile is open, for one (GameUI/window/trail.js).
const SocialPanel = ({ isOpen, onClose, onSeen, embedded = false, startTab = "", startThread = null, startWith = "", onReading = null }) => {
  const game = useRuntimeState("game", selectGame);
  const feed = useRuntimeState("world", selectFeed);
  const polities = useRuntimeState("world", selectPolities);
  const rostra = useRuntimeState("world", selectRostra);
  const country = toCountryName(game.country) || game.country;
  const [author, role] = useRuntimeState("world", accountOf(country), country).split("\u0000");
  const turnRunning = useTurnRunning(isOpen);
  const isMobile = useIsMobile();
  const isTouch = useTouchPrimary();
  const shortTouch = useShortTouchScreen();
  const framed = !embedded && !isMobile && !shortTouch;
  const chosenLook = useRostraLook();
  const look = embedded ? "phone" : chosenLook;
  const phone = look === "phone";
  const frame = framed && !phone ? rostraFrame(look) : null;
  const [tab, setTabState] = useState(() => (startThread ? "messages" : startTab || "all"));
  // Home's two feeds, the profile open over a tab, and the conversation open in Messages.
  const [homeView, setHomeView] = useState("all");
  const [exploreView, setExploreView] = useState("explore");
  const [profile, setProfile] = useState(() => (startWith ? { author: startWith, role: "", country: "" } : null));
  // The post open on its replies (what was open before it is gone back to), and the stories being looked at.
  const [openPosts, setOpenPosts] = useState([]);
  const [viewing, setViewing] = useState(null);
  const [storiesSeen, setStoriesSeen] = useState(() => new Set(seenStories));
  const [thread, setThread] = useState(() => startThread || null);
  const setTab = useCallback((next) => {
    setTabState(next);
    setProfile(null);
    setThread(null);
    setOpenPosts([]);
    setViewing(null);
    setPosted(false);
  }, []);
  // The box to write in is put away until the pen in the header is pressed
  // ("make it so the thing to write a post isnt always there, its only there
  // when you click the pen icon in the top corner", the owner, 2026-11-03).
  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState("");
  // A poll's choices while the post is one; null when it is not.
  const [choices, setChoices] = useState(null);
  const [quoting, setQuoting] = useState(null);
  // What it answers, its photo in words (null: none), whether it is a story, and the venture it is about.
  const [replying, setReplying] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [story, setStory] = useState(false);
  const [about, setAbout] = useState("");
  // The account he posts from; the identity he is in, until he picks another.
  const [pickedAccount, setPickedAccount] = useState(null);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const [posted, setPosted] = useState(false);
  const [customFlags, setCustomFlags] = useState(() => ({}));
  const boxRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => { ensureStyles(); ensureLookStyles(); }, []);

  // A place a map card opened Rostra on (rostraOpen.js): Search, showing it.
  const [opened, setOpened] = useState(null);
  useEffect(() => {
    const show = () => {
      const place = takeRostraPlace();
      if (!place) return;
      setTab("search");
      setExploreView("places");
      setOpened({ place });
    };
    show();
    return onRostraPlace(show);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    let cancelled = false;
    getNationFlags()
      .then((flags) => { if (!cancelled) setCustomFlags(flags || {}); })
      .catch(() => { /* the avatars fall back to the ISO flag, then to none */ });
    return () => { cancelled = true; };
  }, [isOpen]);

  // Everything in the feed is seen once the panel is open on it.
  useEffect(() => {
    if (isOpen) onSeen?.(newestPostNumber(feed));
  }, [isOpen, feed, onSeen]);

  // Closed, the box keeps what was typed and what it quotes; the notes under it go.
  useEffect(() => {
    if (!isOpen) {
      setPosted(false);
      setError("");
    }
  }, [isOpen]);

  const flags = useMemo(() => ({ custom: customFlags, polities }), [customFlags, polities]);
  // His accounts and the people he knows (runtime/rostraLife.js), from the records they are kept in.
  const person = useRuntimeState("world", selectPerson);
  const character = useRuntimeState("world", selectCharacter);
  const circle = useRuntimeState("world", selectCircle);
  const ventures = useRuntimeState("world", selectVentures);
  const groups = useRuntimeState("world", selectGroups);
  const politicalActors = useRuntimeState("world", selectActors);
  const votes = useRuntimeState("world", selectVotes);
  const domesticPolitics = useRuntimeState("world", selectCareers);
  // Anybody as the country's record has them today: whoever has lost an office is a former one, whatever they last posted as.
  const personNow = useCallback((someone) => roleNow({ politicalActors, rostra }, someone), [politicalActors, rostra]);
  const lastSkip = useRuntimeState("world", lastSkipOf);
  const life = useMemo(() => playerIsPerson({ groups }, country), [groups, country]);
  const accounts = useMemo(() => rostraAccounts({ person, character, ventures, groups, rostra, politicalActors, votes, domesticPolitics, socialFeed: feed }, country).map((account, index) => (index ? account : { ...account, name: character?.wearing ? account.name : author || account.name })),
    [person, character, ventures, groups, rostra, politicalActors, votes, domesticPolitics, feed, country, author]);
  const worn = useMemo(() => (life && character?.wearing ? wornIdentity(character) : null), [life, character]);
  const account = accounts.find((entry) => entry.key === (pickedAccount ?? (worn ? `as:${worn.id}` : ""))) || accounts[0];
  const ownNames = useMemo(() => accounts.map((entry) => entry.name), [accounts]);
  // Back from the page of one of his own (his company's, his app's) is to its profile, as from anybody else's: that is on his own page here, with
  // that account chosen, and not among other people's.
  const [placed, setPlaced] = useState(!startWith);
  if (!placed) {
    const own = accounts.find((entry) => entry.name === startWith);
    setPlaced(true);
    if (own) { setProfile(null); setTabState("mine"); setPickedAccount(own.key); }
  }
  const reading = profile?.author || (tab === "mine" ? account.name : "");
  useEffect(() => { onReading?.(reading); }, [reading, onReading]);
  const people = useMemo(() => (life ? rostraPeopleOf({ circle }, { date: game.gameDate }) : []), [life, circle, game.gameDate]);
  const isMine = useCallback((post) => post.kind === "player" && String(post.by || post.country).toLocaleLowerCase() === country.toLocaleLowerCase(), [country]);
  const posts = useMemo(() => {
    if (tab !== "all") return [];
    if (homeView === "following") return mainPosts(followingPosts(socialFeedView(feed, { tab: "all", country }), rostra));
    // For you is in the order the posts arrived, newest first: a wave of posts written after a skip shows at the top,
    // even when it is about a week already past, rather than sinking under the newer week's (a save of 2026-12-07).
    return mainPosts(socialFeedView(feed, { tab, country })).sort((a, b) => postNumberOf(b.id) - postNumberOf(a.id));
  }, [feed, tab, country, homeView, rostra]);
  const stories = useMemo(() => storiesUp(feed, game.round), [feed, game.round]);
  // The posts written after a skip are on their way (gameplay.js refreshRostraAfterSkip), and how many each skip writes.
  const [writingMore, setWritingMore] = useState(false);
  useEffect(() => {
    const told = (event) => setWritingMore(event?.detail?.writing === true);
    window.addEventListener("oh:rostra-writing", told);
    return () => window.removeEventListener("oh:rostra-writing", told);
  }, []);
  const [skipAmount, setSkipAmount] = useState(() => readSkipPostAmount());
  // Everyone's posts, newest first, for the pages that look through them.
  const everyPost = useMemo(() => (isOpen ? socialFeedView(feed, { tab: "all", country }) : []), [isOpen, feed, country]);
  const unreadMessages = useMemo(() => unreadThreads(rostra), [rostra]);
  // What has happened to him (rostraNetwork.js notificationsOf): replies, quotes, likes, followers, and posts the skip
  // said mention him (socialFeed.js), never by their words.
  const notes = useMemo(
    () => notificationsOf({ feed, rostra, mine: isMine, mentions: (post) => mentionsPlayer(post, { feed, country, own: ownNames }) }),
    [feed, rostra, isMine, country, ownNames],
  );
  const mentionCount = useMemo(() => unseenNotifications(notes, rostra), [notes, rostra]);
  const canPost = Boolean(country) && !turnRunning;
  // Following and messaging write the player's own records: between time skips, and not yet in a shared game.
  const canAct = canPost && !inSharedGame();
  const openProfile = useCallback((person) => {
    setProfile(person);
    setOpenPosts([]);
    scrollRef.current?.scrollTo?.({ top: 0 });
  }, []);
  const openThread = useCallback((person) => {
    setTabState("messages");
    setProfile(null);
    setOpenPosts([]);
    setThread(person);
    scrollRef.current?.scrollTo?.({ top: 0 });
  }, []);
  const follow = useCallback(async (person, on) => {
    try {
      await mutateWorldState((world) => ({ ...world, rostra: withFollow(world.rostra, person, on) }));
      logDebugEvent("action", `${on ? "Followed" : "Unfollowed"} ${person.author} on Rostra.`);
    } catch (failure) {
      console.error("[social] the follow could not be saved:", failure);
    }
  }, []);
  const openPost = useCallback((post) => {
    setOpenPosts((all) => (all.at(-1)?.id === post.id ? all : [...all, post]));
    scrollRef.current?.scrollTo?.({ top: 0 });
  }, []);
  // Liked, reposted, and what his account says of itself: his own records, with the save.
  const keep = useCallback(async (change, told) => {
    try {
      await mutateWorldState((world) => ({ ...world, rostra: normalizeRostra(change(normalizeRostra(world.rostra))) }));
      if (told) logDebugEvent("action", told);
    } catch (failure) {
      console.error("[social] it could not be saved:", failure);
    }
  }, []);
  const like = useCallback((post, on) => void keep((r) => withMarked(r, "likes", post.id, on), `${on ? "Liked" : "Unliked"} ${post.author}'s post ${post.id} on Rostra.`), [keep]);
  const repost = useCallback((post, on) => void keep((r) => withMarked(r, "reposts", post.id, on), `${on ? "Reposted" : "Took back the repost of"} ${post.author}'s post ${post.id} on Rostra.`), [keep]);
  // Looked at: what there was as the page opened no longer counts as new.
  const newestNote = notes[0]?.n || 0;
  useEffect(() => {
    if (isOpen && tab === "mentions" && canAct && newestNote > (Number(rostra?.seen) || 0)) void keep((r) => ({ ...r, seen: newestNote }));
  }, [isOpen, tab, canAct, newestNote, rostra, keep]);
  const storySeen = useCallback((id) => {
    if (seenStories.has(id)) return;
    seenStories.add(id);
    setStoriesSeen(new Set(seenStories));
  }, []);
  // The last skip's posts, where none came (the request failed, or the game was closed on it): asked for again on a press.
  const [postsSaid, setPostsSaid] = useState({ round: 0, said: "" });
  // Without the AI nobody posts (runtime/aiSwitch.js): the feed says so where it asks how much is to be posted.
  const off = useAiOff();
  const missing = life && canAct && !writingMore && Boolean(lastSkip?.fromDate) && lastSkip.fromDate !== lastSkip.date && feed.length > 0
    && !feed.some((post) => post.kind !== "player" && Number(post.round) === Number(lastSkip.round));
  const length = Array.from(draft.trim()).length;
  const tooLong = length > postMost();
  const typedChoices = (choices ?? []).map((choice) => choice.trim()).filter(Boolean);
  const pollReady = !choices || typedChoices.length >= POLL_CHOICES_MIN;
  const ready = Boolean(draft.trim() || photo?.trim()) && (!choices || Boolean(draft.trim())) && !tooLong && canPost && pollReady;

  const openComposer = useCallback(() => {
    setTabState((current) => (current === "messages" ? "all" : current));
    setProfile(null);
    setThread(null);
    setOpenPosts([]);
    setComposing(true);
    setError("");
    setPosted(false);
    scrollRef.current?.scrollTo?.({ top: 0, behavior: "smooth" });
    window.setTimeout(() => boxRef.current?.focus(), 60);
  }, []);
  // Put away: what was typed stays for next time, the poll and the quote go.
  const closeComposer = () => {
    setComposing(false);
    setChoices(null);
    setQuoting(null);
    setReplying(null);
    setPhoto(null);
    setStory(false);
    setAbout("");
    setError("");
  };

  const startQuote = useCallback((post) => {
    setQuoting(post);
    openComposer();
  }, [openComposer]);
  const startReply = useCallback((post) => {
    setReplying(post);
    setQuoting(null);
    setChoices(null);
    setStory(false);
    openComposer();
  }, [openComposer]);
  const startStory = useCallback(() => {
    setStory(true);
    setPhoto("");
    setReplying(null);
    setQuoting(null);
    setChoices(null);
    openComposer();
  }, [openComposer]);
  const shared = inSharedGame();
  // What can be done with a post (rostraParts.jsx PostCard).
  const on = useMemo(() => ({ reply: shared ? null : startReply, quote: startQuote, repost, like, open: openPost, profile: openProfile }), [shared, startReply, startQuote, repost, like, openPost, openProfile]);
  const likes = useMemo(() => new Set(rostra?.likes ?? []), [rostra]);
  const reposts = useMemo(() => new Set(rostra?.reposts ?? []), [rostra]);
  const authorOf = (id) => (id ? feed.find((post) => post.id === id)?.author || "" : "");
  const card = (post, more = {}) => (
    <PostCard
      key={post.id}
      post={post}
      feed={feed}
      round={game.round}
      flags={flags}
      mine={isMine(post)}
      on={on}
      canPost={canPost}
      canAct={canAct}
      liked={likes.has(post.id)}
      reposted={reposts.has(post.id)}
      replies={repliesTo(feed, post.id).length}
      answering={authorOf(post.reply)}
      {...more}
    />
  );

  const submit = async () => {
    const text = draft.trim();
    if (!ready || posting) return;
    const poll = choices ? typedChoices : null;
    setPosting(true);
    setError("");
    try {
      if (inSharedGame()) {
        // The host writes it, as the leader of this seat's country.
        const answer = await requestFromHost("post", { text, quote: quoting?.id || "", ...(poll ? { choices: poll } : {}) });
        if (!answer.ok) {
          setError(answer.error || "The host did not take the post.");
          return;
        }
      } else {
        // Read and written in the save's own queue, so nothing written meanwhile is lost.
        let refusal = "";
        await mutateWorldState((world) => {
          if (isEarthStopped(world)) { refusal = EARTH_WAITS.order; return null; }
          const made = withPlayerPost(world, { by: country, text, quote: quoting?.id || "", date: game.gameDate, round: game.round, choices: poll, reply: replying?.id || "", photo: photo || "", story, about: account?.ven ? "" : about, account: life ? account : null });
          refusal = made.error || "";
          return made.error ? null : { ...made.world, rostra: normalizeRostra(withAccountsKept(normalizeRostra(made.world.rostra), accounts)) };
        });
        if (refusal) {
          setError(refusal);
          return;
        }
      }
      logDebugEvent("action", `Posted on Rostra${life && account?.key ? ` as ${account.name}` : ""}${story ? " (a story)" : ""}${replying ? ` (answering ${replying.id})` : ""}${photo?.trim() ? ` (a photo: ${photo.trim()})` : ""}${quoting ? ` (quoting ${quoting.id})` : ""}${poll ? ` (a poll: ${poll.join(" / ")})` : ""}: ${text}`);
      setDraft("");
      setQuoting(null);
      setReplying(null);
      setPhoto(null);
      setStory(false);
      setAbout("");
      setChoices(null);
      setComposing(false);
      setPosted(true);
      if (replying) openPost(replying);
      else if (tab !== "all" && tab !== "mine") setTab("all");
    } catch (failure) {
      console.error("[social] the post could not be saved:", failure);
      setError("The post could not be saved. Try again.");
    } finally {
      setPosting(false);
    }
  };

  const onKeyDown = (event) => {
    if (isComposerSendKey(event, { touch: isTouch })) {
      event.preventDefault();
      void submit();
    }
  };

  const playerFlag = flagFor(country, customFlags, polities);
  const shown = isOpen;

  // Where it rises from and how it goes, as the dock's other windows do
  // (actions.jsx): up from below the dock, fading in.
  const rising = {
    bottom: shown ? "4.25rem" : "-50rem",
    color: INK,
    display: "flex",
    fontFamily: FONT,
    left: isMobile ? "0.5rem" : "0rem",
    maxWidth: "calc(100vw - 1rem)",
    opacity: shown ? 1 : 0,
    pointerEvents: shown ? "auto" : "none",
    position: "fixed",
    transition: "bottom 0.35s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.35s ease",
    zIndex: 9998,
  };
  const frameStyle = embedded
    ? { background: SCREEN, color: INK, display: "flex", flex: 1, flexDirection: "column", fontFamily: FONT, height: "100%", minHeight: 0, minWidth: 0, position: "relative" }
    : frame
    ? {
      ...rising,
      ...frame.body,
      boxSizing: "border-box",
      height: `min(46rem, calc(${APP_HEIGHT} - 9rem))`,
      minHeight: "24rem",
      width: "min(24rem, calc(100vw - 1rem))",
    }
    : framed
    ? {
      ...rising,
      // A phone's proportions, as tall as the room above the dock allows,
      // never past the 9rem the top UI needs.
      aspectRatio: "9 / 19",
      background: FRAME,
      borderRadius: "2.6rem",
      boxShadow: "0 0 0 1px #3a3a40, 0 0 0 3px #0e0e10, 0 24px 60px rgba(0,0,0,0.55)",
      boxSizing: "border-box",
      height: `min(46rem, calc(${APP_HEIGHT} - 9rem))`,
      minHeight: "24rem",
      minWidth: "min(17.5rem, calc(100vw - 1rem))",
      padding: "0.5rem",
    }
    : {
      ...rising,
      backdropFilter: phone ? "blur(8px)" : undefined,
      backgroundColor: phone ? "rgba(11, 11, 13, 0.97)" : SCREEN,
      border: `1px solid ${EDGE}`,
      borderRadius: "16px",
      boxShadow: "-4px 0 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)",
      height: `min(calc(${APP_HEIGHT} - 9rem), max(calc(${APP_HEIGHT} - 16rem), 30rem))`,
      minHeight: "10rem",
      overflow: "hidden",
      width: isMobile ? "calc(100vw - 1rem)" : "31rem",
    };

  const headerButtons = (
    <>
    {/* The pen: write a post (and put the box away again). */}
    <button
      type="button"
      className="oh-tap rostra-btn"
      onClick={composing ? closeComposer : openComposer}
      disabled={!country}
      aria-label={composing ? "Put the post away" : "Write a post"}
      aria-pressed={composing}
      title={composing ? "Put the post away" : "Write a post"}
      style={{ alignItems: "center", background: composing ? ACCENT_SOFT : WASH, border: composing ? `1px solid ${ACCENT_EDGE}` : "1px solid transparent", borderRadius: "999px", color: composing ? ACCENT : INK_SOFT, cursor: country ? "pointer" : "default", display: "inline-flex", flex: "0 0 auto", height: "2rem", justifyContent: "center", marginLeft: framed && phone ? "auto" : undefined, padding: 0, width: "2rem" }}
    >
      <PenIcon />
    </button>
    {!embedded && <button
      type="button"
      className="oh-tap rostra-btn"
      onClick={onClose}
      aria-label="Close Rostra"
      style={{ alignItems: "center", background: WASH, border: "none", borderRadius: "999px", color: INK_SOFT, cursor: "pointer", display: "inline-flex", flex: "0 0 auto", height: "2rem", justifyContent: "center", padding: 0, width: "2rem" }}
    >
      <CloseIcon />
    </button>}
    </>
  );

  return (
    <div role={embedded ? "region" : "dialog"} aria-label="Rostra" data-rostra-look={look} style={{ ...rostraLookVars(look), ...frameStyle }}>
      {/* What the look is made of (rostraDress.jsx), and a scroll's two rolls. */}
      {!phone && <LookMaterial look={look} frame={frame} />}
      {frame?.rolls && ["top", "bottom"].map((end) => <ScrollRoll key={end} end={end} />)}
      {framed && phone && (
        <>
          {/* The side buttons, as the frame's only ornament. */}
          <span aria-hidden="true" style={{ background: FRAME_BUTTON, borderRadius: "2px 0 0 2px", height: "1.8rem", left: "-3px", position: "absolute", top: "6.2rem", width: "3px" }} />
          <span aria-hidden="true" style={{ background: FRAME_BUTTON, borderRadius: "2px 0 0 2px", height: "3rem", left: "-3px", position: "absolute", top: "9rem", width: "3px" }} />
          <span aria-hidden="true" style={{ background: FRAME_BUTTON, borderRadius: "0 2px 2px 0", height: "4.4rem", position: "absolute", right: "-3px", top: "9.6rem", width: "3px" }} />
        </>
      )}
      <div style={{ background: framed && phone ? SCREEN : "transparent", borderRadius: framed ? "2.1rem" : 0, display: "flex", flex: 1, flexDirection: "column", minHeight: 0, minWidth: 0, overflow: "hidden", position: "relative", textShadow: CARVE, ...(frame?.inner ?? {}) }}>
        {framed && phone && <StatusBar date={postDate(game.gameDate)} />}

        {/* The app's header: the mark, the name, and put away; a newspaper's masthead. */}
        {look === "newspaper" ? <NewspaperMasthead date={postDate(game.gameDate)} round={game.round} actions={headerButtons} /> : (
        <div style={{ alignItems: "center", borderBottom: phone ? `1px solid ${LINE}` : "none", display: "flex", flexShrink: 0, gap: "0.6rem", padding: framed ? "0.25rem 0.95rem 0.6rem" : isTouch ? "0.6rem 0.9rem 0.55rem" : "0.85rem 1.1rem 0.65rem" }}>
          {/* In his phone it goes back to its apps as every app there does. */}
          {embedded && <button type="button" className="oh-tap" onClick={onClose} aria-label="Home screen" style={{ alignItems: "center", background: "none", border: "none", color: INK_SOFT, cursor: "pointer", display: "inline-flex", flex: "0 0 auto", fontFamily: FONT, fontSize: "0.84rem", gap: "0.1rem", padding: "0.2rem 0.1rem" }}><BackIcon /><span>Home</span></button>}
          {phone ? <RostraMark /> : <LookMark look={look} />}
          <div style={{ minWidth: 0 }}>
            <div data-no-translate style={{ color: INK, fontFamily: TITLE_FONT, fontSize: phone ? "1.05rem" : look === "scroll" ? "1.55rem" : "1.35rem", fontWeight: phone ? 900 : look === "scroll" ? 400 : 700, letterSpacing: "0.04em", lineHeight: 1.05, textTransform: look === "tablet" ? "uppercase" : undefined }}>Rostra</div>
            {/* (Beside the clock of a phone there is no room for it.) */}
            {!phone && <div style={{ color: INK_FAINT, fontSize: "0.75rem", marginTop: "0.1rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>What the world is saying</div>}
          </div>
          {/* In the frame the day is on the status bar. */}
          {!(framed && phone) && !embedded && <span style={{ color: INK_FAINT, flexShrink: 0, fontSize: "0.78rem", marginLeft: "auto", whiteSpace: "nowrap" }}>{postDate(game.gameDate)}</span>}
          {embedded || (framed && phone) ? <span style={{ marginLeft: "auto" }} /> : null}
          {headerButtons}
        </div>
        )}
        {look !== "newspaper" && <LookRule look={look} />}

        <div ref={scrollRef} className="rostra-scroll" style={{ flex: 1, minHeight: 0, overflowY: "auto", overscrollBehavior: "contain" }}>
          {/* The box, when the pen opened it: the player posts as their country's leader. */}
          {composing && (
          <div style={{ borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.65rem", padding: "0.85rem 1rem" }}>
            <Avatar name={life ? account.name : author} flagUrl={life && account.key ? "" : playerFlag} mine />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ color: INK_FAINT, fontSize: "0.78rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                <span>{story ? "Your story, from" : "Posting as"}</span>
                {" "}
                <span data-no-translate style={{ color: INK_SOFT, fontWeight: 700 }}>{life ? account.name : [author, role].filter(Boolean).join(", ")}</span>
              </div>
              {life && accounts.length > 1 && <div style={{ marginTop: "0.35rem" }}><AccountChips accounts={accounts} value={account.key} onChange={setPickedAccount} disabled={!canPost} /></div>}
              {replying && (
                <div style={{ color: INK_FAINT, fontSize: "0.8rem", marginTop: "0.35rem" }}>
                  <span>Replying to</span> <span data-no-translate style={{ color: ACCENT, fontWeight: 700 }}>{replying.author}</span>
                  <div data-no-translate style={{ borderLeft: `2px solid ${EDGE}`, color: INK_SOFT, display: "-webkit-box", marginTop: "0.25rem", overflow: "hidden", paddingLeft: "0.5rem", WebkitBoxOrient: "vertical", WebkitLineClamp: 2 }}>{replying.text || replying.photo}</div>
                </div>
              )}
              <textarea
                ref={boxRef}
                className="rostra-composer"
                value={draft}
                disabled={!canPost}
                onChange={(event) => { setDraft(event.target.value); setPosted(false); }}
                onKeyDown={onKeyDown}
                placeholder={!canPost ? "You can post again once the time skip has ended." : choices ? "Ask the public a question" : replying ? "Write a reply" : story ? "Add a few words, if you like" : "What would you like to tell the world?"}
                rows={isTouch || framed ? 2 : 3}
                enterKeyHint="enter"
                style={{
                  background: "transparent",
                  border: "none",
                  boxSizing: "border-box",
                  color: INK,
                  fontFamily: FONT,
                  fontSize: "0.9rem",
                  lineHeight: 1.45,
                  marginTop: "0.3rem",
                  outline: "none",
                  padding: 0,
                  resize: "none",
                  width: "100%",
                }}
              />
              {photo !== null && (
                <div style={{ alignItems: "center", display: "flex", gap: "0.35rem", marginTop: "0.4rem" }}>
                  <span style={{ color: ACCENT, flexShrink: 0 }}><PhotoIcon /></span>
                  <input className="rostra-composer" value={photo} maxLength={PHOTO_MAX_CHARS} disabled={!canPost} onChange={(event) => setPhoto(event.target.value)} placeholder="What is in the photo?" aria-label="What is in the photo" style={{ background: WASH_FAINT, border: `1px solid ${ACCENT_EDGE}`, borderRadius: "8px", boxSizing: "border-box", color: INK, flex: 1, fontFamily: FONT, fontSize: "0.86rem", minWidth: 0, outline: "none", padding: "0.38rem 0.55rem" }} />
                  <button type="button" className="oh-tap" onClick={() => setPhoto(null)} aria-label="Remove the photo" style={{ alignItems: "center", background: "none", border: "none", color: INK_FAINT, cursor: "pointer", display: "inline-flex", padding: "0.2rem" }}><CloseIcon /></button>
                </div>
              )}
              {life && !account.ven && !account.as && accounts.some((entry) => entry.ven) && (
                <label style={{ alignItems: "center", color: INK_FAINT, display: "flex", fontSize: "0.8rem", gap: "0.4rem", marginTop: "0.45rem" }}>
                  <span>About</span>
                  <select value={about} disabled={!canPost} onChange={(event) => setAbout(event.target.value)} style={{ background: SCREEN, border: `1px solid ${EDGE}`, borderRadius: "6px", color: INK, fontFamily: FONT, fontSize: "0.8rem", maxWidth: "12rem", padding: "0.15rem 0.3rem" }}>
                    <option value="">None of my ventures</option>
                    {accounts.filter((entry) => entry.ven).map((entry) => <option key={entry.ven} value={entry.ven}>{entry.name}</option>)}
                  </select>
                </label>
              )}
              {/* A poll's choices: two to four, each a short line. */}
              {choices && (
                <div style={{ display: "grid", gap: "0.35rem", marginTop: "0.4rem" }}>
                  {choices.map((choice, index) => (
                    <div key={index} style={{ alignItems: "center", display: "flex", gap: "0.35rem" }}>
                      <input
                        className="rostra-composer"
                        value={choice}
                        maxLength={POLL_CHOICE_MAX_CHARS}
                        disabled={!canPost}
                        onChange={(event) => setChoices((all) => all.map((entry, at) => (at === index ? event.target.value : entry)))}
                        placeholder={`Choice ${index + 1}`}
                        aria-label={`Choice ${index + 1}`}
                        style={{ background: WASH_FAINT, border: `1px solid ${ACCENT_EDGE}`, borderRadius: "8px", boxSizing: "border-box", color: INK, flex: 1, fontFamily: FONT, fontSize: "0.86rem", minWidth: 0, outline: "none", padding: "0.38rem 0.55rem" }}
                      />
                      {choices.length > POLL_CHOICES_MIN && (
                        <button
                          type="button"
                          className="oh-tap"
                          onClick={() => setChoices((all) => all.filter((_, at) => at !== index))}
                          aria-label={`Remove choice ${index + 1}`}
                          style={{ alignItems: "center", background: "none", border: "none", color: INK_FAINT, cursor: "pointer", display: "inline-flex", padding: "0.2rem" }}
                        >
                          <CloseIcon />
                        </button>
                      )}
                    </div>
                  ))}
                  <div style={{ alignItems: "center", display: "flex", gap: "0.6rem", justifyContent: "space-between" }}>
                    {choices.length < POLL_CHOICES_MAX ? (
                      <button type="button" className="oh-tap-row" onClick={() => setChoices((all) => [...all, ""])} style={{ background: "none", border: "none", color: ACCENT, cursor: "pointer", fontFamily: FONT, fontSize: "0.8rem", fontWeight: 700, padding: "0.2rem 0", whiteSpace: "nowrap" }}>
                        Add a choice
                      </button>
                    ) : <span />}
                    <span style={{ color: INK_FAINT, fontSize: "0.76rem" }}>The public votes until the next time skip.</span>
                  </div>
                </div>
              )}
              {quoting && (
                <div style={{ position: "relative" }}>
                  <QuotedPost post={quoting} gone={false} flags={flags} />
                  <button
                    type="button"
                    className="oh-tap"
                    onClick={() => setQuoting(null)}
                    aria-label="Remove the quote"
                    title="Remove the quote"
                    style={{ alignItems: "center", background: SCREEN, border: `1px solid ${EDGE}`, borderRadius: "999px", color: INK_SOFT, cursor: "pointer", display: "flex", height: "1.4rem", justifyContent: "center", padding: 0, position: "absolute", right: "-0.35rem", top: "0.2rem", width: "1.4rem" }}
                  >
                    <CloseIcon />
                  </button>
                </div>
              )}
              {error && <div role="alert" style={{ color: WARN, fontSize: "0.8rem", marginTop: "0.45rem" }}>{error}</div>}
              <div style={{ alignItems: "center", borderTop: `1px solid ${LINE}`, display: "flex", gap: "0.35rem", justifyContent: "flex-end", marginTop: "0.5rem", paddingTop: "0.5rem" }}>
                {!shared && (
                  <>
                    <button type="button" className="oh-tap" onClick={() => setPhoto((now) => (now === null ? "" : null))} disabled={!canPost} aria-pressed={photo !== null} aria-label={photo === null ? "Add a photo" : "Remove the photo"} title={photo === null ? "Add a photo" : "Remove the photo"} style={composerTool(photo !== null, canPost)}><PhotoIcon /></button>
                    {!replying && <button type="button" className="oh-tap" onClick={() => setStory((now) => !now)} disabled={!canPost} aria-pressed={story} aria-label={story ? "Make it a post" : "Make it a story"} title={story ? "Make it a post" : "Make it a story"} style={composerTool(story, canPost)}><StoryIcon /></button>}
                  </>
                )}
                {/* A poll, or a plain post again. */}
                {!replying && !story && <button
                  type="button"
                  className="oh-tap"
                  onClick={() => setChoices((all) => (all ? null : [...NEW_CHOICES]))}
                  disabled={!canPost}
                  aria-pressed={Boolean(choices)}
                  aria-label={choices ? "Remove the poll" : "Add a poll"}
                  title={choices ? "Remove the poll" : "Add a poll"}
                  style={composerTool(Boolean(choices), canPost)}
                >
                  <PollIcon />
                </button>}
                <span style={{ marginLeft: "auto" }} />
                <CharacterLimitCounter length={length} limit={postMost()} warningColor={WARN} mutedColor={INK_FAINT}/>
                <button
                  type="button"
                  className="oh-tap-row"
                  onClick={() => void submit()}
                  disabled={!ready || posting}
                  style={{
                    background: ready ? ACCENT : ACCENT_SOFT,
                    border: "none",
                    borderRadius: "999px",
                    color: ON_ACCENT,
                    cursor: ready && !posting ? "pointer" : "default",
                    fontFamily: FONT,
                    fontSize: "0.84rem",
                    fontWeight: 800,
                    padding: "0.4rem 1.05rem",
                  }}
                >
                  {posting ? "Posting…" : replying ? "Reply" : "Post"}
                </button>
              </div>
            </div>
          </div>
          )}
          {posted && !composing && (
            <div role="status" style={{ borderBottom: `1px solid ${LINE}`, color: ACCENT, fontSize: "0.8rem", padding: "0.6rem 1rem" }}>
              Posted. The world answers with the next time skip.
            </div>
          )}

          {openPosts.length ? (
            <PostPage
              key={openPosts.at(-1).id}
              post={openPosts.at(-1)}
              posts={everyPost}
              onBack={() => setOpenPosts((all) => all.slice(0, -1))}
              onReply={startReply}
              canPost={canPost && !shared}
              renderPost={card}
            />
          ) : profile ? (
            <ProfileView
              key={profile.author}
              person={profile}
              now={personNow}
              posts={everyPost}
              rostra={rostra}
              accounts={accounts}
              flags={flags}
              onBack={() => setProfile(null)}
              onMessage={openThread}
              onFollow={follow}
              canAct={canAct}
              renderPost={card}
            />
          ) : tab === "messages" ? (
            thread
              ? <ThreadView person={thread} rostra={rostra} flags={flags} author={author} playerFlag={playerFlag} onBack={() => setThread(null)} onProfile={openProfile} canAct={canAct} isTouch={isTouch} />
              : <MessagesList rostra={rostra} flags={flags} onOpen={openThread} canAct={canAct} />
          ) : tab === "mentions" ? (
            <NotificationsPage notes={notes} seen={Number(rostra?.seen) || 0} posts={everyPost} accounts={accounts} onOpen={openPost} onPerson={openProfile} />
          ) : tab === "mine" ? (
            <MyProfile
              accounts={accounts}
              account={account}
              onAccount={setPickedAccount}
              posts={everyPost}
              isMine={isMine}
              rostra={rostra}
              follows={rostra?.follows ?? []}
              flag={playerFlag}
              canAct={canAct}
              onBio={(of, bio) => void keep((r) => withBio(r, of, bio))}
              onPerson={openProfile}
              renderPost={card}
            />
          ) : tab === "search" ? (<>
            <Tabs name="Explore" tabs={[["explore", "Explore"], ["places", "Places"]]} value={exploreView} onChange={setExploreView} />
            {exploreView === "explore" ? (
              <ExplorePage posts={everyPost} now={personNow} rostra={rostra} people={people} flags={flags} canAct={canAct} onPerson={openProfile} onFollow={follow} renderPost={card} />
            ) : (
              <RostraSearch shown={isOpen} opened={opened} country={life ? person?.home || country : country} feed={feed} renderPost={card} />
            )}
          </>) : (<>
          {tab === "all" && (
            // Home's two feeds, at its top as such apps have them.
            <div role="tablist" aria-label="Home" style={{ borderBottom: `1px solid ${LINE}`, display: "flex" }}>
              {[["all", "For you"], ["following", "Following"]].map(([key, label]) => (
                <button key={key} type="button" role="tab" aria-selected={homeView === key} className="oh-tap-row" onClick={() => setHomeView(key)} style={{ background: "none", border: "none", borderBottom: `2px solid ${homeView === key ? ACCENT : "transparent"}`, color: homeView === key ? INK : INK_FAINT, cursor: "pointer", flex: "1 1 0", fontFamily: FONT, fontSize: "0.84rem", fontWeight: homeView === key ? 800 : 650, padding: "0.55rem 0" }}>
                  {label}
                </button>
              ))}
            </div>
          )}
          {tab === "all" && homeView === "all" && !shared && (posts.length > 0 || stories.length > 0) && (
            <StoriesStrip stories={stories} seen={storiesSeen} flags={flags} onOpen={setViewing} onAdd={startStory} canPost={canPost} />
          )}
          {missing && !off && <MissingPosts skip={lastSkip} said={postsSaid.round === lastSkip.round ? postsSaid.said : ""} onSaid={(said) => setPostsSaid({ round: lastSkip.round, said })} />}
          {tab === "all" && homeView === "all" && off && <AiOffNote style={{ margin: "0.6rem 0.75rem" }}><span>You're playing without AI, so nobody posts anything new here.</span></AiOffNote>}
          {tab === "all" && homeView === "all" && !off && (
            <div style={{ alignItems: "center", borderBottom: `1px solid ${LINE}`, color: INK_FAINT, display: "flex", flexWrap: "wrap", fontFamily: FONT, fontSize: "0.8rem", gap: "0.5rem", justifyContent: "space-between", padding: "0.4rem 1.1rem" }}>
              <span role="status" aria-live="polite">{writingMore ? <>Writing more posts for the last time skip…</> : null}</span>
              <label style={{ alignItems: "center", display: "flex", gap: "0.35rem" }}>
                <span>Posts each time skip</span>
                <select
                  value={skipAmount}
                  onChange={(event) => { writeSkipPostAmount(event.target.value); setSkipAmount(event.target.value); }}
                  style={{ background: "transparent", border: `1px solid ${LINE}`, borderRadius: "6px", color: INK, fontFamily: FONT, fontSize: "0.8rem", padding: "0.1rem 0.3rem" }}
                >
                  <option value="few">Fewer</option>
                  <option value="normal">Normal</option>
                  <option value="many">More</option>
                </select>
              </label>
            </div>
          )}
          {posts.length === 0 && tab === "all" && homeView === "all" ? (
            <EmptyFeedRefresh canPost={canPost} />
          ) : posts.length === 0 ? (
            <p style={{ color: INK_FAINT, fontSize: "0.84rem", fontStyle: "italic", lineHeight: 1.5, margin: 0, padding: "1.2rem 1.1rem" }}>
              {EMPTY_TEXTS.following}
            </p>
          ) : posts.map((post) => card(post))}
          </>)}
        </div>

        {viewing && <StoryViewer stories={viewing} flags={flags} onSeen={storySeen} onClose={() => setViewing(null)} onProfile={openProfile} onReply={startReply} canPost={canPost} />}

        {/* The tab bar: everything, Explore, messages, what answers or names them, and their own page. */}
        <LookRule look={look} flip />
        <div role="tablist" style={{ borderTop: phone ? `1px solid ${LINE}` : "none", display: "flex", flexShrink: 0, padding: framed ? "0.3rem 0.35rem 0.05rem" : "0.3rem 0.35rem 0.35rem" }}>
          {TABS.map(([key, label, Icon]) => {
            const active = tab === key;
            const count = key === "mentions" ? mentionCount : key === "messages" ? unreadMessages : 0;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                className="oh-tap-row"
                onClick={() => setTab(key)}
                style={{
                  alignItems: "center",
                  background: "none",
                  border: "none",
                  color: active ? INK : INK_FAINT,
                  cursor: "pointer",
                  display: "flex",
                  flex: "1 1 auto",
                  flexDirection: "column",
                  fontFamily: FONT,
                  fontSize: "0.75rem",
                  fontWeight: active ? 800 : 650,
                  gap: "0.18rem",
                  minWidth: 0,
                  padding: "0.3rem 0.1rem",
                }}
              >
                <span style={{ display: "inline-flex", position: "relative" }}>
                  <Icon />
                  {count > 0 && (
                    <span data-no-translate style={{ alignItems: "center", background: ACCENT, border: `1.5px solid ${SCREEN}`, borderRadius: 999, color: ON_ACCENT, display: "inline-flex", fontSize: ".55rem", fontWeight: 800, height: "1.05rem", justifyContent: "center", minWidth: "1.05rem", padding: "0 .2rem", position: "absolute", right: "-0.6rem", top: "-0.4rem" }}>
                      {count > 9 ? "9+" : count}
                    </span>
                  )}
                </span>
                <span className="rostra-tab-label" style={{ maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
              </button>
            );
          })}
        </div>
        {framed && phone && (
          <div aria-hidden="true" style={{ display: "flex", flex: "0 0 auto", justifyContent: "center", padding: "0.3rem 0 0.45rem" }}>
            <span style={{ background: "rgba(244,244,245,0.85)", borderRadius: "999px", height: "0.26rem", width: "6.6rem" }} />
          </div>
        )}
      </div>
    </div>
  );
};

// --- The launcher -----------------------------------------------------------------

// How far into this game's feed the player has read, per game on this device.
// A post's number in the order the feed got it ("p95" is 95).
const postNumberOf = (id) => Number(String(id ?? "").replace(/\D+/g, "")) || 0;

const SEEN_KEY = "oh:rostra-seen";
const readSeenNumbers = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(SEEN_KEY) || "{}");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
};
const writeSeenNumber = (gameId, number) => {
  try {
    const seen = readSeenNumbers();
    if ((Number(seen[gameId]) || 0) >= number) return;
    // The newest forty games are kept; an older one's count starts again.
    const kept = Object.entries({ ...seen, [gameId]: number }).slice(-40);
    localStorage.setItem(SEEN_KEY, JSON.stringify(Object.fromEntries(kept)));
  } catch {
    // Storage refused: the badge counts from the start of the session.
  }
};
const activeGameId = () => {
  try {
    return String(getLibraryState()?.activeGameId ?? "").trim() || "game";
  } catch {
    return "game";
  }
};

const Social = ({ hovered, isOpen, onToggle, setHovered }) => {
  const look = useRostraLook();
  const [hasOpened, setHasOpened] = useState(false);
  const feed = useRuntimeState("world", selectFeed);
  // Read from storage in an effect, never while rendering: the compiler would
  // keep the first render's answer.
  const [seen, setSeen] = useState(0);
  const gameId = activeGameId();

  useEffect(() => {
    if (isOpen) setHasOpened(true);
  }, [isOpen]);

  // Check in Rostra on a map card opens the panel (rostraOpen.js).
  useEffect(() => onRostraPlace(() => {
    setHasOpened(true);
    if (!isOpen) onToggle();
  }), [isOpen, onToggle]);

  useEffect(() => {
    setSeen(Number(readSeenNumbers()[gameId]) || 0);
  }, [gameId]);

  const markSeen = useCallback((number) => {
    if (!number) return;
    writeSeenNumber(gameId, number);
    setSeen((current) => Math.max(current, number));
  }, [gameId]);

  const unseen = isOpen ? 0 : postsAfter(feed, seen);

  return (
    <>
      {hasOpened && <SocialPanel isOpen={isOpen} onClose={onToggle} onSeen={markSeen} />}
      <button
        type="button"
        title="Rostra"
        aria-label={unseen > 0 ? `Rostra, ${unseen} new post${unseen === 1 ? "" : "s"}` : "Rostra"}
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
          fontSize: "1.2rem",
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
          <RostraDockIcon look={look} />
          {unseen > 0 && (
            <span data-no-translate style={{ alignItems: "center", background: "#2bc1f3", border: "1px solid rgba(255,255,255,0.35)", borderRadius: "999px", boxShadow: "0 1px 4px rgba(0,0,0,0.5)", color: "#06171d", display: "flex", fontSize: "0.75rem", fontWeight: 800, height: "1.05rem", justifyContent: "center", lineHeight: 1, minWidth: "1.05rem", padding: "0 0.2rem", position: "absolute", right: "-0.8rem", top: "-0.55rem" }}>
              {unseen > 9 ? "9+" : unseen}
            </span>
          )}
        </span>
      </button>
    </>
  );
};

export { Social, SocialPanel, activeGameId, readSeenNumbers, writeSeenNumber, StatusBar, RostraDockIcon, RostraMark };
