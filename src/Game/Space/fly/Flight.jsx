/*! Open Historia — flying your own ship: the whole screen round it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Keys, the pointer and what is written over the picture that scene.js draws. Time goes slowly while he flies about (Live/clock.js). Going to another world, or home, lets the
// days of the way go by, on the Earth as in space: they are worked out behind the light of the way, and the next world comes out of it, so there is nothing to wait for on a screen of
// its own. Nothing here makes a request but coming home to an Earth he had stopped, which is the ordinary skip it catches up with. On any world he flies down to
// the ground himself, lands and gets out (land/inGame.js). On the Earth he chooses a space port instead, and is in it (PortChoice.jsx). Out there he has all he has where he walks in a city (walk/afoot.js, useFoot.js, FootScreen.jsx).
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDoing } from "../../../runtime/useDoing.js";
import { createPortal } from "react-dom";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { nextTask } from "../../../runtime/nextTask.js";
import { madeLists } from "../../../runtime/makerKeep.js";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { getRuntimeValue } from "../../../runtime/runtimeStore.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { spaceSound } from "../../../runtime/spaceSound.js";
import { effectsVolume } from "../../../runtime/vaultSounds.js";
import { isGone } from "../../../runtime/space/age/gone.js";
import { withCrewUpToDate } from "../../../runtime/space/age/crewed.js";
import { designOf } from "../../../runtime/space/age/design.js";
import { asColony } from "../../../runtime/space/age/colony.js";
import { fightsHere, withFought } from "../../../runtime/space/age/bands.js";
import { huntOf, withHunted } from "../../../runtime/space/age/hunted.js";
import { withTaken } from "../../../runtime/space/age/loot.js";
import { forceSaid } from "../../../runtime/space/age/battles.js";
import { himOn, withStood } from "../../../runtime/space/age/him.js";
import { airlessIn, leakRules } from "../../../runtime/space/age/onFoot.js";
import { colonyBy } from "../../../runtime/space/age/standing.js";
import { cityBy, cityWord } from "../../../runtime/space/age/greatCities.js";
import { homeWorldOf, settledFrom } from "../../../runtime/space/age/homes.js";
import { boundFor, fliesRound, flownShip, OWN_DESIGN, shipAt, shipNamed, withLanding, withOwnCourse, withOwnTrip, withShipAt } from "../../../runtime/space/age/pilot.js";
import { policeAt, withDocked } from "../../../runtime/space/age/police.js";
import { diceOf } from "../../../runtime/space/age/fixedPlaces.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { roverOut, withRover, withShipCalled } from "../../../runtime/space/age/rover.js";
import { starOf } from "../../../runtime/space/age/stars.js";
import { placeSaid } from "../../../runtime/space/places.js";
import { stoppedOf } from "../../../runtime/space/age/stopped.js";
import { MAKER_BASE } from "../../GameUI/makerReady.js";
import AtlasCredits from "../../Map/atlas/host/AtlasCredits.jsx";
import { hourExactly, letTimeGo, passTime, timeNow, useDay, useTime } from "../../Live/clock.js";
import { TimeHere } from "../../Live/LiveTime.jsx";
import { LEAK } from "../arms/leak.js";
import { freeMouse, setMode } from "../seat/seat.js";
import { useSeat, useSlowTime } from "../seat/useSeat.js";
import { LOOKS, lookNow } from "../lighter.js";
import { createSharpness } from "../sharpness.js";
import { pressSpaceTime } from "../spaceTimePress.js";
import { createDown } from "../land/inGame.js";
import { FindsHere, useFinds } from "../made/finds/FindsHere.jsx";
import { createSignal } from "../made/finds/fromOrbit.js";
import { outingOn, placeOfFinds, stormRules, weatherOf, WHERE, withOuting } from "../../../runtime/space/age/outings.js";
import { hourOf, WEATHER } from "../../../runtime/space/age/weather.js";
import { armsAt } from "../weapons/onMap.js";
import { drawDown, farSaid, quickSaid, saidCalled, saidDown } from "../land/over.js";
import { madeWorlds } from "../made/join/which.js";
import { createAfoot } from "../walk/afoot.js";
import { goesOn, hourNow, looksIn, peopleAt, today as whoNow } from "../walk/company.js";
import { FootScreen } from "../walk/FootScreen.jsx";
import { hisCity } from "../walk/hisCity.js";
import { skyAhead } from "../walk/skySkins.js";
import { useFoot, useFootKeys } from "../walk/useFoot.js";
import { daySaid } from "../spaceView.js";
import { joinsHere, withJoined } from "../../../runtime/space/age/powerJoin.js";
import BattleScreen from "./battle/BattleScreen.jsx";
import { craftFor } from "./craft.js";
import { useJobFlight } from "./jobs/useJobFlight.jsx";
import { useMining } from "./mine/useMining.jsx";
import { useGate } from "./gate/useGate.jsx";
import { portsOn } from "../port/list.js";
import { citiesAt, cityUnder, lightAt } from "../made/join/cities.js";
import { ahead } from "../made/travel/ahead.js";
import { openDescent } from "../made/travel/passage.js";
import { landingsOn, PORT } from "./marks.js";
import { platesAhead } from "../stations/look.js";
import { Meetings } from "./Met.jsx";
import { foundReady } from "./found.js";
import { placeToFly } from "./places.js";
import { createFly } from "./scene.js";
import { townsOf } from "./towns.js";
import { partOfDay } from "../../Live/liveClock.js";
import { isConstrainedDevice } from "../../../runtime/deviceProfile.js";
import { stationBy } from "../../../runtime/space/age/stations.js";
import { OWN_HELM } from "../../../runtime/space/age/helm.js";
import { createPace } from "./pace.js";
import { partOf, travelHere } from "./traffic/here.js";
import { createWonders } from "./wonder/index.js";
import { seenOf } from "./wonder/seen.js";
import { createRoaming, roundTheSun, steered } from "./system/inGame.js";
import { drawWorlds, farSaid as overFar, wayWords } from "./system/over.js";
import FlightKeys from "./FlightKeys.jsx";
import PortChoice from "./PortChoice.jsx";
import "./flight.css";

const KEYS = { KeyW: "ahead", KeyS: "back", KeyA: "left", KeyD: "right", ShiftLeft: "boost", ShiftRight: "boost", Space: "jump", KeyG: "mine" }, GOLD = "#dba94c", RED = "#ff7a5c", INK = "#f4f1ea", number = new Intl.NumberFormat("en-GB");
// The light of the way lies over everything for at least so long, and he comes down over so many milliseconds.
const LEAST = 2.6, DOWN = 750;
const today = () => { const game = getRuntimeValue("game"); return { world: getRuntimeValue("world"), when: { date: String(game?.gameDate ?? "").slice(0, 10), round: Number(game?.round) || 0 }, player: String(game?.country ?? "") }; };
// The weather of a place and the hour it is there, and the signal of what there is to find on it, while he isn't through with it.
const weatherHour = () => hourOf(timeNow().date, hourExactly()), stormsAt = (world, place) => { const weather = weatherOf(world, place); return weather && { weather, hour: weatherHour }; };
let signal = { key: "", is: null }; const signalAt = (world, place) => { if (!WHERE[place] || outingOn(world, place)?.home) return null; const at = placeOfFinds(world, place), key = [place, at.lng, at.lat].join("|"); if (signal.key !== key) signal = { key, is: createSignal({ ...stormsAt(world, place), at }) }; return signal.is; };
// Where he can go in near a world: the Earth's space ports and the city of a people by its station, where nobody flies down to the ground, and a town of theirs on another world of their star.
const portsHere = (world, date) => { const place = fliesRound(world, date); return place === "earth" ? portsOn(world, date) : citiesAt(world, place, date); };
// What lies ready before he goes down into a city: its files, and its people, opened beside the page (made/travel/ahead.js, made/join/aheadIn.js). `QUIET`: so long, in milliseconds, after he has come there.
const QUIET = 2500, opensAhead = (port) => { const { world, when } = today(), under = cityUnder(stationBy(world, port.key, when.date)); void ahead(port.down.place, import.meta.env?.BASE_URL || "/").then(() => (under && !isConstrainedDevice() ? import("../made/join/aheadIn.js") : null)).then((it) => it?.peopleAhead(under)).catch((error) => console.warn("[flight]", error)); };
const wait = (ms) => new Promise((done) => { window.setTimeout(done, ms); });

// `from`: { foot }, where beside his ship he stood before (walk/walker.js), or null. `said`: useSpaceSaid; `go`: the map's own way of going somewhere; `bars(place)`: how green a world is; `onEnd()`: back to the map; `aboard(id, { sky })`: into a station he has docked at, or, `sky`, straight down into the city under it; `city(place, foot)`: into the city of a great people, on the world he has landed on, or into the town he picked (made/join/cities.js townOn) (`foot`: where he stood, if he was out of his ship). `wish`: { n, to, foot (where he stood as he went into a city: he is there again) }, where he pressed "Fly there" on the
// map (Getting/GetInSpace.jsx), another `n` each time, or no `to` where he only takes the controls. The map of space and his menus are a key away, and all this stands still meanwhile (seat/).
export default function Flight({ said, player, go, bars, onEnd, aboard, city: visit, wish, from = null }) {
  const [stage, setStage] = useState("wait"), [talk, setTalk] = useState(""), [land, setLand] = useState(null), [bound, setBound] = useState(""), [below, setBelow] = useState(null), [meets, setMeets] = useState(null), [city, setCity] = useState(""), [fight, setFight] = useState(null), [found, setFound] = useState(null), [asked, setAsked] = useState(false), [heads, setHeads] = useState(null);
  useDoing("flying his ship"); useDoing(stage === "wait" ? "opening it" : "");
  const canvas = useRef(null), over = useRef(null), speed = useRef(null), low = useRef(null), owed = useRef(null), fly = useRef(null), ground = useRef(null), stale = useRef(false), latest = useRef({ onEnd, go }), held = useRef({}), pointer = useRef({ x: 0, y: 0 }), renewing = useRef(false), trip = useRef(null), begun = useRef(0), stood = useRef({ place: "", gone: "", arms: "[]", as: "" }), wished = useRef(0), battle = useRef(null), footed = useRef(wish?.foot || null), docks = useRef(""), docked = useRef(null), dives = useRef(null), read = useRef(null);

  // (Out between the worlds round the Sun, on a way he steers himself: system/inGame.js.)
  const [away, setAway] = useState(false), roam = useRef(null), wonder = useRef(null), jobs = useJobFlight({ said, flying: stage === "fly" && !below, away, lands: Boolean(land), onFight: (job) => latest.current.hunt(job) });
  const mining = useMining({ where: () => { const { world, when } = today(); return fliesRound(world, when.date); }, shows: stage === "fly" });

  // Where his ship is, kept in the save: the map of space shows it there, and he begins there again.
  const keepWhere = useCallback(() => { if (latest.current.stage !== "fly" || !fly.current) return; ground.current?.keepRover(); if (roam.current?.between) { void roam.current.letGo(fly.current.state.at); return; } const { when } = today(), { place } = stood.current, its = ground.current?.where() || fly.current.where(); if (its) void mutateWorldState((world) => (its.called ? withShipCalled : withShipAt)(world, { place, lng: its.lng, lat: its.lat, turn: its.turn, landed: Boolean(its.landed) }, when)); }, []);
  // Out of the ship, and back to the map: over the world he has flown to.
  const out = useCallback(() => { keepWhere(); const { world, when } = today(), place = fliesRound(world, when.date), stands = ground.current?.where()?.key; latest.current.onEnd(); if (place) latest.current.go(stands && colonyBy(world, stands) ? { colony: stands } : { place: place === "earth" ? "orbit" : place }); }, [keepWhere]);
  // Into the city of a great people, from where he has landed, or from beside his ship: it stands there meanwhile.
  const intoCity = useCallback(() => { const foot = ground.current?.stood || null; keepWhere(); const { world, when } = today(), place = fliesRound(world, when.date); latest.current.onEnd(); latest.current.go({ place, level: 1 }); latest.current.visit(place, foot); }, [keepWhere]);
  const foot = useFoot(), { own: his, it: onFoot } = foot, afoot = below?.mode === "foot", { said: findsSaid, hears } = useFinds();
  const mode = useSeat({ kind: "ship", can: stage === "fly" && !foot.busy, closes: () => { if (meets) meets(); else if (stage === "fight") battle.current?.escape(); else return his.closes(); return true; }, spot: () => ({ foot: afoot ? his.where() : null }) });
  useEffect(() => { latest.current = { ...latest.current, gate, stage, away, mode, land, meets, said, player, go, bars, onEnd, aboard, visit, jobs, mining, afoot, hears, busy: foot.busy, near: foot.near, sets: Boolean(below?.sets) }; });
  const plays = stage === "fly" && mode === "in" && afoot && !foot.busy; useFootKeys(foot, { plays, mode });

  // --- Where he comes to, made ready
  const asIs = useCallback((place, { world, when: { date } }) => ({ place, bars: latest.current.bars(place), marks: isGone(world, place, date) ? [] : landingsOn(world, place, date), gone: isGone(world, place, date) ? "was" : "", arms: armsAt(world, place, date), storms: stormsAt(world, place) }), []);
  const standsAt = useCallback((place, is) => { stood.current = { place, gone: is.gone, arms: JSON.stringify(is.arms), as: JSON.stringify(is) }; }, []);
  const placed = useCallback(async (place, now, spot = null, { ahead: soon = false } = {}) => { await foundReady([flownShip(now.world)?.kind]); const is = asIs(place, now), had = stood.current, own = roundTheSun(place) && roam.current, lies = spot || shipAt(now.world, now.when.date), docked = !lies || lies.landed ? is.marks.find((one) => one.dock && one.key === himOn(now.world, now.when.date)?.at)?.key || "" : "", made = own ? await own.open(place, lies, docked) : await placeToFly({ ...is, gone: is.gone && had?.place === place && !had.gone ? "now" : is.gone, over: himOn(now.world, now.when.date)?.at || "", spot: spot || shipAt(now.world, now.when.date), towns: place === "earth" ? await townsOf() : [], home: homeWorldOf(now.world, place, now.when.date)?.look || "", settled: settledFrom(now.world, place, now.when.date) }); if (!own) await skyAhead(made, 24); await platesAhead(is.marks); if (!own && starOf(place) && wonder.current) made.wonders = wonder.current.elsewhere(starOf(place), made, is.gone ? null : travelHere(now.world, place, now.when.date), partOf(now.when.date)); if (!soon) standsAt(place, is); return made; }, [asIs, standsAt]);
  // On a way between two worlds round the Sun, or from one star to another, he is out there where his ship has come to, and steers it from there: the place for that, or null where there is none.
  const onWay = useCallback(async (now) => { const road = roam.current && OWN_HELM.road(now.world, now.when.date, partOfDay()); if (!steered(road)) return null; await foundReady([flownShip(now.world)?.kind]); const made = await roam.current.openOn(road); stood.current = { place: "", gone: "", arms: "[]", as: "" }; return made; }, []);
  const nothingUnder = useCallback(() => { setAway(true); setLand(null); ground.current.arrive(fly.current, craftFor(today().world), { place: { marks: [] }, skies: null, first: null }); }, []);
  // What the ground under him is made from: the world he is at, in the whole system as anywhere else.
  const dressed = useCallback((made) => ground.current.dress((made.system ? roam.current.ground() : made) || { marks: [] }), []);
  // Through a great portal of the Liss (gate/): the world behind it is made ready as he comes near, and is round him as he flies in.
  const gate = useGate({ said, talk: setTalk, load: async (place, spot, now) => { const made = await placed(place, now, spot, { ahead: true }); return { made, is: asIs(place, now), under: dressed(made) }; }, there: (place, { is, under }) => { standsAt(place, is); setLand(null); setTalk(""); setAsked(false); ground.current.arrive(fly.current, craftFor(today().world), under); } });
  // --- To another world. `place`: where to, or "" to go on with the way he is on already; `to`: a place of his there; `spot`: what of it he comes to, on this same world too. `dock`: `to` is a station, and his ship goes on into it by itself.
  const leave = useCallback(async (place, name, { to = "", spot = null, dock = false } = {}) => {
    ground.current?.up(); roam.current?.stop(); held.current = {}; setTalk(""); setLand(null); setBelow(null); setAway(false); setBound(name); setStage("trip"); begun.current = performance.now();
    await new Promise((covered) => { trip.current = covered; });
    const before = today(); let problem = "";
    if (place && place === fliesRound(before.world, before.when.date)) { /* (Only over another part of it.) */ }
    else if (place === "earth" && stoppedOf(before.world)) { problem = await pressSpaceTime({ what: "home" }); if (!problem) { latest.current.onEnd(); return; } }
    else {
      // (With no place, the way he is on already.)
      const on = roam.current?.between && roam.current.reaches(place) ? roam.current.daysTo(place, fly.current.state.at) : 0, order = (was, then) => { if (place) return on ? withOwnCourse(was, place, on, then) : withOwnTrip(was, place, then, to); const him = himOn(was, then.date); return { world: was, due: him?.state === "coming" ? him.back.due : him?.due || then.date }; };
      const { why, set } = await passTime(order); problem = why;
      if (set && place) await latest.current.said.write((was) => order(was, today().when), () => {}, { stay: true });
    }
    if (problem) setTalk(problem);
    const now = today(), next = fliesRound(now.world, now.when.date);
    // (Something needs him before he is there: the days stop for it, as they do on the map.)
    if (!next) { setStage("held"); return; }
    const goal = dock && next === place ? asIs(next, now).marks.find((one) => one.dock && one.key === to) : null;
    try { const made = await placed(next, now, next === place ? spot || (goal && { lng: goal.lng, lat: goal.lat }) : null); if (!fly.current) return; const under = dressed(made); if (!portsHere(now.world, now.when.date).length) ground.current.ahead(craftFor(now.world), under); await wait(Math.max(0, LEAST * 1000 - (performance.now() - begun.current))); if (!fly.current) return; await fly.current.arrive(made); ground.current.arrive(fly.current, craftFor(now.world), under); if (made.system) void roam.current.fill(); else roam.current.drop(); setStage("fly"); if (goal) { await wait(LEAST * 500); if (fly.current) void latest.current.down(goal); } } catch (error) { console.warn("[flight]", error); latest.current.onEnd(); }
  }, [asIs, dressed, placed]);

  useSlowTime(mode);

  // --- Down on the ground of a world he has flown to himself: that he is there now is kept as he lands. (On open ground he is on the world, at none of his places. On the Earth he is home.)
  const landedAt = useCallback(({ key, lng, lat, turn, called = false }) => {
    const { world, when } = today(), place = fliesRound(world, when.date); if (!place) return;
    void latest.current.said.write((was) => { const its = withDocked(was, place === "earth" ? "" : key || place, when); return its.problem ? its : { ...its, world: (called ? withShipCalled : withShipAt)(its.world, { place, lng, lat, turn, landed: true }, when) }; }, () => {}, { stay: true });
  }, []);
  const looks = useCallback(() => { Promise.resolve(canvas.current?.requestPointerLock?.()).catch(() => {}); }, []);
  const press = useCallback(() => { const does = ground.current?.press(); if (does === "rover") his.empty(); if (does === "out") looks(); else if (does === "in") freeMouse(); }, [looks, his]), setsDown = useCallback(() => { if (ground.current) setTalk(ground.current.drop() ? "" : "There is no level ground beside your ship for the rover."); }, []);
  // --- On foot, far from his ship, he calls it to him: it is written down where it stands once it does.
  const callShip = useCallback(() => { const how = ground.current?.call(); if (how) his.say(saidCalled(how)); }, [his]);
  // --- Into a space port of the Earth, and out of it again to space, behind the dark while it is made
  const landIn = useCallback(async (port) => {
    if (latest.current.stage !== "fly" || !port || ground.current?.on) return; if (port.dock) { setAsked(false); if (port.down && latest.current.dive(port)) return; void leave(fliesRound(today().world, today().when.date), port.name, { to: port.key, dock: true }); return; } if (port.town) { intoCity(); return; } if (stoppedOf(today().world)) { void leave("earth", "the Earth"); return; }
    held.current = {}; setTalk(""); setLand(null); setAsked(false); setHeads(port); setStage("down"); await wait(reduceMotionEnabled() ? 0 : DOWN); ground.current?.land(port); while (ground.current?.comes) await wait(80); // eslint-disable-line no-await-in-loop
    if (!ground.current) return; held.current = {}; setHeads(null); setStage("fly"); if (!ground.current.on) setTalk("You can't land there now.");
  }, [leave, intoCity]);
  const liftedOff = useCallback(async () => { if (latest.current.stage !== "fly") return; latest.current.stage = "down"; setStage("down"); await wait(reduceMotionEnabled() ? 0 : DOWN); ground.current?.up(); held.current = {}; setStage("fly"); }, []);
  // --- Down, to where he can land by itself: at his stations
  const down = useCallback(async (to) => {
    if (!to || latest.current.stage !== "fly") return; const { world, when } = today(); held.current = {};
    const key = to.key === PORT ? "" : to.key; if (!key && stoppedOf(world)) { void leave("earth", "the Earth"); return; }
    // (A station's owner may not want him: he is told before his ship goes in, and that itself, all the way.)
    const refused = to.dock && withDocked(world, to.key, when, today().player).problem; if (refused) { setTalk(refused); return; } setTalk("");
    if (to.dock && !reduceMotionEnabled()) { docks.current = to.key; setStage("dock"); await new Promise((there) => { docked.current = there; }); }
    setStage("down"); await wait(reduceMotionEnabled() ? 0 : DOWN); let landed = false, took = null;
    await latest.current.said.write((was) => { const its = withDocked(was, key, when, today().player); took = its.found || null; return its.problem ? its : { ...its, world: withShipAt(its.world, { place: stood.current.place, lng: to.lng, lat: to.lat, landed: true }, when) }; }, () => { landed = true; }, { stay: true });
    if (!landed) { fly.current?.letGo(); setStage("fly"); setTalk("You can't land there now."); return; }
    // (Police went through his ship: he reads what they took before he goes aboard.)
    if (took) { setFound(took); setStage("searched"); await new Promise((on) => { read.current = on; }); }
    const place = fliesRound(world, when.date); latest.current.onEnd();
    if (to.dock) { latest.current.go({ place: place === "earth" ? "orbit" : place, level: 1, pick: to.key }); latest.current.aboard(to.key); return; }
    latest.current.go(place === "earth" ? { place: "orbit" } : to.key === place ? { place, spot: to.land, level: to.land ? 0 : 1 } : { colony: to.key });
  }, [leave]);

  // --- Down into a city under a station, without a stop: he dives (scene.js diveTo), glowing air and clouds close round him, and the city is made under them (made/travel/passage.js). For the save he has docked at that station, with all that goes with it. Gives false where that can't be: then he docks there.
  const dive = useCallback((port) => {
    const { world, when, player: who } = today(), { kind } = flownShip(world) || {}, refused = withDocked(world, port.key, when, who).problem; if (refused) { setTalk(refused); return true; } if (fly.current.diveTo(port.down, 0) === null) return false;
    const over = openDescent({ ship: kind === OWN_DESIGN ? { design: designOf(world) } : { key: kind }, hour: lightAt(hourNow()), calm: reduceMotionEnabled() }); if (!over) { fly.current.letGo(); return false; }
    held.current = {}; setTalk(""); setLand(null); dives.current = { port, over, goes: false }; setStage("dive"); latest.current.dives = true; opensAhead(port);
    void (async () => {
      const place = stood.current.place; let landed = false, took = null; await latest.current.said.write((was) => { const its = withDocked(was, port.key, when, who); took = its.found || null; return its.problem ? its : { ...its, world: withShipAt(its.world, { place, lng: port.down.lng, lat: port.down.lat, landed: true }, when) }; }, () => { landed = true; }, { stay: true });
      if (!landed) { over.dispose(); dives.current = null; latest.current.dives = false; if (!fly.current) return; fly.current.letGo(); setStage("fly"); setTalk("You can't land there now."); return; }
      if (took) { setFound(Object.assign([...took], { down: true })); setStage("searched"); await new Promise((on) => { read.current = on; }); setStage("dive"); }
      await over.closed; if (!fly.current) return; dives.current = null; latest.current.onEnd(); latest.current.go({ place, level: 1, pick: port.key }); latest.current.aboard(port.key, { sky: true });
    })();
    return true;
  }, []);
  // --- Back from the map or his menus: whatever he has changed there is so out here too.
  const again = useCallback(async () => {
    // (Down on the ground it is made so as he comes up again.)
    if (ground.current?.on) { stale.current = true; return; } stale.current = false; if (renewing.current) return;
    const now = today(), next = flownShip(now.world) ? fliesRound(now.world, now.when.date) : "earth", its = roam.current; if (!flownShip(now.world)) { latest.current.onEnd(); return; }
    // (One he has only now taken may still have to be fetched.)
    await foundReady([flownShip(now.world).kind]); if (!fly.current) return;
    const craft = craftFor(now.world), other = craft.key !== fly.current.state.ship || JSON.stringify(craft.row) !== JSON.stringify(fly.current.state.row); fly.current.choose(craft);
    // (Still out between the worlds, bound for the same one: he flies on from where he was.)
    if (its.between && (next ? next === stood.current.place && !its.bound : boundFor(now.world, now.when.date) === its.bound)) { void its.refresh(); return; }
    if (!next) { renewing.current = true; const made = await onWay(now).finally(() => { renewing.current = false; }); if (!fly.current) return; if (made) { await fly.current.arrive(made); nothingUnder(); void its.fill(); return; } const him = himOn(now.world, now.when.date); void leave("", him?.state === "coming" ? "the Earth" : him?.to || ""); return; }
    if (next === stood.current.place && JSON.stringify(asIs(next, now)) === stood.current.as && !its.between) { if (other) ground.current.ship(craft); return; }
    if (its.on && next === stood.current.place && !its.between) { standsAt(next, asIs(next, now)); await its.refresh(); if (!fly.current) return; fly.current.renew(its.place); ground.current.arrive(fly.current, craft, dressed(its.place)); return; }
    renewing.current = true; const same = next === stood.current.place, made = await placed(next, now).finally(() => { renewing.current = false; }); if (!fly.current) return; const under = dressed(made); if (same && !made.system) fly.current.renew(made); else await fly.current.arrive(made); ground.current.arrive(fly.current, craft, under); setAway(false); if (made.system) void its.fill(); else its.drop();
  }, [asIs, dressed, leave, nothingUnder, onWay, placed, standsAt]);
  useEffect(() => { latest.current.again = again; latest.current.leave = leave; latest.current.down = down; latest.current.landIn = landIn; latest.current.dive = dive; latest.current.liftedOff = liftedOff; });
  // --- Into a battle with whoever is here (battle/BattleScreen.jsx), over all of this, and out of it again
  const fightThem = useCallback((one) => { if (!one || latest.current.stage !== "fly" || ground.current?.on) return; keepWhere(); held.current = {}; setTalk(""); setLand(null); setFight({ one, world: today().world }); setStage("fight"); }, [keepWhere]);
  // (The ship of a job of his: it hid among the rocks, and has seen him come.)
  useEffect(() => { latest.current.hunt = (job) => { const { world, when } = today(), one = huntOf(world, job, when.date); if (one) fightThem({ ...one, job }); }; });
  const placeOfFight = useCallback(async () => { const now = today(), { place } = stood.current; return placeToFly({ ...asIs(place, now), over: himOn(now.world, now.when.date)?.at || "", spot: fly.current?.where() || null, towns: [], home: homeWorldOf(now.world, place, now.when.date)?.look || "", settled: settledFrom(now.world, place, now.when.date) }); }, [asIs]);
  const fought = useCallback(async (one, result, got = []) => {
    const { when } = today(); let came = null, kept = false;
    await latest.current.said.write((is) => { const done = (one.job ? withHunted : one.beside ? withJoined : withFought)(is, latest.current.player, { fight: one, job: one.job, result, ship: flownShip(is).id }, when.date), has = got.reduce((next, thing) => withTaken(next, thing, when).world, done.world), { world: with_, rows } = withCrewUpToDate(has, when.date); came = { ...done, world: with_, crew: rows.map(({ says }) => says) }; return came; }, () => { kept = true; }, { stay: true });
    if (!kept) return { problem: "This couldn't be written down, so it hasn't happened. The fight is still there." };
    const back = ageOf(came.world).fleets.filter(({ id }) => one.fleets.includes(id)).flatMap(({ joining }) => joining || []).map(({ on }) => on).sort()[0], mends = Object.keys(result.sides[0].downed).length > 0;
    return { says: came.row.says, money: came.battle.money || 0, pay: came.pay || 0, wakes: came.wakes?.name || "", crew: came.crew, lost: Boolean(came.wakes?.lost), won: came.won, mended: mends && back ? daySaid(back) : "", world: came.world };
  }, []);
  // (What he picks up once it is over, each as he has it: the world as it is then, or null where it couldn't be written down.)
  const looted = useCallback(async (does) => { const { when } = today(); let came = null, kept = false; await latest.current.said.write((is) => (came = does(is, when)), () => { kept = true; }, { stay: true }); return kept && came?.world ? came.world : null; }, []);
  // (Where he woke somewhere else, that is made ready behind the dark, as when he first gets in: he isn't seen at the old place meanwhile.)
  const afterFight = useCallback(() => { const { world, when } = today(), moved = fliesRound(world, when.date) !== stood.current.place, on = () => setStage((was) => (was === "wait" ? "fly" : was)); setFight(null); setStage(moved ? "wait" : "fly"); again().then(on).catch((error) => { console.warn("[flight]", error); latest.current.onEnd(); }); }, [again]);
  // (He stood out there beside it as he left the game: he is put there again once his ship stands.)
  const outside = useRef(from?.foot || null), standsNow = Boolean(stage === "fly" && mode === "in" && below?.mode === "ship" && below.stage === "landed");
  useEffect(() => { const at = outside.current; if (!at || !standsNow) return; outside.current = null; press(); onFoot.current?.walker.stands(at); }, [standsNow, press, onFoot]);
  const was = useRef(mode);
  useEffect(() => {
    if (stage !== "fly") return; const wishes = wish?.to && wished.current !== wish.n, had = was.current; held.current = {};
    // (Under the small menu nothing changes out here, so he goes on at once; only between two worlds his way is given over to the save, and taken up again.)
    if (mode === "pause") { if (had === "in") keepWhere(); if (roam.current?.between) was.current = mode; return; } was.current = mode;
    if (wishes) { wished.current = wish.n; setMode("in"); was.current = "in"; if (fly.current) fly.current.choose(craftFor(today().world)); void leave(wish.to.place, wish.to.name, wish.to); }
    else if (mode === "in" && had !== "in") again().catch((error) => { console.warn("[flight]", error); latest.current.onEnd(); });
    else if (mode === "map" && had !== "map") keepWhere();
  }, [stage, mode, wish, again, keepWhere, leave]);

  // What changes there while he flies: a superweapon comes, or the world goes. (As he is down on the ground, once he is up again. What he ordered on the map may be written only when he is back in his seat.)
  const day = useDay(""), space = useRuntimeState("world", (world) => world?.hisSpace); useEffect(() => {
    if (stage !== "fly" || mode !== "in" || !stood.current) return; const { place, gone, arms } = stood.current, now = today(), { gone: went, arms: there } = asIs(place, now);
    if (went !== gone || JSON.stringify(there) !== arms) again().catch((error) => { console.warn("[flight]", error); latest.current.onEnd(); });
  }, [day, space, stage, mode, again, asIs]);

  // --- The picture
  useEffect(() => {
    const sounds = spaceSound().flight(), hear = (one, where) => { latest.current.jobs.heard(one); if (one.kind === "shot") sounds.shot(one.what, where); else sounds[one.kind](where); }; spaceSound().hole(0); // (The map he comes from may be by a black hole.)
    let gone = false, away = false, frame = 0, before = 0, sharp = createSharpness(window.devicePixelRatio), stoodAs = "", seen = null; const pace = createPace(), pen = over.current.getContext("2d");
    const size = () => { const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight), dots = window.devicePixelRatio || 1; fly.current?.size(w, h, sharp.ratio); ground.current?.size(w, h, sharp.ratio); over.current.width = w * dots; over.current.height = h * dots; pen.setTransform(dots, 0, 0, dots, 0, 0); };
    // The world he is bound for: its ground is begun while he is still on his way (land/inGame.js), but for the Earth and where one gets into a city another way.
    const headsFor = () => { const to = roam.current.bound; if (!to || to === "earth" || ground.current.heads === to) return; const { world, when: { date } } = today(); if (citiesAt(world, to, date).length) return; const made = roam.current.groundAhead(); if (made) ground.current.ahead(craftFor(world), ground.current.dress(made)); };
    // Down there: what is over the picture, and what E does. (React only hears of it when the words are others.)
    const onGround = (told, steers, dt) => {
      const its = ground.current, { hint, does, sets = false } = saidDown(told), key = [told.mode, told.stage, hint, does, sets, Boolean(told.calls)].join("|"); if (told.came) landedAt({ ...its.where(), called: true }); if (steers) latest.current.hears(told.finds, dt); if (steers) drawDown(pen, told, pointer.current, { name: its.mark.name, homes: its.homes }); else pen.clearRect(0, 0, window.innerWidth, window.innerHeight); if (steers && told.mode === "foot" && onFoot.current) latest.current.mining.walked(pen, onFoot.current);
      if (key !== stoodAs) { const had = stoodAs.split("|"); stoodAs = key; setBelow({ mode: told.mode, stage: told.stage, hint, does, sets, calls: Boolean(told.calls) }); setLand(null); if (told.mode === "ship" && told.stage === "landed" && had[1] !== "landed") landedAt(its.where()); }
      if (low.current) low.current.hidden = true; if (speed.current) speed.current.textContent = told.mode === "ship" && told.stage === "air" ? `${quickSaid(told.speed)} a second · ${farSaid(told.high)} up` : "";
    };
    const names = (worlds) => { const large = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; drawWorlds(pen, worlds, pointer.current, { w: window.innerWidth, h: window.innerHeight, large, foot: large * 7, fleets: roam.current.fleets(), bound: roam.current.bound }); };
    const turn = (now) => {
      if (gone) return; frame = requestAnimationFrame(turn); const real = (now - before) / 1000, dt = Math.min(0.05, Math.max(0, real)), alone = pace(real), { stage: is, mode: seat } = latest.current; before = now;
      if (seat !== "in" || is === "fight") { sounds.stop(); return; }
      // On a slow graphics card the picture is drawn with fewer points, until it goes smoothly (sharpness.js). Before it is drawn: a new size empties the canvas, and the screen would go black for a moment. (What went into making the ground of a world he comes to isn't the card's fault, and doesn't count.)
      if (is === "fly" && sharp.frame(real - ground.current.making)) size();
      if (is === "trip" || is === "held") { pen.clearRect(0, 0, window.innerWidth, window.innerHeight); const over_ = fly.current.trip(alone) >= 1; if (over_) ground.current.makes(); if (over_ && trip.current) { const covered = trip.current; trip.current = null; covered(); } }
      else if (is === "searched") { sounds.stop(); pen.clearRect(0, 0, window.innerWidth, window.innerHeight); return; }
      else if (is === "dive") { pen.clearRect(0, 0, window.innerWidth, window.innerHeight); const its = dives.current, left = its && fly.current.diveTo(its.port.down, alone, !its.over.isReady); if (its && !its.goes && left <= 0) { its.goes = true; its.over.goes(); } }
      else if (is === "dock") { pen.clearRect(0, 0, window.innerWidth, window.innerHeight); if (fly.current.dockAt(docks.current, alone) >= 1 && docked.current) { const there = docked.current; docked.current = null; there(); } }
      else { roam.current.step(dt, fly.current.state.at); if (is === "fly") headsFor(); const steers = is === "fly" && !latest.current.meets, { jobs: its } = latest.current; if (steers) its.step(dt);
        // (While he flies a job he stays up in space: the ground doesn't take him.)
        const keys = steers ? held.current : is === "down" ? { ahead: true } : {}, points = steers ? pointer.current : { x: 0, y: is === "down" ? -0.5 : 0 }, told = its.on() ? { ...fly.current.frame(dt, { ...keys, mine: false }, points), down: false, lost: false } : ground.current.frame(dt, keys, points, alone); seen = told; latest.current.gate.step(steers && !its.on() && !told.down ? told.gate : null, fly.current); if (owed.current) owed.current.hidden = !ground.current.streets; const wants = steers && Boolean(told.asks) && !its.on(); setAsked((had) => (had === wants ? had : wants)); if (told.leaves) void latest.current.liftedOff(); if (told.down) { onGround(told, steers, dt); } else { latest.current.hears(null, dt); if (stoodAs !== "") { stoodAs = ""; setBelow(null); if (stale.current) latest.current.again().catch((error) => { console.warn("[flight]", error); latest.current.onEnd(); }); } if (told.lost !== undefined && low.current) low.current.textContent = told.lost ? "You have a new ship" : told.open ? "Point your ship at the ground to go down" : "Too low to go further down"; if (steers && told.clear) { draw(pen, its.on() ? { ...told, places: [], home: { ...told.home, seen: true } } : boundTo(told, roam.current.bound), pointer.current, fly.current.state); if (told.system && !its.on()) names(told.system.worlds); its.draw(pen); if (!its.on()) { const key = stood.current?.place, sign = key && madeWorlds() ? signalAt(getRuntimeValue("world"), key) : null, to = sign && fly.current.markAt(key, sign.at); if (to) signs(pen, to, sign); } if (!its.on()) latest.current.mining.flown(pen, told, fly.current.mine); } else pen.clearRect(0, 0, window.innerWidth, window.innerHeight); if (speed.current) speed.current.textContent = told.system?.on ? wayWords({ quick: told.speed, high: told.high, over: told.over }) : `Speed ${(told.metres ?? null) === null ? `${number.format(Math.round(told.speed))} km` : quickSaid(told.metres)} a second${!told.over ? "" : told.high >= 1e6 ? ` · ${overFar(told.high)} from ${told.over}` : ` · ${number.format(Math.round(told.high / 10) * 10)} km above ${told.over}`}`; if (low.current) low.current.hidden = !((told.low && !told.earth) || told.lost) || (Boolean(told.land) && !told.open); if (is === "fly") setLand((had) => (its.on() ? null : had?.key === (told.open && !told.land?.dock ? undefined : told.land?.key) ? had : told.land && (!told.open || told.land.dock) ? { key: told.land.key, name: told.land.name, land: told.land.land, lng: told.land.lng, lat: told.land.lat, dock: told.land.dock } : null)); } }
      // (Still as he goes down, where something needs him, and while he is in another window.)
      if (away || is === "held" || is === "down") sounds.stop(); else { const { ship: flown, burn, beam } = fly.current.state, { landing } = ground.current, ship = flown.startsWith("design-") ? flown.split("-")[1] : flown; /* (A design of his has the engine of its hull.) */ if (!seen?.down || is === "trip") sounds.set({ ship, burn, beam: Boolean(beam || fly.current.mine?.beam), way: is === "trip" || Boolean(roam.current.drive?.on) }); else if (landing?.mode === "ship" && landing.state.stage !== "landed" && !seen.lost) sounds.set({ ship, burn: landing.state.burn, beam: seen.beam, way: false }); else if (landing?.mode === "foot" && landing.state.called && seen?.ship) sounds.set({ ship, burn: landing.state.burn, near: 1 / (1 + seen.ship.far / 70) }); else sounds.stop(); }
    };
    // Out of his ship: in his city whoever lives there is about, and what he does there goes into the save as it does where he walks in it (walk/Walk.jsx). Out on open ground nobody is.
    let made = [], pass = null; madeLists.load("people").then((all) => { made = all || []; }).catch(() => {});
    const feet = {
      begin: ({ home, ...on }) => {
        const now = whoNow(), hour = hourNow(), its = home && ground.current.homes ? asColony(now.world, ground.current.mark.key, now.date) : {}, colony = its.id ? colonyBy(its.world, its.id) : null, id = colony ? its.id : "";
        const one = createAfoot({ ...on, place: fliesRound(now.world, now.date), dice: diceOf(now.world), hours: hourOf(now.date, hour), people: colony ? peopleAt(id, hour) : [], made, guards: colony?.people > 0, looks: looksIn(made, now), base: MAKER_BASE, hour, rules: leakRules(colony ? its.world : now.world, LEAK), airless: colony ? airlessIn(colony, now.date) : [], calm: reduceMotionEnabled(), mines: latest.current.mining.onFoot(fliesRound(now.world, now.date)), tell: his.tell });
        // (He stands on that world from now on, and hasn't only flown there.)
        void mutateWorldState((world) => withStood(world, fliesRound(world, now.date), now.date));
        his.begin(one, { colony: id, box: canvas.current }); setCity(id); pass = id ? goesOn(one, id, hour) : null; one.fill().catch((error) => console.warn("[flight] the people could not be fetched", error)); return one;
      },
      moves: () => his.moves(), turn: (dt, tall) => { pass?.(); his.turn(dt, tall); }, end: () => his.end(),
    };
    (async () => {
      const now = today(), way = fliesRound(now.world, now.when.date), him = himOn(now.world, now.when.date);
      // (On his way somewhere already: he comes in under the light of it, and goes on.)
      const looksOf = (place) => { const { world, when } = today(); return { ...asIs(place, { world, when }), home: homeWorldOf(world, place, when.date)?.look || "" }; };
      const wonders = wonder.current = createWonders({ seen: () => { const { world, when } = today(); return seenOf(world, when.date); }, design: () => designOf(today().world), calm: reduceMotionEnabled(), light: lookNow() !== LOOKS[0] });
      roam.current = createRoaming({
        wonders,        today, looks: looksOf, towns: townsOf, hour: hourNow, write: (change) => mutateWorldState((world) => { const next = change(world); return next.problem ? world : next.world; }),
        // (He leaves the world he was at: nothing of it is under him any more.)
        onAway: () => { setTalk(""); nothingUnder(); },
        onHere: (place) => { standsAt(place, asIs(place, today())); const { place: whole } = roam.current; ground.current.arrive(fly.current, craftFor(today().world), dressed(whole)); fly.current.renew(whole); setAway(false); },
        onHome: () => void latest.current.leave("earth", "the Earth"), onStop: (why) => { setTalk(why); setStage("stopped"); }, onSearched: (found) => setTalk(`${found.join(". ")}.`),
        // (Out from among the stars he comes in under the light of the way, as on a trip.)
        onStar: (to, found) => void latest.current.leave(to, placeSaid(to)).then(() => { if (found) setTalk(`${found.join(". ")}.`); }),
      });
      // (Between two worlds round the Sun, or two stars, he is where his ship has come to.)
      const out = way ? null : await onWay(now), made = out || await placed(way || "earth", now); if (gone) return; if (made.stands && footed.current) made.stands = { ...made.stands, foot: footed.current };
      const /* (His rover: on moons, on planets where nobody lives, and round his own places.) */ drives = (homes, place) => { const { world, when } = today(); return madeWorlds() && place && place !== "earth" && (homes || !homeWorldOf(world, place, when.date)) ? { kept: roverOut(world), keep: (at) => { void mutateWorldState((is) => withRover(is, at, today().when)); } } : null; }, seeks = (place) => { const { world } = today(), kind = WHERE[place]; return WEATHER[place] ? { ...stormsAt(world, place), rules: stormRules(world), loud: () => effectsVolume(), finds: kind ? { kind, at: placeOfFinds(world, place), signal: signalAt(world, place), had: outingOn(world, place), keep: (done) => { void mutateWorldState((is) => withOuting(is, place, done, today().when)); } } : null } : null; }, craft = craftFor(now.world), calm = reduceMotionEnabled(), its = createDown({ canvas: canvas.current, calm, hear, feet, folk: MAKER_BASE, hour: hourExactly, drives, seeks, ports: () => { const { world, when: { date } } = today(); return portsHere(world, date); }, city: (mark, place) => { const { world, when: { date } } = today(); return hisCity(world, place, mark.key, date); } }), under = out ? { place: { marks: [] }, skies: null, first: null } : its.dress((made.system ? roam.current.ground() : made) || { marks: [] });
      // (Each piece of it with a breath between, and nothing is drawn before the graphics card has what draws it: so opening it never holds the game up.)
      await nextTask(); if (gone) { its.dispose(); under.skies?.dispose(); return; }
      fly.current = createFly(canvas.current, { place: made, calm, craft, under: !way, hear, hum: (near) => spaceSound().hole(near) }); its.arrive(fly.current, craft, under); ground.current = its; size(); latest.current.jobs.made(fly.current, canvas.current); await fly.current.ready(); if (gone) return; void roam.current.fill(); latest.current.mining.made(fly.current); fly.current.begin(); before = performance.now(); frame = requestAnimationFrame(turn);
      if (out) nothingUnder(); if (way || out) setStage("fly"); else void leave("", him?.state === "coming" ? "the Earth" : him?.to || "");
    })().catch((error) => { console.warn("[flight]", error); if (!gone) setStage("none"); });
    const letGo = () => { held.current = {}; away = true; }, back = () => { away = false; }, onMove = (event) => {
      const { movementX: right, movementY: up } = event, small = Math.abs(right) < 400 && Math.abs(up) < 400, { eyes } = held.current; if (latest.current.mode !== "in") return;
      if (latest.current.afoot) return;
      if (eyes) { if (small) { eyes.right += right * 0.0035; eyes.up = Math.max(-1.35, Math.min(1.35, eyes.up - up * 0.0035)); } return; }
      if (!document.pointerLockElement) pointer.current = { x: (event.clientX / window.innerWidth) * 2 - 1, y: 1 - (event.clientY / window.innerHeight) * 2 };
    }, onOut = () => { pointer.current = { x: 0, y: 0 }; };
    window.addEventListener("resize", size); window.addEventListener("blur", letGo); window.addEventListener("focus", back); window.addEventListener("pointermove", onMove); document.documentElement.addEventListener("pointerleave", onOut);
    const onUp = (event) => { if (event.button === 0) held.current.fire = false; if (event.button === 2 && held.current.eyes) { held.current.eyes = null; onMove(event); } }; window.addEventListener("mouseup", onUp);
    return () => { gone = true; cancelAnimationFrame(frame); sounds.stop(); freeMouse(); ground.current?.dispose(); ground.current = null; latest.current.jobs.gone(); roam.current?.stop(); roam.current = null; fly.current?.dispose(); fly.current = null; dives.current?.over.dispose(); window.removeEventListener("resize", size); window.removeEventListener("blur", letGo); window.removeEventListener("focus", back); window.removeEventListener("pointermove", onMove); window.removeEventListener("mouseup", onUp); document.documentElement.removeEventListener("pointerleave", onOut); };
  }, [asIs, dressed, his, landedAt, leave, nothingUnder, onFoot, onWay, placed, standsAt]);

  // (Before anything else of the game hears them: its maps have keys of their own.)
  useEffect(() => {
    const onKey = (event) => {
      if (event.type === "keyup" && KEYS[event.code]) held.current[KEYS[event.code]] = false; // (Whatever else is held down with it: or he would fly on by himself.)
      if (event.ctrlKey || event.metaKey || event.altKey || latest.current.mode !== "in" || latest.current.busy || /^(INPUT|SELECT|TEXTAREA)$/.test(event.target?.tagName)) return; const { stage: is, land: to } = latest.current, does = KEYS[event.code];
      if (event.type === "keyup") { if (does) held.current[does] = false; return; } if (event.code === "KeyC" && latest.current.afoot && is === "fly") { event.preventDefault(); event.stopPropagation(); if (!event.repeat) callShip(); return; } if (latest.current.afoot && (does || latest.current.near)) return; // (On foot those are useFoot.js's, and E is for whoever stands before him.)
      if (event.code === "Space" && is === "fly" && !latest.current.meets && !ground.current?.on && roam.current?.on) { event.preventDefault(); event.stopPropagation(); if (!event.repeat) roam.current.press(); return; }
      if (does) { if (is === "fly" && !latest.current.meets) held.current[does] = true; event.preventDefault(); event.stopPropagation(); }
      else if (latest.current.asked && is === "fly" && /^(Digit|Numpad)[1-9]$/.test(event.code) && latest.current.ports[event.code.slice(-1) - 1]) { event.preventDefault(); event.stopPropagation(); if (!event.repeat) void latest.current.landIn(latest.current.ports[event.code.slice(-1) - 1]); }
      else if (!latest.current.asked && latest.current.gate.near && is === "fly" && !latest.current.meets && /^(Digit|Numpad)[1-9]$/.test(event.code)) { event.preventDefault(); event.stopPropagation(); if (!event.repeat) latest.current.gate.press(Number(event.code.slice(-1))); }
      else if (event.code === "KeyV" && is === "fly" && !latest.current.meets && !latest.current.afoot && fly.current) { event.preventDefault(); event.stopPropagation(); if (!event.repeat) fly.current.within = !fly.current.within; }
      else if (event.code === "KeyV" && is === "fly" && latest.current.afoot && latest.current.sets) { event.preventDefault(); event.stopPropagation(); if (!event.repeat) setsDown(); }
      else if (event.code === "KeyE" && is === "fly" && !latest.current.meets && !event.repeat && (ground.current?.on || to || latest.current.jobs.press())) { event.stopPropagation(); if (ground.current?.on) press(); else if (to) void down(to); }
      else if (event.code === "KeyF" && is === "fly" && latest.current.foes?.[0] && !latest.current.away && !ground.current?.on && !latest.current.meets && !latest.current.jobs.on() && !event.repeat) { event.preventDefault(); event.stopPropagation(); fightThem(latest.current.foes[0]); }
      else if (event.code === "KeyF" && is === "fly" && latest.current.into && !event.repeat) { event.preventDefault(); event.stopPropagation(); intoCity(); }
    };
    window.addEventListener("keydown", onKey, true); window.addEventListener("keyup", onKey, true); return () => { window.removeEventListener("keydown", onKey, true); window.removeEventListener("keyup", onKey, true); };
  }, [callShip, down, fightThem, intoCity, press, setsDown]);

  const now = today(), ship = shipNamed(now.world, flownShip(now.world)?.kind), own = ship?.key === OWN_DESIGN, flying = stage === "fly", foes = useMemo(() => (now.world && now.when.date ? fightsHere(now.world, now.when.date) : []), [now.world, now.when.date]), joins = useMemo(() => (now.world && now.when.date ? joinsHere(now.world, now.when.date) : []), [now.world, now.when.date]), risk = flying && land?.dock ? policeAt(now.world, land.key, now.when.date) : null, stands = flying && below?.stage === "landed", over_ = stands ? fliesRound(now.world, now.when.date) : "", into = stands && (below.mode === "ship" || (afoot && below.does)) ? cityBy(now.world, over_, now.when.date) : null, whose = stands && below.mode === "ship" ? cityWord(now.world, over_, now.when.date) : "";
  const ports = useMemo(() => (now.world && now.when.date ? portsHere(now.world, now.when.date) : []), [now.world, now.when.date]);
  useEffect(() => { latest.current.foes = foes; latest.current.into = into; latest.current.asked = asked; latest.current.ports = ports; });
  // (Near a city he can fly down into: its files are fetched and its people opened beside the page, once he has flown there quietly for a moment. All of it is let go of if he flies on instead.)
  const under = ports.find((one) => one.down), waitsFor = under?.key || "";
  useEffect(() => {
    if (!waitsFor || !flying) return undefined; const late = window.setTimeout(() => { const port = latest.current.ports.find(({ key }) => key === waitsFor); if (port) opensAhead(port); }, QUIET);
    return () => window.clearTimeout(late);
  }, [waitsFor, flying]);
  useEffect(() => (waitsFor ? () => { if (!latest.current.dives) void import("../made/join/aheadIn.js").then(({ leavesPeople }) => leavesPeople()).catch(() => {}); } : undefined), [waitsFor]);
  return createPortal(<section className="oh-flight oh-seat" data-mode={mode} data-stage={stage} data-steers={flying && mode === "in" && !meets && !foot.busy ? "" : undefined} data-stands={below && below.stage !== "air" && below.mode === "ship" ? "" : undefined} aria-label={ship && !own ? `Flying the ${ship.name}` : "Flying your ship"}>
    <canvas ref={canvas} onContextMenu={(event) => event.preventDefault()} onMouseDown={(event) => { if (!flying || mode !== "in" || meets || afoot) return; if (event.button === 0) held.current.fire = true; else if (event.button === 2) { held.current.eyes = { right: 0, up: 0 }; pointer.current = { x: 0, y: 0 }; } }} /><canvas ref={over} className="oh-flight-over" aria-hidden="true" />
    <i className="oh-flight-veil" aria-hidden="true" />
    {stage === "wait" && <p className="oh-flight-word" role="status">Getting your ship ready</p>}
    {stage === "none" && <p className="oh-flight-word" role="alert">Your ship can&apos;t be drawn: this browser gives the game no 3D.</p>}
    {stage === "trip" && <div className="oh-flight-trip"><p role="status">{bound ? <>On the way to <span data-no-translate="">{bound.replace(/^The /, "the ")}</span></> : "On the way"}</p><TripDay /></div>}
    {stage === "down" && heads && <p className="oh-flight-word" role="status"><b data-no-translate="">{heads.name}</b><span>{heads.under}</span></p>}
    {flying && asked && mode === "in" && !below && <PortChoice ports={ports} onPick={(port) => void landIn(port)} />}
    {flying && !asked && mode === "in" && !below && !meets && gate.view}
    {stage === "dock" && <p className="oh-flight-word" data-low="" role="status">Your ship docks by itself</p>}
    {stage === "searched" && <div className="oh-flight-ask" role="alertdialog" aria-label="Police went through your ship">{found.map((one) => <p key={one}>{one}.</p>)}<button type="button" className="oh-space-go" onClick={() => { const on = read.current; read.current = null; on?.(); }}>{found.down ? "Fly on" : "Go aboard"}</button></div>}
    {stage === "held" && <div className="oh-flight-ask" role="alertdialog" aria-label="Time stopped on the way"><p>{talk || "Time stopped."}</p><button type="button" className="oh-space-go" onClick={() => void leave("", bound)}>Fly on</button><button type="button" className="oh-flight-quiet" onClick={() => { onEnd(); go({ level: 2, star: "sun" }); }}>See to it first</button></div>}
    {stage === "stopped" && <div className="oh-flight-ask" role="alertdialog" aria-label="Time stopped on the way"><p>{talk || "Time stopped."}</p><button type="button" className="oh-space-go" onClick={() => { setTalk(""); setStage("fly"); void letTimeGo(); }}>Fly on</button><button type="button" className="oh-flight-quiet" onClick={() => { onEnd(); go({ level: 2, star: "sun" }); }}>See to it first</button></div>}
    {flying && <div className="oh-flight-corner"><p className="oh-flight-speed" hidden={afoot}><b data-no-translate={own ? undefined : ""}>{ship?.name}</b><span ref={speed} /></p>{!afoot && <div className="oh-flight-time"><TimeHere /></div>}</div>}
    {flying && <p className="oh-flight-low" ref={low} hidden>Too low to go further down</p>}
    <nav className="oh-flight-ways" hidden={afoot}>{flying && <><button type="button" onClick={() => setMode("map")}>Map <kbd>M</kbd></button><button type="button" onClick={() => setMode("menus")}>Menus <kbd>Tab</kbd></button></>}{flying && land && <button type="button" data-gold="" onClick={() => void down(land)}>{land.dock ? <>Dock at <span data-no-translate="">{land.name}</span></> : fliesRound(now.world, now.when.date) === "earth" ? <>Leave the ship at <span data-no-translate="">{land.name}</span></> : <>Land at <span data-no-translate="">{land.name}</span></>} <kbd>E</kbd></button>}{!["trip", "down", "dock", "dive", "searched", "fight"].includes(stage) && (flying ? <button type="button" onClick={() => setMode("pause")}>Pause <kbd>Esc</kbd></button> : <button type="button" onClick={out}>Leave the ship</button>)}</nav>
    {flying && below && (below.hint || below.does || below.sets) && !(afoot && (foot.near || foot.busy)) && <div className="oh-flight-does">{whose && <p className="oh-flight-whose" role="status">{whose}</p>}{below.hint && <p role="status">{below.hint}</p>}{below.does && <button type="button" onClick={press}>{below.does} <kbd>E</kbd></button>}{below.sets && <button type="button" onClick={setsDown}>Set down the rover <kbd>V</kbd></button>}{into && <button type="button" onClick={intoCity}>{into.into} <kbd>F</kbd></button>}</div>}
    {flying && mode === "in" && (!below || below.stage === "air") && <FlightKeys mines={!below} drives={!below && roundTheSun(fliesRound(now.world, now.when.date) || "earth")} />}
    {flying && afoot && <div className="oh-walk oh-flight-foot"><FootScreen foot={foot} plays={plays} shown={mode === "in"} colony={city} onCall={below.calls ? callShip : null} /></div>}
    {flying && below && mode === "in" && !foot.busy && <FindsHere said={findsSaid} foot={afoot} />}
    {/* (Whose map the houses and streets are drawn from: while any of them are to be seen.) */}
    <div className="oh-flight-owed" ref={owed} hidden><AtlasCredits /></div>
    {risk?.has && <p className="oh-flight-risk">Police there look through 1 ship in {number.format(risk.oneIn)}. They would take your {risk.has}.</p>}
    {jobs.view}
    {mode === "in" && !foot.busy && mining.view}
    <Meetings shows={flying && !away && mode === "in" && below?.mode !== "foot"} onOpen={setMeets} onGo={leave} onPage={(page, who) => { go({ page, pick: who }); setMode("menus"); }} />
    {flying && !below && !away && !jobs.flies && foes[0] && <div className="oh-flight-foes"><b>{foes[0].kind === "base" ? "The pirates live here" : "The pirates are coming here"}</b><p>{forceSaid(foes[0].sides[1].ships)}. {foes[0].fleets.length ? <>With you: {forceSaid(foes[0].sides[0].ships)}.</> : "You are alone."}</p><button type="button" onClick={() => fightThem(foes[0])}>Fight them <kbd>F</kbd></button></div>}
    {flying && !below && !away && !jobs.flies && !foes[0] && joins[0] && <div className="oh-flight-foes"><b>{`${joins[0].sides[0].name} and ${joins[0].againstIn} fight here on ${daySaid(joins[0].by)}`}</b><p>{joins.map((one) => `${one.sides[0].name}: ${forceSaid(one.sides[0].ships)}`).join(". ")}.</p>{joins.map((one) => <button type="button" key={one.beside} onClick={() => fightThem(one)}>{`Fight beside ${one.besideIn}`}</button>)}</div>}
    {stage === "fight" && fight && <BattleScreen ref={battle} fight={fight.one} world={fight.world} place={placeOfFight} craft={craftFor(fight.world)} name={ship?.name} own={own} date={now.when.date} onOver={(result, got) => fought(fight.one, result, got)} onLoot={looted} onAway={afterFight} onOn={afterFight} />}
    {talk && flying && <p className="oh-flight-talk" role="alert">{talk}</p>}
  </section>, document.body);
}

