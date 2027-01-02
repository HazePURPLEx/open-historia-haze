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
import { useOffer } from "./menu/offers.js";
import { createPortal } from "react-dom";
import { BarButton } from "./window/BarButton.jsx";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { fortuneOf, normalizeCharacter, purseOf } from "../../runtime/character.js";
import { homeOf, normalizePerson, personStatRow } from "../../runtime/person.js";
import { toCountryName } from "../../runtime/ownerNames.js";
import { withChatsOnPhone } from "../../runtime/phoneChats.js";
import { playerChatsFor } from "../../runtime/playerControlActions.js";
import { withoutUnseenChats } from "../../runtime/unseenEvents.js";
import { isSimulationBusy } from "../AI/simulationStatus.js";
import { isEarthStopped } from "../../runtime/space/age/earthWaits.js";
import { unseenEventIdsFor } from "./useUnseenEvents.js";
import { openCharacterTab } from "./characterTabs.js";
import { onHisOwn, useWayBack } from "./window/trail.js";
import { groupOf } from "../../runtime/phoneGroups.js";
import { addUnsent } from "./phoneUnsent.js";
import { usesPhoneForChats } from "./hudDock.js";
import { playerIsPerson } from "../../runtime/groups.js";
import { normalizeSchedule, weekPlan } from "../../runtime/schedule.js";
import { normalizeHousehold } from "../../runtime/household.js";
import { findPerson, normalizeCircle } from "../../runtime/circle.js";
import { APP_HEIGHT, useShortTouchScreen, useTouchPrimary } from "../../runtime/mobileUi.js";
import { useIsMobile } from "../../runtime/useIsMobile.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { normalizeRostra } from "../../runtime/rostraPeople.js";
import { leaderOf, postsAfter } from "../../runtime/socialFeed.js";
import { rostraLookVars } from "./rostraLooks.js";
import { SocialPanel, StatusBar, activeGameId, readSeenNumbers, writeSeenNumber } from "./social.jsx";
import { openPhoneAdvisorThread, openPhoneConversation } from "./phoneOpen.js";
import { markOf, newSince, seenOf } from "./phoneSeen.js";
import { answerPhoneGift, answerPhoneText, sendPhoneTextFirst } from "./phoneText.js";
import { mutateWorldState, readChatsState, readGameData } from "../../runtime/gameState.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";
import { createPlayerActivity, PLAYER_ACTIVITY_EVENTS } from "../../runtime/playerActivity.js";
import { diedOnHisCards, normalizePhone, resolveTextName, textChancePerMinute, withSeen, withSeenAll, withTextOften, withWallpaper } from "../../runtime/phoneTexts.js";
import { AppTile, BADGE, BubbleGlyph, CloseGlyph, CoreGlyph, FONT, FRAME, FRAME_BUTTON, INK, INK_SOFT, PhoneDockIcon, SCREEN, WALLPAPERS, WASH, Wallpaper, calendarTile, moneyWith, readLegacySeen, readWallpaper, saveToPhone, text, weekdayOf, when } from "./phoneKit.jsx";
import { MessagesApp, TextThread, byNewest, conversationsOf, unreadOf, useConversations } from "./phoneMessages.jsx";
import { APPS, MapsApp, NewsApp, SettingsApp } from "./phoneApps.jsx";
import { CalendarApp } from "./phoneCalendar.jsx";
import { ContactsApp, MemoriesApp } from "./phonePeople.jsx";
import { BankApp, BusinessApp, GiftsApp, onHisBank } from "./phoneMoney.jsx";
import { ShopApp } from "./phoneShop.jsx";
import { toYou } from "./household.jsx";
import { CallScreen } from "./phoneCall.jsx";
import { DatingApp } from "./phoneDating.jsx";
import { GroupThread, NewGroup } from "./phoneGroup.jsx";
import { ageOn } from "../../runtime/ages.js";
import { HomeCards, SharePicker } from "./phoneHome.jsx";
import { cardRoleOf } from "../../runtime/people.js";
import { birthdaysAhead, businessesOf, nextUp, placesOf, reachablePeople, storiesAboutHim } from "../../runtime/phoneLife.js";
import { waitingTextOf, withNextDayTexts } from "../../runtime/sceneHer.js";
import { publicEvents } from "../../runtime/lifeEvents.js";
import { findHim } from "../Space/findHim.js";
import { EscapeCloses } from "./useEscape.js";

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
const selectVentures = (world) => world?.ventures ?? null;
const selectRules = (world) => world?.builtInRules ?? "";
const selectHigh = (world) => world?.taken ?? world?.high ?? null;
// The private channel that keeps his records, if the game has one ("Fate": JAX), for the phone's dock.
const selectPhone = (world) => world?.phone ?? null;
// (None come while the Earth is stopped: they are there when it goes on.)
const selectTextWaiting = (world) => !world?.scene && !isEarthStopped(world) && (world?.sceneNights || []).some((night) => night?.next?.length);
const selectPersonGame = (world) => Boolean(world?.person);
const selectPlayer = (game) => String(game?.country ?? "");
const selectKeeper = (world) => String(world?.household?.settings?.recordsKeeper || "").trim();

