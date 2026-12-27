/*! Open Historia — Map Mode Selector & Legend © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { memo, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { MAP_SETTING_KEYS, setMapSettingValue, useMapSettingValue } from "../../runtime/mapSettings.js";
import { getDiplomaticMapState, loadDiplomaticMapStateForGame, setDiplomaticMapState } from "../../runtime/diplomaticMapSettings.js";
import { useLibraryState } from "../../runtime/library.js";
import { SAFE_BOTTOM, SAFE_RIGHT } from "../../runtime/mobileUi.js";
import { useIsMobile } from "../../runtime/useIsMobile.js";
import { useDiplomaticMapState } from "../Map/useDiplomaticView.js";
import { setMapBody, useMapBody } from "../../runtime/mapBody.js";
import { DiplomaticLegend, DiplomaticTooltip } from "./DiplomaticLegend.jsx";
import AtlasControl from "../Map/atlas/host/AtlasControl.jsx";
import { toggleAtlas, useAtlasSession } from "../Map/atlas/host/session.js";
import { useDockGeometry } from "./hudDock.js";
import { flyToHim, getWhereHeIs, subscribeWhereHeIs } from "../Map/whereHeIs.js";
import { firstMode, flatSpot, useFlatMap } from "../PoliticalMap/store.js";
import { isSpaceShown, onSpaceShown, openSpace, shutSpace } from "../Space/openSpace.js";
import { playerIsPerson } from "../../runtime/groups.js";
import { asksOf } from "../../runtime/space/age/programmes.js";
import { choicesOf } from "../../runtime/space/age/waits.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";

const DEFAULT_DOCK_STYLE = { right: "0.5rem" };
const SEARCH_ROOM_REM = 3.6;
// (Of which this much is the gap after it.)
const SEARCH_GAP_REM = 0.4;
const selectCountry = (game) => String(game?.country ?? "");

const MAP_MODE_LABELS = Object.freeze({
  showLegend: "Show legend",
  findMe: "Find me",
  findMeTitle: "Show where you are on the map",
});

// Find me: a target, for where he is (Map/LifeLayers.jsx).
const FindMeIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="6.5" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
  </svg>
);

const MapIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
    <line x1="9" y1="3" x2="9" y2="18" />
    <line x1="15" y1="6" x2="15" y2="21" />
  </svg>
);

const AtlasIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d="m16 7-2 7-7 3 3-7z" />
  </svg>
);

// The Net: three machines and what joins them (PoliticalMap/netLayer.js).
const NetIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="4.5" r="2.5" /><circle cx="4.5" cy="19" r="2.5" /><circle cx="19.5" cy="19" r="2.5" />
    <path d="M12 7v6M12 13l-5.5 4.2M12 13l5.5 4.2" />
  </svg>
);

// The galaxy: two arms round its middle (Space/galaxy/).
const GalaxyIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="1.6" fill="currentColor" />
    <path d="M16.5 12a4.5 4.5 0 0 0-9 0c0 5 5 8.5 10.5 6.5M7.5 12a4.5 4.5 0 0 0 9 0c0-5-5-8.5-10.5-6.5" />
  </svg>
);

const DiplomaticIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
    <path d="M2 12h20" />
  </svg>
);

const MoonIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);

const MarsIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M6 9.5c2.5 1 4 .5 6-1s4-1.5 6 0M5 15c2 .8 4.5.6 7-.8s4.5-1 7 .3" />
  </svg>
);

const SpaceIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="5" />
    <ellipse cx="12" cy="12" rx="10.5" ry="3.4" transform="rotate(-24 12 12)" />
  </svg>
);

const LegendIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <rect x="3" y="4" width="5" height="4" rx="1" /><rect x="3" y="10" width="5" height="4" rx="1" /><rect x="3" y="16" width="5" height="4" rx="1" />
    <path d="M11 6h10M11 12h10M11 18h10" />
  </svg>
);

// The map mode and the diplomatic map's choices are kept for each game
// (runtime/diplomaticMapSettings.js): a game opens on the map it was left on,
// a new one on the political map. World is for as long as he looks at it.
const useMapModeKeptPerGame = (mapMode) => {
  const { activeGame } = useLibraryState();
  const gameId = String(activeGame?.id || "");
  useEffect(() => {
    const kept = loadDiplomaticMapStateForGame(gameId);
    setMapSettingValue(MAP_SETTING_KEYS.mapMode, firstMode(kept.mode, kept.opens));
  }, [gameId]);
  useEffect(() => {
    const mode = mapMode === "diplomatic" ? "diplomatic" : "political";
    if (getDiplomaticMapState().mode !== mode) setDiplomaticMapState({ mode });
  }, [mapMode]);
};

// The advisor's button beside the streets' on a phone, with its gap (Map/atlas/host/AtlasControl.jsx).
const BESIDE_ADVISOR_REM = 4.5;
// Whether there is no room for the words on its buttons: with a drawer open on a narrow window it had slid under the
// search button (BUGS.md B-22). `bar`: its box, measured with the words on, as they are longer in some languages.
const useNarrow = ({ bar, streets, drawerWidth, besideWarRoom, mobile }) => {
  const dock = useDockGeometry();
  const [full, setFull] = useState(0), [least, setLeast] = useState(0);
  const [wide, setWide] = useState(() => window.innerWidth);
  useEffect(() => {
    const note = () => setWide(window.innerWidth);
    window.addEventListener("resize", note);
    return () => window.removeEventListener("resize", note);
  }, []);
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  // Search begins beside the dock (search.jsx), and is a button and a gap wide.
  const taken = (parseFloat(besideWarRoom ? dock.besideWarRoomLeft : dock.besideDockLeft) + SEARCH_ROOM_REM) * rem;
  const narrow = !mobile && full > 0 && wide - drawerWidth - 0.5 * rem - taken < full;
  useLayoutEffect(() => {
    const now = bar.current?.offsetWidth || 0;
    if (now && !narrow && now !== full) setFull(now);
    if (now && narrow && now !== least) setLeast(now);
  });
  // On a phone: whether the bar, with Search beside it, reaches under the map's own buttons: the switch, or the streets and Find me beside
  // the advisor's button. With Science the fourth on the bar, Search lay over Political and World at 320, 360 and 375.
  const [most, setMost] = useState(0);
  useEffect(() => {
    if (!mobile || !bar.current || !streets.current) return undefined;
    // (Watched, as the streets come when the map is ready, and Find me when the map knows where he is.)
    const measure = () => {
      const alone = [...(streets.current?.querySelectorAll("button") || [])].reduce((sum, button) => sum + button.offsetWidth + 0.4 * rem, 0);
      setMost(Math.ceil(Math.max(bar.current?.offsetWidth || 0, alone && alone + BESIDE_ADVISOR_REM * rem)));
    };
    const watch = new ResizeObserver(measure);
    watch.observe(bar.current); watch.observe(streets.current);
    return () => watch.disconnect();
  }, [mobile, bar, streets, rem]);
  const under = mobile && most > 0 && wide - 0.5 * rem - most < taken - SEARCH_GAP_REM * rem;
  // (`over`: on a computer, no room for its pictures even, and it stands over the bar instead.)
  return { narrow, under, over: narrow && least > 0 && wide - drawerWidth - 0.5 * rem - taken < least };
};

export const MapModeSelector = memo(function MapModeSelector({ dockStyle = DEFAULT_DOCK_STYLE, drawerWidth = 0, besideWarRoom = false }) {
  const isMobile = useIsMobile(), onBar = useDockGeometry().bar && isMobile;
  const bar = useRef(null);
  const streets = useRef(null);
  const { narrow, under, over } = useNarrow({ bar, streets, drawerWidth, besideWarRoom, mobile: isMobile }), wordless = narrow || isMobile;
  const mapMode = useMapSettingValue(MAP_SETTING_KEYS.mapMode, "political");
  useMapModeKeptPerGame(mapMode);
  const { legendOpen } = useDiplomaticMapState();

  // The Earth's two maps take the map back from the Moon (runtime/mapBody.js).
  const body = useMapBody();
  const onMoon = body !== "earth";
  const setMode = (mode) => {
    setMapBody("earth");
    setMapSettingValue(MAP_SETTING_KEYS.mapMode, mode);
  };

  // Where Political is the flat map (Game/PoliticalMap/), the one with its sea and hills has a button of its own.
  const { can: flat, galaxyOpen } = useFlatMap();
  const player = useRuntimeState("game", selectCountry) || "", his = useRuntimeState("world", (world) => Boolean(world && player && playerIsPerson(world, player)), player) === true;
  // How many things up there wait for his answer: what countries ask, and what he is to decide.
  const waits = useRuntimeState("world", (world) => (world?.hisSpace?.age ? asksOf(world).length + choicesOf(world).open.length : 0)) || 0;
  // (The Diplomatic map is a button on the flat one, Friends and enemies; a game left on it opens on Political.)
  const stale = flat && mapMode === "diplomatic";
  useEffect(() => { if (stale) setMapSettingValue(MAP_SETTING_KEYS.mapMode, "political"); }, [stale]);
  const isDiplo = mapMode === "diplomatic" && !onMoon && !stale;
  const isWorld = flat && mapMode === "world" && !onMoon, isNet = flat && mapMode === "net" && !onMoon, isGalaxy = flat && galaxyOpen && mapMode === "galaxy" && !onMoon, isPolitical = !isDiplo && !isWorld && !isNet && !isGalaxy && !onMoon;
  // "keep the atlas toggle on as the map and then we can swap between political and atlas and space" (HazePURPLEx, 2026-12-24): there the other
  // map is the Atlas, with its streets on whenever he is on it, by whichever way he came. (Asked for only then: the flat map needs none of it.)
  const atlas = useAtlasSession(), atlasOff = isWorld && Boolean(atlas) && !atlas.enabled;
  useEffect(() => { if (atlasOff) toggleAtlas(); }, [atlasOff]);
  // Where he is, while the map knows (Map/whereHeIs.js): a game played as one person.
  const whereHeIs = useSyncExternalStore(subscribeWhereHeIs, getWhereHeIs, getWhereHeIs);
  const inSpace = useSyncExternalStore(onSpaceShown, isSpaceShown, isSpaceShown);
  const legendShown = isDiplo && legendOpen;
  // A phone's bar has room for five beside search. Where there are two maps of the Earth, Find me stands above it with the streets,
  // and the flat map keeps the Moon and Mars a press further away, on the Atlas.
  const apart = isMobile && flat, few = apart && (isPolitical || isNet);
  // Find me: the map flies to where he is today (Map/LifeLayers.jsx).
  const findMe = whereHeIs && !onMoon && (
    <button
      type="button"
      onClick={() => { shutSpace(); flyToHim(); }}
      title={whereHeIs.label ? `${MAP_MODE_LABELS.findMeTitle}: ${whereHeIs.label}` : MAP_MODE_LABELS.findMeTitle}
      aria-label={MAP_MODE_LABELS.findMeTitle}
      data-oh-theme-hud=""
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.35rem",
        padding: wordless ? "0.35rem 0.55rem" : "0.35rem 0.65rem",
        borderRadius: "8px",
        border: "none",
        cursor: "pointer",
        background: apart ? "var(--oh-ui-glass-pill, var(--oh-hud-bg))" : "transparent",
        color: "#f2c14e",
        fontSize: "0.75rem",
        fontWeight: 600,
        transition: "all 0.15s ease",
        ...(apart && { minWidth: 42, minHeight: 42, justifyContent: "center", boxShadow: "var(--oh-hud-shadow-soft)" }),
      }}
    >
      <FindMeIcon />
      {!wordless && <span>{MAP_MODE_LABELS.findMe}</span>}
    </button>
  );

  return (
    <>
      {/* On a phone the legend stands above the advisor's button, clear of the dock and of search even when its
          bar is open (search.jsx: 5rem up, 3rem tall); on a wider screen it rides over the switch, beside the
          advisor's and the country's buttons. */}
      {legendShown && isMobile && (
        <div style={{ position: "fixed", right: `calc(0.5rem + ${SAFE_RIGHT})`, bottom: `calc(${under ? "12.8rem" : "8.4rem"} + ${SAFE_BOTTOM})`, zIndex: 9997 }}>
          <DiplomaticLegend isMobile />
        </div>
      )}
      {isDiplo && <DiplomaticTooltip />}
      <div
        data-oh-over-map=""
        data-oh-map-switch={over && !onBar && !under ? "over" : ""}
        style={{
          ...dockStyle,
          position: "fixed",
          // At the foot of the right-hand stack, under the advisor's button and the country's (main.jsx AdvisorButton,
          // other.jsx), which stand above it: "have the map switch be under the advisor button" (the owner).
          // (On a phone where the bar and Search reach this far, over that button instead: 3.6rem up, 3.2rem tall. With the bar of six, above it and
          // its own two buttons, beside Search.)
          bottom: `calc(${onBar ? "9rem" : under ? "7.2rem" : over ? "5rem" : "0.5rem"} + ${SAFE_BOTTOM})`,
          ...(onBar && { right: `calc(3.85rem + ${SAFE_RIGHT})` }),
          zIndex: 9997,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: "0.35rem",
          fontFamily: "sans-serif",
        }}
      >
        {legendShown && !isMobile && (
          // Beside the advisor's and the country's buttons, not over them: past their width and a gap.
          <div style={{ marginRight: "4.5rem" }}>
            <DiplomaticLegend />
          </div>
        )}

        {/* On a phone the Living Atlas stands above the bar, beside the advisor's button: one more in the bar put its
            first under search. */}
        {isMobile && <div ref={streets} style={{ display: "flex", gap: "0.4rem" }}>
          {apart && findMe}
          {(!flat || isWorld) && <AtlasControl alone over={under} always={flat} />}
        </div>}

        {/* Mode switcher bar: the theme's glass, as the dock's tray (chat.jsx Toolbar). */}
        <div
          ref={bar}
          data-oh-map-bar=""
          style={{
            background: "var(--oh-ui-glass-pill, var(--oh-hud-bg))",
            backdropFilter: "var(--oh-hud-blur)",
            WebkitBackdropFilter: "var(--oh-hud-blur)",
            border: "1px solid var(--oh-hud-border)",
            borderRadius: "12px",
            boxShadow: "var(--oh-hud-shadow-soft)",
            display: "flex",
            padding: "0.2rem",
            gap: "0.2rem",
          }}
        >
          {[["political", "Political", "Political map mode", MapIcon, isPolitical && !inSpace], ...(flat ? [["world", "Atlas", "The Atlas: the world, with its sea, hills and streets", AtlasIcon, isWorld && !inSpace], ["net", "The Net", "The Net: every country's systems, and which are yours", NetIcon, isNet && !inSpace]] : []), ...(flat && galaxyOpen ? [["galaxy", "Galaxy", "The galaxy: all 480 regions of it", GalaxyIcon, isGalaxy && !inSpace]] : [])].map(([key, label, title, Icon, on]) => (
            <button
              key={key}
              type="button"
              onClick={() => { shutSpace(); setMode(key); }}
              title={title}
              aria-label={label}
              aria-pressed={on}
              data-oh-theme-hud=""
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.35rem",
                padding: wordless ? "0.35rem 0.55rem" : "0.35rem 0.65rem",
                borderRadius: "8px",
                border: "none",
                cursor: "pointer",
                background: on ? "var(--oh-ui-glass-active, rgba(255,255,255,0.14))" : "transparent",
                color: on ? "#ffffff" : "rgba(255,255,255,0.55)",
                fontSize: "0.75rem",
                fontWeight: on ? 600 : 400,
                transition: "all 0.15s ease",
                ...(isMobile && { justifyContent: "center", minHeight: 40, minWidth: 40 }),
              }}
            >
              <Icon />
              {!wordless && <span>{label}</span>}
            </button>
          ))}

          {!flat && <button
            type="button"
            onClick={() => {
              setMode("diplomatic");
              setDiplomaticMapState({ legendOpen: true });
            }}
            title="Diplomatic map mode"
            data-oh-theme-hud=""
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.35rem",
              padding: wordless ? "0.35rem 0.55rem" : "0.35rem 0.65rem",
              borderRadius: "8px",
              border: "none",
              cursor: "pointer",
              background: isDiplo ? "var(--oh-ui-glass-active, rgba(255,255,255,0.14))" : "transparent",
              color: isDiplo ? "var(--oh-ui-glass-active-text, #ffffff)" : "rgba(255,255,255,0.55)",
              borderWidth: "1px",
              borderStyle: "solid",
              borderColor: isDiplo ? "var(--oh-ui-glass-active-line, rgba(255,255,255,0.28))" : "transparent",
              fontSize: "0.75rem",
              fontWeight: isDiplo ? 600 : 400,
              transition: "all 0.15s ease",
            }}
          >
            <DiplomaticIcon />
            {!wordless && <span>Diplomatic</span>}
          </button>}

          {/* Space (Game/Space/): the planets where they are, and what he has up there, in a game played as one person; the Moon's and Mars's own
              ground is a press further in. While he stands on one, this is the way back up. */}
          {his && <button
            type="button"
            onClick={() => { if (inSpace) shutSpace(); else openSpace(onMoon ? { place: body } : { rise: flatSpot() || {} }); }}
            title={waits ? `Space: ${waits === 1 ? "something waits" : `${waits} things wait`} for your answer` : "Space: the planets, your satellites and your ships"}
            aria-label={waits ? `Space, ${waits} waiting for your answer` : "Space"}
            aria-pressed={onMoon || inSpace}
            data-oh-theme-hud=""
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.35rem",
              padding: wordless ? "0.35rem 0.55rem" : "0.35rem 0.65rem",
              borderRadius: "8px",
              border: "none",
              cursor: "pointer",
              background: onMoon || inSpace ? "var(--oh-ui-glass-active, rgba(255,255,255,0.14))" : "transparent",
              color: onMoon || inSpace ? "#ffffff" : "rgba(255,255,255,0.55)",
              fontSize: "0.75rem",
              fontWeight: onMoon || inSpace ? 600 : 400,
              transition: "all 0.15s ease",
            }}
          >
            <SpaceIcon />
            {!wordless && <span>{onMoon ? (body === "mars" ? "Mars" : "The Moon") : "Space"}</span>}
            {waits > 0 && <i aria-hidden="true" style={{ background: "#d6a54b", borderRadius: "999px", color: "#14100d", fontSize: "0.68rem", fontStyle: "normal", fontWeight: 700, lineHeight: "1.05rem", minWidth: "1.05rem", padding: "0 0.25rem", textAlign: "center" }}>{waits}</i>}
          </button>}

          {/* The Moon and Mars: each its own surface and the bases on it, in place of the Earth (Map/MoonLayer.jsx). */}
          {!few && !his && [["moon", "Moon", "The Moon", MoonIcon], ["mars", "Mars", "Mars", MarsIcon]].map(([key, label, title, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMapBody(body === key ? "earth" : key)}
              title={title}
              aria-pressed={body === key}
              data-oh-theme-hud=""
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.35rem",
                padding: wordless ? "0.35rem 0.55rem" : "0.35rem 0.65rem",
                borderRadius: "8px",
                border: "none",
                cursor: "pointer",
                background: body === key ? "var(--oh-ui-glass-active, rgba(255,255,255,0.14))" : "transparent",
                color: body === key ? "#ffffff" : "rgba(255,255,255,0.55)",
                fontSize: "0.75rem",
                fontWeight: body === key ? 600 : 400,
                transition: "all 0.15s ease",
              }}
            >
              <Icon />
              {!wordless && <span>{label}</span>}
            </button>
          ))}

          {!isMobile && (!flat || isWorld) && <AtlasControl compact={wordless} always={flat} />}
          {!apart && findMe}

          {/* The legend, hidden, comes back from here without leaving the diplomatic map. */}
          {isDiplo && !legendOpen && (
            <button
              type="button"
              onClick={() => setDiplomaticMapState({ legendOpen: true })}
              title={MAP_MODE_LABELS.showLegend}
              aria-label={MAP_MODE_LABELS.showLegend}
              data-oh-theme-hud=""
              style={{
                display: "flex",
                alignItems: "center",
                padding: "0.35rem 0.5rem",
                borderRadius: "8px",
                border: "none",
                cursor: "pointer",
                background: "transparent",
                color: "rgba(255,255,255,0.75)",
              }}
            >
              <LegendIcon />
            </button>
          )}
        </div>
      </div>
    </>
  );
});

export default MapModeSelector;
