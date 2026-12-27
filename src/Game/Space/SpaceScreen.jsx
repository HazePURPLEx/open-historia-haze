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
import { isFar, starNamed } from "../../runtime/space/age/stars.js";
import { REGIONS } from "../../runtime/space/age/galaxy.js";
import { goToGalaxy, useFlatMap } from "../PoliticalMap/store.js";
import { CountriesCard, CountriesPage } from "./CountriesPage.jsx";
import { asksOf } from "../../runtime/space/age/programmes.js";
import { ResearchCard, ResearchTree } from "./ResearchPage.jsx";
import { coloniesOf } from "../../runtime/space/age/colony.js";
import { greenOn, START } from "../../runtime/space/age/green.js";
import { knowsNova, NOVA } from "../../runtime/space/age/nova.js";
import { ageOf } from "../../runtime/space/age/record.js";
import { NovaPage } from "./NovaPage.jsx";
import { WorldPage } from "./WorldPage.jsx";
import { barsNow, rimOf, sameBars, townOf } from "./world/worldLook.js";
import { loadMaps } from "./world/worldMaps.js";
import { worldSkin } from "./world/worldSkin.js";
import { onWantedSpace, takeWantedSpace, wantedSpace } from "./openSpace.js";
import { createSky, WALKED } from "./skyScene.js";
import { landMasks, pictureSkin } from "./skins.js";
import { daySaid, daysSince, skyOf, spanSaid } from "./spaceView.js";
import { NearStars, NearStarsCard } from "./stars/NearStars.jsx";
import { showEventOnTimeline } from "../GameUI/turnReveal.js";
import { useSpaceSaid } from "./useSpaceSaid.js";
import "../GameUI/window/window.css";
import "../GameUI/power/power.css";
import "./space.css";

const dateOf = (game) => String(game?.gameDate ?? "").slice(0, 10), playerOf = (game) => String(game?.country ?? ""), roundOf = (game) => Number(game?.round) || 0;
const NAMES = Object.fromEntries(PLACE_KEYS.map((key) => [key === "orbit" ? "earth" : key, key === "orbit" ? "Earth" : key === "ceres" ? "Ceres" : placeName(key).replace(/^The /, "")]));
// The day he last looked, while the page is open: what has moved since is gone through again as it opens.
const looked = new Map();
// What was open as a rocket of his went up on the map: found again when he comes back the same day.
const left = new Map();
// Pages of their own beside the planets, which are all in sight behind them: opened as a place is, from the end of the row of places.
const PAGES = { fleets: "Your fleets", stars: "The near stars" }, titleOf = (key) => PAGES[key] || placeName(key);
const GIANTS = new Set(["jupiter", "saturn", "uranus", "neptune"]);
const LAPSE_MOST = 420, LAPSE_FIRST = 45;

// Where one of his fleets is looked at: close up where it stands, and on its road where it is on its way. (One at a star is on the map of the near stars.)
const fleetPlace = (world, id, date) => { const now = world && id && fleetAt(world, id, date); return !now || now.state === "flying" ? "" : now.from === "earth" ? "orbit" : PLACES[now.from] ? now.from : ""; };
// What is open as he comes: a fleet has the page of the fleets, with itself picked. `look`: where the planets' picture is while that page is beside it.
// (Nothing of the near stars is met before the way to them is found: whoever asks for them is shown what that takes.)
const openAt = (world, date, place, pick, more = {}) => { if (place === "stars") { const needs = mapNeeds(world, date); return needs ? { place: "", pick: "", tree: true, tech: needs } : { ...more, place, pick }; } const id = place === "fleets" && !pick && fleetsOf(world).length === 1 ? fleetsOf(world)[0].id : pick; return id && fleetNamed(world, id) ? { place: "fleets", pick: id, look: fleetPlace(world, id, date) } : { place, pick }; };

