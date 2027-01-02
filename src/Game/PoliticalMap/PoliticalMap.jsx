/*! Open Historia — the Political map: flat, simple and clickable © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "The whole map turned into this type of map … like a stat screen where you can select each province … a simple sleek design, easy
// modern, easy to click" (HazePURPLEx, 2026-12-23; docs/integration/the-map). It is what the Political button shows. Click a
// country and it fills the screen; click a province and it lifts out; the buttons at the top colour it by a stat.
//
// It reads the world and changes nothing in it, and asks the AI for nothing.
import React, { lazy, Suspense, useCallback, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { getActiveWorldDirection } from "../../runtime/gameFeatures.js";
import { getMapSettingValue, MAP_SETTING_KEYS, reduceMotionEnabled, setMapSettingValue, useMapSetting, useMapSettingValue } from "../../runtime/mapSettings.js";
import { markFlatMapDrawn } from "../../runtime/mapReadiness.js";
import { polityDisplayName, ensurePolityNames, subscribePolityNames } from "../../runtime/polityNames.js";
import { shortDay } from "../GameUI/shortDay.js";
import { MAP_CARD_OPENED } from "../../runtime/mobileUi.js";
import { liveNow, onLive } from "../Live/liveClock.js";
import { useBackToClose } from "../../runtime/backToClose.js";
import { useIsMobile } from "../../runtime/useIsMobile.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { changedSince, countryView2, hisRobots, mapLayers, provincesOf, provinceView } from "../../runtime/regions/index.js";
import { hisMarks } from "../../runtime/regions/view.js";
import { useTopRow } from "./topRow.js";
import { UnderPath } from "../GameUI/menu/UnderPath.jsx";
import { keptOf, regionsOf } from "../../runtime/regions/kept.js";
import { tableProvince } from "../../runtime/regions/provinces.js";
import { Alive, useDaysGo, useHidden } from "./alive/Alive.jsx";
import { calendarPlaces, storyNow } from "./alive/calendar.js";
import { tagsOf } from "./alive/happens.js";
import { groupOf } from "./alive/kinds.js";
import { isFace, whoIsWhere } from "./alive/people.js";
import { useUnseenEventIds } from "../GameUI/useUnseenEvents.js";
import { countriesHeLeads } from "../../runtime/leadersChanged.js";
import { elects } from "../../runtime/races.js";
import { usesPhoneForChats } from "../GameUI/hudDock.js";
import { ROUND_THE_MAP, coverAtPress, escapeTaken } from "../GameUI/useEscape.js";
import { openPower } from "../GameUI/power/openPower.js";
import { useClear } from "../GameUI/menu/clear.js";
import { useMapBack } from "../GameUI/window/trail.js";
import { FoldButton, FoldedStrip } from "../GameUI/window/Fold.jsx";
import { isFolded, useFolded } from "../GameUI/window/folded.js";
import { seenOn } from "./seenOn.js";
import { getPlaceFinder, getWhereHeIs, subscribePlaceFinder, subscribeWhereHeIs } from "../Map/whereHeIs.js";
import COLOURS_FIRST from "./colours.json";
import { openSpace } from "../Space/openSpace.js";
import { warmSpace } from "../Space/SpaceHost.jsx";
import { createBall } from "../Globe/ball.js";
import { EARTH_LOOK } from "../Globe/earth.js";
import { createFlatMap, scaleAsGlobe } from "./flatMap.js";
import { putOn, spotOn } from "./onBall.js";
import { boxOf, EARTH_KM, latOf, lngOf, placeOf, scaleOfZoom, WORLD_KM, wrapped } from "./geometry.js";
import { nearTo } from "./round.js";
import { holesOf } from "./marks.js";
import { HereBox, LifeHere, NotPlaced, openLife } from "./LifeHere.jsx";
import { CLOSE, lifeOn, lookOf } from "./lifeMarks.js";
import { MapKey } from "./MapKey.jsx";
import { NetKey, NetViews } from "./NetTop.jsx";
import { NetCard } from "../Net/NetCard.jsx";
import { townPressed } from "./netPlaces.js";
import { townList } from "./towns.js";
import { bordersAre } from "../../runtime/net/borders.js";
import { standsIn } from "./netLayer.js";
import { peopleSeen } from "../../runtime/net/cameras.js";
import { netView } from "../../runtime/net/view.js";
import { buildModel, hasSpread, provinceAt, spreadOf } from "./model.js";
import { ownedOnMap } from "../../runtime/ownedOnMap.js";
import { openHis } from "./openHis.js";
import { pressToPlace } from "../Map/pressToPlace.js";
import { PALETTE, shadeOf, UNKNOWN } from "./paint.js";
import { PlaceCard } from "./PlaceCard.jsx";
import { Player } from "./Player.jsx";
import { PlotCard, plotName } from "./plots/PlotCard.jsx";
import { pieceOf } from "./plots/cut.js";
import { plotsOf, spotOf as spotOfPlot } from "../../runtime/plots.js";
import { getWorldPlaceIndex, subscribeWorldPlaceIndex } from "../../runtime/placeSearch.js";
import { nearestTown } from "../../runtime/placeProperty.js";
import { playerIsPerson } from "../../runtime/groups.js";
import { markersOf } from "../../runtime/ownMarkers.js";
import { thereOf } from "../../runtime/townPlaces.js";
import { inCity, inTown, notInCity, placeAt } from "./places/inTown.js";
import { standingNear } from "../../runtime/streetTrade.js";
import { cityNear } from "./city/cities.js";
import { MarkersCard } from "./places/MarkersCard.jsx";
import { PlacesList } from "./places/PlacesList.jsx";
import { HisCard } from "./places/HisCard.jsx";
import { SpotCard } from "./places/SpotCard.jsx";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";
import { flyFlat, offNet, onFlyFlat, onFlatEnds, onNet, onShowOnFlat, onStrikeFlat, setFlatHas, takeShown } from "./store.js";
import { createStrikesOver } from "./strikesOver.js";
import { NOTHING_OPEN, readLeft, startOver, writeLeft } from "./whereLeft.js";
import { electorsAll, useWatching, wholeWar, wonBy } from "./useWatching.js";
import { FoundReligion, ReligionHere } from "./ReligionHere.jsx";
import { RobotsHere } from "./RobotsHere.jsx";
import { GetHere, GetToPlot } from "./GetHere.jsx";
import { SpendHere } from "./SpendHere.jsx";
import { BackHere } from "../Space/Backing.jsx";
import { LaunchHere } from "./LaunchHere.jsx";
import { ForSpace } from "./ForSpace.jsx";
import { FromAbove } from "./FromAbove.jsx";
import { FleetsOver } from "../Space/FleetsOver.jsx";
import { OrbitsOver } from "../Space/OrbitsOver.jsx";
import { WarBox } from "./WarBox.jsx";
import { useAsLastSeen } from "../Map/unhurried.js";
import { cityById, cityIn } from "../../runtime/turf/areas.js";
import { cityGround, gangsOf } from "../../runtime/turf/ground.js";
import { AreaPart } from "../GameUI/power/AreaPart.jsx";
import { partsOf, saysIn } from "../../runtime/hisPart.js";
import { leadsOf } from "../../runtime/wars.js";
import { readingWorld } from "../../runtime/worldLookups.js";
import { coloursOf } from "./warScene.js";
import "./politicalMap.css";

// (Only for whoever comes near one: MapLibre comes with it.)
const toldNow = () => liveNow().told;
const CityView = lazy(() => import("./city/CityView.jsx"));
// The outlines worked out so far: kept while he looks at another map.
const memory = { outlines: new Map(), colours: new Map() };
// The last skip whose changes have been lit up, so that each is lit once; and what stood beside the map when he last looked at it.
let lit = "", stood = "";
const NOWHERE = Object.freeze({ land: "", pick: "", away: false }), LOOK_MS = 120;
const EMPTY = Object.freeze({ note: "", rows: [], war: null, damage: null, log: [], cities: [], his: [] });
const NO_ROBOTS = new Map();
const NO_WARS = Object.freeze([]), NO_LIFE = Object.freeze([]);
const NO_PLACES = Object.freeze({ town: "", list: Object.freeze([]) });
const NOTHING_OWNED = Object.freeze({ things: Object.freeze([]), waiting: Object.freeze([]) });
// The plots he has bought, as the rest of what is his on the map; and what he has left of what happened, for as long as the game is open.
const OF_PLOT = Object.freeze({ homes: "home", offices: "office" }), leftAlone = new Set();
const plotThings = (world) => plotsOf(world).map((one) => ({ kind: "plot", look: OF_PLOT[one.use || one.build?.use] || "", id: one.id, name: one.name || "Plot", detail: "", where: "", ...spotOfPlot(one), spot: true, count: 1 }));
const peopleIn = (id) => tableProvince(id)?.people || 0;
const BUILT = { memory, colours: COLOURS_FIRST, people: peopleIn };
const startOf = (game) => String(game?.startDate ?? "");
// The bars of the game that lie over the map (GameUI/menu/Menu.jsx, time.jsx), and the map's own.
const BARS = ".oh-menu-button,.oh-along,.oh-clear-date,.oh-live-buttons,.oh-flat-layers,.oh-flat-where>nav,.oh-under-path,.oh-flat-watch,.oh-flat-key,.oh-flat-zoom";
// The mouse wheel goes along the row of colours where it is too long for the room it has (Events and a card open in a small window).
const alongRow = (event) => { if (!event.shiftKey && Math.abs(event.deltaY) > Math.abs(event.deltaX)) event.currentTarget.scrollLeft += event.deltaY; };
const CLOSE_ZOOM = 16, PULSE_MOST = 60, NEAR_KM = 25, LEFT_MS = 300, TOWN_PX = 14, INTO_K = 8;
// (A heading is as wide as the page: its words are not.)
const words = (heading) => { const range = document.createRange(); range.selectNodeContents(heading); return range; };
const atlasNow = () => getMapSettingValue(MAP_SETTING_KEYS.mapMode, "political") === "world";
const lifeInCity = (life) => life.filter((one) => one.kind !== "robot" && (one.kind !== "job" || one.spot)).map((one) => ({ ...one, icon: lookOf(one) }));
const dateOf = (game) => String(game?.gameDate ?? "");
const playerOf = (game) => String(game?.country ?? ""), roundOf = (game) => Number(game?.round) || 0;

// `covered`: a panel has the bottom of a phone's screen, where the card would be. `drawer`: how wide the one open on the right is.
// `events`: the Events panel is open, on the left. `net`: he has the Net on it (netLayer.js), which has a card of its own (Net/NetCard.jsx) and none
// of Political's buttons; what he had open on Political is as he left it when he goes back, and the other way about.
export function PoliticalMap({ shapes, game = "", net = false, covered = false, drawer = 0, events = false }) {
  // (The map follows a moment after what he pressed: working it all out holds the page a tenth of a second in a long game, and the page he pressed on
  // is drawn first. What he can press on its cards has the world as it is now.)
  const worldNow = useRuntimeState("world", (value) => value), world = useDeferredValue(useAsLastSeen(worldNow)), phone = useIsMobile(), clear = useClear(), onBar = useMemo(() => usesPhoneForChats(world), [world]);
  const mode = useMapSettingValue(MAP_SETTING_KEYS.mapMode, "political"), isAtlas = mode === "world", isGlobe = mode === "globe", noNames = useMapSetting(MAP_SETTING_KEYS.hideCountryLabels);
  const canvas = useRef(null), globe = useRef(null), men = useRef(null), sky = useRef(null), over = useRef(null), map = useRef(null), top = useRef(null), card = useRef(null), bar = useRef(null), zoom = useRef(null);
  // Where he left it (whereLeft.js): what is open, and what the map shows.
  const [open, setOpen] = useState(() => { const { land, pick, layer } = readLeft(game); return { land, pick, layer }; });
  const [, renamed] = useState(0);
  const names = polityDisplayName;
  useEffect(() => { ensurePolityNames(); return subscribePolityNames(() => { renamed((turn) => turn + 1); map.current?.draw(); }); }, []);

  const dateNow = useRuntimeState("game", dateOf) || "", date = useDeferredValue(useAsLastSeen(dateNow)), find = useSyncExternalStore(subscribePlaceFinder, getPlaceFinder, getPlaceFinder);
  const provinces = useMemo(() => (world ? provincesOf(world) : []), [world]);
  // The countries that are his to run.
  const player = useRuntimeState("game", playerOf) || "", round = useRuntimeState("game", roundOf) || 0, led = useMemo(() => (world && player ? countriesHeLeads(world, player) : []), [world, player]);
  // Who holds what today; and, while he watches days gone by, who held it the day before the first of them.
  const today = useMemo(() => buildModel(shapes, provinces, BUILT), [shapes, provinces]);
  // What the numbers ask of the screen: the day, the calendar's events (for the votes), and where a place is (for what is his).
  const when = useMemo(() => ({ date, beats: getActiveWorldDirection()?.scriptedEvents || [], find, locate: (lng, lat) => provinceAt(today, ...placeOf(lng, lat), NEAR_KM)?.areas[0] || "" }), [date, find, today]);
  const every = useMemo(() => (world ? mapLayers(world, { ...when, player }) : []), [world, when, player]);
  const votes = useMemo(() => every.filter((one) => one.over).map((one) => ({ key: one.key, id: one.key.slice(one.key.indexOf(":") + 1), name: one.name, country: one.countries?.[0] || "" })), [every]);
  const began = useRuntimeState("game", startOf) || "", game1 = useMemo(() => ({ startDate: began }), [began]);
  const watching = useWatching({ world, game: game1, date, when, votes }), { watch, base, day, taken, strikes } = watching;
  const model = useMemo(() => (base === world ? today : buildModel(shapes, provincesOf(base), BUILT)), [base, world, today, shapes]);
  // (What he watches there ends as he goes to the Net, which is as it is today.)
  const stopWatching = watching.stop;
  useEffect(() => { if (net) stopWatching(); }, [net, stopWatching]);
  const [risk, setRisk] = useState(false), wired = useMemo(() => (net && world ? netView(world, date) : null), [net, world, date]);
  // What he holds of each country, for the gold marks on Political and the Atlas (netMarks.js).
  const holds = useMemo(() => (net || !world?.net ? null : new Map([...netView(world, date).countries].map(([name, one]) => [name, standsIn(one)]).filter(([, one]) => one.held))), [net, world, date]);
  // Whom the cameras he controls see, on the map and on its card.
  const onCamera = useMemo(() => (net && world ? peopleSeen(world, { ...when, landAt: (lng, lat) => provinceAt(model, ...placeOf(lng, lat), NEAR_KM)?.holder || "" }) : []), [net, world, when, model]);
  // The country he has open on the Net, and what waits for a town he presses there (YourNetwork.jsx, `onPlace`): `then(town)`, or `then(null)` where he gives up.
  const [entered, setEntered] = useState(""), into = net && model.country.has(entered) ? entered : "", [wanted, setWanted] = useState(null), wants = useRef(null), toward = useRef(false);
  useEffect(() => bordersAre(today.touching), [today]);
  const bordering = useMemo(() => [...(model.touching.get(into) || [])].filter(Boolean), [model, into]);
  const placed = useCallback((town) => { const then = wants.current; wants.current = null; setWanted(null); then?.(town); }, []);
  const enter = useCallback((name) => { toward.current = true; setEntered(name); }, []);
  const askTown = useCallback((then) => { wants.current?.(null); wants.current = then; setWanted({ then }); }, []);
  useEffect(() => { if (!net) placed(null); }, [net, placed]);
  // (Only as he presses it: he comes back from another map to the place he left. The card is on the page by then, so the map knows the room it has.)
  useEffect(() => { if (toward.current && into) map.current?.flyTo(model.country.get(into).main, 0.92, INTO_K); toward.current = false; }, [into, model]);
  // (A country that is gone, or a province with it, closes its card.)
  const land = open.land && model.country.has(open.land) ? open.land : null, pick = land && model.province.has(open.pick) && model.province.get(open.pick).holder === land ? open.pick : null;
  // The buttons at the top: those for the whole world, and those of the country he has open. One that says the same of every
  // province there says nothing, and is left out.
  const hurtNow = useMemo(() => { const wars = every.find(({ kind }) => kind === "wars"), all = new Map(); if (wars) for (const { id } of today.provinces) { const one = wars.value(id); if (one) all.set(id, one); } return all; }, [every, today]);
  // (On a day gone by, only where there was fighting that day: how damaged it was then isn't kept.)
  const past = day && watch.at < watch.last ? day : null;
  const hurt = useMemo(() => (past ? new Map([...past.zones, ...past.wars.flatMap((war) => war.going.map(({ province }) => province))].map((province) => [province, { war: true, damage: 0 }])) : hurtNow), [past, hurtNow]);
  const city = land ? cityIn(land, date) : null;
  // (Each layer is asked for every province: by one index of the countries, runtime/worldLookups.js.)
  const spreads = useMemo(() => {
    const within = land ? model.country.get(land).provinces : model.provinces;
    return readingWorld(world, () => every.flatMap((one) => {
      if (one.countries && !one.countries.includes(land)) return [];
      if (one.kind === "wars") return !land && hurt.size ? [{ layer: one, wars: true }] : [];
      return hasSpread(one, within, Boolean(land)) ? [{ layer: one, within }] : [];
    }).concat(city ? [{ layer: { key: "turf", name: "Turf", kind: "turf" }, turf: city }] : []));
  }, [world, every, model, land, hurt, city]);
  const night = watch?.kind === "vote" ? watching.night.slice(0, watch.at) : null, showing = night ? votes.find(({ id }) => id === watch.id)?.key : day ? "" : open.layer;
  // (A party by its short name.)
  const called = (name) => watching.night[0]?.soFar.find((side) => side.name === name)?.short || name;
  // (Only the one he has open is worked out for every province: of the others the buttons ask whether there is anything to show.)
  const found = spreads.find(({ layer }) => layer.key === showing) || null, chosen = useMemo(() => {
    if (!found?.within) return found;
    const spread = readingWorld(world, () => spreadOf(found.layer, found.within));
    return { layer: found.layer, spread, shade: shadeOf(found.layer, spread) };
  }, [found, world]), seen = watch?.kind === "vote" ? watch.at : -1;
  // While a vote is counted, only the regions that are in have a colour.
  const on = useMemo(() => { if (!chosen?.spread || seen < 0) return chosen; const known = new Set(watching.night.slice(0, seen).map(({ id }) => id)); return { ...chosen, shade: (province) => (known.has(province.id) ? chosen.shade(province) : UNKNOWN) }; }, [chosen, seen, watching.night]);
  const layer = on?.layer || null;
  const watched = Boolean(watch);
  const ready = Boolean(world);
  // (What is gone is forgotten, or it would open by itself where he looks back at days when it was still there. Not while he watches those.)
  useEffect(() => {
    if (!ready) return;
    writeLeft(game, open);
    if (!watched && (open.land !== land || open.pick !== pick)) setOpen((now) => (now === open ? { ...now, land, pick } : now));
  }, [game, ready, open, land, pick, watched]);

  // How much of the screen is not the map's own: the card, and what stands along the edges.
  const room = useCallback(() => {
    const wide = window.innerWidth, high = window.innerHeight, held = isFolded() ? null : card.current?.getBoundingClientRect(), box = held?.width ? held : null, above = top.current?.getBoundingClientRect().bottom || 80;
    const side = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--oh-right-drawer-safe-offset")) || 0;
    // (The card may stand on the bar of six: what is under it is covered as well.)
    if (wide <= 760) return [above + 8, 14, box ? Math.min(high * 0.44, box.height || high * 0.44) + (Number.parseFloat(getComputedStyle(card.current).bottom) || 0) + 12 : 90, 14];
    // (The buttons at the top stand over its left alone, so a country may reach up beside them.)
    const low = high - (bar.current?.getBoundingClientRect().top ?? high);
    const left = Math.max(0, (top.current?.getBoundingClientRect().left || 0) - 14);
    return box ? [100, wide - box.left + 20, Math.max(70, low + 14), 40 + left] : [20, side + 10, Math.max(20, low), 10 + left];
  }, []);

  const coloursRef = useRef(null);
  useTopRow(coloursRef, { phone, key: `${spreads.map((one) => one.layer.key).join()}|${Boolean(watch)}|${land}|${events}|${net}` });

  // (On a phone the buttons stand over the land itself: a name half under one can't be read, so none is begun there.)
  // (The bars lie over the map on a computer: no name of a country or a town is written under them, half seen.)
  const buttons = useRef([]), bars = useRef([]);
  useLayoutEffect(() => {
    const now = phone ? [...top.current.querySelectorAll("button, p"), ...zoom.current.querySelectorAll("button"), words(top.current.querySelector("h1"))].map((one) => one.getBoundingClientRect()).map(({ left, top: high, right, bottom }) => [left, high, right, bottom]) : [];
    const over = phone ? [] : [...document.querySelectorAll(BARS)].map((one) => one.getBoundingClientRect()).filter(({ width }) => width).map(({ left, top: high, right, bottom }) => [left - 4, high - 2, right + 4, bottom + 2]);
    if (String(now) === String(buttons.current) && String(over) === String(bars.current)) return;
    buttons.current = now; bars.current = over;
    map.current?.draw();
  });

  const [street, setStreet] = useState(null), [toTurf, setToTurf] = useState(0);
  const closeStreet = useCallback(() => setStreet(null), []);
  // The plot he has open on the Atlas (plots/plots.js): its card stands in the place of the country's till he closes it.
  // `piece`: how much of it he wants, in square metres, 0 for all of it.
  const [pressed, setPlot] = useState(null), [piece, setPiece] = useState(0), plotNow = useRef(null), closePlot = useCallback(() => setPlot(null), []);
  // The card of places and markers (places/): "list", "spot" with the one he has open, or "markers"; `tiles`: the places on the street map's tiles, or null till they are here.
  const [side, setSide] = useState(null), [tiles, setTiles] = useState(null), sideNow = useRef(null), toSpot = useRef(null), closeSide = useCallback(() => { setSide(null); setDraft(null); setPlacing(false); }, []);
  // The marker he is writing, and whether the next press on the map is where it goes.
  const [draft, setDraft] = useState(null), [placing, setPlacing] = useState(false);
  // (`street`: the area of a city he pressed, { id, at }.)
  // Those who stand together where he pressed: { rows, at }, or null.
  const [here, setHere] = useState(null);
  // (`putAt`: a press on the screen, for something of his that waits for its place: Map/pressToPlace.js.)
  // What he is looking at, by where the map is: { land, pick, away }, `away` where what he has open is off the screen (seenOn.js).
  const [looking, setLooking] = useState(NOWHERE);
  // The city he looks down into (city/), { id, name }: the one he is near, made ready out of sight, and the one he is in. `hand`: what moves that one.
  const [nearCity, setNearCity] = useState(null), [under, setUnder] = useState(null), hand = useRef(null), presses = useRef(null), flatNow = useCallback(() => map.current, []);
  const looked = useRef(null), click = useRef(null), putAt = useRef(null), putHere = useRef(null), toHis = useRef(null), bring = useRef(null), viewNow = useCallback(() => map.current?.view, []);
  useLayoutEffect(() => {
    let waiting = 0;
    const left = () => { waiting = 0; if (map.current) writeLeft(game, { view: map.current.place() }); };
    // (The same presses, on the map and in a city.)
    const does = presses.current = {
      onPlot: (one, at) => { if (!putAt.current?.(at)) { setHere(null); setStreet(null); setPiece(0); setSide(null); setPlot((was) => (was?.id === one.id ? null : one)); } },
      onSpots: (places) => setTiles(places),
      onSpot: (spot, at) => { if (!putAt.current?.(at)) { setHere(null); setStreet(null); setPlot(null); toSpot.current = { at: [spot.x, spot.y] }; setSide((was) => (was?.spot?.id === spot.id ? null : { card: "spot", spot })); } },
      onMarker: ({ id, name, colour, lng, lat }, at) => { if (!putAt.current?.(at)) { setHere(null); setStreet(null); setPlot(null); toSpot.current = { at: placeOf(lng, lat) }; setSide({ card: "markers" }); setDraft({ id, name, colour, lng, lat }); } },
      onPut: ([x, y]) => { toSpot.current = { at: [x, y] }; setPlacing(false); setSide({ card: "markers" }); setDraft((was) => ({ ...(was || { id: `marker-${crypto.randomUUID()}`, name: "", colour: "gold" }), lng: lngOf(wrapped(x)), lat: latOf(y) })); },
      onLife: (mark, at, pressed = at) => { if (putAt.current?.(pressed)) return; if (mark.rows.length > 1 || !(toHis.current?.(mark.rows[0]) || openLife(mark.rows[0]))) setHere({ rows: mark.rows, at }); },
    };
    const own = createFlatMap(canvas.current, { ...does, men: men.current, first: (at, finger) => { const what = alive.current?.under(at, finger); if (!what) return false; if (!putAt.current?.(at)) { setHere(null); setStreet(null); setListAt(null); alive.current.press(what); } return true; }, over: (at) => Boolean(alive.current?.point(at)), ball: (redraw) => createBall(globe.current, EARTH_LOOK, { redraw, still: reduceMotionEnabled }), onNoBall: () => setMapSettingValue(MAP_SETTING_KEYS.mapMode, "political"), room, off: () => buttons.current, bars: () => bars.current, names, still: reduceMotionEnabled, onClick: (province, how) => click.current?.(province, how), onTurf: (id, at) => { if (!putAt.current?.(at)) setStreet((was) => (was?.id === id ? null : { id, at })); }, onView: () => { looked.current?.(); alive.current?.moved(); setHere(null); setStreet(null); setNearCity(cityNear(own.view)); hand.current?.seen(own.view); waiting ||= window.setTimeout(left, LEFT_MS); }, onOut: () => openSpace({ rise: spotNow() }), onEdge: warmSpace, start: startOver(readLeft(game).view, atlasNow()), onDraw: window.__OH_FLAT_DRAWN__ || null });
    map.current = own; const spotNow = () => ({ lng: lngOf(own.view.x), lat: latOf(own.view.y) }), unend = onFlatEnds({ spot: spotNow, land: ({ lng, lat, radius }) => { own.land(placeOf(lng, lat), scaleAsGlobe(radius, lat)); return true; } });
    over.current = createStrikesOver(sky.current, own.view, { still: reduceMotionEnabled });
    const fit = () => { own.resize(window.innerWidth, window.innerHeight, Math.min(2, window.devicePixelRatio || 1)); bring.current?.(); };
    fit();
    window.addEventListener("resize", fit);
    const { classList } = document.documentElement;
    classList.add("oh-flat-map");
    document.fonts?.load("700 20px Figtree").then(() => own.draw()).catch(() => {});
    return () => { window.clearTimeout(waiting); left(); unend(); window.removeEventListener("resize", fit); classList.remove("oh-flat-map"); own.destroy(); over.current.destroy(); map.current = over.current = null; };
  }, [room, names, game]);
  useLayoutEffect(() => { map.current?.setModel(model); }, [model]);
  // The screen a game opens under may go once this is what he sees, in its own letters: the frame after the one it is drawn in
  // (runtime/mapReadiness.js). Not for the Atlas, whose ground is the world map's.
  useEffect(() => {
    if (!ready || atlasNow()) return undefined;
    let gone = false;
    const tell = () => requestAnimationFrame(() => requestAnimationFrame(() => { if (!gone && !atlasNow()) markFlatMapDrawn(); }));
    Promise.resolve(document.fonts?.load("700 20px Figtree")).then(tell, tell);
    return () => { gone = true; };
  }, [game, ready]);
  const home = world?.person?.home || "", where = useSyncExternalStore(subscribeWhereHeIs, getWhereHeIs, getWhereHeIs), him = useMemo(() => { if (!where) return null; const [x, y] = placeOf(where.lng, where.lat); return { x, y }; }, [where]);
  const places = useMemo(() => Object.entries(regionsOf(world).kept).flatMap(([id, one]) => one.cities.map(({ name, lng, lat }) => ({ id, name, at: Number.isFinite(lng) && Number.isFinite(lat) ? placeOf(lng, lat) : null }))), [world]);
  // His robots, each squad where its job is: on the plain map and on Yours, as they are today.
  const showRobots = !watch && (!layer || layer.key === "yours"), robots = useMemo(() => {
    const by = new Map();
    if (world && showRobots) for (const one of hisRobots(world, when)) if (one.id) by.set(one.id, [...(by.get(one.id) || []), one]);
    return by;
  }, [world, when, showRobots]);
  // And the people and places in his life, on the same two.
  const owned = useMemo(() => (world ? ownedOnMap(world, { date, find, player, provinceAt: (lng, lat) => provinceAt(today, ...placeOf(lng, lat), NEAR_KM)?.id || "", centreOf: (id) => { const at = today.province.get(id)?.shape.name; return at ? { lng: lngOf(at[0]), lat: latOf(at[1]) } : null; } }) : NOTHING_OWNED), [world, date, find, player, today]);
  const things = owned.things, unplaced = owned.waiting, hidden = useHidden(), all = useMemo(() => (world ? lifeOn([...things, ...plotThings(world)], model) : NO_LIFE), [world, things, model]), life = useMemo(() => (showRobots ? all.filter((one) => !hidden.has(groupOf(one.kind))) : NO_LIFE), [all, showRobots, hidden]);
  // The living map (alive/): his people as faces, what moves and what happens, on Political and the Atlas as he plays on them. There the map itself draws only what isn't a face.
  const alive = useRef(null), living = Boolean(world) && showRobots && !net && !isGlobe && !under, daysGo = useDaysGo(), marked = useMemo(() => (living ? life.filter((one) => !isFace(one)) : life), [living, life]), [listAt, setListAt] = useState(null), [leftNow, setLeftNow] = useState(0);
  const who = useMemo(() => { const province = him && provinceAt(model, him.x, him.y, NEAR_KM); return whoIsWhere(world, all, him && { ...him, region: province ? { id: province.id, holder: province.holder } : null }, player); }, [world, all, him, model, player]);
  const story = useRuntimeState("events"), unseenIds = useUnseenEventIds(), standing = watching.standing, told = useSyncExternalStore(onLive, toldNow, toldNow), calendar = useMemo(() => calendarPlaces(when.beats), [when]);
  const tags = useMemo(() => { const spotIn = (id) => { const at = model.province.get(id)?.shape.name; return at ? { x: at[0], y: at[1], region: id } : null; }; return tagsOf({ ...storyNow(story, told, date), calendar, find, wars: standing, faces: who.faces, things: all.filter((one) => !isFace(one)), unseen: unseenIds, gone: new Set(leftAlone), spotOfRegion: (id) => spotIn(model.areaIn.get(String(id))?.id), spotOfWar: (war) => spotIn(war.going[0]?.province) }); }, [story, told, calendar, find, standing, date, who, all, unseenIds, model, leftNow]); // eslint-disable-line react-hooks/exhaustive-deps -- `leftNow`: he has left one
  const showOne = ({ kind, x, y }) => map.current?.flyToPlace([x, y], Math.max(map.current.view.k, groupOf(kind) && groupOf(kind) !== "people" ? CLOSE * 1.2 : 0.35));
  // How strong he is, the gold edges: on the map as it is and on Yours, clear of the other buttons, and not while he watches days gone by.
  const edges = !watched && (!layer || layer.key === "yours"), strong = useMemo(() => (world && edges ? hisMarks(world, { ...when, player }) : null), [world, when, player, edges]);
  // Whose streets are whose in the city he looks at (the Turf button).
  const ground = useMemo(() => (on?.turf ? cityGround(world, on.turf) : null), [world, on]), around = ground && street ? ground.find((one) => one.id === street.id) : null;
  const turf = useMemo(() => (ground ? { city: on.turf, ground, open: street?.id || "", fights: new Set(gangsOf(world).fights.flatMap((one) => (one.area ? [one.area] : ground.filter((area) => area.gang?.id === one.gang).map(({ id }) => id)))) } : null), [world, on, ground, street]);
  // (`toTurf`: how often he has asked to see it, so that asking again takes him there again.)
  useEffect(() => { if (!turf) setStreet(null); }, [turf]);
  const cityOn = turf?.city.province || "", been = useRef(0);
  useEffect(() => { if (cityOn && been.current !== toTurf) { been.current = toTurf; map.current?.flyTo(model.province.get(cityOn).shape.box, phone ? 1 : 0.88, 14); } }, [cityOn, toTurf, model, phone]);
  useLayoutEffect(() => { map.current?.show({ turf }); }, [turf]);
  useLayoutEffect(() => { map.current?.show({ net: wired, seen: onCamera, risk, into, towns: Boolean(wanted) }); if (wired) { setHere(null); setStreet(null); } }, [wired, onCamera, risk, into, wanted]);
  useLayoutEffect(() => { map.current?.show({ land: looking.away ? null : land, pick: looking.away ? null : pick, home, coloured: on?.spread ? on : null, wars: Boolean(on?.wars), hurt, him, places, robots: hidden.has("robots") ? NO_ROBOTS : robots, life: marked, far: living, strong, wired: holds, noNames, redraw: () => map.current?.draw() }); }, [land, pick, looking.away, home, on, hurt, him, places, robots, hidden, marked, living, strong, holds, noNames]);
  useEffect(() => setHere(null), [land, pick, life]);
  const plots = isAtlas && !net && !watched, bought = world?.plots;
  // Those he has, as the map draws them. (`deep`: how deep the buildings are there, as a metre is longer on the map away from the Equator.)
  const ownPlots = useMemo(() => plotsOf({ plots: bought }).map((one) => { const box = boxOf(one.rings); return { ...one, own: true, box, deep: Math.cosh((box[1] + box[3]) / 2 / EARTH_KM) }; }), [bought]);
  const plot = useMemo(() => (!pressed ? null : pressed.own ? ownPlots.find((one) => one.id === pressed.id) || null : piece ? pieceOf(pressed, pressed.at, piece) : pressed), [pressed, ownPlots, piece]);
  useEffect(() => { if (!plots && !under) setPlot(null); }, [plots, under]);
  // The bars, banks and shops of the town he is in (places/inTown.js), close up on the Atlas; and his own markers, on every map of the Earth.
  const personal = Boolean(world) && playerIsPerson(world, player), cities = useSyncExternalStore(subscribeWorldPlaceIndex, getWorldPlaceIndex, getWorldPlaceIndex).cities;
  const near = useMemo(() => (!personal || !tiles ? NO_PLACES : under ? inCity(tiles, under, where) : plots && where ? inTown(tiles, cities, where) : NO_PLACES), [under, plots, personal, where, tiles, cities]), at = useMemo(() => thereOf(worldNow, near.list, near.town, dateNow)?.id || "", [near, worldNow, dateNow]);
  const spot = side?.card === "spot" ? near.list.find((one) => one.id === side.spot.id) || side.spot : null, markers = useMemo(() => markersOf(worldNow).map((one) => ({ ...one, town: nearestTown(cities, one) })), [worldNow?.ownMarkers, cities]); // eslint-disable-line react-hooks/exhaustive-deps -- only his markers of the whole world
  const pins = useMemo(() => [...markers.filter((one) => one.id !== draft?.id), ...(draft ? [draft] : [])].map((one) => { const [x, y] = placeOf(one.lng, one.lat); return { ...one, x, y }; }), [markers, draft]);
  const spots = useMemo(() => ({ list: near.list, open: spot?.id || "", here: at, keep: [...(him && !at ? [[him.x, him.y]] : []), ...[...life, ...pins].map(({ x, y, name }) => [x, y, name.length])] }), [near, spot?.id, at, him, life, pins]);
  useEffect(() => { if (!plots && !under) setSide((was) => (was?.card === "markers" ? was : null)); }, [plots, under]);
  // A place he was led to (Business, of one he bought there): its card opens once the city is there.
  const [ledTo, setLedTo] = useState(null), askedSpot = useMemo(() => (ledTo && under ? placeAt(near.list, ledTo) : null), [ledTo, under, near]);
  useEffect(() => { if (!askedSpot) return; setLedTo(null); toSpot.current = { at: [askedSpot.x, askedSpot.y] }; setSide({ card: "spot", spot: askedSpot }); }, [askedSpot]);
  useEffect(() => { if (net || watched) closeSide(); }, [net, watched, closeSide]);
  useLayoutEffect(() => { sideNow.current = side || (placing ? NOWHERE : null); }, [side, placing]);
  useLayoutEffect(() => { map.current?.show({ spots: personal ? spots : null }); }, [personal, spots]);
  useLayoutEffect(() => { map.current?.show({ markers: watched ? NO_LIFE : pins, marker: draft?.id || "", placing: placing || Boolean(draft) }); }, [pins, draft, placing, watched]);
  // What stands in the city he looks down into, and what a press there is on.
  const spotHow = useMemo(() => { if (!spot) return {}; const land = tableProvince(provinceAt(model, ...placeOf(spot.lng, spot.lat), 30)?.id); return { country: land?.from || "", place: land?.name || "", near: standingNear(spot, near.list) }; }, [spot, near.list, model]);
  const inCityNow = useMemo(() => ({ places: near.list, open: spot?.id || "", life: lifeInCity(life), pins, him, plot, own: ownPlots, placing: placing || Boolean(draft) }), [near, spot?.id, life, pins, him, plot, ownPlots, placing, draft]);
  const pressedInCity = ({ place, life: rows, pin, plot: land1, spot: put, at: on }) => {
    const does = presses.current;
    // (Something of his that waits for its place goes where he pressed in the city: the flat map under it lies straight, and has that elsewhere.)
    if (putHere.current(put)) return;
    if (placing || draft) does.onPut(put); else if (pin) does.onMarker(pin, on); else if (rows) does.onLife({ rows }, on); else if (place) does.onSpot(place, on); else if (land1) does.onPlot(land1, on); else { closeSide(); closePlot(); setHere(null); }
  };
  // His home and his work open on a card in the city, and on their page from the flat map.
  const openInCity = under && personal ? (row) => { if (row.kind !== "home" && row.kind !== "job") return false; setHere(null); setStreet(null); setPlot(null); toSpot.current = { at: [row.x, row.y] }; setSide({ card: "his", row: { ...row, lng: lngOf(wrapped(row.x)), lat: latOf(row.y) } }); return true; } : null;
  const openPlot = (row) => { if (row.kind !== "plot") return false; openRow({ open: "plot", id: row.id }); return true; };
  useLayoutEffect(() => { toHis.current = (row) => openInCity?.(row) || openPlot(row); });
  useEffect(() => { if (!under) setSide((was) => (was?.card === "his" ? null : was)); }, [under]);
  const homeless = useMemo(() => (under && personal ? notInCity(world, owned) : NO_LIFE), [under, personal, world, owned]);
  // (The card is on the page by then, so the map knows the room it has.)
  useLayoutEffect(() => { const to = toSpot.current; toSpot.current = null; if (!to) return; if (under && !to.away) hand.current?.bring(to.at, to.k ? CLOSE_ZOOM : 0); else if (to.k) map.current?.flyToPlace(to.at, to.k); else map.current?.clear(null, to.at); });
  const showPlaces = () => { if (side?.card === "list") { closeSide(); return; } const inIt = under && where && cityNear({ x: him.x, y: him.y, k: Infinity })?.id === under.id; if (!inIt) setMapSettingValue(MAP_SETTING_KEYS.mapMode, "world"); toSpot.current = { at: placeOf(where.lng, where.lat), k: scaleOfZoom(16), away: !inIt }; setPlot(null); setHere(null); setDraft(null); setPlacing(false); setSide({ card: "list" }); };
  const showMarkers = () => { if (side?.card === "markers" || placing) { closeSide(); return; } setPlot(null); setHere(null); setSide({ card: "markers" }); };
  // One of his, pressed on its province's card: shown on the Atlas.
  const [shownPlot, setShownPlot] = useState("");
  const openRow = (row) => { if (row.open !== "plot") { openHis(row); return; } setMapSettingValue(MAP_SETTING_KEYS.mapMode, "world"); setShownPlot(row.id); };
  useEffect(() => {
    if (!plots || !shownPlot) return;
    const own = ownPlots.find((one) => one.id === shownPlot);
    setShownPlot("");
    if (own) { setPiece(0); setPlot({ id: own.id, own: true }); map.current?.flyTo(own.box, 0.5, scaleOfZoom(16.5)); }
  }, [plots, shownPlot, ownPlots]);
  useLayoutEffect(() => { plotNow.current = plot; map.current?.show({ plots, plot, own: ownPlots }); }, [plots, plot, ownPlots]);
  useLayoutEffect(() => { if (!pressed) return; if (under) { if (pressed.at) hand.current?.bring(pressed.at); } else map.current?.clear(pressed.box || null, pressed.at); }, [pressed]); // eslint-disable-line react-hooks/exhaustive-deps -- as he presses it, and not as the city opens or shuts
  // The wars on the day he is looking at: those of the country he has open lit on both sides, each side in a colour of its own.
  const wars = watching.wars, playing = Boolean(watch?.playing && watch.at < watch.last);
  const fought = useMemo(() => (land ? wars.filter((war) => war.about === land || war.leads.includes(land)) : NO_WARS), [wars, land]);
  useLayoutEffect(() => {
    const holderAt = (area) => taken.get(String(area)) ?? model.holderOf.get(String(area)), own = (name) => PALETTE[model.colour(name)] || PALETTE[6];
    const recolour = new Map(), beside = new Set();
    for (const war of fought) { const [a] = coloursOf(own(war.leads[0]), own(war.leads[1])); if (a !== own(war.leads[0])) recolour.set(war.leads[0], a); for (const side of war.ours) for (const name of side) beside.add(name); }
    const colourOf = (name) => recolour.get(name) || own(name);
    map.current?.war(wars.filter((war) => war.going.length).map((war) => ({ ...war, model, holderAt, colourOf, colours: war.leads.map(colourOf) })), { play: playing || daysGo, taken, recolour, beside });
  }, [wars, fought, taken, model, playing, daysGo]);
  // What flies that day, as it is played.
  useEffect(() => {
    if (!playing || !day || !strikes.length) return;
    const spot = (id, near) => { const province = model.province.get(id), hole = near && province ? holesOf(province)[(day.wars[0]?.day * 5 || 0) % Math.max(1, holesOf(province).length)] : null, [x, y] = hole ? [hole.x, hole.y] : province?.shape.name || []; return Number.isFinite(x) ? [lngOf(x), latOf(y)] : null; };
    const at = (end, near) => (typeof end === "string" ? spot(end, near) : Number.isFinite(end?.lng) ? [end.lng, end.lat] : null);
    const flown = strikes.map((strike, n) => ({ ...strike, id: strike.id || `film-${day.date}-${n}` })).filter((strike) => at(strike.from) && at(strike.to));
    if (flown.length) over.current?.play(flown.slice(0, 3), (strike) => ({ from: at(strike.from), to: at(strike.to, true) }));
  }, [day, strikes, playing, model]);
  useEffect(() => onStrikeFlat({ play: (list, endsOf) => over.current?.play(list, endsOf) ?? null, point: ([lng, lat]) => { const view = map.current?.view; if (!view) return undefined; const [x, y] = placeOf(lng, lat); const [px, py] = putOn(view, nearTo(x, view.x), y); return { x: px, y: py }; } }), []);
  // Each region lights as it comes in.
  const latest = night?.length && playing ? night[night.length - 1].id : "";
  useEffect(() => { if (latest) map.current?.pulse([latest]); }, [latest]);
  // What a time skip moved lights up once, when he has read what happened and is back at the map.
  const unread = unseenIds.size > 0;
  useEffect(() => {
    const key = world ? `${game}:${world.whatChanged?.to || world.regions?.on || ""}` : "";
    if (!key || key.endsWith(":") || lit === key || covered || unread || net) return;
    const seen = lit.startsWith(`${game}:`);
    lit = key;
    if (seen) map.current?.pulse(changedSince(world, when).slice(0, PULSE_MOST));
  }, [world, when, game, covered, unread, net]);

  // The map stays where he left it (B-62): only "Whole world" goes to the whole world. A country he opens from far off is flown to; one already
  // near, and a province, are only brought clear of the card, by the least the map has to move. (The card is on the page by then, so the map
  // knows the room it has.) `asked`: what he did, { at, direct, film, out }, or null where the world changed and not he, which moves nothing.
  // `at`: where he pressed, or the place he looked up. `film`: a war or a count he asked to watch is all in sight, a war from a little further
  // off, as the army that attacks comes from outside.
  const flown = useRef({ land: open.land, pick: open.pick }), asked = useRef(null);
  useEffect(() => {
    if (!ready) return;
    const was = flown.current, how = asked.current;
    if (was.land === land && was.pick === pick) return;
    flown.current = { land, pick };
    asked.current = null;
    if (!how) return;
    if (!land) { if (how.out) map.current?.goHome(); return; }
    const { main } = model.country.get(land);
    if (how.film) map.current?.flyTo(main, how.film);
    else if (was.land !== land && !how.direct) map.current?.open(main, how.at);
    else if (pick) { const { box, name } = model.province.get(pick).shape; map.current?.clear(box, how.at || [name[0], name[1]]); }
  }, [ready, land, pick, model]);
  // A drawer that opens moves the card, and so does a window of another size or a phone turned on its side: what he has open moves out from
  // under it, if it was in sight. (A drawer opened while he looked at another map as well.)
  useLayoutEffect(() => {
    bring.current = () => {
      if (!(net ? into : land) || !card.current) return;
      const { shape, main } = net ? model.country.get(into) : pick ? model.province.get(pick) : model.country.get(land);
      map.current?.clear(main || shape.box, [shape.name[0], shape.name[1]], { seen: true });
    };
  }, [land, pick, model, net, into]);
  const aside = `${drawer}:${events}`, beside = useRef(stood || aside);
  useEffect(() => {
    stood = aside;
    if (beside.current === aside) return;
    beside.current = aside;
    bring.current?.();
  }, [aside]);
  // (A country opened out of the map of religions shows its own places by them.)
  const choose = useCallback((next, how = {}) => {
    if ("pick" in next) asked.current = how;
    setOpen((now) => ({ ...now, ...next, by: how.at ? { x: wrapped(how.at[0]), y: how.at[1] } : null, layer: "layer" in next ? next.layer : next.land === undefined || next.land === now.land || now.layer === "religion" ? now.layer : "" }));
    if (next.land && window.matchMedia("(max-width: 700px)").matches) window.dispatchEvent(new CustomEvent(MAP_CARD_OPENED));
  }, []);
  useLayoutEffect(() => {
    const put = ([x, y]) => pressToPlace({ lng: lngOf(x), lat: latOf(y), atSea: () => !provinceAt(model, x, y), landAt: () => { const its = provinceAt(today, x, y); return its?.holder ? { id: its.id, country: its.holder } : null; } });
    putHere.current = put;
    putAt.current = ([x, y]) => { const { view } = map.current; return put(spotOn(view, x, y)); };
    click.current = (province, how) => {
      if (put(how.at)) return;
      if (onNet()) {
        if (!wants.current) { if (province?.holder) enter(province.holder); return; }
        const town = townPressed(model, townList(), wrapped(how.at[0]), how.at[1], TOWN_PX / map.current.view.k);
        if (town) placed(town);
        return;
      }
      setHere(null); setStreet(null);
      if (sideNow.current) { closeSide(); return; }
      if (plotNow.current) { closePlot(); return; }
      if (!province) { if (pick) choose({ pick: null }); return; }
      const { id, holder } = province;
      if (!holder) return;
      const { at } = how;
      if (holder === land) choose({ pick: id === pick ? null : id }, { at });
      // A big province close by is what he meant; from afar, its country.
      else if (how.direct(province)) choose({ land: holder, pick: id }, { at, direct: true });
      else choose({ land: holder, pick: model.country.get(holder).provinces.length === 1 ? id : null }, { at });
    };
  }, [land, pick, model, today, choose, placed, enter, closePlot, closeSide]);
  const watchFrom = (country, share) => { if (land === country && !pick) map.current?.flyTo(model.country.get(land).main, share); else choose({ land: country, pick: null }, { film: share }); };
  const showWar = (war) => { watching.watchWar(war); watchFrom(war.about, 0.8); };
  const showVote = (vote) => { watching.watchVote(vote); watchFrom(vote.country, 0.95); };
  const folded = useFolded() && !phone;
  useEffect(() => {
    let waiting = 0;
    const look = () => { waiting = 0; if (map.current) { const next = seenOn(model, map.current.view, { land, pick, room: room() }); setLooking((was) => (was.land === next.land && was.pick === next.pick && was.away === next.away ? was : next)); } };
    looked.current = () => { waiting ||= window.setTimeout(look, LOOK_MS); };
    look();
    return () => { window.clearTimeout(waiting); looked.current = null; };
  }, [model, land, pick, room]);
  const showOpen = () => { const { shape, main } = pick ? model.province.get(pick) : model.country.get(land); map.current?.flyTo(main || shape.box, 0.92, INTO_K); };
  const back = useCallback(() => { if (sideNow.current) { closeSide(); return; } if (plotNow.current) { closePlot(); return; } asked.current = null; setOpen((now) => (now.pick ? { ...now, pick: null } : NOTHING_OPEN)); }, [closePlot, closeSide]);
  // (A phone's Back: a step for the country and one for the province in it, or the second one left the game.)
  useBackToClose(Boolean(land) && !covered && !net, back);
  useBackToClose(Boolean(pick) && !covered && !net, back);
  useBackToClose(Boolean(plot) && !covered, back);
  useBackToClose(Boolean(side || placing) && !covered && !net, back);
  const leave = useCallback(() => { if (wants.current) placed(null); else setEntered(""); }, [placed]);
  useBackToClose(watched && !covered && !net, stopWatching);
  useBackToClose(Boolean(net && (into || wanted)) && !covered, leave);
  // What Escape closes on the map; on the Net the country he is in or the town he is asked for, its own card stays.
  const shuts = Boolean(net ? into || wanted : land || side || plot || placing || watched);
  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape" && !event.defaultPrevented && !escapeTaken() && !coverAtPress() && (event.target === canvas.current || card.current?.contains(event.target) || event.target === document.body || event.target.closest?.(ROUND_THE_MAP))) { if (shuts) event.preventDefault(); (onNet() ? leave : watched && !land && !side && !plot && !placing ? stopWatching : back)(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [back, leave, stopWatching, watched, land, side, plot, placing, shuts]);

  // The search box, Find me and the rest ask for a place: he is taken there.
  useEffect(() => onFlyFlat(({ lng, lat, zoom, bounds, open, province: id }) => {
    if (!map.current) return false;
    if (id) { const one = model.province.get(id); if (!one?.holder) return false; map.current.open(one.shape.box); if (!onNet()) choose({ land: one.holder, pick: id }, { direct: true }); return true; }
    if (bounds) { const [[west, south], [east, north]] = bounds, a = placeOf(west, north), b = placeOf(east, south); map.current.flyTo([a[0], a[1], b[0] < a[0] ? b[0] + WORLD_KM : b[0], b[1]], 0.85, scaleOfZoom(6.5)); return true; }
    const at = placeOf(lng, lat);
    map.current.flyToPlace(at, scaleOfZoom(zoom ?? 5));
    // A place he looked up opens the province it is in. (On the Net he is only taken there.)
    if (open && !onNet()) { const province = provinceAt(model, ...at, 30); if (province?.holder) choose({ land: province.holder, pick: province.id }, { at, direct: true }); }
    return true;
  }), [model, choose]);

  // A link to a place opens it here (GameUI/window/openSpot.js), and Back goes where he pressed it.
  const wayBack = useMapBack();
  useEffect(() => {
    if (!ready) return undefined;
    const take = () => {
      const what = takeShown();
      if (!what) return;
      if (what.turf) { const one = cityById(what.turf); if (one) { setToTurf((times) => times + 1); asked.current = null; flown.current = { land: one.country, pick: null }; setOpen({ land: one.country, pick: null, layer: "turf" }); } return; }
      if (what.net) { enter(what.net); return; }
      if (what.bounds) { flyFlat(what); return; }
      const { province = "", country = "", lng, lat, zoom = 0, spot: itsCard = false } = what, holder = model.province.get(province)?.holder;
      if (holder) flyFlat({ province }); else if (model.country.has(country)) choose({ land: country, pick: null }); else if (Number.isFinite(lng) && zoom) { setLedTo(itsCard ? { lng, lat } : null); flyFlat({ lng, lat, zoom }); } else if (Number.isFinite(lng)) flyFlat({ lng, lat, zoom: 6, open: true });
      // (Back to the map as it was, with nothing open; or it is gone, and another's card would be taken for its own.)
      else { asked.current = null; setOpen(NOTHING_OPEN); }
    };
    take();
    return onShowOnFlat(take);
  }, [ready, model, choose, enter]);
  useEffect(() => setFlatHas(() => (onNet() ? {} : pick ? { province: pick } : land ? { country: land } : {})), [land, pick]);

  const view = useMemo(() => (!world || !land ? null : pick ? provinceView(world, pick, when) : countryView2(world, land, when) || { ...EMPTY, name: land, country: land, holder: land }), [world, land, pick, when]);
  const within = useMemo(() => (land ? model.country.get(land).provinces.map(({ id, name }) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name)) : []), [land, model]);
  // How much of the other's land whoever attacks has, on the day shown.
  const own = (name) => PALETTE[model.colour(name)] || PALETTE[6];
  const boxes = pick ? NO_WARS : fought.map((war) => {
    const [side, home] = war.about === war.leads[0] ? [1, 0] : [0, 1], ofIts = (whose) => [...model.holderOf].filter(([area, who]) => (world.regionSovereigntyOverrides?.[area] || who) === whose);
    const holds = (at, areas) => ({ who: war.leads[at], taken: areas.filter(([area, who]) => war.ours[at].has(taken.get(area) ?? who)).length, of: areas.length, colour: at ? own(war.leads[1]) : coloursOf(own(war.leads[0]), own(war.leads[1]))[0] });
    // (And what the attacked have taken of the other's own land, once they have any.)
    return { war: { ...war, home }, held: [holds(side, ofIts(war.about)), ...[holds(home, ofIts(war.leads[side]))].filter((one) => one.taken > 0)] };
  });
  // (On a phone the country's card would have half the city under it.)
  const showCard = Boolean(view) && !net && !(phone && (covered || (turf && !pick))), plotIn = plot ? provinceAt(model, (plot.box[0] + plot.box[2]) / 2, (plot.box[1] + plot.box[3]) / 2, NEAR_KM) : null;
  const showSide = Boolean(side) && !placing && !net && !watched && !(phone && covered);
  return <div className="oh-flat" data-bar={onBar ? "" : undefined} data-card={!folded && (showSide || showCard || plot || (net && (into || !phone))) ? "" : undefined} data-events={events ? "" : undefined} data-back={shuts ? "" : undefined}>
    <canvas ref={men} className="oh-flat-sky" aria-hidden="true" />
    <OrbitsOver world={world} player={player} date={date} view={viewNow} shown={showRobots && !net} />
    <FleetsOver world={world} date={date} model={model} view={viewNow} shown={showRobots && !net} />
    <canvas ref={sky} className="oh-flat-sky" hidden aria-hidden="true" />
    <Alive hand={alive} view={viewNow} shown={living} date={date} faces={who.faces} lost={who.lost} things={all.filter((one) => !isFace(one))} tags={tags} texting={onBar} list={listAt} onList={() => setListAt(null)} onShow={showOne} onWar={(war) => watchFrom(war.about, 0.8)} onLeave={(id) => { leftAlone.add(id); setLeftNow((times) => times + 1); }} shared={{ world: worldNow, date: dateNow, player, round, locked: inSharedGame() }} />
    <canvas ref={globe} className="oh-flat-globe" hidden={!isGlobe} aria-hidden="true" />
    <canvas ref={canvas} tabIndex={0} aria-label={isGlobe ? "The Earth as a globe, with every country on it. Arrow keys turn it, plus and minus zoom. The lists on the card do the same as clicking." : net ? "The Net: a map of every country's systems. Arrow keys move it, plus and minus zoom." : "Political map of the world. Arrow keys move it, plus and minus zoom. The lists on the card do the same as clicking."} />
    {nearCity && !net && !isGlobe && !watched && !turf && <Suspense fallback={null}><CityView key={`${game}:${nearCity.id}`} name={nearCity.name} flat={flatNow} handRef={hand} shown={inCityNow} room={room} onPress={pressedInCity} onFound={(places) => presses.current.onSpots(places)} onOpen={setUnder} /></Suspense>}
    <div className="oh-flat-top" ref={top}>
      <div className="oh-flat-title"><h1 data-unseen={net && !phone ? "" : undefined} data-no-translate={under ? "" : undefined}>{under ? under.name : net ? "The Net" : isGlobe ? "Globe" : isAtlas ? "Atlas" : "Political"}</h1>
        {wayBack && !watch && <button type="button" className="oh-flat-back" aria-label="Back" onClick={wayBack.go}><span aria-hidden="true">‹ </span><span data-no-translate>{wayBack.said}</span></button>}</div>
      {!phone && world && <div className="oh-flat-where" data-oh-top={clear ? "left" : undefined}>
        <nav aria-label="Where you are"><button type="button" onClick={() => openSpace({ place: "orbit" })}>Space</button><button type="button" onClick={() => map.current?.goHome()}>Earth</button>{looking.land && <button type="button" data-no-translate="" onClick={() => map.current?.flyTo(model.country.get(looking.land).main, 0.92, INTO_K)}>{names(looking.land)}</button>}{looking.pick && <button type="button" data-no-translate="" onClick={() => map.current?.flyTo(model.province.get(looking.pick).shape.box, 0.92, INTO_K)}>{model.province.get(looking.pick).name}</button>}</nav>
        <UnderPath />
        {looking.away && !net && <p><span data-no-translate="">{pick ? model.province.get(pick).name : names(land)}</span> <span>is open, and off the screen</span> <button type="button" onClick={showOpen}>Show it</button></p>}
      </div>}
      {net && <><NetViews rowRef={coloursRef} risk={risk} onRisk={setRisk} /><NetKey risk={risk} /></>}
      {!net && !pick && !watch && !under && <p>{land ? (phone ? "Now tap a province" : "Now click a province") : phone ? "Tap a country" : "Click a country"}</p>}
      {!net && !under && spreads.length > 0 && !watch && (!land || within.length > 1) && <div className="oh-flat-layers" ref={coloursRef} onWheel={alongRow} role="group" aria-label="Colour the map by">
        {[{ key: "", name: "Plain" }, ...spreads.map((one) => one.layer)].map(({ key, name }) => <button key={key} type="button" aria-pressed={(layer?.key || "") === key} onClick={() => { if (key === "turf") setToTurf((times) => times + 1); choose({ layer: key }); }}>{name}</button>)}
      </div>}
      {on && !net && !under && <MapKey on={on} />}
      {under && <NotPlaced rows={homeless} onOpen={setHere} />}
      {layer?.key === "yours" && !under && !watch && !net && <NotPlaced rows={unplaced} onOpen={setHere} />}
      {layer?.key === "religion" && !watch && !net && <FoundReligion world={worldNow} at={pick ? view?.name || "" : ""} date={dateNow} player={player} round={round} />}
      {watch ? <Player bar={bar} watch={watch} date={day?.date} count={night && { name: watching.counted.find(({ id }) => id === watch.id)?.name || "", row: night[night.length - 1] || null, latest: night.length && watch.at < watch.last ? `${night[night.length - 1].name}: ${called(night[night.length - 1].ahead)}` : "", won: called(wonBy(night.at(-1), watching.night)), colours: chosen?.layer.colours, electors: electorsAll(watching.night) }} onPlay={watching.play} onGo={watching.go} onClose={watching.stop} />
        : !land && !net && <>
          {watching.lately.slice(0, 2).map((war) => <button key={war.id} type="button" className="oh-flat-watch" onClick={() => showWar(war)}><span>Watch</span>: <span data-no-translate>{`${war.title}, ${shortDay(war.from)} to ${shortDay(war.to)}`}</span></button>)}
          {watching.counted.map((vote) => <button key={vote.id} type="button" className="oh-flat-watch" onClick={() => showVote(vote)}><span>Watch the count</span>: <span data-no-translate>{vote.name}</span></button>)}
        </>}
      {/* (A country he has open says for itself on its card what Political is for.) */}
      {!watch && !under && !(net ? into : land && !isAtlas) && world && date && <ForSpace world={world} map={net ? "net" : isAtlas ? "atlas" : "political"} player={player} date={date} />}
    </div>
    <div className="oh-flat-zoom" ref={zoom}>
      <button type="button" aria-label="Zoom in" onClick={() => (under ? hand : map).current?.zoomBy(1.5)}>+</button>
      <button type="button" aria-label="Zoom out" onClick={() => (under ? hand : map).current?.zoomBy(1 / 1.5)}>−</button>
      <button type="button" onClick={() => { if (net) { setEntered(""); map.current?.goHome(); return; } if (land) asked.current = { out: true }; else map.current?.goHome(); setOpen((now) => (now.land ? NOTHING_OPEN : now)); }}>Whole world</button>
      {world && !net && !watch && <span className="oh-spot-buttons">{personal && where && <button type="button" aria-pressed={side?.card === "list" || side?.card === "spot"} onClick={showPlaces}>Places</button>}
        <button type="button" aria-pressed={side?.card === "markers" || placing} onClick={showMarkers}>Markers</button>
        {living && <button type="button" aria-expanded={Boolean(listAt)} onClick={(event) => { const box = event.currentTarget.getBoundingClientRect(); setHere(null); setListAt((was) => (was ? null : [box.left + box.width / 2, box.top])); }}>On the map</button>}</span>}
      {phone && !onBar && !watch && <button type="button" onClick={() => openPower()}>Power</button>}
      {watching.back && !watch && <button type="button" onClick={() => { offNet(); watching.lookBack(); }}>Look back</button>}
    </div>
    {around && !watch && <HereBox key={around.id} at={street.at} label={around.name} onClose={closeStreet}><AreaPart unread={unread} area={around} world={worldNow} date={dateNow} player={player} round={round} onOpen={() => { setStreet(null); openPower({ place: land, tab: "underworld" }); }} /></HereBox>}
    {!net && <LaunchHere view={viewNow} />}
    {here && <LifeHere {...here} inCity={openInCity} also={openPlot} onClose={() => setHere(null)} />}
    {watch && watching.said && <p className="oh-flat-said" aria-live="polite" data-no-translate>{watching.said}</p>}
    {net && wanted && <p className="oh-net-place" role="status"><span>{phone ? "Tap a town" : "Press a town"}</span><button type="button" onClick={() => placed(null)}>Cancel</button></p>}
    {net && world && !(phone && covered) && <NetCard frame={card} country={into} neighbours={bordering} names={names} seen={onCamera} onClose={leave} onOpen={enter} onPlace={askTown} folded={folded} canFold={!phone} />}
    {placing && <p className="oh-net-place" role="status"><span>{phone ? "Tap the map where it goes" : "Click the map where it goes"}</span><button type="button" onClick={() => { setPlacing(false); setSide({ card: "markers" }); }}>Cancel</button></p>}
    {showSide && <aside className="oh-flat-card" ref={card} aria-live="polite" key={`side:${side.card}:${spot?.id || side.row?.id || ""}`} data-folded={folded ? "" : undefined}>
      {folded ? <><FoldedStrip name={spot ? spot.name : side.card === "his" ? side.row.name : side.card === "list" ? "Places near you" : "Your markers"} /><button type="button" className="oh-flat-close" onClick={closeSide} aria-label="Close">✕</button></> : <>{!phone && <FoldButton />}
        {side.card === "list" && <PlacesList town={near.town} list={tiles && near.list} onOpen={(one) => { toSpot.current = { at: [one.x, one.y] }; setSide({ card: "spot", spot: one, listed: true }); }} onClose={closeSide} />}
        {spot && world && <SpotCard spot={spot} town={near.town} how={spotHow} world={worldNow} date={dateNow} player={player} round={round} onBack={side.listed ? () => setSide({ card: "list" }) : null} onClose={closeSide} onMarker={({ name, lng, lat }) => { setSide({ card: "markers" }); setDraft({ id: `marker-${crypto.randomUUID()}`, name, colour: "gold", lng, lat }); }} />}
        {side.card === "his" && world && <HisCard row={side.row} town={under?.name || ""} him={where} world={worldNow} date={dateNow} player={player} round={round} onClose={closeSide} />}
        {side.card === "markers" && <MarkersCard rows={markers} draft={draft} phone={phone} player={player} date={dateNow} round={round} onNew={() => { setDraft(null); setPlacing(true); }} onShow={(one) => { toSpot.current = { at: placeOf(one.lng, one.lat), k: scaleOfZoom(isAtlas ? 15 : 7) }; setDraft(null); setSide({ card: "markers" }); }} onDraft={setDraft} onClose={closeSide} />}</>}
    </aside>}
    {plot && !showSide && !(phone && covered) && <aside className="oh-flat-card" ref={card} aria-live="polite" key={`plot:${plot.id}`} data-folded={folded ? "" : undefined}>
      {folded ? <><FoldedStrip name={plotName(plot, plotIn?.name)} /><button type="button" className="oh-flat-close" onClick={closePlot} aria-label="Close plot">✕</button></> : <>{!phone && <FoldButton />}<PlotCard get={<GetToPlot plot={plot} province={plotIn?.id || ""} when={when} world={worldNow} date={dateNow} player={player} round={round} />} key={plot.own ? "own" : "land"} plot={plot} whole={pressed} place={plotIn} world={worldNow} date={dateNow} player={player} round={round} onPiece={setPiece} onOwn={(id) => { setPiece(0); setPlot(id ? { id, own: true } : null); }} onClose={closePlot} /></>}
    </aside>}
    {showCard && !plot && !showSide && <aside className="oh-flat-card" ref={card} aria-live="polite" key={pick || land} data-folded={folded ? "" : undefined}>
      {folded ? <><FoldedStrip name={names(view.name)} /><button type="button" className="oh-flat-close" onClick={back} aria-label={pick ? "Close province" : "Back to the world"}>✕</button></> : <>{!phone && <FoldButton />}<PlaceCard view={past ? { ...view, warzones: [], damage: null } : view} within={pick ? [] : within} back={pick ? land : ""} by={layer?.key || ""} first={layer?.key === "religion" ? "religion" : ""} since={pick ? keptOf(world, pick).line.on : ""} onOpen={openRow} names={names} onPick={(id) => choose({ pick: id })} onBack={() => choose({ pick: null })} onClose={back}
        get={pick && !watch && !past && <GetHere key={pick} view={view} by={open.by} him={him} within={Boolean(him) && provinceAt(model, him.x, him.y, NEAR_KM)?.id === pick} world={worldNow} date={dateNow} player={player} round={round} />}
        top={boxes.map(({ war, held }) => { const whole = watch ? null : wholeWar(world, war.id); return <WarBox key={war.id} war={war} held={held} names={names} yours={watch ? "" : partsOf(world, { war: war.id }).map((one) => one.what).join(", ")} onWatch={whole && (() => showWar(whole))} onOrders={onBar && !watch && !past && !war.over ? () => openPower({ tab: "wars" }) : null} his={onBar && leadsOf((world?.wars || []).find((one) => one.id === war.id)).some((who) => who && saysIn(world, who, { date, player }).how)} />; })}>
        {!pick && !watch && <FromAbove world={world} country={land} date={date} />}
        {!pick && !watch && <BackHere key={`back:${land}`} world={worldNow} country={land} date={dateNow} player={player} round={round} />}
        {layer?.key === "religion" && !watch && <ReligionHere key={`religion:${pick || land}`} world={worldNow} id={pick || ""} country={land} when={{ ...when, date: dateNow }} player={player} round={round} />}
        {pick && !watch && <SpendHere key={pick} world={worldNow} id={pick} date={dateNow} player={player} round={round} />}
        {pick && !watch && <RobotsHere key={`robots:${pick}`} world={worldNow} id={pick} here={(view.his || []).filter((one) => one.kind === "robot").map((one) => one.name)} date={dateNow} player={player} round={round} />}
        {pick && !watch && elects(world, land) && <button type="button" className="oh-flat-more oh-flat-power" onClick={() => openPower({ place: land, tab: "standing", stand: view.name })}>Stand here</button>}
        {!pick && <button type="button" className="oh-flat-more oh-flat-power" onClick={() => openPower({ place: land, tab: land === home ? "standing" : "politicians" })}>Power</button>}
        {!pick && led.includes(land) && <button type="button" className="oh-flat-more" onClick={() => openPower({ place: land, tab: "votes" })}>Make a law</button>}
      </PlaceCard></>}
    </aside>}
  </div>;
}
export default PoliticalMap;
