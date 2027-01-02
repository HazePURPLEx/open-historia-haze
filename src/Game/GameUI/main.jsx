/*! Open Historia — portions (mobile HUD wiring + advisor/forces launchers) © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { SCENE_ASKED } from "./sceneOpen.js";
import { EVENING_ASKED } from "./evening/eveningOpen.js";
import { ADVISOR_PROMPT_EVENT } from "../../runtime/quickCommands.js";
import React, { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { GenerationRatingToast } from "./generationRatingToast.jsx";
import { SettingsButton, SettingsMenu } from "./settings";
import { Presence } from "./presence.jsx";
import { LibraryTopBar, TOP_BAR_OFFSET, openLibraryTab, useMainMenuOpen } from "./libraryBar";
import { ApiSetupPrompt } from "./apiSetupPrompt.jsx";
import { GameLoadingScreen, LOADING_CEILING_MS, useGameLoading } from "./gameLoadingScreen.jsx";
import { hasNoGameToRun, setOpenGameCountry, useLibraryState } from "../../runtime/library.js";
import { playerAtWar } from "../../runtime/playerAtWar.js";
import { enterGame, useGameEntered } from "../../runtime/gameEntry.js";
import { useStartFormWaiting } from "./startFormWaiting.js";
import { holdSeatsLeftBehind } from "../../runtime/seatsLeftBehind.js";
import { useActiveFeatures, activeWars } from "../../runtime/gameFeatures.js";
import { getRuntimeValue } from "../../runtime/runtimeStore.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { useDoing } from "../../runtime/useDoing.js";
import { brushedMetalUrl } from "./brushedMetal.js";
import { fightingIn, playerFrontsKey } from "./warRoomData.js";
import { musicSceneOf, noteGameDrawn, reopensDrawnGame, setMusicScene } from "../../runtime/ambientMusic.js";
import { followScenarioMusic } from "../../runtime/scenarioMusic.js";
import { useScenarioLanguagePack } from "../../runtime/useScenarioLanguagePack.js";
import { useWarRoom } from "../Map/warRoomStore.js";
import { DISCORD_URL, GITHUB_URL, REDDIT_URL } from "../../runtime/communityLinks.js";
import { useBugReport } from "./useBugReport.js";
import { useCountryDisplayName } from "../../runtime/polityNames.js";
import { DateWidget } from "./time";
import { Other } from "./other";
import { Toolbar } from "./chat";
import MapModeSelector from "./MapModeSelector.jsx";
import "./window/fold.css";
import { DevModeSign } from "./devMode.jsx";
import { OVER_ALONG_REM, useClear, useClearPage } from "./menu/clear.js";
import { MapFileMissing, OldGame } from "./main/OldGame.jsx";
import { MainScreen } from "./main/MainScreen.jsx";
import { MoneyLine } from "./main/MoneyLine.jsx";
import { PageGuard } from "../../runtime/PageGuard.jsx";
import { SpaceHost, SpaceSaid, useSpaceOver, useSpaceShown } from "../Space/SpaceHost.jsx";
import { openSpace } from "../Space/openSpace.js";
import { keepFor, keptFor, whereHeWas } from "../Space/seat/kept.js";
import { onAskSettings } from "./askSettings.js";
import { openOnFlat, useFlatMap } from "../PoliticalMap/store.js";
import { loadDiplomaticMapStateForGame } from "../../runtime/diplomaticMapSettings.js";
import { MapBack } from "./window/MapBack.jsx";
import { panelIs } from "./window/trail.js";
import { Search } from "./search";
import { ForcesPanel } from "./forces";
import { ADVISOR_SLIDE } from "./advisorSlide.js";
import { useAdvisorPlace } from "./advisorPlace.js";
import { sized } from "../../runtime/interfaceSize.js";
import { useIsMobile } from "../../runtime/useIsMobile.js";
import { useBackToClose } from "../../runtime/backToClose.js";
import { MAP_CARD_OPENED, SAFE_BOTTOM, SAFE_LEFT, SAFE_RIGHT } from "../../runtime/mobileUi.js";
import { DOCK_BOTTOM_REM, DOCK_HEIGHT_REM, DOCK_LEFT_REM, WAR_ROOM_BUTTON_REM, barRoomRem, noteRightDrawer, useDockGeometry, usesPhoneForChats } from "./hudDock.js";
import { openCharacterTab } from "./characterTabs.js";
import { openPower } from "./power/openPower.js";
import { openPlan } from "./plan/plan.js";
import { openScience } from "./science/openScience.js";
import { showEveryTroop } from "../Map/troopDetail.js";
import { dismissRegionPopup } from "../Selection/Regions.jsx";
import { dismissUnitPopup } from "../Selection/Units.jsx";
import { dismissFeaturePopup } from "../Selection/Features.jsx";
import { OPEN_COUNTRY_STATS_EVENT, openCountryPanel } from "../Selection/CountryPanel.jsx";
import { logDebugEvent, logSettingChange } from "../../runtime/debugLog.js";
import {
  describeProviderSetupNeed,
  fallbackListAnswersGameCalls,
  fallbackListHasAgent,
  getProviderMeta,
  getResolvedFallbackList,
  isFallbackListConfigured,
  syncAiDebugContext,
} from "../AI/providerConfig.js";
import { FallbackSwitchNotice } from "./fallbackSwitchNotice.jsx";
import { SET_UP_AI_EVENT } from "./setUpAi.jsx";
import { AgentWaitingNotice } from "./agentWaitingNotice.jsx";
import { BordersFallbackNotice } from "./bordersFallbackNotice.jsx";
import { PromptLimitNotice } from "./promptLimitNotice.jsx";
import { PLAYER_ACTIVITY_EVENTS, createPlayerActivity } from "../../runtime/playerActivity.js";
import { MAP_SETTING_KEYS, setMapSettingValue, useMapSettingDefaultOn } from "../../runtime/mapSettings.js";
import { inSharedGame, sharedGameRole, sharedGameSeats, sharedGameSettings, subscribeSharedGameRole } from "../../multiplayer/client/sharedGameBridge.js";
import GameMenuDropdown from "./GameMenuDropdown.jsx";
import { gameMenuItems } from "./gameMenuItems.js";
import { keepMakerReady } from "./makerReady.js";
import { OWN_AGENT_LINE, ownAiUsesOf } from "../../multiplayer/costRules.js";
import { playWithoutAi, useAiOff } from "../../runtime/aiSwitch.js";

// Whether anything in the Fallback list has what its provider needs, and the
// top entry's provider for the start-of-game prompt's wording. Re-read whenever
// the list or a Connection changes (providerConfig.js announces it).
// `gameCalls`: whether something in it answers what no Agent does (the calls a
// shared game's guest is asked its own AI for, beyond what it starts and
// answers with /answer); `agent`: whether the player's own Agent is in it.
const readAiSetup = () => {
  const [top] = getResolvedFallbackList();
  return { ready: isFallbackListConfigured(), gameCalls: fallbackListAnswersGameCalls(), agent: fallbackListHasAgent(), provider: top?.provider ?? "gemini" };
};

// The advisor drawer is user-resizable — drag its left edge (see advisor.jsx).
// Width is kept in px so the drag maps 1:1 to the pointer, persisted in
// localStorage, and clamped to a readable min and a max that keeps the HUD
// in view.
const ADVISOR_WIDTH_VAR = "--oh-advisor-width";
const RIGHT_DRAWER_SAFE_OFFSET_VAR = "--oh-right-drawer-safe-offset";
const ADVISOR_MIN_WIDTH = 280;
const ADVISOR_DEFAULT_WIDTH = 400; // (320 till the one look: six words a line. Whoever has dragged it keeps his own.)
const ADVISOR_COUNTRY_WIDTH = 320; // (A country's game keeps it: wider, the maps' switch had no room but over the Advisor's own button.)
// The drawer may cover the map but not the HUD on its left. The tightest fit is
// the top edge: the 18rem date widget moves left with the drawer and must stop
// short of the 4rem game-menu button at 0.5rem. 0.5 + 4 + 0.5 gap + 18 + 0.5 =
// 23.5rem, which also clears the bottom-left toolbar and search button.
const ADVISOR_LEFT_CLEARANCE_REM = 23.5;
// (`bar`: the bar of six is wider than that. It gives up its names for the drawer, hudDock.js, and the drawer stops short of the rest of it: on a
// window with no room for its usual width beside them, it is as narrow as it goes.)
// Widths are kept as they are at 100% and drawn at the interface's size (runtime/interfaceSize.js).
const clampAdvisorWidth = (px, bar = false) => {
  const viewport = typeof window !== "undefined" ? window.innerWidth : 1280;
  const rem = typeof document !== "undefined"
    ? parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
    : 16;
  // A window too narrow to leave that room (a phone) still gets the default width.
  const max = Math.max(
    viewport - (bar ? barRoomRem() : ADVISOR_LEFT_CLEARANCE_REM) * rem,
    Math.min(sized(bar ? ADVISOR_MIN_WIDTH : ADVISOR_COUNTRY_WIDTH), viewport - 16),
  );
  return Math.round(Math.min(Math.max(px, Math.min(sized(ADVISOR_MIN_WIDTH), max)), max));
};
const readAdvisorWidth = (bar = false) => {
  try {
    const saved = Number(localStorage.getItem("oh-advisor-width"));
    if (Number.isFinite(saved) && saved > 0) return clampAdvisorWidth(sized(saved), bar);
  } catch { /* private-mode storage — fall through to default */ }
  return clampAdvisorWidth(sized(bar ? ADVISOR_DEFAULT_WIDTH : ADVISOR_COUNTRY_WIDTH), bar);
};
const baseStyle = {
  position: "fixed",
  backgroundColor: "var(--oh-hud-bg)",
  backdropFilter: "var(--oh-hud-blur)",
  zIndex: 9999,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "white",
  fontFamily: "sans-serif",
  borderRadius: "14px",
  border: "1px solid var(--oh-hud-border)",
  boxShadow: "var(--oh-hud-shadow-soft)",
};

