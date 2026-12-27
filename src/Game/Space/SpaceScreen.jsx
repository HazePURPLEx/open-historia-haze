/*! Open Historia — the Space screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "I would like to add future space travel options … ideally we can find a way to use the animations correctly" (HazePURPLEx, 2026-12-24). The planets
// where they really are on the game's day, with his ships on their roads (skyScene.js); press one and it comes close, with what he has there, what is
// known of it, and how he can go. What goes up today closes this and is seen going up from its own site on the map (Map/strikeQueue.js).
// Everything on it is the game's own sums (runtime/space/): nothing is told to the AI, and each press has its Undo in the history of changes.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { setMapBody } from "../../runtime/mapBody.js";
import { PLACE_KEYS, PLACES, placeName } from "../../runtime/space/places.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { ensureScreenStyles } from "../GameUI/characterScreen.jsx";
import { useEscape } from "../GameUI/useEscape.js";
import { useUnseenEventIds } from "../GameUI/useUnseenEvents.js";
import { ColonyPage } from "./ColonyPage.jsx";
import { fleetAt, fleetNamed, fleetsOf } from "../../runtime/space/age/fleets.js";
import { EarthCard } from "./EarthCard.jsx";
import { FleetsCard, hasFleets } from "./Fleets.jsx";
import { OverviewCard } from "./OverviewCard.jsx";
import { PlaceCard } from "./PlaceCard.jsx";
import { mapNeeds } from "../../runtime/space/age/starMap.js";
import { starNamed } from "../../runtime/space/age/stars.js";
import { ResearchCard, ResearchTree } from "./ResearchPage.jsx";
import { onWantedSpace, takeWantedSpace } from "./openSpace.js";
import { createSky } from "./skyScene.js";
import { landMasks, pictureSkin } from "./skins.js";
import { daySaid, daysSince, skyOf, spanSaid } from "./spaceView.js";
import { NearStars, NearStarsCard } from "./stars/NearStars.jsx";
import { useSpaceSaid } from "./useSpaceSaid.js";
import "../GameUI/window/window.css";
import "../GameUI/power/power.css";
import "./space.css";

const dateOf = (game) => String(game?.gameDate ?? "").slice(0, 10), playerOf = (game) => String(game?.country ?? ""), roundOf = (game) => Number(game?.round) || 0;
const NAMES = Object.fromEntries(PLACE_KEYS.map((key) => [key === "orbit" ? "earth" : key, key === "orbit" ? "Earth" : key === "ceres" ? "Ceres" : placeName(key).replace(/^The /, "")]));
// The day he last looked, while the page is open: what has moved since is gone through again as it opens.
const looked = new Map();
// Pages of their own beside the planets, which are all in sight behind them: opened as a place is, from the end of the row of places.
const PAGES = { fleets: "Your fleets", stars: "The near stars" }, titleOf = (key) => PAGES[key] || placeName(key);
const LAPSE_MOST = 420, LAPSE_FIRST = 45;

// Where one of his fleets is looked at: close up where it stands, and on its road where it is on its way. (One at a star is on the map of the near stars.)
const fleetPlace = (world, id, date) => { const now = world && id && fleetAt(world, id, date); return !now || now.state === "flying" ? "" : now.from === "earth" ? "orbit" : PLACES[now.from] ? now.from : ""; };
// What is open as he comes: a fleet has the page of the fleets, with itself picked. `look`: where the planets' picture is while that page is beside it.
// (Nothing of the near stars is met before the way to them is found: whoever asks for them is shown what that takes.)
const openAt = (world, date, place, pick, more = {}) => { if (place === "stars") { const needs = mapNeeds(world, date); return needs ? { place: "", pick: "", tree: true, tech: needs } : { ...more, place, pick }; } const id = place === "fleets" && !pick && fleetsOf(world).length === 1 ? fleetsOf(world)[0].id : pick; return id && fleetNamed(world, id) ? { place: "fleets", pick: id, look: fleetPlace(world, id, date) } : { place, pick }; };

// The planets, or one colony of his in their place.
export function SpaceScreen({ game = "", onClose }) {
  const world = useRuntimeState("world", (value) => value), date = useRuntimeState("game", dateOf) || "", [colony, setColony] = useState(""), [at, setAt] = useState(() => { const wanted = takeWantedSpace(); const own = openAt(world, date, wanted?.place || "", wanted?.craft || ""); return wanted?.tree ? { ...own, tree: true } : own; });
  return colony ? <ColonyScreen id={colony} onBack={() => setColony("")} onClose={onClose} /> : <Planets game={game} onClose={onClose} at={at} setAt={setAt} onColony={setColony} />;
}
function ColonyScreen({ id, onBack, onClose }) {
  const world = useRuntimeState("world", (value) => value), date = useRuntimeState("game", dateOf) || "", player = useRuntimeState("game", playerOf) || "", round = useRuntimeState("game", roundOf) || 0, said = useSpaceSaid({ player, date, round }), when = useMemo(() => ({ date, round }), [date, round]);
  useEffect(() => { ensureScreenStyles(); }, []);
  useEscape(onBack);
  return world && date ? <ColonyPage {...{ id, world, player, when, said, onBack, onClose }} /> : null;
}
function Planets({ game, onClose, at, setAt, onColony }) {
  const world = useRuntimeState("world", (value) => value), date = useRuntimeState("game", dateOf) || "", player = useRuntimeState("game", playerOf) || "", round = useRuntimeState("game", roundOf) || 0;
  const [plan, setPlan] = useState(null);
  const canvas = useRef(null), box = useRef(null), card = useRef(null), sky = useRef(null), fresh = useRef(null);
  const unread = useUnseenEventIds().size > 0;
  useEffect(() => { ensureScreenStyles(); }, []);
  const back = useCallback(() => { if (plan) setPlan(null); else if (at.tree && at.tech) setAt((was) => ({ ...was, tech: "" })); else if (at.place === "stars" && at.pick) setAt({ place: "stars", pick: "" }); else if (at.place === "fleets" && at.look) setAt({ place: "fleets", pick: "" }); else if (at.tree || at.place || at.pick) setAt({ place: "", pick: "" }); else onClose(); }, [plan, at, setAt, onClose]);
  useEscape(back);
  const latest = useRef(null);
  useEffect(() => { latest.current = { world, date }; });
  const go = useCallback((place, pick = "", more = {}) => { setPlan(null); setAt(openAt(latest.current?.world, latest.current?.date, place, pick, more)); }, [setAt]);
  // The space tree, on one of its technologies where one is named: its page takes the place of the planets.
  const onTree = useCallback((tech = "") => { setPlan(null); setAt({ place: "", pick: "", tree: true, tech }); }, [setAt]);
  useEffect(() => onWantedSpace(() => { const wanted = takeWantedSpace(); if (wanted?.tree) onTree(); else if (wanted) go(wanted.place, wanted.craft); }), [go, onTree]);
  const seen = useMemo(() => (world && date ? skyOf(world, player, date) : null), [world, player, date]);
  // How much of the screen the card and the row of names cover.
  const room = useCallback(() => { const own = box.current?.getBoundingClientRect(), its = card.current?.getBoundingClientRect(), row = box.current?.querySelector("nav")?.getBoundingClientRect(); if (!own || !its) return [0, 0, 0, 0]; return own.width <= 760 ? [52, 6, own.bottom - its.top + 6, 6] : [40, own.right - its.left + 10, row ? Math.max(56, own.bottom - row.top + 4) : 56, 14]; }, []);

  useEffect(() => {
    const own = createSky(canvas.current, { room, still: reduceMotionEnabled, onPick: (one) => { if (one.craft) setAt((was) => ({ place: was.place, pick: one.craft })); else if (one.fleet) go("fleets", one.fleet); else if (one.base) fresh.current?.(one.base); else go(one.place); }, onGone: () => setAt((was) => ({ ...was, look: "" })) });
    sky.current = own;
    const fit = () => { const size = box.current?.getBoundingClientRect(); if (size?.width) own.resize(size.width, size.height, Math.min(2, window.devicePixelRatio || 1)); };
    fit();
    const watch = new ResizeObserver(fit); watch.observe(box.current); watch.observe(card.current); const row = box.current.querySelector("nav"); if (row) watch.observe(row);
    let gone = false;
    void landMasks().then((land) => { if (!gone) own.land(land?.fine, land?.small); });
    document.fonts?.load("600 12px Figtree").then(() => { if (!gone) own.again(); }).catch(() => {});
    return () => { gone = true; watch.disconnect(); own.destroy(); sky.current = null; };
  }, [room, go, setAt]);
  // (The ships are 3D, and are only fetched for somebody who has some.)
  const has = Boolean(seen?.fleets.length);
  useEffect(() => { if (!has) return undefined; let gone = false; void import("./ships/pictures.js").then((ships) => ships.shipPictures()).then((maker) => { if (!gone) sky.current?.fly(maker); }); return () => { gone = true; }; }, [has]);
  // (A base pressed in the view opens the place it stands on.)
  useEffect(() => { fresh.current = (id) => { const base = [...(seen?.bases || [])].find((one) => one.id === id); go(base ? base.place : "orbit"); }; });
  useEffect(() => { if (seen) sky.current?.show({ ...seen, names: NAMES, place: PAGES[at.place] ? at.look || "" : at.place, pick: at.pick, plan: plan && !plan.near ? plan : null }); }, [seen, at, plan]);
  useEffect(() => { if (["moon", "mars"].includes(at.place)) { let gone = false; void pictureSkin(at.place).then((skin) => { if (skin && !gone) sky.current?.wear(at.place, skin); }); return () => { gone = true; }; } return undefined; }, [at.place]);
  const opened = useRef(false);
  useEffect(() => { if (!date || opened.current) return; opened.current = true; const was = looked.get(game); looked.set(game, date); if (!at.place) sky.current?.lapse(was === undefined ? LAPSE_FIRST : Math.min(LAPSE_MOST, daysSince(was, date))); }, [date, game, at.place]);

  // What goes up today is seen on the map: this makes way for it. (Not under Reduce motion, where nothing is.)
  const up = useCallback(() => { if (reduceMotionEnabled()) return; setMapBody("earth"); onClose(); }, [onClose]);
  const said = useSpaceSaid({ player, date, round, onUp: up });
  const when = useMemo(() => ({ date, round }), [date, round]);
  if (!world || !seen) return null;
  const shared = { world, player, when, said, onPlan: setPlan, plan, go, close: onClose, onTree, onColony };
  return <section className="ohc-screen oh-win oh-space" role="dialog" aria-label="Space" ref={box}>
    <canvas ref={canvas} aria-label="The planets, where they are today" role="img" />
    {at.place === "stars" && <NearStars world={world} date={date} at={at} go={go} room={room} />}
    {at.tree && <ResearchTree world={world} pick={at.tech || ""} onPick={onTree} />}
    <header>
      <h2>{at.place || at.tree ? <button type="button" onClick={back} aria-label="Back to all the planets">‹</button> : null}{at.tree ? "Space research" : at.place === "orbit" ? "Earth" : at.place === "stars" && starNamed(at.pick) ? starNamed(at.pick).name : at.place ? titleOf(at.place) : "Space"}</h2>
      <p data-no-translate="">{daySaid(date)}</p>{at.place === "stars" && !at.pick && <p>Forty real ones, where they really are. Gold is yours.</p>}
    </header>
    <button type="button" className="ohc-close oh-win-close" aria-label="Close" onClick={onClose}>✕</button>
    {!at.tree && <nav aria-label="Where to look"><button type="button" className="oh-space-research" onClick={() => onTree()}>Research</button>{at.place === "stars" ? <button type="button" onClick={() => go("")}>The planets</button> : PLACE_KEYS.map((key) => <button type="button" key={key} aria-pressed={at.place === key} onClick={() => go(at.place === key ? "" : key)}>{key === "orbit" ? "Earth" : placeName(key).replace(/^The (?=Moon)/, "")}</button>)}{Object.entries(PAGES).filter(([key]) => at.place === key || (key === "stars" ? !mapNeeds(world, date) : hasFleets(world, date))).map(([key, name]) => <button type="button" className="oh-space-page" key={key} aria-pressed={at.place === key} onClick={() => go(at.place === key ? "" : key)}>{name}</button>)}</nav>}
    {plan && !plan.near && <button type="button" className="oh-space-backplan" onClick={() => setPlan(null)}>Back to {PLACES[plan.to].name.replace(/^The /, "the ")}</button>}
    <aside ref={card} aria-label={at.tree ? "Space research" : at.place ? titleOf(at.place) : "What you have in space"}>
      {unread ? <p>Finish reading the latest events first. This page has what came of them.</p>
        : at.tree ? <ResearchCard {...shared} pick={at.tech || ""} onPick={onTree} />
        : at.place === "orbit" ? <EarthCard key="orbit" {...shared} />
          : at.place === "stars" ? <NearStarsCard {...shared} at={at} />
          : at.place === "fleets" ? <FleetsCard {...shared} open={at.pick} onOpen={(pick) => (pick ? go("fleets", pick) : setAt({ place: "fleets", pick: "" }))} />
          : at.place ? <PlaceCard key={at.place} place={at.place} pick={at.pick} {...shared} />
            : <OverviewCard {...shared} pick={at.pick} onPick={(pick) => setAt({ place: "", pick })} />}
    </aside>
    <p className="oh-space-far" aria-live="polite">{plan && !plan.near ? `${spanSaid(plan.days)} on the way` : ""}</p>
  </section>;
}
export default SpaceScreen;
