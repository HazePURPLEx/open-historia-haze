/*! Open Historia — walking in a colony of his, as his game has it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The whole screen round afoot.js, with the keys of useFoot.js and FootScreen.jsx over the picture. The city, its people and what he has with him are read from the save as he
// steps out; what he does there goes into it by the game's own ways (talking: talk/TalkHere.jsx; his things: things/SavedThings.jsx; a fight: fought.js). Walking makes no
// request. An hour of the day takes a minute meanwhile (Live/clock.js): the light goes with it, and people go home and come out.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDoing } from "../../../runtime/useDoing.js";
import { createPortal } from "react-dom";
import { madeLists } from "../../../runtime/makerKeep.js";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { asColony } from "../../../runtime/space/age/colony.js";
import { diceOf } from "../../../runtime/space/age/fixedPlaces.js";
import { hourOf } from "../../../runtime/space/age/weather.js";
import { withStood } from "../../../runtime/space/age/him.js";
import { airlessIn, leakRules } from "../../../runtime/space/age/onFoot.js";
import { colonyBy } from "../../../runtime/space/age/standing.js";
import { overgrown } from "../../../runtime/space/age/swampWorld.js";
import { MAKER_BASE } from "../../GameUI/makerReady.js";
import { LEAK } from "../arms/leak.js";
import { landingsOn } from "../fly/marks.js";
import { createPace } from "../fly/pace.js";
import { twinOver } from "../land/skies.js";
import { givesWay, isComing } from "../seat/seat.js";
import { useSeat, useSlowTime } from "../seat/useSeat.js";
import { createSharpness } from "../sharpness.js";
import { wildRound } from "../life/wild/scene.js";
import { sunAt, sunWay } from "../talk/night.js";
import { makeAfoot } from "./afoot.js";
import { goesOn, hourNow, looksIn, peopleAt, today } from "./company.js";
import { FootScreen } from "./FootScreen.jsx";
import { loadGiantSkin } from "../world/worldMaps.js";
import { heavensOf } from "./heavens.js";
import { earthNow, paintHeavens } from "./heavensOn.js";
import { createAfield, landRound } from "../made/join/afield.js";
import { cityThere } from "./hisCity.js";
import { cityOf } from "./plan.js";
import { readyHands } from "../arms/hands.js";
import { makeWalk } from "./scene.js";
import { quietly } from "../../../runtime/quiet.js";
import { between } from "../ground/laidOut.js";
import { WIDE } from "./solid.js";
import { sceneReady } from "../zoom/madeReady.js";
import { createTurf } from "./turf.js";
import { createMist } from "./mist.js";
import { useFoot, useFootKeys } from "./useFoot.js";
import "./walk.css";

const breath = () => new Promise((go) => { requestAnimationFrame(() => { setTimeout(go, 30); }); });

/** `colony`: its id, or that of a base; `from`: where in it he stood before (walker.js), or null; `onEnd()`: back to its page. */
export default function Walk({ colony: id, from = null, onEnd }) {
  const [stage, setStage] = useState("wait"), canvas = useRef(null), left = useRef(onEnd), begins = useRef(from), ready = stage === "walk", foot = useFoot(), { own } = foot; useEffect(() => { left.current = onEnd; });
  useDoing("on foot in a colony"); useDoing(stage === "wait" ? "opening it" : "");
  const mode = useSeat({ kind: "foot", waits: stage === "wait", off: onEnd, can: !foot.busy && stage !== "wait", closes: own.closes, spot: own.where }), plays = ready && mode === "in" && !foot.busy; useFootKeys(foot, { plays, mode });

  // --- The city, as it is today
  useEffect(() => {
    let gone = false, frame = 0, before = 0, sharp = createSharpness(window.devicePixelRatio), pace = createPace(), painted = null, walk = null, pass = null, wild = null, turf = null, mist = null, field = null, his = null, loud = () => {}; const calm = reduceMotionEnabled(), box = canvas.current;
    const size = () => walk?.size(Math.max(1, window.innerWidth), Math.max(1, window.innerHeight), sharp.ratio);
    // (What lives on that world stands and goes about round the city, and moves while he does.)
    const grows = (dt, now = false) => { if (wild.near(his.x, his.z, now)) walk.renderer.shadowMap.needsUpdate = true; wild.moves(dt, his.x, his.z, sunWay(hourNow()).y); turf.near(his.x, his.z, now); mist?.near(his.x, his.z, now, box.height); field?.round(walk, his.x, his.z); };
    const gives = givesWay(); const turn = (now) => {
      if (gone) return; frame = requestAnimationFrame(turn); if (gives(now)) return; const real = (now - before) / 1000, by = pace(real); before = now; if (!own.moves()) return;
      // (On a slow graphics card the picture is drawn with fewer points, until it goes smoothly: sharpness.js. Before it is drawn: a new size empties the canvas, and the screen would go black for a moment.)
      if (!isComing() && sharp.frame(real)) size();
      pass(); const dt = Math.min(0.05, Math.max(0, real)); grows(dt); own.turn(by, box.height);
    };
    (async () => {
      const now = today(), its = asColony(now.world, id, now.date), colony = its.id ? colonyBy(its.world, its.id) : null; if (!colony) { left.current(); return; }
      const made = (await madeLists.load("people").catch(() => null)) || []; await breath(); if (gone) return;
      const hour = hourNow(), stands = cityThere(its.world, colony, now.date), city = cityOf(stands), beside = await twinOver(stands.place, landingsOn(its.world, stands.place, now.date), its.id).catch(() => ({})), sky = heavensOf(stands.place, stands.bars, beside), earth = sky.bodies.some((one) => (one.skin || one.key) === "earth") ? await earthNow().catch(() => null) : null, giant = beside.twin ? null : sky.bodies[0]?.skin, clouds = giant ? await loadGiantSkin(giant).catch(() => null) : null; if (gone) return; painted = paintHeavens(sky, { pictures: { ...beside.pictures, ...(earth ? { earth } : {}), ...(clouds ? { [giant]: clouds } : {}) } });
      // (On a world that is made from a description the city stands on the ground he would land on: made/join/afield.js.)
      const from = await landRound({ world: its.world, date: now.date, id: its.id, place: stands.place, city }); if (gone) return; if (from) { const round = await between(createAfield({ from, city, seed: stands.seed, near: stands.near })); if (gone) { round.dispose(); painted.dispose(); return; } field = round; }
      // (A step at a time, so that the page goes on meanwhile. Whoever has left by then is not there to see it.)
      const built = await between(makeWalk({ canvas: box, city, painted, place: stands.place, seed: stands.seed, near: stands.near, sun: sunAt(hour), open: field?.town || null, airs: field?.airs || null })), solid = await between(built.solidly()); await between(solid.work()); await between(readyHands()); if (gone) { built.dispose(); painted.dispose(); return; } walk = built;
      if (field) { field.lay(walk, { calm }); const { clear } = solid; solid.clear = (x, z, r, ...how) => { const a = clear(x, z, r, ...how), b = field.clear(a.x, a.z, r ?? WIDE); return b.x === a.x && b.z === a.z ? a : clear(b.x, b.z, r, ...how); }; }
      wild = wildRound(walk, { place: stands.place, bars: city.bars, seed: stands.seed }); await breath(); if (gone) return; turf = createTurf(walk, { bars: overgrown(stands.place, city.bars), seed: stands.seed }); if (walk.theme?.sky.mist) { mist = createMist(walk.all, walk.theme); mist.from({ height: (x, z) => walk.ground(x, z), sea: walk.sea, seed: stands.seed }); walk.scene.add(mist.group); } await breath(); if (gone) return;
      const afoot = await between(makeAfoot({ walk, solid, city, place: stands.place, people: peopleAt(id, hour), made, guards: colony.people > 0, looks: looksIn(made, now), base: MAKER_BASE, hour, rules: leakRules(its.world, LEAK), airless: airlessIn(colony, now.date), calm, off: field?.lie.keepOff, site: field ? () => field.site : null, dice: diceOf(its.world), hours: hourOf(now.date, hour), tell: own.tell })); if (gone) { afoot.dispose(); return; } his = afoot.walker.me; own.begin(afoot, { colony: its.id, box }); pass = goesOn(afoot, id, hour);
      // (What draws it all, and its pictures, are in the graphics card before it is first drawn.)
      afoot.walker.stands(begins.current); size(); afoot.step(0, {}); await field?.ready(walk, his.x, his.z, () => gone); if (gone) return; await sceneReady(walk.renderer, walk.scene, walk.camera, { gone: () => gone }); if (gone) return; await walk.finish.ready(); if (gone) return;
      afoot.draw(); // (Whom he sees as he comes is there. The others are made while he walks, a little with each picture, and are there once he looks.)
      await new Promise((go) => { void afoot.fill(undefined, () => { go(); if (!gone) loud = quietly(); }).catch((error) => console.warn("[walk] the people could not be fetched", error)).then(() => { go(); loud(); }); }); await wild.comes; if (gone) return; grows(0.001, true);
      // (He stands on that world from now on, and hasn't only flown there.)
      void mutateWorldState((world) => withStood(world, colony.place, now.date));
      before = performance.now(); setStage("walk"); frame = requestAnimationFrame(turn);
    })().catch((error) => { console.warn("[walk]", error); if (!gone) setStage("none"); });
    window.addEventListener("resize", size);
    return () => { gone = true; loud(); cancelAnimationFrame(frame); window.removeEventListener("resize", size); own.end(); wild?.dispose(); turf?.dispose(); mist?.dispose(); field?.dispose(); walk?.dispose(); painted?.dispose(); };
  }, [id, own]);

  useSlowTime(stage === "wait" ? "earth" : mode);
  const { its, name } = useMemo(() => { const { world, date } = today(), found = world ? asColony(world, id, date) : {}; return { its: found.id || id, name: found.id ? colonyBy(found.world, found.id)?.name || "" : "" }; }, [id]);
  return createPortal(<section className="oh-walk oh-seat" data-mode={mode} data-stage={stage} data-coming={stage === "wait" ? "" : undefined} data-steers={plays ? "" : undefined} aria-label={`On foot in ${name}`}>
    <canvas ref={canvas} />
    {stage === "wait" && <p className="oh-walk-word" role="status">On your way into <span data-no-translate="">{name}</span></p>}
    {stage === "none" && <p className="oh-walk-word" role="alert">The city can&apos;t be drawn: this browser gives the game no 3D.</p>}
    {!ready && mode === "in" && <nav className="oh-walk-ways"><button type="button" onClick={() => left.current()}>{stage === "wait" ? "Stay here" : "Leave"}</button></nav>}
    <FootScreen foot={foot} plays={plays} shown={ready && mode === "in"} colony={its} />
  </section>, document.body);
}