const selectMidScene = (world) => Boolean(world?.scene);
// An evening with somebody (evening/), loaded with the first one asked for.
const LazyEveningHost = lazy(() => import("./evening/EveningHost.jsx"));
const LazyAdvisorPanel = lazy(() =>
  import("./advisor").then((module) => ({ default: module.AdvisorPanel })),
);
// The flat Political map (Game/PoliticalMap/): loaded with the first game that has one.
const LazyMapRecords = lazy(() => import("../Map/MapRecords.jsx"));
const LazyPoliticalMap = lazy(() => import("../PoliticalMap/PoliticalMap.jsx"));
// Its sea alone while its shapes are read, or the map he isn't looking at would be there first (BUGS.md B-61).
// One page of the game: fetched when it is first opened, and a fault in it closes it alone (runtime/PageGuard.jsx).
const Page = ({ name, onClose, again, children }) => <PageGuard {...{ name, onClose, again }}><Suspense fallback={null}>{children}</Suspense></PageGuard>;
// How long space may take to come up under the cover of a game that is opened in it.
const SPACE_COMES_MS = 20000;
const FlatMapComing = () => <div aria-hidden="true" style={{ position: "fixed", inset: 0, background: "#10161b" }} />;
const LazyCountryPanel = lazy(() =>
  import("./countryPanel.jsx").then((module) => ({ default: module.CountryPanel })),
);
// The war room (warRoom.jsx): nothing of it loads until there is a war and the
// player opens it.
// A war's after-action report, put before the player once a battlefield of theirs closes (afterAction.jsx).
const LazyAfterActionReports = lazy(() =>
  import("./afterAction.jsx").then((module) => ({ default: module.AfterActionReports })),
);
const LazyWarRoomPanel = lazy(() =>
  import("./warRoom.jsx").then((module) => ({ default: module.WarRoomPanel })),
);
const LazyCheatsPanel = lazy(() =>
  import("./cheats").then((module) => ({ default: module.CheatsPanel })),
);
// The AI debug console (telemetry review) is a lazy chunk like the cheats
// panel: most sessions never open it.
const LazyDebugConsole = lazy(() =>
  import("./debugConsole.jsx").then((module) => ({ default: module.DebugConsole })),
);
// Interactive events (interactive.jsx): nothing of them loads until the player takes one up.
const LazyInteractivePanel = lazy(() =>
  import("./interactive.jsx").then((module) => ({ default: module.InteractivePanel })),
);

const LazyCampaignLorePanel = lazy(() => import("./campaignLore.jsx"));

const checkWebGL = () => {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
};

const WebGLWarningPopup = () => (
  <div
    style={{
      position: "fixed",
      inset: 0,
      backgroundColor: "rgba(0, 0, 0, 0.7)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 9999,
    }}
  >
    <div
      style={{
        backgroundColor: "#1a1a1e",
        border: "1px solid #e94560",
        borderRadius: "12px",
        padding: "2rem",
        maxWidth: "420px",
        width: "90%",
        color: "#eaeaea",
        boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontSize: "3rem",
          marginBottom: "0.75rem",
          color: "#e94560",
          display: "flex",
          justifyContent: "center",
        }}
      >
        ⚠️
      </div>
      <h2 style={{ margin: "0 0 0.75rem", fontSize: "1.3rem", color: "#e94560" }}>
        WebGL Not Available
      </h2>
      <p style={{ margin: "0 0 0.5rem", lineHeight: 1.6, color: "#ccc", fontSize: "0.95rem" }}>
        This application requires <strong style={{ color: "#eaeaea" }}>WebGL</strong> to render
        the map, but it doesn't appear to be supported or enabled in your browser.
      </p>
      <p style={{ margin: "0 0 1.5rem", lineHeight: 1.6, color: "#999", fontSize: "0.85rem" }}>
        Try enabling hardware acceleration in your browser settings, updating your graphics
        drivers, or switching to a WebGL-supported browser such as Chrome or Firefox.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        style={{
          border: "1px solid #e94560",
          borderRadius: "8px",
          background: "#e94560",
          color: "#fff",
          padding: "0.55rem 1.2rem",
          fontSize: "0.9rem",
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        Reload
      </button>
    </div>
  </div>
);

// Continuance's advisor glyph, drawn like the other HUD icons.
const AdvisorDockIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
    <path d="M4.5 21c.8-4.2 3.3-6.3 7.5-6.3s6.7 2.1 7.5 6.3" />
  </svg>
);

const AdvisorButton = ({ isAdvisorOpen, isMobile, dockStyle, onToggle }) => (
  <button
    type="button"
    title="Advisor"
    aria-label="Advisor"
    data-oh-theme-hud=""
    // (On a phone it makes way for a card of the map: window/bar.css.)
    data-oh-over-map=""
    onClick={onToggle}
    style={{
      ...baseStyle,
      ...dockStyle,
      // Above the map switch at the foot of the stack (MapModeSelector.jsx).
      bottom: `calc(${isMobile ? "4.2rem" : "3rem"} + ${SAFE_BOTTOM})`,
      // Rides beside the advisor drawer, so a wide drawer carries it over the
      // Actions/Projects/chat panels (9998); an open panel stays on top.
      zIndex: 9997,
      // (On a phone between Search and the map switch.)
      height: isMobile ? "2.9rem" : "4rem",
      width: isMobile ? "3.2rem" : "4rem",
      cursor: "pointer",
      fontSize: isMobile ? "1.25rem" : "1.5rem",
      borderRadius: isMobile ? "12px" : "14px",
      background: isAdvisorOpen
        ? "var(--oh-ui-glass-active, rgba(255,255,255,0.085))"
        : "var(--oh-ui-glass-pill, rgba(35,35,39,0.53))",
      borderColor: isAdvisorOpen ? "var(--oh-ui-glass-active-line, var(--oh-hud-border))" : "var(--oh-hud-border)",
      transition: `${dockStyle.transition}, background 0.15s ease`,
    }}
  >
    <AdvisorDockIcon />
  </button>
);

// The war room's button: a disc of red metal brushed in circles
// (brushedMetal.js), with crossed swords cut into it. It is on screen only
// while the player's troops are on a battlefield, and stands beside the
// launcher dock where Search otherwise is (Search moves over: hudDock.js). On
// a phone there is no room beside the dock, so it stands above it.
const WarRoomIcon = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {/* Cut into the metal: a pale lip under each stroke, the dark of the cut over it. */}
    <g stroke="rgba(255,214,214,0.5)" strokeWidth="2.1" transform="translate(0.45 0.6)">
      <path d="M5 4l12.5 12.5M16 19l3-3M18.2 17.8l2 2" />
      <path d="M19 4L6.5 16.5M8 19l-3-3M5.8 17.8l-2 2" />
    </g>
    <g stroke="rgba(34,4,6,0.88)" strokeWidth="2.1">
      <path d="M5 4l12.5 12.5M16 19l3-3M18.2 17.8l2 2" />
      <path d="M19 4L6.5 16.5M8 19l-3-3M5.8 17.8l-2 2" />
    </g>
  </svg>
);

