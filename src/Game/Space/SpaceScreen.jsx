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
import { EarthCard } from "./EarthCard.jsx";
import { OverviewCard } from "./OverviewCard.jsx";
import { PlaceCard } from "./PlaceCard.jsx";
import { onWantedSpace, takeWantedSpace } from "./openSpace.js";
import { createSky } from "./skyScene.js";
import { landMasks, pictureSkin } from "./skins.js";
import { daySaid, daysSince, skyOf, spanSaid } from "./spaceView.js";
import { useSpaceSaid } from "./useSpaceSaid.js";
import "../GameUI/window/window.css";
import "../GameUI/power/power.css";
import "./space.css";

const dateOf = (game) => String(game?.gameDate ?? "").slice(0, 10), playerOf = (game) => String(game?.country ?? ""), roundOf = (game) => Number(game?.round) || 0;
const NAMES = Object.fromEntries(PLACE_KEYS.map((key) => [key === "orbit" ? "earth" : key, key === "orbit" ? "Earth" : key === "ceres" ? "Ceres" : placeName(key).replace(/^The /, "")]));
// The day he last looked, while the page is open: what has moved since is gone through again as it opens.
const looked = new Map();
const LAPSE_MOST = 420, LAPSE_FIRST = 45;

// The planets, or one colony of his in their place.
export function SpaceScreen({ game = "", onClose }) {
  const [colony, setColony] = useState(""), [at, setAt] = useState(() => { const wanted = takeWantedSpace(); return { place: wanted?.place || "", pick: wanted?.craft || "" }; });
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
  const back = useCallback(() => { if (plan) setPlan(null); else if (at.place || at.pick) setAt({ place: "", pick: "" }); else onClose(); }, [plan, at, setAt, onClose]);
  useEscape(back);
  const go = useCallback((place, pick = "") => { setPlan(null); setAt({ place, pick }); }, [setAt]);
  useEffect(() => onWantedSpace(() => { const wanted = takeWantedSpace(); if (wanted) go(wanted.place, wanted.craft); }), [go]);
  const seen = useMemo(() => (world && date ? skyOf(world, player, date) : null), [world, player, date]);
  // How much of the screen the card and the row of names cover.
  const room = useCallback(() => { const own = box.current?.getBoundingClientRect(), its = card.current?.getBoundingClientRect(); if (!own || !its) return [0, 0, 0, 0]; return own.width <= 760 ? [52, 6, own.bottom - its.top + 6, 6] : [40, own.right - its.left + 10, 56, 14]; }, []);

  useEffect(() => {
    const own = createSky(canvas.current, { room, still: reduceMotionEnabled, onPick: (one) => { if (one.craft) setAt((was) => ({ place: was.place, pick: one.craft })); else if (one.base) fresh.current?.(one.base); else go(one.place); } });
    sky.current = own;
    const fit = () => { const size = box.current?.getBoundingClientRect(); if (size?.width) own.resize(size.width, size.height, Math.min(2, window.devicePixelRatio || 1)); };
    fit();
    const watch = new ResizeObserver(fit); watch.observe(box.current); watch.observe(card.current);
    let gone = false;
    void landMasks().then((land) => { if (!gone) own.land(land?.fine, land?.small); });
    document.fonts?.load("600 12px Figtree").then(() => { if (!gone) own.again(); }).catch(() => {});
    return () => { gone = true; watch.disconnect(); own.destroy(); sky.current = null; };
  }, [room, go, setAt]);
  // (A base pressed in the view opens the place it stands on.)
  useEffect(() => { fresh.current = (id) => { const base = [...(seen?.bases || [])].find((one) => one.id === id); go(base ? base.place : "orbit"); }; });
  useEffect(() => { if (seen) sky.current?.show({ ...seen, names: NAMES, place: at.place, pick: at.pick, plan: plan && !plan.near ? plan : null }); }, [seen, at, plan]);
  useEffect(() => { if (["moon", "mars"].includes(at.place)) { let gone = false; void pictureSkin(at.place).then((skin) => { if (skin && !gone) sky.current?.wear(at.place, skin); }); return () => { gone = true; }; } return undefined; }, [at.place]);
  const opened = useRef(false);
  useEffect(() => { if (!date || opened.current) return; opened.current = true; const was = looked.get(game); looked.set(game, date); if (!at.place) sky.current?.lapse(was === undefined ? LAPSE_FIRST : Math.min(LAPSE_MOST, daysSince(was, date))); }, [date, game, at.place]);

  // What goes up today is seen on the map: this makes way for it. (Not under Reduce motion, where nothing is.)
  const up = useCallback(() => { if (reduceMotionEnabled()) return; setMapBody("earth"); onClose(); }, [onClose]);
  const said = useSpaceSaid({ player, date, round, onUp: up });
  const when = useMemo(() => ({ date, round }), [date, round]);
  if (!world || !seen) return null;
  const shared = { world, player, when, said, onPlan: setPlan, plan, go, close: onClose, onColony };
  return <section className="ohc-screen oh-win oh-space" role="dialog" aria-label="Space" ref={box}>
    <canvas ref={canvas} aria-label="The planets, where they are today" role="img" />
    <header>
      <h2>{at.place ? <button type="button" onClick={back} aria-label="Back to all the planets">‹</button> : null}{at.place === "orbit" ? "Earth" : at.place ? placeName(at.place) : "Space"}</h2>
      <p data-no-translate="">{daySaid(date)}</p>
    </header>
    <button type="button" className="ohc-close oh-win-close" aria-label="Close" onClick={onClose}>✕</button>
    <nav aria-label="Where to look">{PLACE_KEYS.map((key) => <button type="button" key={key} aria-pressed={at.place === key} onClick={() => go(at.place === key ? "" : key)}>{key === "orbit" ? "Earth" : placeName(key).replace(/^The (?=Moon)/, "")}</button>)}</nav>
    {plan && !plan.near && <button type="button" className="oh-space-backplan" onClick={() => setPlan(null)}>Back to {PLACES[plan.to].name.replace(/^The /, "the ")}</button>}
    <aside ref={card} aria-label={at.place ? placeName(at.place) : "What you have in space"}>
      {unread ? <p>Finish reading the latest events first. This page has what came of them.</p>
        : at.place === "orbit" ? <EarthCard key="orbit" {...shared} />
          : at.place ? <PlaceCard key={at.place} place={at.place} pick={at.pick} {...shared} />
            : <OverviewCard {...shared} pick={at.pick} onPick={(pick) => setAt({ place: "", pick })} />}
    </aside>
    <p className="oh-space-far" aria-live="polite">{plan && !plan.near ? `${spanSaid(plan.days)} on the way` : ""}</p>
  </section>;
}
export default SpaceScreen;
