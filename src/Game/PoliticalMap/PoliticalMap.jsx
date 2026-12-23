/*! Open Historia — the Political map: flat, simple and clickable © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "The whole map turned into this type of map … like a stat screen where you can select each province … a simple sleek design, easy
// modern, easy to click" (HazePURPLEx, 2026-12-23; docs/integration/the-map). It is what the Political button shows. Click a
// country and it fills the screen; click a province and it lifts out; the buttons at the top colour it by a stat.
//
// It reads the world and changes nothing in it, and asks the AI for nothing.
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { getActiveWorldDirection } from "../../runtime/gameFeatures.js";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { polityDisplayName, ensurePolityNames, subscribePolityNames } from "../../runtime/polityNames.js";
import { MAP_CARD_OPENED } from "../../runtime/mobileUi.js";
import { useBackToClose } from "../../runtime/backToClose.js";
import { useIsMobile } from "../../runtime/useIsMobile.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { changedSince, countryView2, mapLayers, provincesOf, provinceView } from "../../runtime/regions/index.js";
import { keptOf, regionsOf } from "../../runtime/regions/kept.js";
import { tableProvince } from "../../runtime/regions/provinces.js";
import { getPlaceFinder, getWhereHeIs, subscribePlaceFinder, subscribeWhereHeIs } from "../Map/whereHeIs.js";
import COLOURS_FIRST from "./colours.json";
import { createFlatMap } from "./flatMap.js";
import { placeOf, scaleOfZoom } from "./geometry.js";
import { MapKey } from "./MapKey.jsx";
import { buildModel, provinceAt, spreadOf } from "./model.js";
import { openHis } from "./openHis.js";
import { shadeOf } from "./paint.js";
import { PlaceCard } from "./PlaceCard.jsx";
import { onFlyFlat } from "./store.js";
import "./politicalMap.css";

// The outlines worked out so far, and what he had open: kept while he looks at another map.
const memory = { outlines: new Map(), colours: new Map() };
let kept = { game: "", land: null, pick: null, layer: "" };
// The last skip whose changes have been lit up, so that each is lit once.
let lit = "";
const NOTHING = Object.freeze({ land: null, pick: null, layer: "" });
const PULSE_MOST = 60, NEAR_KM = 25;
const peopleIn = (id) => tableProvince(id)?.people || 0;
const dateOf = (game) => String(game?.gameDate ?? "");

// `covered`: a panel has the bottom of a phone's screen, where the card would be. `drawer`: how wide the one open on the right is.
export function PoliticalMap({ shapes, game = "", covered = false, drawer = 0 }) {
  const world = useRuntimeState("world", (value) => value), phone = useIsMobile();
  const canvas = useRef(null), map = useRef(null), top = useRef(null), card = useRef(null);
  const [open, setOpen] = useState(() => (kept.game === game ? kept : NOTHING));
  const [, renamed] = useState(0);
  const names = polityDisplayName;
  useEffect(() => { ensurePolityNames(); return subscribePolityNames(() => { renamed((turn) => turn + 1); map.current?.draw(); }); }, []);

  const date = useRuntimeState("game", dateOf) || "", find = useSyncExternalStore(subscribePlaceFinder, getPlaceFinder, getPlaceFinder);
  const provinces = useMemo(() => (world ? provincesOf(world) : []), [world]);
  const model = useMemo(() => buildModel(shapes, provinces, { memory, colours: COLOURS_FIRST, people: peopleIn }), [shapes, provinces]);
  // What the numbers ask of the screen: the day, the calendar's events (for the votes), and where a place is (for what is his).
  const when = useMemo(() => ({ date, beats: getActiveWorldDirection()?.scriptedEvents || [], find, locate: (lng, lat) => provinceAt(model, ...placeOf(lng, lat), NEAR_KM)?.areas[0] || "" }), [date, find, model]);
  // (A country that is gone, or a province with it, closes its card.)
  const land = open.land && model.country.has(open.land) ? open.land : null, pick = land && model.province.has(open.pick) && model.province.get(open.pick).holder === land ? open.pick : null;
  // The buttons at the top: those for the whole world, and those of the country he has open. One that says the same of every
  // province there says nothing, and is left out.
  const every = useMemo(() => (world ? mapLayers(world, when) : []), [world, when]);
  const hurt = useMemo(() => { const wars = every.find(({ kind }) => kind === "wars"), all = new Map(); if (wars) for (const { id } of model.provinces) { const one = wars.value(id); if (one) all.set(id, one); } return all; }, [every, model]);
  const spreads = useMemo(() => {
    const within = land ? model.country.get(land).provinces : model.provinces;
    return every.flatMap((one) => {
      if (one.countries && !one.countries.includes(land)) return [];
      if (one.kind === "wars") return !land && hurt.size ? [{ layer: one, wars: true }] : [];
      const spread = spreadOf(one, within);
      return spread.known && !(land && spread.alike) ? [{ layer: one, spread, shade: shadeOf(one, spread) }] : [];
    });
  }, [every, model, land, hurt]);
  const on = spreads.find(({ layer }) => layer.key === open.layer) || null, layer = on?.layer || null;
  useEffect(() => { kept = { game, land, pick, layer: layer?.key || "" }; }, [game, land, pick, layer]);

  // How much of the screen is not the map's own: the card, and what stands along the edges.
  const room = useCallback(() => {
    const wide = window.innerWidth, high = window.innerHeight, box = card.current?.getBoundingClientRect(), above = top.current?.getBoundingClientRect().bottom || 80;
    const side = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--oh-right-drawer-safe-offset")) || 0;
    if (wide <= 760) return [above + 8, 14, box ? Math.min(high * 0.44, box.height || high * 0.44) + 12 : 90, 14];
    // (The buttons at the top stand over its left alone, so a country may reach up beside them.)
    return box ? [100, wide - box.left + 20, 70, 40] : [20, side + 10, 20, 10];
  }, []);

  const click = useRef(null), opened = useRef(null);
  useLayoutEffect(() => {
    const own = createFlatMap(canvas.current, { room, names, still: reduceMotionEnabled, onClick: (province, how) => click.current?.(province, how), onDraw: window.__OH_FLAT_DRAWN__ || null });
    map.current = own;
    const fit = () => own.resize(window.innerWidth, window.innerHeight, Math.min(2, window.devicePixelRatio || 1), opened.current?.());
    fit();
    window.addEventListener("resize", fit);
    const { classList } = document.documentElement;
    classList.add("oh-flat-map");
    document.fonts?.load("700 20px Figtree").then(() => own.draw()).catch(() => {});
    return () => { window.removeEventListener("resize", fit); classList.remove("oh-flat-map"); own.destroy(); map.current = null; };
  }, [room, names]);
  useLayoutEffect(() => { map.current?.setModel(model); }, [model]);
  const where = useSyncExternalStore(subscribeWhereHeIs, getWhereHeIs, getWhereHeIs), him = useMemo(() => { if (!where) return null; const [x, y] = placeOf(where.lng, where.lat); return { x, y }; }, [where]);
  const places = useMemo(() => Object.entries(regionsOf(world).kept).flatMap(([id, one]) => one.cities.map(({ name, lng, lat }) => ({ id, name, at: Number.isFinite(lng) && Number.isFinite(lat) ? placeOf(lng, lat) : null }))), [world]);
  useLayoutEffect(() => { map.current?.show({ land, pick, coloured: on?.spread ? on : null, wars: Boolean(on?.wars), hurt, him, places }); }, [land, pick, on, hurt, him, places]);
  // What a time skip moved lights up once, when he is back at the map.
  useEffect(() => {
    const key = world ? `${game}:${world.whatChanged?.to || world.regions?.on || ""}` : "";
    if (!key || key.endsWith(":") || lit === key || covered) return;
    const seen = lit.startsWith(`${game}:`);
    lit = key;
    if (seen) map.current?.pulse(changedSince(world, when).slice(0, PULSE_MOST));
  }, [world, when, game, covered]);

  // Told before anything that moves the map: what is open, and what a click does.
  useLayoutEffect(() => { opened.current = () => (land ? model.country.get(land)?.main : null); }, [land, model]);

  // Opening a country takes him to it. (The card is on the page by then, so the map knows the room it has.)
  const flown = useRef(null);
  useEffect(() => {
    if (flown.current === land) return;
    const first = flown.current === null;
    flown.current = land;
    if (land) map.current?.flyTo(model.country.get(land).main); else if (!first) map.current?.goHome();
  }, [land, model]);
  // A drawer that opens moves the card, so what he has open moves over with it.
  const beside = useRef(drawer);
  useEffect(() => { if (beside.current === drawer) return; beside.current = drawer; const box = opened.current?.(); if (box) map.current?.flyTo(box); }, [drawer]);
  const choose = useCallback((next) => {
    setOpen((now) => ({ ...now, ...next, layer: "layer" in next ? next.layer : next.land === undefined || next.land === now.land ? now.layer : "" }));
    if (next.land && window.matchMedia("(max-width: 700px)").matches) window.dispatchEvent(new CustomEvent(MAP_CARD_OPENED));
  }, []);
  useLayoutEffect(() => {
    click.current = (province, how) => {
      if (!province) { if (pick) choose({ pick: null }); return; }
      const { id, holder } = province;
      if (!holder) return;
      if (holder === land) choose({ pick: id === pick ? null : id });
      // A big province close by is what he meant; from afar, its country.
      else if (how.direct(province)) { flown.current = holder; choose({ land: holder, pick: id }); }
      else choose({ land: holder, pick: model.country.get(holder).provinces.length === 1 ? id : null });
    };
  }, [land, pick, model, choose]);
  const back = useCallback(() => setOpen((now) => (now.pick ? { ...now, pick: null } : NOTHING)), []);
  useBackToClose(Boolean(land) && !covered, back);
  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape" && !event.defaultPrevented && (event.target === canvas.current || card.current?.contains(event.target) || event.target === document.body)) back(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [back]);

  // The search box, Find me and the rest ask for a place: he is taken there.
  useEffect(() => onFlyFlat(({ lng, lat, zoom, bounds, open }) => {
    if (!map.current) return false;
    if (bounds) { const [[west, south], [east, north]] = bounds, a = placeOf(west, north), b = placeOf(east, south); map.current.flyTo([a[0], a[1], b[0], b[1]], 0.85, scaleOfZoom(6.5)); return true; }
    const at = placeOf(lng, lat);
    map.current.flyToPlace(at, scaleOfZoom(zoom ?? 5));
    // A place he looked up opens the province it is in.
    if (open) { const province = provinceAt(model, ...at, 30); if (province?.holder) { flown.current = province.holder; choose({ land: province.holder, pick: province.id }); } }
    return true;
  }), [model, choose]);

  const view = useMemo(() => (!world || !land ? null : pick ? provinceView(world, pick, when) : countryView2(world, land, when)), [world, land, pick, when]);
  const within = useMemo(() => (land ? model.country.get(land).provinces.map(({ id, name }) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name)) : []), [land, model]);
  const showCard = Boolean(view) && !(phone && covered);
  return <div className="oh-flat" data-card={showCard ? "" : undefined}>
    <canvas ref={canvas} tabIndex={0} aria-label="Political map of the world. Arrow keys move it, plus and minus zoom. The lists on the card do the same as clicking." />
    <div className="oh-flat-top" ref={top}>
      <h1>Political</h1>
      {!pick && <p>{land ? (phone ? "Now tap a province" : "Now click a province") : phone ? "Tap a country" : "Click a country"}</p>}
      {spreads.length > 0 && (!land || within.length > 1) && <div className="oh-flat-layers" role="group" aria-label="Colour the map by">
        {[{ key: "", name: "Plain" }, ...spreads.map((one) => one.layer)].map(({ key, name }) => <button key={key} type="button" aria-pressed={(layer?.key || "") === key} onClick={() => choose({ layer: key })}>{name}</button>)}
      </div>}
      {on && <MapKey on={on} />}
    </div>
    <div className="oh-flat-zoom">
      <button type="button" aria-label="Zoom in" onClick={() => map.current?.zoomBy(1.5)}>+</button>
      <button type="button" aria-label="Zoom out" onClick={() => map.current?.zoomBy(1 / 1.5)}>−</button>
      <button type="button" onClick={() => { setOpen(NOTHING); if (!land) map.current?.goHome(); }}>Whole world</button>
    </div>
    {showCard && <aside className="oh-flat-card" ref={card} aria-live="polite" key={pick || land}>
      <PlaceCard view={view} within={pick ? [] : within} back={pick ? land : ""} by={layer?.key || ""} since={pick ? keptOf(world, pick).line.on : ""} onOpen={openHis} names={names} onPick={(id) => choose({ pick: id })} onBack={() => choose({ pick: null })} onClose={back} />
    </aside>}
  </div>;
}
export default PoliticalMap;