// How far in from the corner it stands while the war room is open: clear of the frame's strips.
const WAR_ROOM_OPEN_INSET_REM = 1.1;
const WarRoomButton = ({ open, isMobile, onToggle }) => {
  const buttonSize = isMobile ? "3rem" : `${WAR_ROOM_BUTTON_REM}rem`;
  const dock = useDockGeometry(), clear = useClear();
  return (
  <button
    type="button"
    title="War room"
    aria-label="War room"
    aria-pressed={open}
    data-oh-war-room-button=""
    data-oh-over-map={open ? undefined : ""}
    onClick={onToggle}
    style={{
      ...baseStyle,
      // While the war room is open the dock it stood beside is out of sight, so
      // it goes to the corner of the screen, inside the frame round the map.
      left: `calc(${open ? `${WAR_ROOM_OPEN_INSET_REM}rem` : isMobile ? `${DOCK_LEFT_REM}rem` : clear ? "1.4rem" : dock.besideDockLeft} + ${SAFE_LEFT})`,
      bottom: `calc(${open ? WAR_ROOM_OPEN_INSET_REM : isMobile ? DOCK_BOTTOM_REM + DOCK_HEIGHT_REM + 0.35 : clear ? OVER_ALONG_REM : DOCK_BOTTOM_REM}rem + ${!open && clear ? "var(--oh-bars-up, 0px)" : "0px"} + ${SAFE_BOTTOM})`,
      height: buttonSize, width: buttonSize,
      borderRadius: "50%",
      cursor: "pointer",
      backdropFilter: "none",
      backgroundColor: "#a8181e",
      backgroundImage: `url(${brushedMetalUrl(160)})`,
      backgroundSize: "cover",
      border: "1px solid rgba(0,0,0,0.6)",
      boxShadow: open
        ? "0 0 0 2px rgba(255,255,255,0.85), 0 3px 12px rgba(0,0,0,0.55)"
        : "0 3px 12px rgba(0,0,0,0.55)",
      transition: "left 0.3s ease, bottom 0.3s ease, box-shadow 0.15s ease",
      // Under an open Actions, Projects or Diplomacy panel (9998), as the
      // advisor's button is: on a phone it stands where their foot is, over the
      // Submit button ("it covers the submit action button in the action tab",
      // a player, 2026-10-28). Over everything while the war room is open.
      zIndex: open ? 9999 : 9997,
    }}
  >
    <WarRoomIcon />
  </button>
  );
};

// The wrapper round the HUD's own controls: nothing of its own to lay out
// while they show, and all of them gone with it while the war room is open.
const HUD_IN_SIGHT = Object.freeze({ display: "contents" });
// (It stays as he left it, to be come down on: only out of sight.)
const MAP_UNDER_SPACE = Object.freeze({ display: "contents", visibility: "hidden" });
const HUD_OUT_OF_SIGHT = Object.freeze({ display: "none" });

// The country a game's own record names, or null while there is no record yet.
const selectPlayedCountry = (game) => (game ? String(game.country ?? "").trim() : null);
// Each time skip publishes game.json to the runtime store. Library entries
// are not refreshed for every turn, so Rich Presence follows this date.
const selectPlayedDate = (game) => (game ? String(game.gameDate || game.startDate || "") : null);
const selectPlayedStartDate = (game) => String(game?.startDate || "");