// The planets, or one colony of his in their place, or one world close up (`globe`: its place). (One of the Sun's that he can walk on is close up among
// the planets already: `green` opens what it takes to change it.)
export function SpaceScreen({ game = "", onClose }) {
  const world = useRuntimeState("world", (value) => value), date = useRuntimeState("game", dateOf) || "", [own, setOwn] = useState({ colony: "", what: "", globe: "" }), [at, setAt] = useState(() => { const wanted = wantedSpace(), was = left.get(game); if (was?.date === date && !wanted?.place && !wanted?.craft && !wanted?.tree && !wanted?.others) return was.at; const first = openAt(world, date, wanted?.place || "", wanted?.craft || ""); return { ...first, ...(wanted?.tree ? { pick: "", tech: wanted.craft } : {}), tree: first.tree || Boolean(wanted?.tree), others: Boolean(wanted?.others) }; });
  // (Both are let go of once it stands, and not while it is drawn: that may begin twice.)
  useEffect(() => { takeWantedSpace(); left.delete(game); }, [game]);
  const planets = (next = null) => { if (next) setAt({ place: "", pick: "", ...next }); setOwn({ colony: "", what: "", globe: "" }); }, onTree = (tech = "") => planets({ tree: true, tech }), onFleets = () => planets({ place: "fleets" });
  const onColony = (colony, what = "") => setOwn((was) => ({ colony, what, globe: "", back: was.globe })), onWorld = (globe) => (WALKED.has(globe) ? planets({ place: globe, green: true }) : setOwn({ colony: "", what: "", globe }));
  if (own.colony) return <Close key={own.colony} Page={ColonyPage} game={game} id={own.colony} first={own.what} {...{ onTree, onColony, onWorld, onFleets, onClose }} onBack={() => (own.back ? onWorld(own.back) : planets())} />;
  if (own.globe) return <Close key={own.globe} Page={own.globe === NOVA ? NovaPage : WorldPage} game={game} place={own.globe} {...{ onTree, onColony, onFleets, onClose }} onBack={() => planets()} />;
  return <Planets {...{ game, onClose, at, setAt, onColony, onWorld }} />;
}
function Close({ Page, onBack, ...more }) {
  const world = useRuntimeState("world", (value) => value), date = useRuntimeState("game", dateOf) || "", player = useRuntimeState("game", playerOf) || "", round = useRuntimeState("game", roundOf) || 0, said = useSpaceSaid({ player, date, round }), when = useMemo(() => ({ date, round }), [date, round]);
  useEffect(() => { ensureScreenStyles(); }, []);
  useEscape(onBack);
  return world && date ? <Page {...more} {...{ world, player, when, said, onBack }} /> : null;
}
function Planets({ game, onClose, at, setAt, onColony, onWorld }) {
  const world = useRuntimeState("world", (value) => value), date = useRuntimeState("game", dateOf) || "", player = useRuntimeState("game", playerOf) || "", round = useRuntimeState("game", roundOf) || 0;
  const [plan, setPlan] = useState(null);
  const canvas = useRef(null), box = useRef(null), card = useRef(null), sky = useRef(null), fresh = useRef(null), numbers = useRef(null), [near, setNear] = useState("");
  const unread = useUnseenEventIds().size > 0;
  useEffect(() => { ensureScreenStyles(); }, []);
  // Out of a star of the galaxy's regions, and out of the map of the near ones, is the galaxy: a map mode, so this makes way for it.
  const { galaxyOpen } = useFlatMap(), toGalaxy = useCallback(() => { if (galaxyOpen) { goToGalaxy(); onClose(); } else setAt({ place: "stars", pick: "" }); }, [galaxyOpen, onClose, setAt]);
  const back = useCallback(() => { if (plan) setPlan(null); else if (at.tree && at.tech) setAt((was) => ({ ...was, tech: "" })); else if (at.others && at.land) setAt((was) => ({ ...was, land: "" })); else if (at.place === "stars" && isFar(at.pick)) toGalaxy(); else if (at.place === "stars" && at.pick) setAt({ place: "stars", pick: "" }); else if (at.place === "fleets" && at.look) setAt({ place: "fleets", pick: "" }); else if (at.tree || at.others || at.place || at.pick) setAt({ place: "", pick: "" }); else onClose(); }, [plan, at, setAt, onClose, toGalaxy]);
  useEscape(back);
  const latest = useRef(null);
  useEffect(() => { latest.current = { world, date, at }; });
  const go = useCallback((place, pick = "", more = {}) => { setPlan(null); setAt(openAt(latest.current?.world, latest.current?.date, place, pick, more)); }, [setAt]);
  // (Every page of the card is read from its top.)
  useEffect(() => { if (card.current) card.current.scrollTop = 0; }, [at.place, at.tree, at.tech, at.others, at.land]);
  // The space tree, on one of its technologies where one is named: its page takes the place of the planets.
  const onTree = useCallback((tech = "") => { setPlan(null); setAt({ place: "", pick: "", tree: true, tech }); }, [setAt]);
  // How far the countries have come, or one of them.
  const onOthers = useCallback((land = "") => { setPlan(null); setAt({ place: "", pick: "", others: true, land }); }, [setAt]);
  useEffect(() => onWantedSpace(() => { const wanted = takeWantedSpace(); if (wanted?.tree) onTree(wanted.craft); else if (wanted?.others) onOthers(); else if (wanted) go(wanted.place, wanted.craft); }), [go, onTree, onOthers]);
  const seen = useMemo(() => (world && date ? skyOf(world, player, date) : null), [world, player, date]);
  // How much of the screen the card and the row of names cover.
  const room = useCallback(() => { const own = box.current?.getBoundingClientRect(), its = card.current?.getBoundingClientRect(), row = box.current?.querySelector("nav")?.getBoundingClientRect(); if (!own || !its) return [0, 0, 0, 0]; return own.width <= 760 ? [52, 6, own.bottom - its.top + 6, 6] : [40, own.right - its.left + 10, row ? Math.max(56, own.bottom - row.top + 4) : 56, 14]; }, []);

  useEffect(() => {
    const own = createSky(canvas.current, { room, still: reduceMotionEnabled, onPick: (one) => { if (one.craft) setAt((was) => ({ place: was.place, pick: one.craft })); else if (one.fleet) go("fleets", one.fleet); else if (one.colony || one.base) fresh.current?.(one); else go(one.place); }, onClose: setNear, onGone: () => setAt((was) => ({ ...was, look: "" })) });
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
  // (A base pressed in the view opens the place it stands on, and a town of his its own page.)
  useEffect(() => { fresh.current = ({ colony, base: id }) => { if (colony) { onColony(colony); return; } const base = [...(seen?.bases || [])].find((one) => one.id === id); go(base ? base.place : "orbit"); }; });
  // The one he is near, as it is today; `numbers`: as it is seen to change, while its page goes through that.
  const close = useMemo(() => {
    const { place } = at; if (!world || !date || !WALKED.has(place)) return null;
    const now = greenOn(world, place, date), towns = coloniesOf(world, date).filter((one) => one.place === place).map((one) => ({ id: one.id, name: one.name, place, base: one.base, people: one.people, ...one.spot }));
    return { place, bars: barsNow(now.bars), sea: now.sea, mirrors: now.pace[1] > 0, comets: now.pace[2] > 0, towns, lights: towns.filter((one) => one.people && Number.isFinite(one.lng)).map((one) => townOf(one, one.people)) };
  }, [world, date, at]);
  const onBars = useCallback((place, bars) => { numbers.current = { place, bars }; sky.current?.bars(place, bars); }, []);
  useEffect(() => { if (seen) sky.current?.show({ ...seen, ...(close ? { bases: seen.bases.filter((base) => !close.towns.some((one) => one.base === base.id)) } : {}), towns: close?.towns || [], close: close && numbers.current?.place === close.place ? { ...close, bars: numbers.current.bars } : close, names: NAMES, place: PAGES[at.place] ? at.look || "" : at.place, pick: at.pick, plan: plan && !plan.near ? plan : null }); }, [seen, at, plan, close]);
  const turned = Boolean(world && ageOf(world).worlds[at.place]);
  useEffect(() => { if (["moon", "mars"].includes(at.place) && !turned) { let gone = false; void pictureSkin(at.place).then((skin) => { if (skin && !gone) sky.current?.wear(at.place, skin); }); return () => { gone = true; }; } return undefined; }, [at.place, turned]);
  // Every world he has begun on is as green among the planets as it is close up. (Of the giants it is a moon of theirs that is, too small to see from here.)
  const worlds = world ? ageOf(world).worlds : null;
  useEffect(() => {
    let gone = false;
    const green = Object.entries(worlds || {}).filter(([place, row]) => row?.bars && START[place] && !GIANTS.has(place) && !sameBars(barsNow(START[place]), barsNow(row.bars)));
    // (One at a time, with a breath between: each takes a quarter of a second to make the first time, and the page never stands still for all of them.)
    void (async () => {
      for (const [place, row] of green) {
        await new Promise((next) => { setTimeout(next, 30); }); if (gone) return;
        const bars = barsNow(row.bars), maps = await loadMaps(place).catch(() => null); if (gone) return;
        if (maps) sky.current?.wear(place, worldSkin(maps, place, bars), { rim: rimOf(bars), small: worldSkin(maps, place, bars, 128, 64) });
      }
    })();
    return () => { gone = true; };
  }, [worlds]);
  const opened = useRef(false);
  useEffect(() => { if (!date || opened.current) return; opened.current = true; const was = looked.get(game); looked.set(game, date); if (!at.place) sky.current?.lapse(was === undefined ? LAPSE_FIRST : Math.min(LAPSE_MOST, daysSince(was, date))); }, [date, game, at.place]);

  // What goes up today is seen on the map: this makes way for it. (Not under Reduce motion, where nothing is.)
  const up = useCallback(() => { if (reduceMotionEnabled()) return; setMapBody("earth"); left.set(game, latest.current); onClose(); }, [game, onClose]);
  const said = useSpaceSaid({ player, date, round, onUp: up });
  const when = useMemo(() => ({ date, round }), [date, round]);
  if (!world || !seen) return null;
  const shared = { world, player, when, said, onPlan: setPlan, plan, go, close: onClose, onTree, onOthers, onColony, onWorld };
  const asks = asksOf(world).length;
  return <section className="ohc-screen oh-win oh-space" role="dialog" aria-label="Space" ref={box}>
    <canvas ref={canvas} aria-label="The planets, where they are today" role="img" />
    {at.place === "stars" && <NearStars world={world} date={date} at={at} go={go} room={room} onWorld={onWorld} onGalaxy={toGalaxy} />}
    {at.tree && <ResearchTree world={world} pick={at.tech || ""} onPick={onTree} />}
    {at.others && <CountriesPage world={world} date={date} pick={at.land || ""} onPick={onOthers} />}
    <header>
      <h2>{at.place || at.tree || at.others ? <button type="button" onClick={back} aria-label="Back">‹</button> : null}{at.tree ? "Space research" : at.others ? "The countries in space" : at.place === "orbit" ? "Earth" : at.place === "stars" && starNamed(at.pick) ? starNamed(at.pick).name : at.place ? titleOf(at.place) : "Space"}</h2>
      <p data-no-translate="">{daySaid(date)}</p>{at.place === "stars" && isFar(at.pick) && <p>{REGIONS[starNamed(at.pick).region - 1].name}</p>}{at.place === "stars" && !at.pick && <p>Forty real ones, where they really are. Gold is yours.</p>}
    </header>
    <button type="button" className="ohc-close oh-win-close" aria-label="Close" onClick={onClose}>✕</button>
    {!at.tree && !at.others && <nav aria-label="Where to look"><button type="button" className="oh-space-research" onClick={() => onTree()}>Research</button><button type="button" onClick={() => onOthers()}>Countries{asks > 0 && <i>{asks}</i>}</button>{at.place === "stars" ? <><button type="button" onClick={() => go("")}>The planets</button>{galaxyOpen && <button type="button" onClick={toGalaxy}>The galaxy</button>}</> : PLACE_KEYS.map((key) => <button type="button" key={key} aria-pressed={at.place === key} onClick={() => go(at.place === key ? "" : key)}>{key === "orbit" ? "Earth" : placeName(key).replace(/^The (?=Moon)/, "")}</button>)}{knowsNova(world, date) && <button type="button" onClick={() => onWorld(NOVA)}>{placeName(NOVA)}</button>}{Object.entries(PAGES).filter(([key]) => at.place === key || (key === "stars" ? !mapNeeds(world, date) : hasFleets(world, date))).map(([key, name]) => <button type="button" className="oh-space-page" key={key} aria-pressed={at.place === key} onClick={() => go(at.place === key ? "" : key)}>{name}</button>)}</nav>}
    {plan && !plan.near && <button type="button" className="oh-space-backplan" onClick={() => setPlan(null)}>Back to {PLACES[plan.to].name.replace(/^The /, "the ")}</button>}
    <aside ref={card} aria-label={at.tree ? "Space research" : at.others ? "The countries in space" : at.place ? titleOf(at.place) : "What you have in space"}>
      {unread ? <><p>Finish reading the latest events first. This page has what came of them.</p><button type="button" className="oh-space-go" onClick={() => { onClose(); showEventOnTimeline("", { open: true }); }}>Read them</button></>
        : at.tree ? <ResearchCard {...shared} pick={at.tech || ""} onPick={onTree} />
        : at.others ? <CountriesCard {...shared} pick={at.land || ""} onPick={onOthers} />
        : at.place === "orbit" ? <EarthCard key="orbit" {...shared} />
          : at.place === "stars" ? <NearStarsCard {...shared} at={at} />
          : at.place === "fleets" ? <FleetsCard {...shared} open={at.pick} onOpen={(pick) => (pick ? go("fleets", pick) : setAt({ place: "fleets", pick: "" }))} />
          : at.place ? <PlaceCard key={at.place} game={game} place={at.place} pick={at.pick} green={Boolean(at.green)} near={near === at.place} onBars={onBars} {...shared} />
            : <OverviewCard {...shared} onGalaxy={galaxyOpen ? toGalaxy : null} pick={at.pick} onPick={(pick) => setAt({ place: "", pick })} />}
    </aside>
    <p className="oh-space-far" aria-live="polite">{plan && !plan.near ? `${spanSaid(plan.days)} on the way` : ""}</p>
  </section>;
}
export default SpaceScreen;