const TripDay = () => <p data-no-translate="">{daySaid(useTime().date)}</p>;

// What is marked over the picture: where he aims, what he can land at, and the way to what he can't see.
// Words over the picture, with a dark edge, so that they can be read over any world.
const write = (pen, said, x, y) => { pen.save(); pen.shadowBlur = 0; pen.lineJoin = "round"; pen.strokeStyle = "rgb(0 0 0 / 78%)"; pen.lineWidth = 4; pen.strokeText(said, x, y); pen.fillText(said, x, y); pen.restore(); };
/** What is to be found on a world, marked where it lies: how far off, and what the weather does there. Where it isn't on the picture, an arrow shows the way. */
const signs = (pen, { x, y, far, to, front, hidden }, { name, says }) => { if (!front || hidden || x < 0 || x > window.innerWidth || y < 0 || y > window.innerHeight - 70) { arrow(pen, to, name, GOLD, 18); return; } pen.textAlign = "center"; pen.strokeStyle = GOLD; pen.lineWidth = 2; for (const r of [5, 10]) { pen.beginPath(); pen.arc(x, y, r, 0, Math.PI * 2); pen.stroke(); } pen.fillStyle = INK; write(pen, name, x, y + 30); pen.fillStyle = GOLD; write(pen, `${number.format(Math.round(far / 10) * 10)} km`, x, y + 47); pen.fillStyle = INK; write(pen, says(), x, y + 64); };
const arrow = (pen, [x, y], said, tint, lower = 0) => { const w = window.innerWidth, h = window.innerHeight, far = Math.hypot(x, y) || 1, dx = x / far, dy = y / far, k = Math.min((w / 2 - 60) / Math.abs(dx || 1e-6), (h / 2 - 130) / Math.abs(dy || 1e-6)), px = w / 2 + dx * k, py = h / 2 + dy * k; pen.fillStyle = tint; pen.beginPath(); pen.moveTo(px + dx * 12, py + dy * 12); pen.lineTo(px - dy * 8 - dx * 4, py + dx * 8 - dy * 4); pen.lineTo(px + dy * 8 - dx * 4, py - dx * 8 - dy * 4); pen.fill(); write(pen, said, px - dx * (16 + pen.measureText(said).width / 2), py - dy * 22 + 5 - (dy < 0 ? -lower : lower)); };
// Between the worlds the arrow at the edge is for the one he is bound for, where that isn't on the picture; before he points at any there is none.
export const boundTo = (told, bound) => {
  if (!told.system || (!bound && !told.system.on)) return told; const to = told.system.worlds.filter((one) => one.place === bound).sort((a, b) => a.moon - b.moon)[0];
  // (Nor while he comes to another: that one lies large before him.)
  const comes = told.system.worlds.some((one) => one.place !== bound && one.front && !one.hidden && one.wide > window.innerHeight * 0.08);
  return { ...told, places: [], over: to?.name || told.over, home: to && !comes ? { ...to, seen: to.front && to.x > 0 && to.y > 0 && to.x < window.innerWidth && to.y < window.innerHeight } : { ...told.home, seen: true } };
};
export const draw = (pen, { marks, places, home, over: above, ready }, pointer, state) => {
  const w = window.innerWidth, h = window.innerHeight, large = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16; pen.clearRect(0, 0, w, h); pen.font = `600 ${Math.round(large * 0.9)}px Figtree, system-ui, sans-serif`; pen.textAlign = "center"; pen.shadowColor = "rgb(0 0 0 / 80%)"; pen.shadowBlur = 4;
  for (const one of marks) {
    if (!one.front || one.hidden) continue; const r = Math.max(9, one.wide * 1.15);
    pen.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pen.moveTo(one.x + a * r, one.y + b * r * 0.45); pen.lineTo(one.x + a * r, one.y + b * r); pen.lineTo(one.x + a * r * 0.45, one.y + b * r); } pen.lineCap = "round"; pen.strokeStyle = "rgb(0 0 0 / 82%)"; pen.lineWidth = 6; pen.stroke(); pen.strokeStyle = GOLD; pen.lineWidth = 2.5; pen.stroke();
    if (one.aimed) { pen.fillStyle = GOLD; write(pen, `${number.format(Math.round(one.metres / 10) * 10)} m`, one.x, one.y + r + 18); }
  }
  // (A station is as large as it is beside his ship, so how far it is off is said by that size.)
  let there = false;
  for (const one of places) { if (!one.front || one.hidden || one.x < 0 || one.x > w || one.y < 0 || one.y > h) continue; there = true; pen.strokeStyle = GOLD; pen.lineWidth = 2; pen.beginPath(); pen.moveTo(one.x, one.y - 8); pen.lineTo(one.x + 8, one.y); pen.lineTo(one.x, one.y + 8); pen.lineTo(one.x - 8, one.y); pen.closePath(); pen.stroke(); pen.fillStyle = INK; write(pen, one.name, one.x, one.y - 32); pen.fillStyle = GOLD; write(pen, one.metres ? farSaid(one.metres) : `${number.format(Math.round(one.far / 10) * 10)} km`, one.x, one.y - 15); }
  if (!home.seen) arrow(pen, home.to, above.replace(/^the /, "The "), INK); else if (!there && places[0]) arrow(pen, places[0].to, places[0].name, GOLD);
  const x = ((pointer.x + 1) / 2) * w, y = ((1 - pointer.y) / 2) * h, on = marks.some((one) => one.aimed && one.front && !one.hidden); pen.shadowBlur = 0; pen.strokeStyle = "rgb(0 0 0 / 55%)"; pen.lineWidth = 4; const ring = () => { pen.beginPath(); pen.arc(x, y, 11, 0, Math.PI * 2); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { pen.moveTo(x + a * 11, y + b * 11); pen.lineTo(x + a * 17, y + b * 17); } pen.stroke(); }; ring(); pen.strokeStyle = on ? GOLD : INK; pen.lineWidth = 1.75; ring(); pen.fillStyle = on ? GOLD : INK; pen.beginPath(); pen.arc(x, y, 1.75, 0, Math.PI * 2); pen.fill();
  // (The big gun takes a second to load again: the ring round the pointer fills as it does.)
  if (state.row.shot.kind === "slug" && ready < 1) { pen.strokeStyle = "#8fbfff"; pen.lineWidth = 3; pen.beginPath(); pen.arc(x, y, 23, -Math.PI / 2, -Math.PI / 2 + ready * Math.PI * 2); pen.stroke(); }
};
