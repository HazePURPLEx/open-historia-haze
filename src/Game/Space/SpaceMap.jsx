/*! Open Historia — the one map of space, and the card beside it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// From the ground of a world, over the world, its star and the stars round that, to the whole galaxy (zoom/zoomView.js), with one card at the right that
// goes with where he is. It lies behind the date, the Advisor and the rest, as the maps of the Earth do, and comes up out of the Earth's own map and down
// into it again. What it all hangs on is `at`: { level (0 the ground, 1 a world, 2 a star, 3 the near stars, 4 the galaxy), region, star, place, spot,
// colony, page, pick }. Everything here is the game's own sums (runtime/space/): nothing is told to the AI, and each press has its Undo.
import React, { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useDoing } from "../../runtime/useDoing.js";
import { inSharedGame } from "../../multiplayer/client/sharedGameBridge.js";
import { playerIsPerson } from "../../runtime/groups.js";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { isGone } from "../../runtime/space/age/gone.js";
import { homesSeen, livedOn } from "../../runtime/space/age/homes.js";
import { seatsSeen } from "../../runtime/space/age/seats.js";
import { colourOfOther, fleetsOfOthers, othersAt, othersRound, starsOfOthers } from "../../runtime/space/map/others.js";
import { diffGameDays } from "../../runtime/gameDates.js";
import { byLanes, whereSaid } from "../../runtime/space/age/roads.js";
import { heIsOn, worldOf } from "../../runtime/space/age/whereHe.js";
import { daySaid } from "./spaceView.js";
import { goodsShown, onGoods } from "./zoom/goodsShown.js";
import { allKnown, sightOf, sightOfRegion } from "../../runtime/space/map/sight.js";
import { weaponsIn } from "../../runtime/space/age/weapons.js";
import { fieldNamed } from "../../runtime/space/age/fields.js";
import { greenOn, showsGreen, START } from "../../runtime/space/age/green.js";
import { POWERS } from "../../runtime/space/age/others.js";
import { heldSeen } from "../../runtime/space/age/powers.js";
import { regionName, regionsOf } from "../../runtime/space/age/galaxy.js";
import { barsAt } from "../../runtime/space/age/lines.js";
import { knowsNova, NOVA } from "../../runtime/space/age/nova.js";
import { NOVA_PLACES } from "../../runtime/space/age/novaWorld.js";
import { leftWith } from "../../runtime/space/age/theirs.js";
import { ageOf } from "../../runtime/space/age/record.js";
import { landAt, landGround } from "../../runtime/space/age/lands.js";
import { homeAt, homesOn, spotsSeen } from "../../runtime/space/age/settled.js";
import { normalizeSpace } from "../../runtime/space/atWork.js";
import { coloniesOf, colonyBy } from "../../runtime/space/age/standing.js";
import { himOn } from "../../runtime/space/age/him.js";
import { fleetHelm, OWN_HELM } from "../../runtime/space/age/helm.js";
import { weaponHelm } from "../../runtime/space/age/weaponHelm.js";
import { fliesRound, flownShip, shipIsAt, shipLeft } from "../../runtime/space/age/pilot.js";
import { roverOut } from "../../runtime/space/age/rover.js";
import { madeWorlds } from "./made/join/which.js";
import { shipWithHim } from "../../runtime/space/age/shipStays.js";
import { hisStars } from "../../runtime/space/age/starMap.js";
import { starNamed, starOf } from "../../runtime/space/age/stars.js";
import { moonOf, placeAt, placeName } from "../../runtime/space/places.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { ensureScreenStyles } from "../GameUI/characterScreen.jsx";
import { sendOff, useDay } from "../Live/clock.js";
import { pressSpaceTime } from "./spaceTimePress.js";
import { useOwnerColour } from "../Map/useOwnerColour.js";
import { useOwnerFlag } from "../Map/useOwnerFlag.js";
import { showEventOnTimeline } from "../GameUI/turnReveal.js";
import { FoldButton, FoldedStrip } from "../GameUI/window/Fold.jsx";
import { setFolded, useFolded } from "../GameUI/window/folded.js";
import { closeBeside, useEscape } from "../GameUI/useEscape.js";
import { useUnseenEventIds } from "../GameUI/useUnseenEvents.js";
import { CountriesCard, CountriesPage } from "./CountriesPage.jsx";
import { FactionsCard } from "./Factions.jsx";
import { PeopleCard as PeoplesCard } from "./others/PeopleCard.jsx";
import { flagColours, pictureOf } from "./flagShapes.js";
import { campedOn, flagPlot, signsOf } from "./groundSigns.js";
import { basesOf as theirBases } from "./ground/bases.js";
import { EarthCard } from "./EarthCard.jsx";
import { Own } from "./ownSaid.jsx";
import { EarthPanel } from "./earth/EarthPanel.jsx";
import { boardsOn, JobBoard, LoadsAboard, PricesOnYou, YourJobs } from "./JobBoard.jsx";
import { FleetsCard } from "./Fleets.jsx";
import { PeopleCard } from "./people/People.jsx";
import { hasCrew, peoplesMet, waitsInSpace } from "./waiting.js";
import { DarkCard } from "./galaxy/Dark.jsx";
import { GalaxyCard } from "./galaxy/GalaxyCard.jsx";
import { galaxyMarks } from "./galaxy/galaxyMarks.js";
import { RegionCard } from "./galaxy/RegionCard.jsx";
import { LifePage } from "./life/LifePage.jsx";
import { Looking } from "./Looking.jsx";
import { onWantedSpace, takeWantedSpace, wantedSpace } from "./openSpace.js";
import { LastFight } from "./Battles.jsx";
import { NextUp } from "./NextUp.jsx";
import { OverviewCard } from "./OverviewCard.jsx";
import { createSeen, roadFrom, whereFleet } from "./theirWay.js";
import { ActFilm } from "./weapons/ActFilm.jsx";
import { WorkIt } from "./weapons/AtWork.jsx";
import { OWN_SHIP } from "../../runtime/space/age/ownWay.js";
import { moverOf } from "./send/movers.js";
import { SendActs } from "./send/SendActs.jsx";
import { SendLine } from "./send/SendLine.jsx";
import { weaponsSeen } from "./weapons/onMap.js";
import { Picked } from "./weapons/Picked.jsx";
import { useWorldBars } from "./useWorldBars.js";
import { nearSaid } from "./near/nearSaid.js";
import { Acts, Corners, More, Tools } from "./near/NearCard.jsx";
import { useCardPlace } from "./near/cardPlace.js";
import { FleetNear, FleetsNear } from "./near/FleetNear.jsx";
import { RivalNear } from "./near/RivalNear.jsx";
import { ShipNear } from "./near/ShipNear.jsx";
import { useBeside } from "./near/useBeside.js";
import { useStepsAside } from "./near/useStepsAside.js";
import { useRows } from "../GameUI/window/rows.js";
import "../GameUI/window/rows.css";
import { useClear } from "../GameUI/menu/clear.js";
import { UnderPath } from "../GameUI/menu/UnderPath.jsx";
import { fleetNamed } from "../../runtime/space/age/fleets.js";
import { WorldCard } from "./WorldCard.jsx";
import { YearsGoing } from "./YearsGoing.jsx";
import { CountryPurse } from "./CountryPurse.jsx";
import { YourShip } from "./YourShip.jsx";
import { CrewCard } from "./aboard/Crew.jsx";
import { ColonyCard } from "./ColonyCard.jsx";
import { ResearchCard, ResearchTree } from "./ResearchPage.jsx";
import { sizeOf, stationBy } from "../../runtime/space/age/stations.js";
import { StarCard } from "./stars/StarCard.jsx";
import { StarsCard } from "./stars/StarsCard.jsx";
import { TakeBack } from "./TakeBack.jsx";
import { useSpaceSaid } from "./useSpaceSaid.js";
import { standsThere } from "./walk/hisCity.js";
import { barsNow } from "./world/worldLook.js";
import { SightCard, sightAt } from "./Sights.jsx"; import { HoleWorks } from "./Wares.jsx";
import { landingsOn } from "./fly/marks.js";
import { GetInSpace } from "../Getting/GetInSpace.jsx";
import { dockAt } from "./stations/door.js";
import { keepFor, keptFor, stillThere } from "./seat/kept.js";
import { SeatPause } from "./seat/SeatPause.jsx";
import { isComing, seatNow, setMode } from "./seat/seat.js";
import { useSeatNow } from "./seat/useSeat.js";
import { findHim } from "./findHim.js";
import { keepTime } from "../Live/clock.js";
import { mutateWorldState } from "../../runtime/gameState.js";
import { createZoom } from "./zoom/zoomView.js";
import { holeNamed, nearHole } from "./zoom/holes.js";
import { spaceSound } from "../../runtime/spaceSound.js";
import { earthMaps } from "./zoom/earthMaps.js";
import "../GameUI/window/window.css";
import "../GameUI/power/power.css";
import "./space.css";
import { sized } from "../../runtime/interfaceSize.js";
import "./spaceMap.css";

// What he may go to next from here. Its code is fetched a while after the map stands, one after the other, so that it is there when he goes.
const NEXT = [() => import("./fly/Flight.jsx"), () => import("./fly/FleetFlight.jsx"), () => import("./walk/Walk.jsx"), () => import("./made/join/AtStation.jsx"), () => import("./made/join/AtCity.jsx"), () => import("./aboard/Aboard.jsx")], [Flight, FleetFlight, Walk, StationWalk, CityWalk, Aboard] = NEXT.map((fetched) => lazy(fetched)), SOON = 4000;
const dateOf = (game) => String(game?.gameDate ?? "").slice(0, 10), playerOf = (game) => String(game?.country ?? ""), roundOf = (game) => Number(game?.round) || 0;
// (Its picture is made only for somebody who opens it.)
const Designer = lazy(() => import("./Designer.jsx"));
const LEVELS = ["Ground", "Planet", "Its star", "Near stars", "Galaxy"], PAGES = [["", "Here"], ["research", "Research"], ["fleets", "Ships"], ["crew", "Crew"], ["countries", "Countries"], ["factions", "Factions"], ["people", "People"], ["life", "Life"], ["peoples", "Aliens"]], TO_LOOK = new Set(["", "countries"]);
// (Whoever is up there with him is for a game about one person; and in a shared game a country only looks.)
const pageFor = (key, { person, runs }) => person || (runs && key !== "people") || TO_LOOK.has(key);
const NOTHING = () => {};
// The bars of the game that lie over the map too (GameUI/menu/Menu.jsx, time.jsx): no name is written under them.
const BARS = ["oh-menu-button", "oh-along", "oh-clear-date", "oh-live-buttons", "oh-main-quiet", "oh-seat-back"].map((one) => `.${one}`).join();
// An open page lies over the map as well, and no name sticks out from behind it. (The middle of the map stays where it is for that.)
// i18n-ignore: where it is found.
const PAGE = ".oh-win:not(.oh-space-map)";
// A way of his own of more days than this goes by a month a second, and a shorter one a day a second.
const AT_ONCE = 30;
// So long the picture of what he comes to takes to lie over what he comes from (seat/seat.css), in milliseconds.
const COMES_UP = 650;
const NOWHERE = Object.freeze({ level: 1, region: 0, star: "sun", place: "orbit", spot: "", colony: "", page: "", pick: "", form: "", stay: false, among: null });
// Where he was, for as long as the page is open: found again when he comes back in the same game.
const left = new Map();

const basesOf = (world) => normalizeSpace(world?.hisSpace).bases;
const landOf = (world, one) => homesOn(world, one.place).find(({ id }) => id === one.id)?.land || "";
const UNOWNED = "#8d9aa6";
// The flag of a colony that rules itself now.
const theirFlag = (world, colony) => { const one = leftWith(world, colony.id), at = one ? flagPlot(colony) : -1; return at < 0 ? [] : [{ at, colour: flagColours(one.id)[0], src: pictureOf(one) }]; };
// Any way of asking for somewhere, as part of `at`. (A place, a colony or a fleet by itself is enough: the rest follows from it.)
// (Asked to do something in a colony, its card opens on it: `form`.)
const partOf = (world, to) => {
  if (to.colony) { const one = colonyBy(world, to.colony) || basesOf(world).find(({ id }) => id === to.colony); return one ? { level: 0, place: one.place, star: starOf(one.place) || "sun", spot: landOf(world, one), colony: one.id, page: "", form: to.pick || "", ...to } : {}; }
  if (to.place) return { level: to.spot ? 0 : 1, star: fieldNamed(to.place)?.star || starOf(to.place) || "sun", spot: "", colony: "", page: "", pick: "", ...to };
  if (to.star) return { level: 2, place: "", spot: "", colony: "", page: "", pick: "", ...to };
  // (On the world he is at: another of its lands, or none of them.)
  if (to.spot) return { page: "", pick: "", colony: "", ...to };
  if (to.spot === "" || ("colony" in to && !to.colony && (to.level ?? 1) < 2)) return { page: "", pick: "", level: 1, spot: "", colony: "", ...to };
  if (to.region) return { level: 4, place: "", spot: "", colony: "", page: "", pick: "", ...to };
  return "level" in to ? { place: "", spot: "", colony: "", region: 0, page: "", pick: "", ...to } : to;
};
const viewOf = ({ level, star, place = "", region = 0, spot = "" }) => ({ level, star: place ? "" : star, place, region: level === 4 ? region : 0, spot: level < 2 ? spot : "" });
// The words of openSpace, and of the cards that still ask as they did for the old screen.
const wordsOf = (place, pick = "", more = {}) => (typeof place === "object" ? place : ["fleets", "peoples"].includes(place) ? { page: place, pick } : place === "stars" ? (pick ? { star: pick, ...(more.world ? { place: more.world, level: 1 } : {}) } : { level: 3 }) : place ? { place, pick } : { star: "sun" });
const askedFor = (wanted) => (wanted.sends ? { page: "fleets", pick: wanted.sends.pick, level: wanted.sends.level, star: wanted.sends.star, stay: true } : wanted.rise ? { place: "orbit", ...(wanted.others || wanted.factions ? { page: wanted.others ? "countries" : "factions", pick: wanted.craft } : {}) } : wanted.tree ? { page: "research", pick: wanted.craft } : wanted.others ? { page: "countries", pick: "" } : wanted.factions ? { page: "factions", pick: wanted.craft } : wanted.breaks ? { place: wanted.place, breaks: true } : wanted.place || wanted.craft ? { ...wordsOf(wanted.place, wanted.craft), ...(wanted.form ? { form: wanted.form } : {}) } : "level" in wanted ? { level: wanted.level, star: wanted.star || "sun", region: wanted.region || 0, ...(wanted.form ? { form: wanted.form } : {}) } : null);

// Whether it is a page, or something to do or see on one: then the card has to be open for it. (A place alone leaves it folded.)
const onCard = (to) => Boolean(to && (to.page || to.form || to.pick));

/** The Earth's own pictures, fetched before he comes up over it. */
export const warm = () => earthMaps(null);
// `page`: whichever of the game's own pages is open over the map (People, You …), and `onPage` shuts it.
export function SpaceMap({ game = "", onClose, onReady, drawer = 0, events = false, going = false, ready = true, asleep = false, page: over = null, onPage }) {
  const live = useRuntimeState("world", (value) => value), date = useRuntimeState("game", dateOf) || "", player = useRuntimeState("game", playerOf) || "", round = useRuntimeState("game", roundOf) || 0, unread = useUnseenEventIds().size > 0;
  // (What a turn has brought is on the map once he has read of it.)
  const [kept, setKept] = useState(live); useEffect(() => { if (!unread) setKept(live); }, [live, unread]);
  const world = unread ? kept : live, said = useSpaceSaid({ player, date, round }), when = useMemo(() => ({ date, round }), [date, round]);
  const away = useFolded();
  const [at, setAt] = useState(() => { const wanted = wantedSpace(), to = wanted && askedFor(wanted); return { ...NOWHERE, ...(left.get(game) || {}), page: "", form: "", breaks: false, ...(to ? partOf(live, to) : {}) }; }), broken = useRef(at.breaks ? at.place : "");
  const [told, setTold] = useState({ waiting: false, over: 0, moon: "" }), [ground, setGround] = useState(null), [plan, setPlan] = useState(null), [none, setNone] = useState(false), [sends, setSends] = useState(null), [film, setFilm] = useState(""), noFilm = useCallback(() => setFilm(""), []), [aloft, setAloft] = useState({}), [free, setFree] = useState({ left: 0, width: "100%" }), [seen] = useState(createSeen);
  const box = useRef(null), card = useRef(null), head = useRef(null), rail = useRef(null), dot = useRef(null), zoom = useRef(null), latest = useRef(null), now = useRef(null), way = useRef(null);
  useDoing(`the map of space: ${LEVELS[at.level] || "another"}${placeAt(at.place) ? `, ${at.place}` : ""}`); useDoing(ready ? "" : "opening space");
  useEffect(() => { left.set(game, at); keepFor(game, { at: { level: at.level, star: at.star, place: at.place, region: at.region, spot: at.spot, colony: at.colony } }); });

  // --- Clear view (near/): one small card beside what he pressed, and the pages behind the menu (GameUI/menu/).
  const clear = useClear(), nearFleet = clear && at.page === "fleets" && at.pick && fleetNamed(world, at.pick) ? at.pick : "", onStation = !at.page && at.level < 2 && at.place && !at.spot && !at.colony && at.pick ? stationBy(world, at.pick) : null, nearShip = clear && at.page === "fleets" && at.pick === OWN_SHIP && Boolean(flownShip(world)), rival = clear && at.page === "fleets" && at.pick && !nearFleet && !nearShip ? fleetsOfOthers(world, date).find(({ id }) => id === at.pick) || null : null, pressed = nearFleet || rival?.id || (nearShip ? OWN_SHIP : at.among?.[0] || ""), about = [at.page, pressed, at.level < 2 ? "" : at.level, at.star, at.place, at.spot, at.colony, at.region, onStation?.id || ""].join("|");
  const [wide, setWide] = useState(false), [shut, setShut] = useState(""), [opened, setOpened] = useState({ about: "", more: false }),
    // (All there is to do at the Earth has a large page of its own, whatever of it he pressed: earth/EarthPanel.jsx. While that is open the small card is away.)
    atEarth = clear && !unread && !at.page && !pressed && at.level < 2 && at.place === "orbit" && !at.spot && !at.colony, whole = atEarth ? "earth" : about, more = opened.about === whole && opened.more, large = atEarth && more, hidden = clear && !at.page && (shut === about || large), setMore = useCallback((on) => setOpened({ about: whole, more: on }), [whole]);
  useEffect(() => { if (at.place !== "orbit" || at.level > 1) setOpened((was) => (was.about === "earth" ? { about: "", more: false } : was)); }, [at.place, at.level]);
  const parts = useRef(null), line = useRef(null), table = at.page === "countries" || (at.page === "research" && (playerIsPerson(world, player) || (Boolean(player) && !inSharedGame()))), dock = !clear ? "" : (at.page && !pressed) || rival?.comes ? "right" : pressed ? ((nearFleet || nearShip || rival) && !wide ? "strip" : "") : at.level > 1 ? "left" : at.level === 0 ? "right" : "", [, openRow] = useRows(parts, { on: clear && !table && !at.colony, about: `${about}|${at.page ? at.pick : ""}`, first: Boolean(at.page) });
  const place = useCardPlace({ card, on: clear, right: drawer });
  useBeside({ card, line, zoom, box, head, on: clear && !dock && !hidden && !place.moved, what: pressed, right: drawer, looks: seen.now });
  useStepsAside(card, clear && Boolean(over));
  // (`asked`: asked for the same again, it opens again.)
  useEffect(() => { if (clear && at.form) { setMore(true); openRow(at.form); } }, [clear, at.form, at.asked, setMore, openRow]);
  // --- A look at a road from the card beside a world (SeeWay.jsx): the map goes out to it, and the card stays till he comes back or goes somewhere himself. `shut`: the card has gone, and beside his fleets the map stays with the road.
  const see = useCallback((to, { stay = false, shut = false } = {}) => {
    const had = way.current, was = latest.current?.at; way.current = to; seen.set(to ? `${to.level}:${to.star}` : "");
    if (to) zoom.current?.to(viewOf(to)); else if (had && !stay) { if (was.page && shut) { now.current = { ...was, place: "", spot: "", colony: "", ...had }; setAt((one) => ({ ...one, place: "", spot: "", colony: "", ...had })); } else zoom.current?.to(viewOf(was)); }
  }, [seen]);
  // --- Going somewhere: the card at once, and the map after it
  const go = useCallback((place, pick, more) => {
    const { world: its, at: was } = latest.current, to = partOf(its, wordsOf(place, pick, more)), next = { ...was, form: "", stay: false, among: null, ...to, asked: (was.asked || 0) + 1 }; setAt(next); setShut(""); now.current = next;
    if (onCard(to)) setFolded(false);
    if (["level", "place", "star", "spot"].some((one) => one in to) || to.region) {
      // (Anywhere else is on the map, not behind his menus: it opens there.)
      if (seatNow()?.mode === "menus") { sent.current = true; setMode("map"); }
      see(null, { stay: true }); zoom.current?.to(viewOf(next)); }
  }, [see]);
  const onTree = useCallback((tech = "") => go({ page: "research", pick: tech }), [go]), onOthers = useCallback((land = "") => go({ page: "countries", pick: land }), [go]), onFactions = useCallback((who = "") => go({ page: "factions", pick: who }), [go]), onPeople = useCallback((who = "") => go({ page: "people", pick: who }), [go]), onLife = useCallback((what = "") => go({ page: "life", pick: what }), [go]);
  useEffect(() => { ensureScreenStyles(); }, []);
  // (Let go of once it stands, and not while it is drawn: that may begin twice.)
  useEffect(() => { const first = takeWantedSpace(); if (first?.sends?.on) setSends(first.sends); if (first?.back) latest.current.goBack(); if (first && onCard(askedFor(first))) setFolded(false); return onWantedSpace(() => { const wanted = takeWantedSpace() || {}, asked = askedFor(wanted), /* (Farther out or nearer by the steps of the map: what he has picked to send stays picked.) */ keeps = asked && "level" in asked && !asked.page && !asked.place && !asked.form && latest.current.sending?.keep, to = keeps ? { ...asked, ...keeps, stay: true } : asked; setSends(wanted.sends?.on ? wanted.sends : null); if (wanted.back) latest.current.goBack(); if (onCard(to)) setFolded(false); if (wanted.rise) { const next = { ...NOWHERE, ...to }; zoom.current?.rise(wanted.rise); setAt(next); now.current = next; } else if (to) { go(to); if (to.breaks) zoom.current?.breakUp(to.place); } else setShut(""); }); }, [go]);
  const leave = useCallback((over) => latest.current.onClose(over), []);
  // (The Earth's own maps are never where Escape goes: they have their button. The map lies under what he plays and every window, also as he comes back from the Earth's: they hear the key before it.)
  const folded_ = away && !nearFleet && !nearShip && !rival;
  useEscape(() => { if (acts) setActs(null); else if (mover?.kind === "weapon") setAt({ ...at, pick: "" }); else if (clear && !table && pressed) setAt({ ...at, page: "", pick: "", stay: false, among: null }); else if (clear && !at.page && more && !hidden) setMore(false); else if (at.page && at.pick) setAt({ ...at, pick: "" }); else if (at.page) setAt({ ...at, page: "" }); else if (at.level === 4 && at.region) setAt({ ...at, region: 0 }); else if (clear && !hidden && !folded_) setShut(about); else if (seatNow()?.mode === "map") setMode("in"); else closeBeside(); }, !asleep, true);

  // --- The map itself
  useEffect(() => {
    let own = null; const root = document.documentElement; root.classList.add("oh-space-on");
    const pages = () => { const mine = box.current?.getBoundingClientRect(); return mine ? [...document.querySelectorAll(PAGE)].filter((one) => one.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map((one) => one.getBoundingClientRect()).map((one) => [one.left - mine.left, one.top - mine.top, one.right - mine.left, one.bottom - mine.top]) : []; };
    const covered = () => { const mine = box.current?.getBoundingClientRect(); return mine ? [...[head, rail, card].map((one) => one.current), ...document.querySelectorAll(BARS)].map((one) => [one?.getBoundingClientRect(), one === card.current && latest.current.clear && !one?.dataset.dock]).filter(([one]) => one?.width).map(([one, goes]) => [one.left - mine.left - 6, one.top - mine.top - 6, one.right - mine.left + 6, one.bottom - mine.top + 6, goes]) : []; };
    const onTell = ({ l, level, star, world: on, spot, region, near, waiting, flying, scale }) => {
      spaceSound().hole(star.hole ? nearHole(Math.exp(l)) : 0);
      if (dot.current) dot.current.style.top = `${((4 - scale) / 4) * 100}%`; if (flying) return;
      const was = now.current || latest.current.at, place = level < 2 ? on?.place || "" : "", next = { level, star: star.key, place, spot: level === 0 ? spot : level === 1 ? was.spot : "" }, over = level === 4 ? region?.n || 0 : 0, among = level === 3 && !near ? region?.n || 0 : 0, moon = level === 1 && on && !on.solid ? placeAt(on.place)?.lands || "" : "";
      setTold((had) => (had.waiting === waiting && had.over === over && had.moon === moon ? had : { waiting, over, moon }));
      if (way.current) { if (level === way.current.level && (level > 2 || star.key === way.current.star)) return; see(null, { stay: true }); }
      if (was.level === next.level && (level !== 3 || (was.region || 0) === among) && (level > 2 || was.star === next.star) && was.place === next.place && (level !== 0 || was.spot === next.spot)) { return; }
      const { world: its, date: day } = latest.current, home = level === 0 ? homeAt(its, place, next.spot) : null, colony = home?.colony && home.since <= day ? home.id : ""; now.current = { ...was, ...next, colony, region: level === 4 ? was.region : among };
      setAt((had) => ({ ...had, ...next, form: "", stay: false, colony, region: level === 4 ? had.region : among }));
    };
    try { own = createZoom(box.current, { still: reduceMotionEnabled, onTell, onPick: (one) => { if (one.own) { if (latest.current.clear) go({ page: "fleets", pick: OWN_SHIP, stay: true }); else latest.current.fly(); } else if (one.rival) go({ page: "fleets", pick: one.rival, stay: true }); else if (one.weapon) { const it = weaponsIn(latest.current.world).find(({ id }) => id === one.weapon); if (it) go({ page: "", pick: it.id }); } else if (one.fleet || one.fleets) go({ page: "fleets", pick: one.fleet || "", stay: Boolean(one.fleets), among: one.fleets || null }); else if (one.craft) go({ page: "", pick: one.craft, ...(latest.current.clear && normalizeSpace(latest.current.world?.hisSpace).craft.some(({ id, kind }) => id === one.craft && kind === "satellites") ? { form: "satellites" } : {}) }); else if (one.station) { setFolded(false); go({ place: one.place === "earth" ? "orbit" : one.place, pick: one.station }); } else if (one.base) { const base = basesOf(latest.current.world).find((it) => it.id === one.base); if (base) go({ place: base.place }); } else if (one.region && latest.current.sending) go({ ...one, ...latest.current.sending.keep }); else if (one.spot) go({ ...one, level: latest.current.at.spot === one.spot || latest.current.at.level === 0 ? 0 : 1 }); else go(one); }, onWorld: (place) => { const { at: was, clear: small } = latest.current; if (small && place === "orbit") go(was.place === place && was.level === 1 ? { page: "", pick: "", form: "earth" } : { place, form: "earth" }); else if (latest.current.sending) go({ place }); else setShut(""); }, onAim: setAim, onSend: (to, where) => latest.current.send(to, where), onEarth: leave, earthMaps, covered, pages, onReady, onAct: setFilm, onAloft: setAloft }); } catch (error) { console.warn("[space]", error); setNone(true); onReady(); return () => root.classList.remove("oh-space-on"); }
    zoom.current = own; own.show(latest.current.shows); const { at: first } = latest.current, wanted = latest.current.rise;
    if (wanted) own.rise(wanted); else own.put({ level: first.level, star: first.place ? "" : first.star, place: first.place, region: first.level === 4 ? first.region : 0, spot: first.level < 2 ? first.spot : "" });
    if (broken.current) { own.breakUp(broken.current); broken.current = ""; }
    own.start();
    return () => { zoom.current = null; spaceSound().hole(0); own.destroy(); root.classList.remove("oh-space-on"); };
  }, [go, leave, onReady, see]);
  useLayoutEffect(() => { document.documentElement.classList.toggle("oh-space-on", !asleep); }, [asleep]);
  useEffect(() => {
    if (asleep) return undefined; let gone = false; const late = window.setTimeout(async () => { for (const fetched of NEXT) { if (gone) return; await fetched().catch(() => {}); await new Promise((go_) => { window.setTimeout(go_, 400); }); } }, SOON);
    return () => { gone = true; window.clearTimeout(late); };
  }, [asleep]);
  // (What the map draws is where time has come to, a few days on from the save while it runs; the cards go by the save's day, and what he sends by the day he sees.)
  // --- What he has picked, here or on its card, is sent by a press of the right button on the world or the star it is to go to (send/movers.js).
  const [aim, setAim] = useState(null), [acts, setActs] = useState(null), [off, setOff] = useState(null), day = useDay(date), mover = useMemo(() => (!unread && playerIsPerson(world, player) ? moverOf(world, player, { page: at.page, pick: at.pick }, { date: day, round }) : null), [unread, world, player, at.page, at.pick, day, round]), sending = mover?.keep, sees = useMemo(() => (mover && aim ? mover.sees(aim) : null), [mover, aim]), would = off?.of === mover?.key && off ? off.its : sees, turns = useMemo(() => (mover?.back && mover.sees(mover.back)?.state === "goes" ? mover.back : null), [mover]);
  // (`off`: it was sent just now, and is being written down.)
  // (A fleet that isn't in the picture, as when he has gone to another region to find the star: the map goes out to where all of its road is seen.)
  // A ship sent on the map sets off: time that stood still goes till it is there (clock.js). He gives up his seat in the cockpit first, where he sent his own from there, or the map would stand still.
  // (`wide`: sent from the list of his ships and not by a press here, so the map goes to where all of its road is seen: `sends` below.)
  const act = async (one, to, its = null, { wide = false } = {}) => {
    setActs(null); setAim(null); if (one.open) { go(one.open); return; } const own = mover?.kind === "own", ship = own || mover?.kind === "fleet";
    if (one.home) { if (one.first) await said.write(one.first); const why = await pressSpaceTime({ what: "home" }).catch((caught) => String(caught?.message || caught)); if (why) void said.write((was) => ({ world: was, problem: why })); return; }
    if (own && seatNow()) { map.leave(); await new Promise((done) => { window.setTimeout(done, 120); }); }
    const { key } = mover, road = ship && its?.plan, out = road && (wide || !zoom.current?.placed(key)) ? { ...roadFrom(road.from, road.to), place: "", region: 0, ...sending } : wide && ship && to.place ? { place: to.place, level: 1, ...sending } : null; if (!ship) { void said.write(one.change); return; } setOff({ of: key, its }); far.current = road && out && out.level > 2 ? { key, level: out.level, star: out.star, goal: starOf(road.to) || "sun" } : null;
    // (Tried once more on the day it has come to by then.)
    let days = 0; await sendOff(async () => {
      await new Promise((done) => { window.setTimeout(done, 30); }); const { world: now, date: today, said: { write } } = latest.current, fresh = moverOf(now, player, sending, { date: today, round })?.sees(to), same = fresh?.acts?.find((each) => each.key === one.key); let due = "";
      await write(same ? same.change : (was) => ({ world: was, problem: fresh?.problem || "" }), () => { if (out) go(out); ({ days } = fresh); if (days > 0) ({ due } = fresh); }); return due;
    }, () => (own && days > AT_ONCE ? "fast" : "play")).finally(() => setOff(null));
  };
  // (To another star the map stands at the one it left, and the end of a long way is past the edge of the picture. Once the ship is there and can't be seen, the map goes after it; not if he has gone somewhere else meanwhile, or picked another.)
  const far = useRef(null);
  useEffect(() => {
    const one = far.current; if (!one || off || aloft[one.key]) return undefined;
    const later = window.setTimeout(() => {
      far.current = null; const { world: its, date: day_, at: is } = latest.current, lies = one.key === OWN_SHIP ? fliesRound(its, day_) : whereFleet(its, one.key, day_).place, seen_ = zoom.current?.placed(one.key), { width = 0, height = 0 } = document.querySelector(".oh-space-box")?.getBoundingClientRect() || {};
      if (!lies || (starOf(lies) || "sun") !== one.goal || is.level !== one.level || is.star !== one.star || is.pick !== one.key || (seen_ && seen_.x > 0 && seen_.y > 0 && seen_.x < width && seen_.y < height)) return;
      go({ level: 2, star: one.goal, place: "", region: 0, ...sending });
    }, 900); return () => window.clearTimeout(later);
  }, [aloft, off]); // eslint-disable-line react-hooks/exhaustive-deps
  const turnBack = () => { const mine = card.current?.getBoundingClientRect(), box = document.querySelector(".oh-space-box")?.getBoundingClientRect(); send(turns, [(mine?.left || 0) - free.left, (mine?.bottom || 0) - (box?.top || 0) + 70]); };
  const send = (to, [x, y]) => { if (said.busy) return true; const its = mover?.sees(to); setActs(null); if (!its) return false; /* (The Scythe and the Long Stone strike a region: a press on the world one stands by comes close to it, and it stays picked.) */ if (its.state === "there") { if (mover.kind === "weapon" && to.place && latest.current.at.level > 1) zoom.current?.to({ level: 1, place: to.place }); return false; } if (its.state === "goes") { if (its.acts.length > 1 || its.asks) setActs({ of: mover.key, name: its.name, all: its.acts, to, its, x: x + free.left, y }); else void act(its.acts[0], to, its); } return true; };
  useEffect(() => { setActs(null); }, [mover?.key, at.level, at.star, at.place]);
  // (One he sent from the list of his ships, send/ShipsPanel.jsx: it goes as soon as the map stands with it picked.)
  useEffect(() => { if (!sends || !ready || mover?.key !== sends.pick) return; setSends(null); const its = mover.sees(sends.on); if (its?.state === "goes") void latest.current.act(its.acts[0], sends.on, its, { wide: true }); }, [sends, ready, mover]);
  const shows = useShows(world, player, day, at, ground, would?.plan || plan, Boolean(mover));
  useLayoutEffect(() => { latest.current = { ...latest.current, clear, said, act, send, leads, sending: mover, fly, goBack, world, date, at, ground, onClose, shows, rise: latest.current?.rise ?? wantedSpace()?.rise ?? null }; zoom.current?.show(shows); });
  // (A small card lies over the map, which keeps all of the window.)
  const beside = clear && (dock !== "right" || place.moved);
  // The middle of the map is the middle of what is not covered: so it is wider than the window, by as much as the card covers.
  useLayoutEffect(() => {
    const fit = () => { const wide = window.innerWidth, its = beside ? null : card.current?.getBoundingClientRect(), from = events ? Math.min(sized(600), Math.max(sized(432), wide * 0.34)) + 12 : 0, to = its && wide > 760 ? ("folded" in card.current.dataset ? its.right : its.left) : wide - (beside ? drawer : 0), middle = (from + to) / 2, half = Math.max(middle, wide - middle); setFree((was) => (was.left === middle - half && was.width === half * 2 ? was : { left: middle - half, width: half * 2 })); };
    fit(); const watch = new ResizeObserver(fit); if (card.current) watch.observe(card.current); window.addEventListener("resize", fit); return () => { watch.disconnect(); window.removeEventListener("resize", fit); };
  }, [drawer, events, beside]);
  // (From its top, or from the part of it he was sent to: `at.form`, what he is to do there, open already; or the fleet he opened, however far down the list.)
  useEffect(() => { const box = card.current, part = box && at.form ? box.querySelector(`[data-form="${at.form}"]`) : box && at.page === "fleets" ? box.querySelector(".oh-fleet[data-open]") : null; if (box) box.scrollTop = part ? box.scrollTop + part.getBoundingClientRect().top - box.getBoundingClientRect().top - (box.querySelector(".oh-card-tools")?.offsetHeight || 12) : 0; }, [at.page, at.level, at.place, at.star, at.region, at.colony, at.pick, at.form]);

  // (The cards keep it from one drawing to the next. `again`: the world he is at goes through how it turned green, from the day it was found.)
  const played = useRef(null), [, setPlaying] = useState(false), [flies, setFlies] = useState(null), [walks, setWalks] = useState(""), [boards, setBoards] = useState(""), [station, setStation] = useState(""), [city, setCity] = useState(""), [leads, setLeads] = useState(null), seat = useSeatNow(), [from, setFrom] = useState(null), /* What he comes from, while what he goes to is made: { ship: his last wish } or { station } or { city }. It stays till that has come up over it. */ [leaves, setLeaves] = useState(null),
    // (One thing at a time: out of whatever he plays first, and it keeps where he was as he goes to the map. What he is in already he is only brought back to.)
    // (`footed`: where beside his ship he stood as he walked into a city. Out of it he is there on foot again; whatever else he begins, it is forgotten.)
    latestPlay = useRef({}), footed = useRef(null), playing = useRef(""), start = useCallback((key, set) => { if (seatNow() && playing.current === key) { setMode("in"); return; } if (seatNow()) setMode("map"); window.setTimeout(() => { setFlies(null); setLeads(null); setWalks(""); setStation(""); setCity(""); setBoards(""); setLeaves(null); footed.current = null; set(); }, 60); }, []),
    fly = useCallback((to = null) => { const wish = (had) => ({ n: (had?.n || 0) + 1, to }), kind = seatNow()?.kind; if (kind === "ship" && !to) setMode("in"); else if (!kind || kind === "ship") setFlies(wish); else start("", () => setFlies(wish)); }, [start]),
    // (At the controls of a fleet, in a ship of the kind he picked. `seen`: a trip that takes no time is over in the save, and only the map still shows it.)
    steer = useCallback((id, kind) => { const seen = zoom.current?.onWay?.(id) || null; start(`fleet:${id}`, () => setLeads((had) => ({ n: (had?.n || 0) + 1, id, kind, seen }))); }, [start]), take = useCallback((id) => start(`weapon:${id}`, () => setLeads((had) => ({ n: (had?.n || 0) + 1, id, weapon: true }))), [start]), letGo = useCallback(() => setLeads(null), []),
    board = useCallback((ship) => start(`aboard:${ship}`, () => setBoards(ship)), [start]), visit = useCallback((place) => start(`city:${place}`, () => setCity(place)), [start]), walksIn = useCallback((place, foot) => { footed.current = foot || null; setLeaves({ ship: latestPlay.current.flies, by: seatNow()?.mine }); setFlies(null); setCity(place); }, []), enter = useCallback((id) => start(`station:${id}`, () => { setFalls(""); setSeenOn(null); setStation(id); }), [start]), walkIn = useCallback((id) => start(`walk:${id}`, () => setWalks(id)), [start]), stepOut = useCallback(() => { if (seatNow()) start("", NOTHING); }, [start]), map = useMemo(() => ({ fly, steer, take, leave: stepOut, steers: leads?.id || "", board, walk: walkIn, aboard: enter, city: visit, inShip: seat?.kind === "ship", seat: seat?.kind || "", ground: setGround, open: () => { setShut(""); setMore(true); }, road: setPlan, again: () => played.current?.again(), get playing() { return Boolean(played.current?.playing); }, see, seen, breakUp: (place) => zoom.current?.breakUp(place), act: (what) => zoom.current?.play(what) }), [fly, steer, take, stepOut, leads?.id, board, enter, visit, walkIn, see, seen, seat?.kind, setMore]);
  const landed = useCallback(() => setFlies(null), []), flyOut = useCallback(() => { const foot = footed.current, { station: in_, city: on } = latestPlay.current; footed.current = null; setLeaves({ station: in_, city: on, by: seatNow()?.mine }); setStation(""); setCity(""); setFlies((had) => ({ n: (had?.n || 0) + 1, to: null, foot })); }, []);
  // What he plays is kept with the spot he is at, for the button that brings him back once the game was left in it (seat/kept.js): as it begins, whenever he stops, and as the page goes.
  const plays = flies ? { as: "ship", id: "" } : leads ? { as: leads.weapon ? "weapon" : "fleet", id: leads.id, kind: leads.kind || "" } : walks ? { as: "walk", id: walks } : boards ? { as: "aboard", id: boards } : station ? { as: "station", id: station } : city ? { as: "city", id: city } : null, key = plays ? `${plays.as}:${plays.id}` : "", spotIn = (as, id = "") => (from && from.as === as && from.id === id ? from.spot : null), keeps = useRef(null);
  useEffect(() => { playing.current = key; latestPlay.current = { flies, station, city }; });
  // (The new one has the seat by now, or he has called it off: what he came from goes once that lies over it.)
  const sat = seat?.mine; useEffect(() => { if (!leaves) return undefined; if (!key) { setLeaves(null); return undefined; } if (sat && sat === leaves.by) return undefined; const late = window.setTimeout(() => setLeaves(null), COMES_UP); return () => window.clearTimeout(late); }, [leaves, key, sat]);
  const ship = flies || leaves?.ship || null, inside = station || leaves?.station || "", town = city || leaves?.city || "";
  useEffect(() => { keeps.current = () => { if (plays && seatNow()) keepFor(game, { plays: { ...plays, spot: (!isComing() && seatNow().spot()) || spotIn(plays.as, plays.id) } }); }; });
  useEffect(() => { if (!key) return undefined; keepFor(game, { plays: { ...plays, spot: spotIn(plays.as, plays.id) } }); return () => { setFrom(null); if (!closing.current) keepFor(game, { plays: null }); }; }, [game, key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (seat && seat.mode !== "in") keeps.current(); }, [seat]);
  useEffect(() => { const gone = () => { closing.current = true; keeps.current(); }; window.addEventListener("pagehide", gone); return () => window.removeEventListener("pagehide", gone); }, []);
  const closing = useRef(false); useLayoutEffect(() => { closing.current = false; return () => { closing.current = true; }; }, []);
  const goBack = useCallback(() => {
    const { plays: had } = keptFor(game), { world: its, date: day } = latest.current; if (!had || !stillThere(its, day, had)) return; const { as, id } = had; setFrom(had);
    if (as === "ship") fly(); else if (as === "fleet") steer(id, had.kind); else if (as === "weapon") take(id); else ({ station: enter, city: visit, walk: walkIn, aboard: board })[as](id);
  }, [game, fly, steer, take, enter, visit, walkIn, board]);
  const onSave = useCallback(async () => { keeps.current(); await keepTime(); await mutateWorldState((was) => was); }, []);
  // (One without a street has its counters on the card of its world: StationsHere.jsx.)
  const [falls, setFalls] = useState(""), [seenOn, setSeenOn] = useState(null), aboardOf = useCallback(async (id, { sky = false, opens: seen = null } = {}) => {
    const one = stationBy(latest.current.world, id), walk = one && sizeOf(one).walk; setFalls(sky ? id : ""); if (!walk) await seen; if (!walk || sky) { setFlies(null); if (walk) setStation(id); else go({ pick: id }); return; }
    setSeenOn(seen); setLeaves({ ship: latestPlay.current.flies, by: seatNow()?.mine }); setFlies(null); setStation(id);
  }, [go]);
  // (One large page at a time: the Earth's own goes when one of the game's is opened, or when he plays something himself, and it shuts theirs when he opens it.)
  const others = useRef(null); others.current = { over, onPage };
  useEffect(() => { if (over) setOpened((was) => (was.about === "earth" ? { about: "", more: false } : was)); }, [over]);
  useEffect(() => { if (large && others.current.over) others.current.onPage?.(others.current.over); }, [large]);
  // (Under what he plays the map rests. As he comes to it, or to his menus, it is at the world he is at, with his ship in the middle; unless he has just asked for somewhere else.)
  const covered = Boolean(seat && seat.mode !== "map"), sent = useRef(false), mode = seat?.mode || "", aboard = seat?.kind === "ship";
  useEffect(() => { if (!covered) return undefined; const its = zoom.current; its?.rest(true); setOpened((was) => (was.about === "earth" ? { about: "", more: false } : was)); return () => its?.rest(false); }, [covered]);
  useEffect(() => {
    if (!["map", "menus"].includes(mode) || sent.current) { sent.current = false; return; } if (!aboard && !leads) return; const { world: its, date: day, at: was } = latest.current, ship = aboard ? shipOnMap(its, day) : leads.weapon ? weaponOnMap(its, leads.id, day) : fleetOnMap(its, leads.id, day); if (!ship || (mode === "menus" && was.place === ship.place && was.level === 1)) return;
    const next = { ...was, level: ship.far ? 3 : ship.way ? 2 : 1, star: starOf(ship.place) || "sun", place: ship.place, region: 0, spot: "", colony: "", form: "" }; see(null, { stay: true }); zoom.current?.put({ ...viewOf(next), ...(ship.way || !aboard ? {} : { lng: ship.lng, lat: ship.lat }) }); setAt(next); now.current = next;
  }, [mode, aboard, leads, see]);
  // (Where his ship is is written down as he leaves its controls, so a moment later: the world he looks at turns to it then.)
  const { place: shipsPlace, lng, lat } = shipOnMap(world, date) || {}, lies = useRef(`${lng},${lat}`);
  useEffect(() => {
    if (lies.current === `${lng},${lat}`) return; lies.current = `${lng},${lat}`; const { at: was } = latest.current;
    if (!["in", "pause", "menus"].includes(mode) && shipsPlace && was.place === shipsPlace && was.level === 1 && !was.spot) zoom.current?.put({ ...viewOf(was), lng, lat });
  }, [mode, shipsPlace, lng, lat]);
  const onPlayed = useCallback((place, its) => { played.current = its; zoom.current?.green(place, its?.playing ? its.shown : null); setPlaying(Boolean(its?.playing)); }, []);
  // (While he designs his ships the map lies under it, and rests.)
  const under = at.page === "fleets" && at.pick === "design"; useEffect(() => { if (!under) return undefined; zoom.current?.rest(true); return () => zoom.current?.rest(false); }, [under]);
  if (!world || !date) return null;
  const shared = { world, player, when, said, at, go, map, onTree, onOthers, onFactions, onPeople, onLife, close: onClose, plan, onPlan: setPlan, onColony: (colony) => go({ colony }), onWorld: (place) => go({ place }) };
  const star = starNamed(at.star) || holeNamed(at.star), here = clear && onStation ? onStation.name : nameOf(world, at), asks = waitsInSpace(world, date), picked = at.pick || "", person = playerIsPerson(world, player), country = !person && Boolean(player) && !inSharedGame(), runs = person || country, met = runs && peoplesMet(world, date).length > 0, crewed = person && hasCrew(world), page = (at.page === "peoples" && !met) || (at.page === "crew" && !crewed) ? "" : pageFor(at.page, { person, runs }) ? at.page : "", designing = page === "fleets" && picked === "design" && !unread;
  const letPick = () => setAt({ ...at, page: "", pick: "", stay: false, among: null });
  // (One of the few things on the small card: its part of the full one, open.)
  const onNear = (key) => { if (key === "city") { map.city(at.place); return; } if (key === "station:aboard") { map.aboard(onStation.id); return; } if (key === "station:dock") { map.fly(dockAt(onStation)); return; } if (key.startsWith("down:")) { go({ colony: key.slice(5), pick: "build" }); return; } if (key.startsWith("colony:")) { go({ colony: at.colony, pick: key.slice(7) }); setMore(true); return; } setAt({ ...at, form: key }); setMore(true); openRow(key); };
  // (On a phone the card covers half of the tree or the countries: so there it can be folded away beside them too.)
  const phone = window.innerWidth <= 760, foldable = clear ? !table && !nearFleet && !nearShip && !rival : !table || phone, folded = foldable && away, near = clear && !unread && !page ? nearSaid(world, player, at, date, { seat: map.seat }) : null;
  // (It has corners to take it by, and is as large as he made it, once there is more on it than its few lines.)
  const opens = clear && !folded && (Boolean(page && !pressed) || wide || (!pressed && (more || at.level === 0))), tools = (onClose, onFold = null) => <Tools moved={place.moved} onBack={place.back} onFold={onFold} onClose={onClose} />;
  return <><section className="ohc-screen oh-win oh-space oh-space-map" aria-label="Space" data-going={going ? "" : undefined} data-coming={ready ? undefined : ""} data-events={events ? "" : undefined} data-seat={mode || undefined} data-clear={clear ? "" : undefined} data-asleep={asleep ? "" : undefined}>
    <div className="oh-space-box" ref={box} style={free} role="application" aria-label="Space, from the ground to the galaxy. Scroll to come closer or go farther, drag to look round." />
    {at.place && at.place !== "orbit" && !fieldNamed(at.place) && !isGone(world, at.place) && showsGreen(world, at.place, date) && <Turning key={`${game}:${at.place}`} {...{ world, date, game, onPlayed }} place={at.place} ready={at.level < 2 && ready} />}
    <div className="oh-space-head" ref={head} hidden={table}>
      <nav aria-label="Where you are">{clear && at.place !== "orbit" && <button type="button" className="oh-home" onClick={() => go({ place: "orbit", ...sending })}><img src={`${import.meta.env.BASE_URL}space-age/earth/globe.webp`} alt="" draggable={false} />Earth</button>}{(!clear || at.level > 2) && <button type="button" onClick={() => go({ level: 4, ...sending })}>The galaxy</button>}{(clear ? [2, 3].includes(at.level) : at.level < 4) && <button type="button" onClick={() => go({ level: 3, star: at.star, ...sending })}>{at.level === 3 ? here : at.star === "sun" || !star?.region ? "The near stars" : regionName(world, star.region)}</button>}{at.level < 3 && <button type="button" onClick={() => go({ star: at.star, ...sending })}>{star?.name || "The Sun"}</button>}{at.level < 2 && at.place && <button type="button" onClick={() => go({ place: at.place, ...sending })}>{(!at.level && moonOf(at.place)) || placeSaid(at.place)}</button>}</nav>
      <UnderPath />
      {clear ? told.waiting ? <p>Coming down</p> : at.level === 4 && told.over && told.over !== at.region ? <p>{overSaid(world, told.over, day)}</p> : null : mover ? <SendLine mover={mover} its={would} error={said.error} /> : <p className="oh-space-hint">{told.waiting ? "Coming down" : at.level === 4 ? (told.over && told.over !== at.region ? overSaid(world, told.over, day) : "Scroll in on any star, or press a region") : at.level === 3 ? "Scroll in on any star, or press it" : at.level === 2 ? (holeNamed(at.star) ? "Drag to fly round it" : "Scroll in on a planet, or press it") : fieldNamed(at.place) || isGone(world, at.place) ? "Scroll in to go in among them" : at.place === "orbit" ? "Scroll in to go down to your maps" : at.level === 1 ? (told.moon ? `All cloud, with nowhere to land. Ships go to ${told.moon} beside it` : shows.lived?.(at.place) ? "Drag to look round" : "Scroll in to go down to it") : "Drag to look round"}</p>}
      {none && <p role="alert">Space can&apos;t be drawn: this browser gives the game no 3D.</p>}
    </div>
    {!clear && <div className="oh-space-rail" ref={rail} hidden={table} role="group" aria-label="How far off">
      <div>{[4, 3, 2, 1, 0].map((n) => <button type="button" key={n} aria-pressed={at.level === n} onClick={() => (n === 4 ? go({ level: 4, ...sending }) : zoom.current?.level(n))}>{LEVELS[n]}</button>)}</div><i><b ref={dot} /></i>
      <span><button type="button" aria-label="Closer" onClick={() => zoom.current?.by(-0.75)}>+</button><button type="button" aria-label="Farther" onClick={() => zoom.current?.by(0.75)}>−</button></span>
    </div>}
    {film && <ActFilm key={film} kind={film} onDone={noFilm} />}
    {acts && <SendActs {...acts} busy={said.busy} onPick={(one) => void act(one, acts.to, acts.its)} onClose={() => setActs(null)} />}
    <YearsGoing />
    <SeatPause onSave={onSave} />
    {ship && <Suspense fallback={null}><Flight wish={ship} said={said} player={player} go={go} bars={(place) => shows.bars?.(place) || barsNow([])} onEnd={landed} aboard={aboardOf} city={walksIn} from={spotIn("ship")} /></Suspense>}
    {leads && <Suspense fallback={null}><FleetFlight key={`${leads.n}`} {...(leads.weapon ? { weapon: leads.id } : { fleet: leads.id })} kind={leads.kind} seen={leads.seen} said={said} bars={(place) => shows.bars?.(place) || barsNow([])} onEnd={letGo} /></Suspense>}
    {walks && <Suspense fallback={null}><Walk key={walks} colony={walks} from={spotIn("walk", walks)} onEnd={() => setWalks("")} /></Suspense>}
    {inside && <Suspense fallback={falls === inside ? <div className="oh-space-aboard" /> : null}><StationWalk key={inside} station={inside} falls={falls === inside} opens={falls === inside ? null : seenOn} leaving={!station} from={spotIn("station", inside)} {...{ said, go, map }} bars={(place) => shows.bars?.(place) || barsNow([])} onFly={flyOut} onEnd={() => setStation("")} /></Suspense>}
    {town && <Suspense fallback={null}><CityWalk key={town} place={town} leaving={!city} said={said} from={spotIn("city", town)} onShip={flyOut} onEnd={() => setCity("")} /></Suspense>}
    {boards && <Suspense fallback={null}><Aboard key={boards} ship={boards} from={spotIn("aboard", boards)} bars={(place) => shows.bars?.(place) || barsNow([])} onEnd={() => setBoards("")} /></Suspense>}
    {table && <div className="oh-space oh-space-over">{page === "research" ? <ResearchTree world={world} pick={picked} onPick={onTree} /> : <CountriesPage world={world} date={date} pick={picked} onPick={onOthers} looks={!runs} />}</div>}
    {clear && !dock && !hidden && !place.moved && <i className="oh-near-line" ref={line} aria-hidden="true" />}
    <aside ref={card} aria-label={nearFleet ? fleetNamed(world, nearFleet).name : rival ? rival.name : nearShip ? "Your ship" : here} hidden={hidden} data-folded={folded ? "" : undefined} data-dock={dock || undefined} data-page={clear && dock === "right" && page ? "" : undefined} data-more={more || at.level === 0 ? "" : undefined} data-opens={opens ? (table ? "table" : pressed ? "fleet" : "") : undefined} data-moved={place.moved ? "" : undefined} {...(clear ? place.grips : {})}>
      {folded ? <FoldedStrip name={pressed ? `${at.among.length} fleets` : page ? PAGES.find(([key]) => key === page)[1] : here} translate={Boolean(page)} /> : clear && pressed && !unread ? <>
        {nearShip ? <ShipNear {...shared} tools={(onFold) => tools(letPick, onFold)} {...{ mover, would }} to={aloft[OWN_SHIP]} today={day} onBack={turns ? turnBack : null} onWide={setWide} />
          : nearFleet ? <FleetNear key={nearFleet} id={nearFleet} tools={(onFold) => tools(letPick, onFold)} {...{ world, player, when, said, map, mover, would, onPeople }} to={aloft[nearFleet]} onBack={turns ? turnBack : null} onGone={NOTHING} onWide={setWide} />
          : rival ? <RivalNear one={rival} world={world} date={date} tools={tools(letPick)} />
          : <>{tools(letPick, () => setFolded(true))}<h2>{`${at.among.length} fleets`}</h2><FleetsNear ids={at.among} {...{ world, when }} onPick={(pick) => go({ page: "fleets", pick, stay: true })} /></>}
        {runs && <TakeBack world={world} when={when} said={said} />}
      </> : <>{clear ? tools(() => { if (page) setAt({ ...at, page: "", pick: "" }); else { setShut(about); setMore(false); if (mover?.kind === "weapon") setAt({ ...at, pick: "" }); } }, foldable ? () => setFolded(true) : null) : foldable && <FoldButton />}
      {!clear && <nav className="oh-space-tabs" aria-label="Space">{PAGES.filter(([key]) => pageFor(key, { person, runs })).filter(([key]) => (key !== "peoples" || met) && (key !== "crew" || crewed)).map(([key, name]) => <button type="button" key={key} aria-pressed={page === key} onClick={() => setAt({ ...at, page: key, pick: "" })}>{name}{asks[key] > 0 && <i>{asks[key]}</i>}</button>)}</nav>}
      {!page && mover?.kind === "weapon" && <><Picked id={mover.key} {...shared} />{clear && (would || mover.going || said.error) && <SendLine mover={mover} its={would} error={said.error} />}</>}
      {(!page || clear) && <h2>{page ? PAGES.find(([key]) => key === page)[1] : here}</h2>}
      {near && <>{near.says && <p className="oh-near-says">{near.says}</p>}{near.brings && <p className="oh-near-brings" data-good={near.brings.good ? "" : undefined}>{near.brings.text}</p>}{near.credits && !more && <button type="button" className="oh-near-more" onClick={() => onNear("credits")}><span>You have {near.credits}</span><i>Change money</i></button>}</>}
      {country && !unread && !page && at.place === "orbit" && <CountryPurse world={world} player={player} />}
      {near ? <Acts acts={near.acts} onAct={onNear}><Own of={GetInSpace} own key={`${at.place}:${at.spot}:${at.colony}`} {...{ world, player, at, when, said, map, go }} /></Acts> : person && !unread && !page && <Own of={GetInSpace} key={`${at.place}:${at.spot}:${at.colony}`} {...{ world, player, at, when, said, map, go }} />}
      {near && !more && at.level === 2 && at.star === "sun" && !at.place && !at.page && <NextUp {...{ world, player, when, go, onTree }} brief most={1} />}
      {near && !more && at.level === 2 && at.star !== "sun" && !at.place && !at.page && <LastFight world={world} date={date} star={at.star} near />}
      {near && <More open={more} waits={near.waits} onPress={() => { setMore(!more); if (more) openRow(null); }} />}
      <div className={clear ? "oh-rows" : "oh-space-all"} ref={parts} hidden={Boolean(near) && !more}>
      {/* (At the Earth all of this is on its own page.) */}
      {!atEarth && <>
      {person && !unread && !page && flownShip(world) && at.level < 2 && ["", at.place === "orbit" ? "earth" : at.place].includes(fliesRound(world, date)) && !at.spot && !at.colony && <Own of={YourShip} {...shared} form="fly" />}
      {person && !unread && !page && <PricesOnYou {...{ world, player, when, said }} />}
      {person && !unread && !page && <LoadsAboard {...{ world, when, said }} />}
      {person && !unread && !page && <YourJobs {...{ world, when, said, map }} />}
      {person && !unread && !page && boardsOn(world, at, date).map((id) => <JobBoard key={id} at={id} {...{ world, player, when, said }} folded named={!at.colony} />)}
      {unread ? <><p>Finish reading the latest events first. This page has what came of them.</p><button type="button" className="oh-space-go" onClick={() => showEventOnTimeline("", { open: true })}>Read them</button></>
        : page === "research" ? <ResearchCard {...shared} pick={picked} onPick={onTree} />
        : page === "countries" ? <CountriesCard {...shared} pick={picked} onPick={onOthers} looks={!runs} />
        : page === "factions" ? <FactionsCard {...shared} pick={picked} onPick={onFactions} />
        : page === "crew" ? <CrewCard {...shared} pick={picked} onPick={(pick) => go({ page: "crew", pick })} />
        : page === "people" ? <PeopleCard {...shared} pick={picked} onPick={onPeople} />
        : page === "peoples" ? <PeoplesCard {...shared} />
        : page === "life" ? <LifePage {...shared} pick={picked} onPick={onLife} />
        : page === "fleets" ? <FleetsCard {...shared} open={picked} onOpen={(pick) => setAt({ ...at, pick })} />
        : !runs ? <Looking at={at} world={world} when={when} go={go} />
        : <Here key={`${at.level}:${at.star}:${at.place}:${at.region}:${at.colony}`} {...shared} />}
      </>}
      </div>
      {runs && !unread && <TakeBack world={world} when={when} said={said} />}</>}
      {opens && <Corners />}
    </aside>
    {designing && <Suspense fallback={null}><Designer world={world} when={when} said={said} onClose={() => setAt({ ...at, pick: "" })} /></Suspense>}
  </section>
  {large && !covered && <EarthPanel {...shared} onAsked={(to) => setAt({ ...at, ...to })} onClose={() => { setMore(false); setAt({ ...at, form: "", pick: "" }); }} />}</>;
}
export default SpaceMap;

// (`docked`: in a station it is drawn with the station, zoom/shipsOn.js.)
// Where his own ship is, on the map: where he left it, or over the first place of his there; or, between two worlds or two stars (`far`), how much of the way from one to the other is behind him.
const shipOnMap = (world, date) => {
  const place = flownShip(world) && shipIsAt(world, date), here = shipWithHim(world, date); if (!place) return flownShip(world) && here ? shipOnWay(world, date) : null; const it = [shipLeft(world)].find((one) => one?.place === place) || landingsOn(world, place, date)[0]; return { place: place === "earth" ? "orbit" : place, lng: it?.lng ?? -34, lat: it?.lat ?? 22, docked: here && Boolean(stationBy(world, himOn(world, date)?.at, date)) };
};
// Where a fleet is that he has the controls of, likewise.
const weaponOnMap = (world, id, date) => { const helm = weaponHelm(id), place = helm.round(world, date), road = helm.road(world, date) || helm.rests(world); return place ? { place: place === "earth" ? "orbit" : place } : road ? { place: "", way: true, far: farApart(road.from === "sun" ? "earth" : road.from, road.to) } : null; };
const fleetOnMap = (world, id, date) => { const place = fleetHelm(id).round(world, date); return place ? { place: place === "earth" ? "orbit" : place } : fleetNamed(world, id) ? { place: "", way: true, far: farApart(fleetNamed(world, id).leg?.from, fleetNamed(world, id).leg?.to) } : null; };
const farApart = (from, to) => (starOf(from) || "") !== (starOf(to) || "");
const shipOnWay = (world, date) => { const road = OWN_HELM.road(world, date); return road && road.due > road.left ? { place: "", far: farApart(road.from, road.to), way: { from: road.from, to: road.to, part: road.share } } : null; };
const placeSaid = (place) => (place === "orbit" ? "Earth" : fieldNamed(place)?.name || placeName(place));
const nameOf = (world, { level, region, star, place, spot, colony }) => (colony ? colonyBy(world, colony)?.name || basesOf(world).find((one) => one.id === colony)?.name || "" : place && spot ? NOVA_PLACES.find(({ key }) => key === spot && place === NOVA)?.name || landAt(place, spot)?.name || placeSaid(place) : place ? placeSaid(place) : level > 2 ? (region ? (sightOfRegion(world, region) === "dark" ? "The dark" : regionName(world, region)) : level === 4 ? "The galaxy" : "The near stars") : star === "sun" ? "The solar system" : (starNamed(star) || holeNamed(star))?.name || "Space");
// What the card says of where he is.
function Here(shared) {
  const { at } = shared;
  if (at.colony) return <ColonyCard {...shared} />;
  if (at.level === 4 || (at.level === 3 && at.region)) return at.region ? sightOfRegion(shared.world, at.region, shared.when.date) === "dark" ? <DarkCard /> : <RegionCard {...shared} /> : <GalaxyCard {...shared} />;
  if (at.level < 3 && sightAt(at)) return <SightCard at={at} world={shared.world}>{at.place ? <><WorkIt busy place={at.place} {...shared} /><WorkIt place={at.place} {...shared} /></> : <HoleWorks hole={holeNamed(at.star)} {...shared} />}</SightCard>;
  if (at.place === "orbit") return <EarthCard {...shared} />;
  if (at.place) return <WorldCard {...shared} />;
  if (at.level === 2 && at.star === "sun") return <OverviewCard {...shared} pick={at.pick} onPick={(pick) => shared.go({ pick })} />;
  return at.level === 3 ? <StarsCard {...shared} /> : <StarCard {...shared} />;
}

// A world going from how he last saw it to how it is (useWorldBars.js), for the map to draw.
function Turning({ world, place, date, game, ready, onPlayed }) {
  const its = useWorldBars(world, place, date, `${game}:${place}`, ready);
  useLayoutEffect(() => { onPlayed(place, its); });
  useEffect(() => () => onPlayed(place, null), [place, onPlayed]);
  return null;
}

// Everything the map is told of the game (zoomView.js, show). `ground`: what the card says stands there, or null for the colony as it is.
// Where he is himself, for the map's "You are here": a star, or the way between two.
const hereOf = (world, date) => { const on = heIsOn(world, date), now = on ? null : himOn(world, date), road = now && { going: [now.from || "earth", now.at, now.left, now.due], coming: [now.at, "earth", now.back?.left, now.back?.due] }[now.state]; if (!road) return { star: starOf(on || "") || "sun" }; const [from, to] = road.map((key) => worldOf(world, key, date) || key), [, , left, due] = road; return { way: { from, to, part: Math.min(1, Math.max(0, diffGameDays(left, date) / Math.max(1, diffGameDays(left, due)))) } }; };
// The region in the middle of the picture, by its name once he knows of it.
const overSaid = (world, n, date) => (sightOfRegion(world, n, date) === "dark" ? "Nobody of yours has seen what is here" : regionName(world, n));
function useShows(world, player, date, at, ground, plan, sends) {
  const goods = useSyncExternalStore(onGoods, goodsShown, goodsShown), colourOf = useOwnerColour(world?.polityOverrides, UNOWNED), flagOf = useOwnerFlag(world);
  const base = useMemo(() => {
    if (!world || !date) return {};
    const colonies = coloniesOf(world, date), stars = hisStars(world, date), green = ageOf(world).worlds, his = new Set([...colonies.map((one) => one.place), ...Object.keys(stars).filter((key) => stars[key].colonies.length)]);
    const bars = (place) => (green[place] ? barsNow(greenOn(world, place, date).bars) : START[place] ? barsNow(START[place]) : placeAt(place)?.bars ? barsNow(placeAt(place).bars) : null);
    const lines = (key) => { const row = goods ? barsAt(world, key, date) : null; return row ? row.map((one) => one.has) : null; };
    // (Asked for with every picture, so worked out once for a day. A land is called by who lives in it, once somebody does: his own before a country's base.)
    const seen = new Map(), spots = (place) => { if (!seen.has(place)) seen.set(place, spotsSeen(world, place, date, { colourOf }).map(({ his: mine, others, holder, ...land }) => { const own = holder.kind === "his" || holder.kind === "left" ? mine.find((one) => !one.due) : null, home = own || others[0]; return { ...land, his: Boolean(own), left: holder.kind === "left", others: others.length > 0, flags: others.map(({ owner }) => ({ colour: colourOf(owner), src: flagOf(owner) })), ...(home && !home.wide ? { name: own || others.length === 1 ? home.name : land.name, lng: home.lng, lat: home.lat } : {}) }; }).concat(place === NOVA ? NOVA_PLACES.map(({ key, name, spot }) => ({ id: key, name, his: false, others: false, people: 0, edge: null, ...spot })) : [])); return seen.get(place); };
    const known = new Map(), lived = (place) => { if (!known.has(place)) known.set(place, Boolean(livedOn(world, place, date))); return known.get(place); };
    // (How much he knows of each star and region: what is dark to him is neither named nor coloured, and can't be pressed.)
    const asked = new Map(), sight = { stars: allKnown(world, date), star: (key) => { if (!asked.has(key)) asked.set(key, sightOf(world, key, date)); return asked.get(key); }, region: (n) => sightOfRegion(world, n, date) }, lit = (n) => sight.region(n) !== "dark";
    // (Everybody else: the colours of all who are on a world or round a star, their fleets with the day each is there, and the stars they live at.)
    const inkOf = (one) => colourOfOther(world, one, colourOf), inks = new Map(), owners = (key) => { if (!inks.has(key)) inks.set(key, (placeAt(key) || key === "orbit" ? othersAt(world, key, date) : othersRound(world, key, date)).map(inkOf)); return inks.get(key); };
    const others = { date, stars: starsOfOthers(world, date).filter((star) => star !== "sun" && !his.has(star)).map((star) => ({ star, colours: owners(star) })), fleets: fleetsOfOthers(world, date).map((one) => ({ ...one, lanes: byLanes(world), colour: inkOf({ party: one.party, name: one.owner }), title: one.name, far: (starOf(one.from) || "") !== (starOf(one.to) || ""), says: one.flying ? `To ${whereSaid(world, one.to)}, there on ${daySaid(one.due)}` : one.comes ? `Sets out for ${whereSaid(world, one.to)} on ${daySaid(one.left)}` : "" })) };
    return { date, bars, lines, his, spots, lived, sight, owners, others, here: hereOf(world, date), marks: galaxyMarks(world, date).filter(({ region }) => !region || lit(region)), regions: [...heldSeen(world, date).flatMap(({ id, regions }) => regions.filter(lit).map((n) => ({ n, share: 0.6, colour: POWERS[id].colour, edge: POWERS[id].edge }))), ...regionsOf(world).map((one) => (leftWith(world, `r${one.n}`) ? { ...one, left: true } : one))], nova: knowsNova(world, date), weapons: weaponsSeen(world, date), homes: homesSeen(world, date), seats: seatsSeen(world, date).filter((one) => sight.star(one.star || "sun") !== "dark") };
  }, [world, date, colourOf, flagOf, goods]);
  return useMemo(() => {
    const standsAt = (place, spot) => {
      const home = homeAt(world, place, spot), colony = home?.colony ? coloniesOf(world, date).find((one) => one.id === home.id) : null;
      // (On the home of another people it is their world that is seen: its plain ground, and nothing of his, also where a colony of his stands from before.)
      if (!colony || base.homes?.[place]) return { place, ...(spot && landAt(place, spot) ? landGround(place, spot) : {}) };
      return { ...standsThere(world, colony, date), place, ...(spot && spot !== home.land ? landGround(place, spot) : {}), free: [], pick: -1, signs: signsOf(world, colony, date), flags: theirFlag(world, colony) };
    };
    // (With the bases countries have there beside it, or alone. Asked for with every picture as well, so worked out once for each place.)
    const known = new Map(), all = (place, spot) => { const key = `${place}|${spot}`; if (!known.has(key)) known.set(key, whole(place, spot)); return known.get(key); };
    const whole = (place, spot) => { if (base.homes?.[place]) return standsAt(place, spot); const is = campedOn({ ...standsAt(place, spot), ...(ground && place === at.place && spot === at.spot ? ground : {}) }, homeAt(world, place, spot), spot, date), flags = (spot && base.spots?.(place).find((one) => one.id === spot)?.flags) || []; if (!flags.length) return is; const theirs = theirBases(flags, [...(is.plots || []).map((one) => one.at), ...(is.free || [])]); return { towers: false, free: [], pick: -1, ...is, plots: [...(is.plots || []), ...theirs.plots], flags: [...(is.flags || []), ...theirs.flags] }; };
    const ship = shipOnMap(world, date); return { ...base, sends, region: at.level === 4 ? at.region : 0, ship, rover: madeWorlds() ? roverOut(world) : null, ships: { world, player, date, plan: plan && !plan.near ? plan : null, pick: at.page === "fleets" ? at.pick : "", weapon: at.page ? "" : at.pick }, ground: all };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, ground, plan, sends, player, at.level, at.region, at.place, at.spot, at.page, at.pick]);
}