const Main = ({
  mapRef,
  isTerrainEnabled,
  setIsTerrainEnabled,
}) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  // Which workspace section the menu opens on; null is the quick menu. Set by
  // the AI setup prompt's Configure button, cleared whenever the menu closes.
  const [settingsInitialSection, setSettingsInitialSection] = useState(null);
  // The main menu's Settings are for every game; a game's ☰ adds its own.
  const [settingsScope, setSettingsScope] = useState("game");
  const [isCheatsOpen, setIsCheatsOpen] = useState(false);
  const [shouldLoadCheats, setShouldLoadCheats] = useState(false);
  // The tool the cheats open on ({ tool }): Dev mode's from its sign, and none from the menu.
  const [cheatsAt, setCheatsAt] = useState(null);
  const openCheats = (at = null) => { setCheatsAt(at); setShouldLoadCheats(true); setIsCheatsOpen(true); };
  const [isDebugConsoleOpen, setIsDebugConsoleOpen] = useState(false);
  const debugLauncher = useRef(null);
  const openDebugConsole = () => {
    debugLauncher.current = document.activeElement;
    setIsSettingsOpen(false);
    setIsDebugConsoleOpen(true);
  };
  const closeDebugConsole = () => {
    setIsDebugConsoleOpen(false);
    requestAnimationFrame(() => { if(debugLauncher.current?.isConnected)debugLauncher.current.focus({preventScroll:true}); });
  };
  const [isInteractiveOpen, setIsInteractiveOpen] = useState(false);
  const [loreCampaignId, setLoreCampaignId] = useState("");
  const [isAdvisorOpen, setIsAdvisorOpen] = useState(false);
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [isWarRoomOpen, setIsWarRoomOpen] = useState(false);
  const [shouldLoadWarRoom, setShouldLoadWarRoom] = useState(false);
  const [advisorWidth, setAdvisorWidth] = useState(() => readAdvisorWidth());
  // A starter message queued for the advisor's input box — set when something
  // OUTSIDE the advisor panel (the Actions panel's "Help brainstorm actions"
  // button) opens it wanting to prime the conversation, rather than opening it
  // blank. Consumed (cleared) once AdvisorPanel has placed it in its input.
  const [pendingAdvisorPrompt, setPendingAdvisorPrompt] = useState("");
  // The polity a map card's Stats button asked the Country drawer to show.
  // Consumed (cleared) once the drawer's Stats pane has taken it, so the flag
  // button still opens the drawer on the player's own country.
  const [pendingCountryTarget, setPendingCountryTarget] = useState("");
  // Stable, so the memoized StatsPane still skips this component's re-renders.
  const consumeCountryTarget = useCallback(() => setPendingCountryTarget(""), []);
  const [forceHost, setForceHost] = useState(null);
  const [activeBottomPanel, setActiveBottomPanel] = useState(null);
  // Which tab the Actions panel is asked to show (actions.jsx): Projects &
  // Operations is its second tab, which the advisor's board card opens. A new
  // object each time, so asking twice for the same tab still switches to it.
  const [actionsTab, setActionsTab] = useState(null);
  const [shouldLoadAdvisor, setShouldLoadAdvisor] = useState(false);
  const [shouldLoadEvening, setShouldLoadEvening] = useState(false);
  useEffect(() => {
    const load = () => setShouldLoadEvening(true);
    window.addEventListener(EVENING_ASKED, load);
    return () => window.removeEventListener(EVENING_ASKED, load);
  }, []);
  const [shouldLoadCountry, setShouldLoadCountry] = useState(false);
  const [isFullscreenEnabled, setIsFullscreenEnabled] = useState(false);
  const [showWebGLWarning, setShowWebGLWarning] = useState(false);

  const [aiSetup, setAiSetup] = useState(readAiSetup);
  const { activeGame, games, loaded, runtimeScenario } = useLibraryState();
  // The page starts on the main menu with no game loaded behind it, and this
  // UI is what draws that menu. Until the player opens a game
  // (runtime/gameEntry.js) the library's active game is only the one last
  // played: none of the game's own controls is mounted, and nothing here reads
  // it, reports it or runs anything for it.
  const gameEntered = useGameEntered();
  // Which country the open game is played as, from the game's own record: the
  // library's list has it as it stood when the list was last read, and it
  // changes in play (the Play As Country cheat first of all). Told to the
  // library, so everything that reads the list's entry, here and elsewhere,
  // names the country the game is really played as. Null until the record is
  // read; a game with no country says so with an empty name.
  const playedCountry = useRuntimeState("game", selectPlayedCountry);
  const flat = useFlatMap();
  // In his kind of game a country is on its card on the map and on the Power screen, and what the flag button opened is there.
  // (Where his Actions are on Plan and his Projects on Science: hudDock.js.)
  const joined = useRuntimeState("world", usesPhoneForChats), powered = joined && flat.can, clear = useClear();
  const playerActorEpoch=useRuntimeState("game",game=>game?.playerControl?.revision??0);
  const liveGameDate = useRuntimeState("game", selectPlayedDate);
  const liveGameStartDate = useRuntimeState("game", selectPlayedStartDate);
  useEffect(() => {
    if (gameEntered && activeGame?.id && playedCountry !== null) setOpenGameCountry(activeGame.id, playedCountry);
  }, [gameEntered, activeGame?.id, playedCountry]);
  // A game left while it was shared, opened alone: what is its other players'
  // waits for the session to be taken up again (runtime/seatsLeftBehind.js).
  useEffect(() => {
    if (!gameEntered || !activeGame?.id || inSharedGame()) return;
    holdSeatsLeftBehind().catch((error) => console.warn("[shared game] what the other players left could not be held:", error?.message || error));
  }, [gameEntered, activeGame?.id]);
  // The game menu names the campaign the way the library does. (Not before a
  // game is opened: looking the name up reads the game's world and the country
  // tiles.)
  const activeCountryName = useCountryDisplayName(activeGame?.country || "", { wait: !gameEntered });
  // No games -> nothing to simulate (the main menu covers the empty world). A
  // shared game's stand-in is no game of the list's, but is the one being run
  // (runtime/library.js hasNoGameToRun).
  const hasNoGames = hasNoGameToRun({ loaded, games, activeGame });

  // Starting a game with nothing to call the AI with: a prompt, once per game
  // per session, offering the AI settings. It goes away the moment a key is
  // typed into the settings, because every edit announces itself.
  const mainMenuOpen = useMainMenuOpen();
  // Whatever map he had, the next game he opens, this one too, is on its own (PoliticalMap/store.js). A game without one is as he left it.
  useEffect(() => { if (mainMenuOpen && flat.can) openOnFlat(); }, [mainMenuOpen, flat.can]);
  // The menu was closed to open the page's first game, and that game has not
  // landed yet (the library enters it when it has; a flow that fails opens the
  // menu again). There is no game to show under the closed menu, so the cover
  // is up from the press itself.
  const awaitingGame = !gameEntered && !mainMenuOpen;
  // And it does not stay up over nothing: should the game never land and the
  // menu never come back, the game the library holds is entered once the
  // cover's own ceiling has passed.
  useEffect(() => {
    if (!awaitingGame) return undefined;
    const timer = setTimeout(enterGame, LOADING_CEILING_MS);
    return () => clearTimeout(timer);
  }, [awaitingGame]);
  // The screen a game opens under, until the map has drawn it (this UI is
  // remounted per game, so it starts over with every game opened).
  const gameLoading = useGameLoading();
  // (`comingBack`: a game left in space opens there, and the cover stays till space has come up: the Earth's map never shows first.)
  const [comingBack, setComingBack] = useState(false), spaceIsUp = useSpaceOver();
  useEffect(() => { if (!comingBack) return undefined; if (spaceIsUp) { setComingBack(false); return undefined; } const enough = setTimeout(() => setComingBack(false), SPACE_COMES_MS); return () => clearTimeout(enough); }, [comingBack, spaceIsUp]);
  const showGameLoading = awaitingGame || comingBack || (gameLoading.active && Boolean(activeGame?.id));
  // What a freeze is told by in the log (runtime/freezeLog.js): only these words and the panels' own keys.
  useDoing(mainMenuOpen ? "the main menu" : flat.shown ? `the ${flat.globe ? "Globe" : flat.net ? "Net" : flat.ground ? "Atlas" : "Political map"}` : "the map"); useDoing(showGameLoading ? "loading a game" : "");
  useDoing(activeBottomPanel ? `window ${activeBottomPanel}` : ""); useDoing(isSettingsOpen ? "Settings" : ""); useDoing(isAdvisorOpen ? "the Advisor" : "");
  const [apiPromptAnsweredFor, setApiPromptAnsweredFor] = useState(() => {
    try { return sessionStorage.getItem("oh:api-setup-answered") || ""; } catch { return ""; }
  });
  // Asked for by name (setUpAi.jsx): from the Advisor's or the Timeline's red box, or from Settings, AI.
  const [setupAsked, setSetupAsked] = useState(false);
  const answerApiPrompt = () => {
    setSetupAsked(false);
    const id = String(activeGame?.id || "");
    setApiPromptAnsweredFor(id);
    try { sessionStorage.setItem("oh:api-setup-answered", id); } catch { /* the prompt just shows again next time */ }
  };
  // A guest in a shared game is asked too, in the words of that game's rules
  // (multiplayer/costRules.js ownAiUsesOf): its advisor, suggestions, generals
  // and Search are always its own AI's, and the host's settings may leave it
  // its letters, sheets and its turn to pay for a round. It used to be told it
  // played on the host's key, with nothing to set up.
  const sharedRole = useSyncExternalStore(subscribeSharedGameRole, sharedGameRole, sharedGameRole);
  const sharedRules = useSyncExternalStore(subscribeSharedGameRole, sharedGameSettings, sharedGameSettings);
  // Who plays what, for the corner button's Players (GameMenuDropdown.jsx);
  // empty in single player, where the button opens the game menu at once.
  const sharedSeats = useSyncExternalStore(subscribeSharedGameRole, sharedGameSeats, sharedGameSeats);
  const [isGameMenuDropOpen, setIsGameMenuDropOpen] = useState(false);
  const closeGameMenuDrop = useCallback(() => setIsGameMenuDropOpen(false), []);
  // What counts as set up is what this game asks of this device's AI. A guest's
  // is asked for what no Agent answers (its suggestions, Plan it, the generals,
  // Search, the sheets it opens, its turn to pay): a list of Agents alone was
  // counted ready, and the guest was never asked. Single player and the host
  // are as they were: the host cannot host on Agents alone (engineMain.js).
  const providerReady = sharedRole === "guest" ? aiSetup.gameCalls : aiSetup.ready;
  // (Playing without the AI needs none: runtime/aiSwitch.js.)
  const withoutAi = useAiOff();
  useEffect(() => {
    if (providerReady) setSetupAsked(false);
  }, [providerReady]);
  useEffect(() => {
    const ask = () => { setIsSettingsOpen(false); setSetupAsked(true); };
    window.addEventListener(SET_UP_AI_EVENT, ask);
    return () => window.removeEventListener(SET_UP_AI_EVENT, ask);
  }, []);
  const showApiPrompt = (setupAsked && !providerReady && !isSettingsOpen) || (loaded && Boolean(activeGame?.id) && !mainMenuOpen && !providerReady && !withoutAi
    && apiPromptAnsweredFor !== String(activeGame?.id) && !isSettingsOpen && !showGameLoading
    && (sharedRole !== "guest" || Boolean(sharedRules)));
  // The game master's tools are not offered in a shared game (see onOpenCheats
  // below): a panel already open when one begins closes, and so does its Force
  // Manager (the Forces panel, which only the Cheats panel opens: it edits and
  // places any unit by hand).
  useEffect(() => {
    if (!sharedRole) return;
    setIsCheatsOpen(false);
  }, [sharedRole]);
  // Administrative selections are scoped to the entered campaign, not its individual world writes.
  useEffect(() => { setIsCheatsOpen(false); }, [activeGame?.id, gameEntered, mainMenuOpen]);

  // Asked again while the warning is up. WebGL is refused for a moment while
  // the system's graphics process is being started again (a laptop changing
  // graphics card, a driver reset, a wake from sleep), and the one check made
  // at start left the warning on a game that could draw its map a second later.
  useEffect(() => {
    if (checkWebGL()) return undefined;
    setShowWebGLWarning(true);
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      if (checkWebGL()) {
        clearInterval(timer);
        // The map was created without a context: only a fresh page gives it one.
        window.location.reload();
      } else if (tries >= 20) clearInterval(timer);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  // Where the player was looking, in detailed mode only.
  //
  // One effect over every panel flag rather than a call inside each handler:
  // these panels are opened from a dozen places (the toolbar, the advisor's own
  // buttons, a keyboard shortcut), and a per-handler call would miss most of
  // them the day it was written. The timeline's own panels log themselves in
  // time.jsx, which owns them.
  useEffect(() => {
    const open = [
      activeBottomPanel && `bottom:${activeBottomPanel}`,
      isSettingsOpen && "settings",
      isCheatsOpen && "cheats",
      isAdvisorOpen && "advisor",
      isCountryOpen && "country",
      isCheatsOpen && Boolean(forceHost) && "forces",
    ].filter(Boolean);
    logDebugEvent("ui", `Open panels: ${open.length ? open.join(", ") : "(none)"}`, undefined, { verbose: true });
  }, [activeBottomPanel, isSettingsOpen, isCheatsOpen, isAdvisorOpen, isCountryOpen, forceHost]);

  // Idle diplomacy drip: each real-world minute the game is open (and has a
  // running game), there is a small chance a polity messages the player's
  // inbox unprompted. Everything that could break it is guarded inside
  // maybeSendIdleDiplomacy — it skips entirely while a time skip, game-master
  // command, or interactive event stage is in flight, never overlaps itself, and stays
  // silent on any failure. Hidden tabs don't roll the dice, and neither does a
  // window nobody has touched for ten minutes (runtime/playerActivity.js): each
  // attempt is a request, and a window left open while the player was away
  // spent them on notes nobody was there to read. Nothing is scheduled while
  // the player has "Countries write to me between time skips" off (Settings →
  // AI → AI requests); on, the background daily cap does not stop it
  // (AI/requestBudget.js UNCAPPED_BACKGROUND_TASKS).
  const idleDiplomacyOn = useMapSettingDefaultOn(MAP_SETTING_KEYS.idleDiplomacy);
  useEffect(() => {
    // The main menu owns Scenario Workshop / Map Editor as overlays while the
    // previously active campaign may still exist underneath. Idle diplomacy is
    // gameplay activity, not background app activity, so do not let a country
    // message the player while they are browsing/editing outside the campaign.
    // Nor for a game that has not been opened: the menu is closed for a moment
    // while the page's first game is on its way, and the active game is still
    // the one last played.
    if (hasNoGames || mainMenuOpen || !gameEntered) return undefined;
    // The player's switch is off: no pulse is scheduled.
    if (!idleDiplomacyOn) return undefined;
    const activity = createPlayerActivity();
    const listenerOptions = { capture: true, passive: true };
    for (const type of PLAYER_ACTIVITY_EVENTS) window.addEventListener(type, activity.note, listenerOptions);
    const iv = setInterval(() => {
      // A shared game's world is the host's to move (multiplayer/).
      if (document.visibilityState !== "visible" || inSharedGame()) return;
      if (!activity.isPresent()) return;
      import("../AI/gameplay.js")
        .then(({ maybeSendIdleDiplomacy }) => maybeSendIdleDiplomacy())
        .catch(() => {});
    }, 60000);
    return () => {
      clearInterval(iv);
      for (const type of PLAYER_ACTIVITY_EVENTS) window.removeEventListener(type, activity.note, listenerOptions);
    };
  }, [idleDiplomacyOn, hasNoGames, mainMenuOpen, gameEntered]);

  // Spy reports, on the same rhythm and with the same guards: a roll each
  // minute the tab is visible, at odds that work out to roughly one report
  // every twenty minutes per deployed agent. Agents also report with time
  // skips (agentReports.js: in the skip's own answer, never a request of their
  // own); this is what makes
  // them tick while the player is simply playing, and it is why there is no
  // Gather button — an agent is a trickle of intelligence, not a thing to farm.
  // Not in the main menu or the Workshop: each report is an AI request, spent
  // on a campaign the player has not entered.
  useEffect(() => {
    if (hasNoGames || mainMenuOpen || !gameEntered) return undefined;
    const iv = setInterval(() => {
      if (document.visibilityState !== "visible" || inSharedGame()) return;
      import("../AI/gameplay.js")
        .then(({ maybeGatherIntelligence }) => maybeGatherIntelligence())
        .catch(() => {});
    }, 60000);
    return () => clearInterval(iv);
  }, [hasNoGames, mainMenuOpen, gameEntered]);

  useEffect(() => {
    if (isAdvisorOpen) setShouldLoadAdvisor(true);
  }, [isAdvisorOpen]);
  // The Advisor panel plays scenes, so it is loaded for one that is asked for elsewhere (sceneOpen.js) and for one a
  // save was left in the middle of, whether or not the panel itself has been opened.
  const midScene = useRuntimeState("world", selectMidScene);
  useEffect(() => {
    if (midScene && gameEntered && !mainMenuOpen) setShouldLoadAdvisor(true);
  }, [midScene, gameEntered, mainMenuOpen]);
  useEffect(() => {
    const load = () => setShouldLoadAdvisor(true);
    window.addEventListener(SCENE_ASKED, load);
    return () => window.removeEventListener(SCENE_ASKED, load);
  }, []);

  useEffect(() => {
    if (isCountryOpen) setShouldLoadCountry(true);
  }, [isCountryOpen]);

  // The report header names the top of the Fallback list from the moment the
  // game loads; every later change to the list keeps it in step.
  useEffect(() => {
    syncAiDebugContext();
    const refresh = () => setAiSetup(readAiSetup());
    window.addEventListener("ai:fallback-changed", refresh);
    return () => window.removeEventListener("ai:fallback-changed", refresh);
  }, []);

  const toggleFullscreen = (shouldBeFull) => {
    // Mobile Safari (iOS/iPad) exposes the Fullscreen API webkit-prefixed, and
    // iPhone Safari doesn't support element fullscreen at all — so probe for the
    // right methods and never call an undefined one (which threw before, so the
    // button silently failed on mobile).
    const el = document.documentElement;
    const fsElement = document.fullscreenElement || document.webkitFullscreenElement;
    const request = el.requestFullscreen || el.webkitRequestFullscreen;
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    try {
      if (shouldBeFull) {
        if (!fsElement && request) {
          const result = request.call(el);
          if (result && typeof result.catch === "function") {
            result.catch((error) => console.error("Error with fullscreen", error));
          }
        }
      } else if (fsElement && exit) {
        exit.call(document);
      }
    } catch (error) {
      console.error("Error with fullscreen", error);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () =>
      setIsFullscreenEnabled(!!(document.fullscreenElement || document.webkitFullscreenElement));
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
    };
  }, []);

  const openAdvisor = useCallback((seedPrompt) => {
    setIsCountryOpen(false);
    setIsAdvisorOpen(true);
    if (typeof seedPrompt === "string" && seedPrompt) setPendingAdvisorPrompt(seedPrompt);
  }, []);
  // A new game's start form waits in the Advisor: it opens on it.
  const startForm = useStartFormWaiting({ game: gameEntered ? String(activeGame?.id || "") : "", begun: Boolean(liveGameDate) && liveGameDate !== liveGameStartDate, shared: Boolean(sharedRole), open: openAdvisor });
  // (Until it is sent on the first day, nothing is said of what he has to live on: main/.)
  const begins = startForm.waiting && liveGameDate === liveGameStartDate;
  // A scenario's quick command pressed in a panel (runtime/quickCommands.js): the Advisor opens with its words.
  useEffect(() => {
    const onPrompt = (event) => openAdvisor(String(event?.detail?.text || ""));
    window.addEventListener(ADVISOR_PROMPT_EVENT, onPrompt);
    return () => window.removeEventListener(ADVISOR_PROMPT_EVENT, onPrompt);
  }, [openAdvisor]);

  // The drawer's width and the offset of the HUD beside it both read one CSS
  // variable, so they are always laid out from the same number in the same
  // frame. React state holds the width at rest; a drag writes the variable
  // directly and commits to state when it ends, so no pointermove re-renders
  // the game UI.
  useLayoutEffect(() => {
    document.documentElement.style.setProperty(ADVISOR_WIDTH_VAR, `${advisorWidth}px`);
  }, [advisorWidth]);

  // The width the current drag has reached, committed when it ends.
  const draggedAdvisorWidthRef = useRef(null);

  // Called on every pointermove while the user drags the advisor's edge.
  const handleAdvisorResize = useCallback((px) => {
    const w = clampAdvisorWidth(px, joined);
    draggedAdvisorWidthRef.current = w;
    document.documentElement.style.setProperty(ADVISOR_WIDTH_VAR, `${w}px`);
    noteRightDrawer(w);
  }, [joined]);

  // Committed and saved once, when the drag ends. The variable already holds
  // it, so nothing moves on release.
  const handleAdvisorResizeEnd = useCallback(() => {
    const w = draggedAdvisorWidthRef.current;
    draggedAdvisorWidthRef.current = null;
    if (w === null) return;
    setAdvisorWidth(w);
    try { localStorage.setItem("oh-advisor-width", String(Math.round(w / sized(1)))); } catch { /* ignore */ }
  }, []);

  // Keep the saved width valid if the window shrinks below it.
  useEffect(() => {
    // (From the width he gave it, so that it has it again when the window is as wide as it was.)
    const onResize = () => setAdvisorWidth(readAdvisorWidth(joined));
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [joined]);

  const advisorCssWidth = `var(${ADVISOR_WIDTH_VAR}, ${advisorWidth}px)`;
  // Where the HUD beside the drawer (date widget, flag, advisor button) sits.
  // It is always placed at the drawer's edge, and pushed back to the screen
  // edge while the drawer is shut by the same transform the drawer uses: the
  // same distance (the drawer's width), duration and easing, started in the
  // same frame and run by the compositor, so opening and closing move them as
  // one. A drag changes only the width, which `right` follows with no
  // transition at all. (Easing `right` instead made the HUD cover less
  // distance than the drawer in the same time, on the busy main thread.)
  //
  // Not on a phone. There the advisor is the whole screen (advisor.jsx), so
  // nothing rides beside it and the HUD stays at the edge. A phone-wide drawer
  // used to carry the advisor button off the left of the screen, leaving the
  // drawer's own ✕ as the only way back.
  const isMobile = useIsMobile();
  // (Either way it keeps clear of a notch or rounded corner on the right, like
  // the drawer; the inset is 0 on a desktop.)
  // (As a window of its own the Advisor takes no room from the rest: advisorPlace.js.)
  const advisorOff = useAdvisorPlace().off && !isMobile;
  const rightDrawerOpen = (isAdvisorOpen && !advisorOff) || isCountryOpen || isWarRoomOpen;
  useLayoutEffect(() => {
    noteRightDrawer(rightDrawerOpen && !isMobile ? advisorWidth : 0);
    return () => noteRightDrawer(0);
  }, [rightDrawerOpen, isMobile, advisorWidth]);
  // The diplomacy toasts (chat.jsx) sit left of the open drawer rather than
  // over the reply the player is reading in it; following the width variable
  // keeps them there through a drag. Not on a phone, where the drawer is the
  // whole screen.
  //
  // The same value serves the fixed workspaces that need to coexist with the
  // drawer (the diplomacy workspace in chat.jsx). It points at
  // --oh-advisor-width rather than copying pixels, so dragging the
  // Advisor/Country edge updates consumers in the same frame without a React
  // render.
  const rightDrawerSafeOffset = rightDrawerOpen && !isMobile
    ? `var(${ADVISOR_WIDTH_VAR}, ${advisorWidth}px)`
    : "0px";
  useLayoutEffect(() => {
    document.documentElement.style.setProperty(RIGHT_DRAWER_SAFE_OFFSET_VAR, rightDrawerSafeOffset);
    return () => document.documentElement.style.removeProperty(RIGHT_DRAWER_SAFE_OFFSET_VAR);
  }, [rightDrawerSafeOffset]);
  // The country badge opens the drawer; on a phone, where the badge is hidden,
  // the country name in the date widget does.
  const toggleCountry = () => {
    setIsWarRoomOpen(false);
    setIsAdvisorOpen(false);
    if (powered) { openCharacterTab("overview"); return; }
    setIsCountryOpen((open) => !open);
  };
  // The war room's button is there while the player's troops are on a
  // battlefield where a war is being fought or is frozen by a ceasefire, or
  // are built up on a border in peace (warRoomData.js), and fronts are
  // switched on for this game.
  useActiveFeatures();
  // Nobody is playing a game that has not been opened: no country, so no war.
  const playerCountry = gameEntered ? activeGame?.country || "" : "";
  const warFronts = useRuntimeState("world", (world) => playerFrontsKey(world?.battlefields, playerCountry, world?.wars), playerCountry);
  const hasFronts = Boolean(warFronts) && activeWars().battlefields;
  // (Forces built up in peace are no war: the music does not go to war for them.)
  const atWar = hasFronts && fightingIn(warFronts);
  // For the music, at war is wider than the war room's button: the player's
  // country on a side of a war being fought (the war ledger), whether or not
  // there is a battlefield for it or fronts are switched on.
  const inWar = useRuntimeState("world", (world) => playerAtWar(world?.wars, playerCountry), playerCountry);
  // The music plays the open game's scenario's own tracks where the scenario
  // names any (runtime/scenarioMusic.js). Told again only when the record
  // itself changes, since the library hands out a new object on every refresh;
  // and told before the scene below, so a game opening starts on the right
  // music rather than changing to it. No game is open before one is entered:
  // the game last played has no say in the music, and nothing of its
  // scenario's is asked of the hub.
  const scenarioMusicKey = JSON.stringify((gameEntered && activeGame?.id && runtimeScenario?.music) || null);
  useEffect(() => { followScenarioMusic(JSON.parse(scenarioMusicKey)); }, [scenarioMusicKey]);
  // The scenario's own text in the player's language, from the pack it ships
  // (runtime/useScenarioLanguagePack.js), when it has one for that language.
  useScenarioLanguagePack(activeGame?.id ? runtimeScenario : null);
  // And it follows where the player is (runtime/ambientMusic.js): the menu, a
  // game opening under its cover, the game, the game with the player at war,
  // and the war room or a battlefield being shown, which the war room's own
  // store knows.
  const battlefieldShown = useWarRoom((room) => room.open || Boolean(room.battlefield));
  // The game open behind the menu opens again at once: no build-up for it.
  // Another game being opened from this screen gets its build.
  const reopening = reopensDrawnGame(activeGame?.id, gameLoading.opening);
  useEffect(() => {
    if (gameEntered && activeGame?.id && !showGameLoading) noteGameDrawn(activeGame.id);
  }, [gameEntered, activeGame?.id, showGameLoading]);
  // "A switch then says which map the game opens on: the Earth or the galaxy" (docs/integration/space-age/plan.md, 5): the galaxy is the map of space
  // from the furthest off, over the Earth's own. (Once the game is on show, and each time it is opened.)
  const opensOut = gameEntered && !mainMenuOpen && gameLoading.phase !== "world" && flat.can ? String(activeGame?.id || "") : "";
  // (Where he was up there, or looked at space, that is where a game opens; once each time he goes into it.)
  const openedOut = useRef(""), entersAnew = !gameEntered || showGameLoading;
  useEffect(() => { if (entersAnew) openedOut.current = ""; }, [entersAnew]);
  // (Which map of the Earth he had is kept as well, for each game.)
  const view = flat.net ? "net" : flat.globe ? "globe" : flat.ground ? "world" : "";
  useEffect(() => { if (opensOut && openedOut.current === opensOut) keepFor(opensOut, { view }); }, [opensOut, view]);
  useEffect(() => {
    if (!opensOut || openedOut.current === opensOut) return; openedOut.current = opensOut;
    const was = whereHeWas(getRuntimeValue("world"), String(getRuntimeValue("game")?.gameDate ?? "").slice(0, 10), keptFor(opensOut));
    const { view: had } = keptFor(opensOut); if (had) setMapSettingValue(MAP_SETTING_KEYS.mapMode, had);
    if (was) { setComingBack(true); openSpace(was); } else if (loadDiplomaticMapStateForGame(opensOut).opens === "galaxy") openSpace({ level: 4 });
  }, [opensOut]);
  useEffect(() => onAskSettings(() => { setSettingsScope("app"); setSettingsInitialSection("general"); setIsSettingsOpen(true); }), []);
  // The war room is there for troops built up on a border in peace too: open
  // then, it is no war, and its music is the game's ("if you have deployed
  // troops but no conflicts there should be no war music", the owner,
  // 2026-11-13).
  const spaceShown = useSpaceShown();
  const musicScene = musicSceneOf({ inMenu: mainMenuOpen || hasNoGames, loading: showGameLoading && !reopening, atWar: atWar || inWar, war: battlefieldShown && (atWar || inWar), space: spaceShown });
  useEffect(() => { setMusicScene(musicScene); }, [musicScene]);
  const closeWarRoomPanel = useCallback(() => setIsWarRoomOpen(false), []);
  const toggleWarRoom = () => {
    setShouldLoadWarRoom(true);
    setIsAdvisorOpen(false);
    setIsCountryOpen(false);
    setIsWarRoomOpen((open) => !open);
  };
  const advisorDockStyle = useMemo(() => (isMobile
    ? { right: `calc(0.5rem + ${SAFE_RIGHT})`, transform: "none", transition: `transform ${ADVISOR_SLIDE}` }
    : {
      right: `calc(${advisorCssWidth} + 0.5rem + ${SAFE_RIGHT})`,
      transform: rightDrawerOpen ? "none" : `translateX(${advisorCssWidth})`,
      transition: `transform ${ADVISOR_SLIDE}`,
    }), [advisorCssWidth, rightDrawerOpen, isMobile]);
  const toggleBottomPanel = useCallback((panelName) => {
    setActiveBottomPanel((currentPanel) => (
      currentPanel === panelName ? null : panelName
    ));
  }, []);

  // While the Events panel is open the map shows every troop of a battlefield
  // from far off, as the war room does (Map/troopDetail.js): what happened is
  // read in the panel, and where it happened is looked for on the map.
  const spaceOver = useSpaceOver();
  // i18n-ignore: Help › Report a Bug, with what the team needs to know filled in, in English (runtime/bugReport.js).
  const reportBugUrl = useBugReport({ open: isSettingsOpen, scenario: runtimeScenario?.name || "", date: liveGameDate || activeGame?.currentDate || "", panel: activeBottomPanel,
    drawer: isAdvisorOpen ? "Advisor" : isCountryOpen ? "Country" : isCheatsOpen ? "Cheats" : "", space: spaceOver });
  const eventsOpen = activeBottomPanel === "history";
  useEffect(() => {
    showEveryTroop("events", eventsOpen);
    return () => showEveryTroop("events", false);
  }, [eventsOpen]);

  // On a phone, Back closes the panel on top instead of leaving the game
  // (runtime/backToClose.js; with a mouse nothing changes).
  useBackToClose(Boolean(activeBottomPanel), () => setActiveBottomPanel(null));
  useBackToClose(isAdvisorOpen, () => setIsAdvisorOpen(false));
  useBackToClose(isCountryOpen, () => setIsCountryOpen(false));
  useBackToClose(isWarRoomOpen, () => setIsWarRoomOpen(false));
  useBackToClose(isCheatsOpen, () => setIsCheatsOpen(false));
  useBackToClose(isDebugConsoleOpen, closeDebugConsole);
  useBackToClose(isInteractiveOpen, () => setIsInteractiveOpen(false));
  useBackToClose(Boolean(loreCampaignId), () => setLoreCampaignId(""));
  useBackToClose(isSettingsOpen, () => {
    setSettingsInitialSection(null);
    setIsSettingsOpen(false);
  });

  // On a phone a map card and a bottom panel take turns (runtime/mobileUi.js):
  // both sit at the bottom of the screen, and a card opened by a tap on the
  // strip of map above an open panel came up underneath it, unseen. A panel
  // opening also puts away the screen-sized sheets (the advisor, the country
  // drawer, a country's panel): a diplomacy toast, which shows above them,
  // opens the chat, and
  // the chat came up underneath them.
  useEffect(() => {
    if (!isMobile || !activeBottomPanel) return undefined;
    dismissRegionPopup();
    dismissUnitPopup();
    dismissFeaturePopup();
    openCountryPanel(null);
    setIsAdvisorOpen(false);
    setIsCountryOpen(false);
    const onCardOpened = () => setActiveBottomPanel(null);
    window.addEventListener(MAP_CARD_OPENED, onCardOpened);
    return () => window.removeEventListener(MAP_CARD_OPENED, onCardOpened);
  }, [isMobile, activeBottomPanel]);

  useEffect(()=>{
    const openFinance=()=>{
      if(!gameEntered||mainMenuOpen||sharedRole||!activeGame?.id||!playedCountry)return;
      setActionsTab({tab:"projects",finance:true,campaignId:activeGame.id,country:playedCountry,actorEpoch:playerActorEpoch});
      if(joined)openScience("projects");else setActiveBottomPanel("actions");
    };
    window.addEventListener("oh:open-government-finances",openFinance);
    return ()=>window.removeEventListener("oh:open-government-finances",openFinance);
  },[gameEntered,mainMenuOpen,sharedRole,activeGame?.id,playedCountry,playerActorEpoch,joined]);

  useEffect(() => {
    const openCountryStats = (event) => {
      const country = String(event?.detail?.country || "").trim();
      if (!country) return;
      if (powered) { openPower({ place: country, tab: "country" }); return; }
      setIsAdvisorOpen(false);
      setPendingCountryTarget(country);
      setIsCountryOpen(true);
    };
    window.addEventListener(OPEN_COUNTRY_STATS_EVENT, openCountryStats);
    return () => window.removeEventListener(OPEN_COUNTRY_STATS_EVENT, openCountryStats);
  }, [powered]);

  // His character screen or his circle, opened from the map: a click on him or on a thing or person of his there
  // (Map/LifeLayers.jsx). Opened, never closed: a second click leaves it open.
  useEffect(() => {
    const openPanel = (event) => {
      const panel = String(event?.detail?.panel || "");
      // An identity's own chat, from his Identities tab (phoneOpen.js openIdentityChat).
      if (panel === "advisor") {
        setIsCountryOpen(false);
        setIsAdvisorOpen(true);
        return;
      }
      // (The map is under them all: window/openSpot.js. On a phone the drawers are over the whole of it too.)
      if (panel === "map") { setActiveBottomPanel(null); if (isMobile) { setIsAdvisorOpen(false); setIsCountryOpen(false); } return; }
      if (!["you", "people", "business", "plan", "power", "science"].includes(panel)) return;
      setActiveBottomPanel(panel);
    };
    window.addEventListener("oh:open-panel", openPanel);
    return () => window.removeEventListener("oh:open-panel", openPanel);
  }, [isMobile]);
  // The scene maker is got ready while he plays, so that it opens sooner (makerReady.js).
  const makerWanted = gameEntered && !mainMenuOpen && !hasNoGames;
  useEffect(() => (makerWanted ? keepMakerReady() : undefined), [makerWanted]);
  const closeCountry = useCallback(() => setIsCountryOpen(false), []);
  const toggleAdvisor = useCallback(() => { setIsWarRoomOpen(false); setIsCountryOpen(false); setIsAdvisorOpen((open) => !open); }, []);
  // What he opens or shuts himself begins his way back afresh (window/trail.js).
  useEffect(() => { panelIs(activeBottomPanel); }, [activeBottomPanel]);

  // An interactive event opens from the card of the event a time skip offered,
  // and from the time panel's note while one is offered or in progress (time.jsx
  // dispatches this).
  useEffect(() => {
    const openInteractive = () => setIsInteractiveOpen(true);
    window.addEventListener("oh:open-interactive-event", openInteractive);
    return () => window.removeEventListener("oh:open-interactive-event", openInteractive);
  }, []);

  // While the war room is open it is the whole of the screen's business: every
  // other control is put out of sight, the bar across the top with the game's
  // name and the way out of it, the date, the launchers, Search, the forces,
  // the country badge, the advisor and the menu. Out of sight, not unmounted:
  // the date widget goes on running the game. They come back when it is shut.
  const warRoomShown = isWarRoomOpen && !mainMenuOpen && !hasNoGames;
  const hudStyle = warRoomShown ? HUD_OUT_OF_SIGHT : HUD_IN_SIGHT;

  const openMenu = () => {
    // A shared game: the drop-down, with the game menu as its first item.
    if (gameMenuItems({ seats: sharedSeats }).length) {
      setIsGameMenuDropOpen((open) => !open);
      return;
    }
    setSettingsScope("game");
    setSettingsInitialSection(null);
    setIsSettingsOpen(!isSettingsOpen);
  };
  const devSign = activeGame?.id && gameEntered && !sharedRole ? <DevModeSign onOpen={() => openCheats({ tool: "dev-mode" })} /> : null;
  useClearPage(clear && gameEntered && !mainMenuOpen);

  return (
    <>
      {showWebGLWarning && <WebGLWarningPopup />}
      {gameEntered && flat.can && <PageGuard name="What the map knows"><Suspense fallback={null}><LazyMapRecords /></Suspense></PageGuard>}
      {gameEntered && flat.shown && (
        <PageGuard name="The map" behind={<FlatMapComing />}><Suspense fallback={<FlatMapComing />}>
          {flat.failed ? <MapFileMissing /> : !flat.shapes ? <FlatMapComing /> : <div style={spaceOver ? MAP_UNDER_SPACE : hudStyle}><LazyPoliticalMap key={activeGame?.id} game={String(activeGame?.id || "")} shapes={flat.shapes} net={flat.net} covered={isMobile && Boolean(activeBottomPanel || isAdvisorOpen || isCountryOpen)} drawer={rightDrawerOpen && !isMobile ? advisorWidth : 0} events={eventsOpen && !isMobile} /></div>}
        </Suspense></PageGuard>
      )}
      {gameEntered && <div style={hudStyle}><SpaceHost drawer={rightDrawerOpen && !isMobile ? advisorWidth : 0} events={eventsOpen && !isMobile} page={activeBottomPanel} onPage={toggleBottomPanel} /></div>}
      <div data-oh-hud="" style={hudStyle}>
        <LibraryTopBar settingsOpen={isSettingsOpen} onOpenSettings={() => {
          setSettingsScope("app");
          setSettingsInitialSection("general");
          setIsSettingsOpen(true);
        }} debugOpen={isDebugConsoleOpen} onOpenDebugConsole={openDebugConsole}
          sign={devSign} />
        {/* The game's own controls, and with them everything they run (the
            date widget runs the game), are mounted when a game is opened and
            not before: at startup the menu above is all there is. */}
        {gameEntered && !mainMenuOpen && !sharedRole && <OldGame flat={flat} />}
        {gameEntered && !flat.shown && !activeBottomPanel && <MapBack />}
        {gameEntered && (
          <>
            <PageGuard name="The clock"><DateWidget
              activePanel={activeBottomPanel}
              mapRef={mapRef}
              onSetPanel={setActiveBottomPanel}
              onTogglePanel={toggleBottomPanel}
              dockStyle={advisorDockStyle}
              topOffset={TOP_BAR_OFFSET}
              onToggleCountry={toggleCountry}
              countryOpen={isCountryOpen}
              clear={clear}
              lead={clear ? <MoneyLine begun={!begins} /> : null}
            /></PageGuard>
            <PageGuard name="The pages" again={activeBottomPanel}><Toolbar
              clear={clear}
              onOpenAdvisor={openAdvisor}
              advisorOpen={isAdvisorOpen}
              onToggleAdvisor={toggleAdvisor}
              advisorWaits={startForm.waiting}
              activePanel={activeBottomPanel}
              onTogglePanel={toggleBottomPanel}
              onSetPanel={setActiveBottomPanel}
              mapRef={mapRef}
              actionsTab={actionsTab}
            /></PageGuard>
            <SpaceSaid />
            {clear && !mainMenuOpen && <MainScreen activePanel={activeBottomPanel} onTogglePanel={toggleBottomPanel} advisorOpen={isAdvisorOpen} onToggleAdvisor={toggleAdvisor} onAdvisor={openAdvisor} advisorWaits={startForm.waiting} onSettings={openMenu} settingsOpen={isSettingsOpen} sign={devSign} begins={begins} />}
            {joined && !isMobile && !(isAdvisorOpen && advisorOff) && (isAdvisorOpen || (!clear && !rightDrawerOpen)) && <button type="button" className="oh-advisor-tab" style={advisorDockStyle} aria-expanded={isAdvisorOpen} aria-label={isAdvisorOpen ? "Fold the Advisor away" : "Open the Advisor"} title={isAdvisorOpen ? "Fold away" : "Open"} onClick={toggleAdvisor}><span aria-hidden="true">{isAdvisorOpen ? "›" : "‹"}</span>{!isAdvisorOpen && <b>Advisor</b>}</button>}
            <PageGuard name="Map views"><MapModeSelector dockStyle={advisorDockStyle} drawerWidth={rightDrawerOpen ? advisorWidth : 0} besideWarRoom={hasFronts} clear={clear} /></PageGuard>
            {!powered && <Other
              dockStyle={advisorDockStyle}
              active={isCountryOpen}
              onToggle={toggleCountry}
            />}
            <PageGuard name="Search"><Search mapRef={mapRef} besideWarRoom={hasFronts} panel={activeBottomPanel || (isAdvisorOpen ? "advisor" : "")} clear={clear} /></PageGuard>
            <ForcesPanel
              key={activeGame?.id}
              mapRef={mapRef}
              topOffset={TOP_BAR_OFFSET}
              open={isCheatsOpen && Boolean(forceHost) && !sharedRole && !mainMenuOpen}
              embeddedHost={forceHost}
            />
            {/* (Played as one person, it is on the bar: chat.jsx Toolbar.) */}
            {!joined && <AdvisorButton
              isAdvisorOpen={isAdvisorOpen}
              isMobile={isMobile}
              dockStyle={advisorDockStyle}
              onToggle={toggleAdvisor}
            />}
          </>
        )}
      </div>
      {(hasFronts || isWarRoomOpen) && (
        <WarRoomButton open={warRoomShown} isMobile={isMobile} onToggle={toggleWarRoom} />
      )}
      <Page name="After-action reports">
        <LazyAfterActionReports />
      </Page>
      <Page name="War room" again={warRoomShown} onClose={closeWarRoomPanel}>
        {shouldLoadWarRoom && (
          <LazyWarRoomPanel
            open={warRoomShown}
            onClose={closeWarRoomPanel}
            width={advisorCssWidth}
            onResize={handleAdvisorResize}
            onResizeEnd={handleAdvisorResizeEnd}
          />
        )}
      </Page>
      <Page name="Your evening">{shouldLoadEvening && gameEntered && !mainMenuOpen && <LazyEveningHost key={playerActorEpoch} />}</Page>
      <Page name="Advisor" again={isAdvisorOpen} onClose={() => setIsAdvisorOpen(false)}>
        {shouldLoadAdvisor && (
          <LazyAdvisorPanel
            key={playerActorEpoch}
            isAdvisorOpen={isAdvisorOpen}
            mapRef={mapRef}
            onClose={() => setIsAdvisorOpen(false)}
            width={advisorCssWidth}
            onResize={handleAdvisorResize}
            onResizeEnd={handleAdvisorResizeEnd}
            // A phone's advisor covers the screen, so it steps aside for the
            // panel it opens.
            onOpenActions={() => { setActionsTab({ tab: "actions" }); if (joined) openPlan("actions"); else setActiveBottomPanel("actions"); if (isMobile) setIsAdvisorOpen(false); }}
            onOpenProjects={() => { setActionsTab({ tab: "projects" }); if (joined) openScience("projects"); else setActiveBottomPanel("actions"); if (isMobile) setIsAdvisorOpen(false); }}
            requestedPrompt={pendingAdvisorPrompt}
            onConsumeRequest={() => setPendingAdvisorPrompt("")}
            onFormSent={startForm.sent}
          />
        )}
      </Page>
      <Page name="Country" again={isCountryOpen} onClose={closeCountry}>
        {shouldLoadCountry && (
          <LazyCountryPanel
            open={isCountryOpen}
            onClose={closeCountry}
            requestedTarget={pendingCountryTarget}
            onConsumeTarget={consumeCountryTarget}
            width={advisorCssWidth}
            onResize={handleAdvisorResize}
            onResizeEnd={handleAdvisorResizeEnd}
            mapRef={mapRef}
          />
        )}
      </Page>
      <Page name="Cheats" again={isCheatsOpen} onClose={() => setIsCheatsOpen(false)}>
        <Presence open={isCheatsOpen}>
          <LazyCheatsPanel key={activeGame?.id} open={isCheatsOpen && gameEntered && !sharedRole && !mainMenuOpen} onClose={() => setIsCheatsOpen(false)} onForceHost={setForceHost} startAt={cheatsAt} />
        </Presence>
      </Page>
      <Page name="AI debug console" again={isDebugConsoleOpen} onClose={closeDebugConsole}>
        <Presence open={isDebugConsoleOpen}>
          <LazyDebugConsole open={isDebugConsoleOpen} onClose={closeDebugConsole} allowWorldExport={gameEntered&&!mainMenuOpen&&!hasNoGames} />
        </Presence>
      </Page>
      <Page name="Interactive event" again={isInteractiveOpen} onClose={() => setIsInteractiveOpen(false)}>
        <Presence open={isInteractiveOpen}>
          <LazyInteractivePanel
            open={isInteractiveOpen}
            onClose={() => setIsInteractiveOpen(false)}
            onOpenTimeline={() => { setIsInteractiveOpen(false); setActiveBottomPanel("history"); }}
          />
        </Presence>
      </Page>
      <Page name="Campaign lore" again={loreCampaignId} onClose={() => setLoreCampaignId("")}>
        {loreCampaignId && loreCampaignId === activeGame?.id && !sharedRole && gameEntered && !mainMenuOpen && <LazyCampaignLorePanel key={loreCampaignId} campaignId={loreCampaignId} gameName={activeGame?.name || ""} scenarioName={runtimeScenario?.name || ""} countryName={activeCountryName || activeGame?.country || ""} currentDate={liveGameDate || activeGame?.currentDate || ""} startDate={liveGameStartDate} onClose={() => setLoreCampaignId("")} />}
      </Page>
      <GenerationRatingToast />
      <Presence open={showGameLoading} leaveMs={450}>
        <GameLoadingScreen
          gameName={activeGame?.name || ""}
          scenarioName={runtimeScenario?.name || ""}
          countryName={activeCountryName || activeGame?.country || ""}
          // The game's own cover when it uploaded one, else its scenario's
          // (the server already folds the two into the game's coverImageUrl).
          coverUrl={activeGame?.coverImageUrl || runtimeScenario?.coverImageUrl || ""}          phase={comingBack ? "space" : gameLoading.phase}
        />
      </Presence>
      <Presence open={showApiPrompt}>
        <ApiSetupPrompt
          providerLabel={getProviderMeta(aiSetup.provider)?.label || "the selected provider"}
          missing={describeProviderSetupNeed(aiSetup.provider)}
          lead={sharedRole === "guest" && sharedRules ? ownAiUsesOf(sharedRules) : ""}
          note={sharedRole === "guest" && sharedRules && aiSetup.agent ? OWN_AGENT_LINE : ""}
          onDismiss={answerApiPrompt}
          onConfigure={() => {
            answerApiPrompt();
            setSettingsScope(mainMenuOpen ? "app" : "game");
            setSettingsInitialSection("ai");
            setIsSettingsOpen(true);
          }}
          overMenu={mainMenuOpen}
          onWithoutAi={sharedRole ? null : () => { setSetupAsked(false); playWithoutAi(true); }}
        />
      </Presence>
      <SettingsButton
        topOffset={TOP_BAR_OFFSET}
        hidden={isSettingsOpen || warRoomShown}
        expanded={gameMenuItems({ seats: sharedSeats }).length ? isGameMenuDropOpen : undefined}
        onToggle={openMenu}
      />
      <GameMenuDropdown
        open={isGameMenuDropOpen && !isSettingsOpen && !warRoomShown}
        seats={sharedSeats}
        top={`calc(${TOP_BAR_OFFSET} + ${isMobile ? "3.2rem" : "2.85rem"} + 0.35rem)`}
        onClose={closeGameMenuDrop}
        onOpenGameMenu={() => {
          setSettingsScope("game");
          setSettingsInitialSection(null);
          setIsSettingsOpen(true);
        }}
      />
      <Presence open={isSettingsOpen} leaveMs={260}>
        <PageGuard name="Settings" onClose={() => setIsSettingsOpen(false)}><SettingsMenu
          discordUrl={DISCORD_URL}
          redditUrl={REDDIT_URL}
          githubUrl={GITHUB_URL}
          reportBugUrl={reportBugUrl}
          context={{
            gameName: activeGame?.name || "",
            scenarioName: runtimeScenario?.name || "",
            countryName: activeCountryName || activeGame?.country || "",
            // (As it is now: the library's own entry is not refreshed every turn, and stayed a skip behind. The plain date: Settings puts it in words.)
            date: liveGameDate || activeGame?.currentDate || "",
          }}
          initialSection={settingsInitialSection}
          scope={settingsScope}
          onClose={() => {
            setSettingsInitialSection(null);
            setIsSettingsOpen(false);
          }}
          onOpenGameManagement={() => openLibraryTab("games")}
          onOpenCampaignLore={!sharedRole && gameEntered && !mainMenuOpen && activeGame?.id ? () => setLoreCampaignId(activeGame.id) : undefined}
          onOpenEvents={() => setActiveBottomPanel("history")}
          // The game master's tools write the game itself, which in a shared
          // game is the host's engine's alone: they are not offered there.
          onOpenCheats={sharedRole ? undefined : () => {
            openCheats();
            setIsSettingsOpen(false);
          }}
          onOpenDebugConsole={openDebugConsole}
          topOffset={TOP_BAR_OFFSET}
          isFullscreenEnabled={isFullscreenEnabled}
          isTerrainEnabled={isTerrainEnabled}
          onToggleFullscreen={() => {
            const newState = !isFullscreenEnabled;
            setIsFullscreenEnabled(newState);
            toggleFullscreen(newState);
            logSettingChange("Fullscreen", newState);
          }}
          onToggleTerrain={() => {
            setIsTerrainEnabled(!isTerrainEnabled);
            logSettingChange("3D Terrain", !isTerrainEnabled);
          }}
        /></PageGuard>
      </Presence>
      {/* Same place on screen: the lasting borders note goes first so a
          passing fallback-switch notice draws over it, not under it. */}
      <BordersFallbackNotice />
      <PromptLimitNotice />
      <FallbackSwitchNotice />
      <AgentWaitingNotice />
    </>
  );
};

export default Main;