export const PhonePanel = ({ full = false, isOpen, onClose, onOpenAdvisor, onOpenSheet = null, rostraOn = true, conversations, events, seen, onSeenThread, newPosts, onPostsSeen, phone, openWith = null }) => {
  const [country, gameDate] = useRuntimeState("game", selectGame).split("\u0000");
  const keeper = useRuntimeState("world", selectKeeper);
  // (On another world or on his way to one: Maps shows him there.)
  const up = useRuntimeState("world", (whole) => (whole?.hisSpace?.age?.him ? findHim(whole, gameDate) : null), gameDate);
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
  const ownHome = useMemo(() => homeOf({ person: personRecord, schedule: storedSchedule }), [personRecord, storedSchedule]);
  const home = ownHome || schedule.settings.home;
  // His wallpaper, kept with the game; one chosen in this browser before is the fallback.
  const [picked, setPicked] = useState(null);
  const wallpaper = picked || WALLPAPERS.find((w) => w.key === normalizePhone(phone).wallpaper) || readWallpaper();
  const chooseWallpaper = (w) => { setPicked(w); saveToPhone((p) => withWallpaper(p, w.key)); };
  // What came since he last looked: money in and out (the ledger) and the news (the events).
  const ledgerMarks = sheet.ledger.map((line) => markOf(line.date, `${line.text} ${line.amount}`));
  // (What moved in the bank: cash on him isn't in its list, and was told of here all the same.)
  const newMoney = sheet.ledger.slice(sheet.ledger.length - newSince(ledgerMarks, seen.ledger)).filter(onHisBank);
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
  const openText = (person) => { if (person.draft) addUnsent(person.author, person.draft, person.fromDraft); setTextPerson({ ...person, at: person.draft ? Date.now() : 0 }); setScreen("text"); };
  const [groupId, setGroupId] = useState("");
  const callPerson = (person) => { setTextPerson(person); setScreen("call"); };
  // Whom an app was opened for, from someone's contact card: { gifts, memories, contacts: name }.
  const [openFor, setOpenFor] = useState({});
  const openAppFor = (key, name) => { setOpenFor({ [key]: name }); setScreen(key); };
  // Whoever a gift has just reached, while they write back.
  const [thanking, setThanking] = useState("");
  const giftSent = async ({ name, item }) => {
    const person = { author: name, role: cardRoleOf(circle.people.find((entry) => entry.name === name)) };
    openText(person);
    setThanking(name);
    try { await answerPhoneGift({ person, gift: item }); } catch (failure) { console.warn("[phone] no word about the gift yet:", failure?.message || failure); } finally { setThanking(""); }
  };
  // Something from the black market offered to someone: their conversation opens, and their answer says if they took it.
  const offered = async ({ name, text, drug }) => {
    const person = { author: name, role: cardRoleOf(circle.people.find((entry) => entry.name === name)) };
    openText(person);
    setThanking(name);
    try { await answerPhoneText({ person, text, offer: drug }); } catch (failure) { console.warn("[phone] no answer to the offer yet:", failure?.message || failure); } finally { setThanking(""); }
  };
  // A story sent to someone: whom, picked first; their conversation opens with it written.
  const [sharing, setSharing] = useState(null);
  // Opened from a text's pop-up, or from anywhere that names someone: straight to that conversation.
  const latestWorld = useRef({});
  useEffect(() => {
    if (isOpen && openWith?.author) { 
      const author = resolveTextName(latestWorld.current, openWith.author);
      if (openWith.draft) addUnsent(author, openWith.draft, openWith.fromDraft);
      setTextPerson({ author, at: openWith.draft ? Date.now() : 0, role: openWith.role || cardRoleOf(findPerson(normalizeCircle(latestWorld.current.circle), author, { loose: false })), draft: openWith.draft || "", fromDraft: openWith.fromDraft || "" });
      setScreen(openWith.call ? "call" : "text");
    }
    // (Back to one of its apps.)
    if (isOpen && openWith?.app === "group") { setGroupId(openWith.who); setScreen("group"); }
    else if (isOpen && openWith?.app) { setRostraThread(null); setOpenFor(openWith.who ? { [openWith.app]: openWith.who } : {}); setScreen(APPS.some((app) => app.key === openWith.app) ? openWith.app : "home"); }
  }, [isOpen, openWith]);
  const unreadMessages = conversations.reduce((sum, entry) => sum + unreadOf(entry, seen), 0);
  const notified = unreadMessages + newPosts + newMoney.length + newNews;
  // Each time it is taken out: the lock screen when something is new, else straight home.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (isOpen && !wasOpen.current && !openWith?.author && !openWith?.app) {
      setScreen(notified > 0 ? "lock" : "home");
      setRostraThread(null);
    }
    wasOpen.current = isOpen;
  }, [isOpen, notified, openWith]);

  const storedVentures = useRuntimeState("world", selectVentures);
  const storedHigh = useRuntimeState("world", selectHigh);
  const builtInRules = useRuntimeState("world", selectRules);
  // His records as the apps read them (runtime/phoneLife.js).
  const world = useMemo(() => ({ builtInRules, character: storedSheet, circle: storedCircle, countryStats, household: storedHousehold, person: personRecord, phone, schedule: storedSchedule, ventures: storedVentures }),
    [builtInRules, storedSheet, storedCircle, countryStats, storedHousehold, personRecord, phone, storedSchedule, storedVentures]);
  // (And, for the Shop, who is on something today.)
  // (While he is one of his identities he buys as that man, runtime/shop.js.)
  const purse = purseOf({ character: storedSheet, person: personRecord, countryStats }, country);
  const shopWorld = useMemo(() => ({ ...world, taken: storedHigh }), [world, storedHigh]);
  useEffect(() => { latestWorld.current = world; }, [world]);
  const aboutHim = useMemo(() => storiesAboutHim(events, world, country), [events, world, country]);
  const currency = { prefix: fortuneRow?.prefix || "", suffix: fortuneRow?.suffix || "" };
  const next = nextUp(storedSchedule, gameDate);
  const birthday = birthdaysAhead(storedCircle, gameDate, 7)[0] || null;
  const unreadTexts = conversations.filter((entry) => unreadOf(entry, seen) > 0);
  const businessAlerts = useMemo(() => businessesOf(world, country).reduce((sum, row) => sum + row.alerts.length, 0), [world, country]);
  const apps = APPS.filter((app) => (!app.needsRostra || rostraOn) && (app.key !== "you" || onOpenSheet));
  const badgeOf = (key) => (key === "messages" ? unreadMessages : key === "rostra" ? newPosts : key === "bank" ? newMoney.length : key === "news" ? newNews : key === "business" ? businessAlerts : 0);
  const openApp = (key) => {
    // His own screen opens in the phone's place.
    if (key === "you") { onOpenSheet?.("you"); return; }
    setRostraThread(null);
    setOpenFor({});
    onHisOwn();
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
    if (entry.kind === "group") {
      setGroupId(entry.id);
      setScreen("group");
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
    // His own records' keeper texts him like anyone (JAX), where his phone holds his conversations.
    if (usesPhoneForChats(world)) { openText({ author: resolveTextName(world, keeper), role: cardRoleOf(findPerson(circle, keeper, { loose: false })) }); return; }
    const thread = conversations.find((entry) => entry.kind === "chat" && entry.name.toLocaleLowerCase() === keeper.toLocaleLowerCase());
    if (thread) { onSeenThread(thread.key, seenOf(thread.marks)); openPhoneConversation({ chatId: thread.id }); }
    else openPhoneConversation({ country: keeper });
  };

  // Where he is on it, for coming back to, and the way back to where he pressed what brought him here (window/trail.js).
  // (`reading`: whose card or memories are open, and in which app.)
  const [read, setRead] = useState({ app: "", who: "" });
  const reading = read.app === screen ? read.who : "", readingContact = useCallback((who) => setRead({ app: "contacts", who }), []), readingMemories = useCallback((who) => setRead({ app: "memories", who }), []), readingRostra = useCallback((who) => setRead({ app: "rostra", who }), []);
  const inText = screen === "text" || screen === "call", at = inText ? "text" : ["lock", "newgroup", "share"].includes(screen) ? "messages" : screen, group = screen === "group" ? groupOf(phone, groupId) : null;
  const back = useWayBack(isOpen ? { screen: "phone", app: at, who: inText ? textPerson?.author || "" : group ? groupId : reading, said: inText ? textPerson?.author || "" : group?.name || reading || APPS.find((app) => app.key === at)?.name || "Your phone" } : null);
  const wayBack = back && <button type="button" className="oh-tap" data-oh-phone-back="" onClick={back.go} aria-label={`Back to ${back.said}`} style={{ alignItems: "center", background: WASH, border: "none", borderRadius: 999, color: INK, cursor: "pointer", display: "inline-flex", fontFamily: FONT, fontSize: "0.8rem", fontWeight: 700, gap: "0.2rem", maxWidth: "70%", minHeight: framed ? "2rem" : "2.5rem", overflow: "hidden", padding: "0 0.8rem", whiteSpace: "nowrap" }}><span aria-hidden="true">‹ </span><span data-no-translate style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{back.said}</span></button>;
  const rising = {
    bottom: isOpen ? "calc(4.25rem + var(--oh-bars-up, 0px))" : "-50rem",
    color: INK,
    display: "flex",
    fontFamily: FONT,
    left: "0.5rem",
    maxWidth: "calc(100vw - 1rem)",
    opacity: isOpen ? 1 : 0,
    pointerEvents: isOpen ? "auto" : "none",
    position: "fixed",
    transition: "bottom 0.35s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.35s ease",
    zIndex: 9998,
  };
  // (With the bar of six on a phone it is the whole of the screen over it, as every other screen is.)
  // (`1.4`: the row over the bar, and the one with Settings and Exit game at the top, which it stood across on a low screen.)
  const frameStyle = full
    ? { ...rising, background: SCREEN, boxSizing: "border-box", height: `calc(${APP_HEIGHT} - 4rem - env(safe-area-inset-bottom, 0px))`, left: 0, maxWidth: "none", overflow: "hidden", paddingTop: "env(safe-area-inset-top, 0px)", width: "100vw", bottom: isOpen ? "calc(4rem + env(safe-area-inset-bottom, 0px))" : "-60rem" }
    : framed
    ? { ...rising, aspectRatio: "9 / 19", background: FRAME, borderRadius: "2.6rem", boxShadow: "0 0 0 1px #3a3a40, 0 0 0 3px #0e0e10, 0 24px 60px rgba(0,0,0,0.55)", boxSizing: "border-box", height: `min(46rem, calc(${APP_HEIGHT} - 9rem - 1.4 * var(--oh-bars-up, 0px)))`, minHeight: "24rem", minWidth: "min(17.5rem, calc(100vw - 1rem))", padding: "0.5rem" }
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
      return { key: "bank", app: "Bank", title: [income ? `${fmt(income, { signed: true })} in` : "", spent ? `${fmt(spent)} out` : ""].filter(Boolean).join(", ") || "Money moved", body: toYou(newMoney.at(-1)?.text), count: newMoney.length, open: () => openApp("bank") };
    })()] : []),
    ...(newNews ? [{ key: "news", app: "News", title: events.length ? text([...events].sort((a, b) => String(b.date).localeCompare(String(a.date)))[0]?.title) : "", body: newNews > 1 ? `and ${newNews - 1} more` : "", count: newNews, open: () => openApp("news") }] : []),
    ...((week[0]?.items.length || week[1]?.items.length) && notified > 0 ? [{ key: "calendar", app: "Calendar", title: week[0]?.items.length ? `Today: ${week[0].items.map((item) => item.what).slice(0, 2).join(", ")}` : `Tomorrow: ${week[1].items.map((item) => item.what).slice(0, 2).join(", ")}`, body: "", count: 0, open: () => openApp("calendar") }] : []),
  ];

  return (
    <div role="dialog" aria-label="Phone" data-oh-phone={isOpen && framed ? "beside" : ""} style={{ ...rostraLookVars("phone"), ...frameStyle }}>
      {isOpen && <EscapeCloses onClose={onClose} />}
      {framed && (
        <>
          <span aria-hidden="true" style={{ background: FRAME_BUTTON, borderRadius: "2px 0 0 2px", height: "1.8rem", left: "-3px", position: "absolute", top: "6.2rem", width: "3px" }} />
          <span aria-hidden="true" style={{ background: FRAME_BUTTON, borderRadius: "2px 0 0 2px", height: "3rem", left: "-3px", position: "absolute", top: "9rem", width: "3px" }} />
          <span aria-hidden="true" style={{ background: FRAME_BUTTON, borderRadius: "0 2px 2px 0", height: "4.4rem", position: "absolute", right: "-3px", top: "9.6rem", width: "3px" }} />
        </>
      )}
      <div style={{ background: showWallpaper ? wallpaper.base : SCREEN, borderRadius: framed ? "2.1rem" : 0, display: "flex", flex: 1, flexDirection: "column", minHeight: 0, minWidth: 0, overflow: "hidden", position: "relative" }}>
        {showWallpaper && <Wallpaper w={wallpaper} />}
        {framed ? <><div style={{ position: "relative" }}><StatusBar date={screen === "lock" ? "" : short} /></div>{back && <div style={{ padding: "0.1rem 0.7rem 0.2rem", position: "relative" }}>{wayBack}</div>}</> : (
          <div style={{ alignItems: "center", display: "flex", flex: "0 0 auto", justifyContent: "space-between", padding: isTouch ? "0.55rem 0.9rem 0.3rem" : "0.7rem 1rem 0.35rem", position: "relative" }}>
            {wayBack || <span data-no-translate style={{ color: INK_SOFT, fontSize: "0.75rem", fontWeight: 700 }}>{short}</span>}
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
                  <span style={{ display: "flex", fontSize: "0.75rem", fontWeight: 700, justifyContent: "space-between", letterSpacing: "0.04em", opacity: 0.7, textTransform: "uppercase" }}>
                    <span>{item.app}</span>{item.count > 1 && <span data-no-translate>{item.count}</span>}
                  </span>
                  <span data-no-translate style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, marginTop: "0.15rem" }}>{item.title}</span>
                  {item.body && <span data-no-translate style={{ display: "-webkit-box", fontSize: "0.75rem", opacity: 0.85, overflow: "hidden", WebkitBoxOrient: "vertical", WebkitLineClamp: 2 }}>{item.body}</span>}
                </button>
              ))}
            </div>
            <button type="button" className="oh-tap" onClick={() => setScreen("home")} style={{ background: "none", border: "none", color: "white", cursor: "pointer", fontFamily: FONT, fontSize: "0.75rem", fontWeight: 600, opacity: 0.8, padding: "0.8rem 0 0.4rem" }}>
              Open
            </button>
          </div>
        )}

        {screen === "home" && (
          <div style={{ display: "flex", flex: 1, flexDirection: "column", minHeight: 0, position: "relative" }}>
            <div style={{ color: "white", padding: "0.9rem 1rem 0.4rem" }}>
              <div data-no-translate style={{ fontSize: "0.8rem", fontWeight: 600, opacity: 0.8 }}>{day}</div>
              <div data-no-translate style={{ fontSize: "1.25rem", fontWeight: 700 }}>{date}</div>
              {country && <div data-no-translate style={{ fontSize: "0.75rem", opacity: 0.6, marginTop: "0.1rem" }}>{country}</div>}
            </div>
            <HomeCards next={next} birthday={birthday} today={gameDate} balance={fortune === null ? "" : fmt(fortune)} unread={unreadTexts} unreadCount={unreadMessages} onCalendar={() => openApp("calendar")} onBank={() => openApp("bank")} onMessages={() => (unreadTexts.length === 1 ? openConversation(unreadTexts[0]) : openApp("messages"))} />
            <div className="rostra-scroll" style={{ display: "grid", flex: 1, gap: "0.8rem 0.4rem", gridAutoRows: "min-content", gridTemplateColumns: "repeat(4, 1fr)", minHeight: 0, overflowY: "auto", padding: "0.7rem" }}>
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
          <MessagesApp conversations={conversations} seen={seen} onOpen={openConversation} onNew={() => openApp("contacts")} onNewGroup={reachablePeople(world).length > 1 ? () => setScreen("newgroup") : null} onHome={() => setScreen("home")} />
        )}

        {screen === "bank" && <BankApp purse={purse} world={world} date={gameDate} fortune={fortune} sheet={sheet} fmt={fmt} currency={currency} player={country} onSent={(name) => openText({ author: name, role: "" })} onHome={() => setScreen("home")} />}
        {screen === "calendar" && <CalendarApp world={world} today={gameDate} onHome={() => setScreen("home")} />}
        {screen === "contacts" && <ContactsApp onReading={readingContact} key={openFor.contacts || "all"} world={world} household={household} circle={circle} today={gameDate} start={openFor.contacts} fullPage onMessage={(person) => openText({ author: person.name, role: cardRoleOf(person) })} onCall={(person) => callPerson({ author: person.name, role: cardRoleOf(person) })} onGift={(person) => openAppFor("gifts", person.name)} onMemories={(person) => openAppFor("memories", person.name)} onHome={() => setScreen("home")} />}
        {screen === "text" && textPerson && <TextThread key={`${textPerson.author}${textPerson.at || ""}`} person={textPerson} start={textPerson.draft} waiting={thanking === textPerson.author} phone={phone} world={world} date={gameDate} schedule={storedSchedule} gone={diedOnHisCards({ circle: storedCircle }, textPerson.author)} isOpen={isOpen} onBack={() => setScreen("messages")} onCall={() => callPerson({ author: textPerson.author, role: textPerson.role })} />}
        {screen === "call" && textPerson && <CallScreen key={textPerson.author} person={textPerson} phone={phone} onEnd={() => setScreen("text")} />}
        {screen === "newgroup" && <NewGroup people={reachablePeople(world)} onMade={(id) => { setGroupId(id); setScreen("group"); }} onBack={() => setScreen("messages")} />}
        {screen === "group" && <GroupThread key={groupId} id={groupId} phone={phone} schedule={storedSchedule} isOpen={isOpen} onBack={() => setScreen("messages")} />}
        {screen === "dating" && <DatingApp phone={phone} adult={(ageOn(sheet.born, gameDate) ?? 0) >= 18} onMatch={(entry) => openText({ author: entry.name, role: entry.job })} onHome={() => setScreen("home")} />}
        {screen === "news" && <NewsApp events={events} about={aboutHim} onShare={(event) => { setSharing(event); setScreen("share"); }} onHome={() => setScreen("home")} />}
        {screen === "share" && sharing && <SharePicker people={reachablePeople(world)} title={sharing.title} onPick={(person) => openText({ author: person.name, role: cardRoleOf(person), draft: `Did you see this? "${sharing.title}"` })} onBack={() => setScreen("news")} />}
        {screen === "maps" && <MapsApp home={home} today={week[0]?.where || home} places={placesOf(world, { home, today: gameDate })} up={up} onHome={() => setScreen("home")} onShow={onClose} />}
        {screen === "business" && <BusinessApp world={world} player={country} fmt={fmt} onHome={() => setScreen("home")} onOpen={() => (onOpenSheet ? onOpenSheet("business") : openCharacterTab("corporation"))} />}
        {screen === "gifts" && <GiftsApp world={world} fmt={fmt} as={purse.name} fortune={purse.bank} start={openFor.gifts} item={openFor.gift} onGiven={(gift) => void giftSent(gift)} onHome={() => setScreen("home")} />}
        {screen === "shop" && <ShopApp key={openWith?.at?.name || ""} at={openWith?.app === "shop" ? openWith.at : null} world={shopWorld} date={gameDate} fmt={fmt} as={purse.name} fortune={purse.bank} cash={purse.cash} purse={purse} onGift={(gift) => { setOpenFor({ gift }); setScreen("gifts"); }} onOffer={(offer) => void offered(offer)} onHome={() => setScreen("home")} />}
        {screen === "memories" && <MemoriesApp onReading={readingMemories} key={openFor.memories || "every"} world={world} circle={circle} start={openFor.memories} onHome={() => setScreen("home")} />}
        {screen === "settings" && <SettingsApp wallpaper={wallpaper} onWallpaper={chooseWallpaper} often={normalizePhone(phone).settings.often} onOften={(often) => void mutateWorldState((world) => ({ ...world, phone: withTextOften(world.phone, often) })).catch(() => null)} onHome={() => setScreen("home")} />}
        {screen === "rostra" && rostraOn && (
          <SocialPanel key={rostraThread?.author || openFor.rostra || "feed"} embedded onReading={readingRostra} startWith={openFor.rostra || ""} isOpen={isOpen} onClose={() => setScreen("home")} onSeen={onPostsSeen} startThread={rostraThread} />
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
// What is in the game's chats, brought to his phone as it comes (runtime/phoneChats.js), never while a turn is being
// written nor before he has been shown the event it belongs to. The newest shows as a text's pop-up does.
const useChatsOnPhone = (on, chats, onText) => {
  const latest = useRef(onText);
  useEffect(() => { latest.current = onText; }, [onText]);
  useEffect(() => {
    // (`chats` only says they were read, or changed: null until they are, or his old ones would come as new. They are read
    // again here for the game now open, so one game's never reach another's phone.)
    if (!on || !Array.isArray(chats) || isSimulationBusy()) return;
    void (async () => {
      const opened = activeGameId();
      const [game, stored] = await Promise.all([readGameData({ force: false }), readChatsState({ force: false })]);
      let news = [];
      await mutateWorldState((world) => {
        if (!usesPhoneForChats(world) || activeGameId() !== opened || !Array.isArray(stored)) return null;
        const shown = withoutUnseenChats(playerChatsFor(stored, game, world), unseenEventIdsFor(world));
        const done = withChatsOnPhone(world, shown, { mine: [game?.country, leaderOf(world, game?.country)?.name, toCountryName(game?.country)], round: Number(game?.round) || 0 });
        news = done.news;
        return done.world === world ? null : done.world;
      });
      const last = news.at(-1);
      if (last) latest.current({ from: last.from, text: last.text });
    })().catch((failure) => console.warn("[phone] the chats could not be brought over:", failure?.message || failure));
  }, [on, chats]);
};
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
// What someone texts him the day after a night together (runtime/sceneHer.js withNextDayTexts): written when it ended, so
// it costs no request, and sent when the day has come.
const useNextDayTexts = (onText) => {
  const date = useRuntimeState("game", (game) => String(game?.gameDate ?? ""));
  const waiting = useRuntimeState("world", selectTextWaiting);
  const latest = useRef(onText);
  useEffect(() => { latest.current = onText; }, [onText]);
  useEffect(() => {
    if (!waiting || inSharedGame() || isSimulationBusy()) return;
    void (async () => {
      const game = await readGameData({ force: false });
      let sent = null;
      await mutateWorldState((world) => {
        const next = withNextDayTexts(world, { date: String(game?.gameDate ?? ""), round: Number(game?.round) || 0 });
        if (next === world) return null;
        if (next.phone !== world.phone) sent = waitingTextOf(world, String(game?.gameDate ?? ""));
        return next;
      });
      if (sent) latest.current({ from: sent.name, text: sent.text });
    })().catch((failure) => console.warn("[phone] a text from the day after could not be brought:", failure?.message || failure));
  }, [date, waiting]);
};
// (`top`: on a phone it comes down over whatever is open, as a phone's own do, and not over the buttons at its foot.)
const TextPopup = ({ text, top = false, onOpen, onDismiss }) => (
  <div role="status" aria-live="polite" style={{ alignItems: "center", background: "rgba(22,26,33,0.97)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "14px", ...(top ? { top: "calc(0.6rem + env(safe-area-inset-top, 0px))" } : { bottom: "5rem" }), boxShadow: "0 10px 30px rgba(0,0,0,0.45)", boxSizing: "border-box", color: "white", display: "flex", gap: "0.6rem", left: "50%", maxWidth: "calc(100vw - 2rem)", padding: "0.55rem 0.7rem", position: "fixed", transform: "translateX(-50%)", width: "22rem", zIndex: 10002 }}>
    <button type="button" onClick={onOpen} style={{ alignItems: "center", background: "none", border: "none", color: "inherit", cursor: "pointer", display: "flex", flex: 1, fontFamily: FONT, gap: "0.6rem", minWidth: 0, padding: 0, textAlign: "left" }}>
      <span style={{ alignItems: "center", background: "#16a34a", borderRadius: "0.55rem", display: "inline-flex", flex: "0 0 auto", height: "2rem", justifyContent: "center", width: "2rem" }}><BubbleGlyph /></span>
      <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        <span data-no-translate style={{ fontSize: "0.78rem", fontWeight: 800 }}>{text.from}</span>
        <span data-no-translate style={{ fontSize: "0.75rem", opacity: 0.85, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{text.text}</span>
      </span>
    </button>
    <button type="button" aria-label="Dismiss" onClick={onDismiss} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.6)", cursor: "pointer", flex: "0 0 auto", padding: "0.2rem" }}><CloseGlyph /></button>
  </div>
);

// `bar`: where its button goes on the bar of six (window/BarButton.jsx), and it isn't drawn here.
export const Phone = ({ hovered, setHovered, isOpen, onToggle, onOpenAdvisor, onOpenSheet = null, rostraOn = true, bar = undefined }) => {
  const [hasOpened, setHasOpened] = useState(false), isMobile = useIsMobile();
  const phone = useRuntimeState("world", selectPhone);
  const [popup, setPopup] = useState(null);
  const [openWith, setOpenWith] = useState(null);
  useTextsFirst(phone, (text) => setPopup(text));
  useNextDayTexts((text) => setPopup(text));
  useEffect(() => {
    if (!popup) return undefined;
    const timer = window.setTimeout(() => setPopup(null), 8000);
    return () => window.clearTimeout(timer);
  }, [popup]);
  useEffect(() => { if (!isOpen) setOpenWith(null); }, [isOpen]);
  // Asked for from their page (personOpen.js openTextsWith): the phone, on their conversation.
  useEffect(() => {
    const text = (event) => {
      if (!event?.detail?.author) return;
      setOpenWith({ author: event.detail.author, role: event.detail.role || "", draft: event.detail.draft || "", fromDraft: event.detail.fromDraft || "", call: event.detail.call === true });
      setHasOpened(true);
      if (!isOpen) onToggle();
    };
    const app = (event) => { setOpenWith({ app: event?.detail?.app || "home", who: event?.detail?.who || "", at: event?.detail?.at || null }); setHasOpened(true); if (!isOpen) onToggle(); };
    window.addEventListener("oh:text-person", text);
    window.addEventListener("oh:phone-app", app);
    return () => { window.removeEventListener("oh:text-person", text); window.removeEventListener("oh:phone-app", app); };
  }, [isOpen, onToggle]);
  const feed = useRuntimeState("world", selectFeed);
  const rostra = useRuntimeState("world", selectRostra);
  const { chats, advisor, events: allEvents } = useConversations(isOpen);
  // The News app is the world's news: never his private life (runtime/lifeEvents.js).
  const events = useMemo(() => publicEvents(allEvents), [allEvents]);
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
  const player = useRuntimeState("game", selectPlayer);
  const onPhone = useRuntimeState("world", usesPhoneForChats);
  const playsPerson = useRuntimeState("world", (world) => Boolean(world?.person) || playerIsPerson(world, player), player);
  const identities = useRuntimeState("world", (world) => world?.character?.identities);
  const conversations = useMemo(() => conversationsOf({ chats, advisor, rostra, phone, identities, person: playsPerson, onPhone }).sort(byNewest), [chats, advisor, rostra, phone, identities, playsPerson, onPhone]);
  useChatsOnPhone(onPhone, chats, setPopup);
  const newPosts = rostraOn ? postsAfter(feed, Math.max(postsSeen, Number(stored.rostraPosts) || 0)) : 0;
  const unread = conversations.reduce((sum, entry) => sum + unreadOf(entry, seen), 0);
  const badge = unread + newPosts;
  useOffer("phone", badge);

  return (
    <>
      {hasOpened && (
        <PhonePanel full={bar !== undefined && isMobile} isOpen={isOpen} onClose={onToggle} onOpenAdvisor={onOpenAdvisor} onOpenSheet={onOpenSheet} rostraOn={rostraOn}
          conversations={conversations} events={events} seen={seen} onSeenThread={onSeenThread} newPosts={newPosts} onPostsSeen={onPostsSeen} phone={phone} openWith={openWith} />
      )}
      {popup && !isOpen && createPortal(
        <TextPopup text={popup} top={bar !== undefined && isMobile} onDismiss={() => setPopup(null)} onOpen={() => { setOpenWith({ author: popup.from, role: popup.role }); setPopup(null); setHasOpened(true); onToggle(); }} />, document.body)}
      {bar !== undefined ? bar && createPortal(<BarButton name="Phone" open={isOpen} onPress={onToggle} count={badge} />, bar) : <button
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
      </button>}
    </>
  );
};

export default Phone;
