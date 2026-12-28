/*! Open Historia — walking in a colony of his, as his game has it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The whole screen round afoot.js, with the keys of useFoot.js and FootScreen.jsx over the picture. The city, its people and what he has with him are read from the save as he
// steps out; what he does there goes into it by the game's own ways (talking: talk/TalkHere.jsx; his things: things/SavedThings.jsx; a fight: fought.js). Walking makes no
// request. An hour of the day takes a minute meanwhile (Live/clock.js): the light goes with it, and people go home and come out.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { findPerson } from "../../../runtime/circle.js";
import { looksHere } from "../../../runtime/figureMatch.js";
import { hasOwnLook } from "../../../runtime/lookAlone.js";
import { madeLists } from "../../../runtime/makerKeep.js";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { getRuntimeValue } from "../../../runtime/runtimeStore.js";
import { looksOf } from "../../../runtime/sceneMoves.js";
import { asColony } from "../../../runtime/space/age/colony.js";
import { airlessIn, leakRules } from "../../../runtime/space/age/onFoot.js";
import { colonyBy } from "../../../runtime/space/age/standing.js";
import { everybodyNow } from "../../../runtime/talk/about.js";
import { partOfDay } from "../../../runtime/talk/where.js";
import { newcomer } from "../../../SceneMaker/js/people/newcomer.js";
import { MAKER_BASE } from "../../GameUI/makerReady.js";
import { LEAK } from "../arms/leak.js";
import { timeNow, slowTime } from "../../Live/clock.js";
import { useSeat } from "../seat/useSeat.js";
import { dealerWears } from "../talk/looks.js";
import { sunAt } from "../talk/night.js";
import { createAfoot } from "./afoot.js";
import { FootScreen } from "./FootScreen.jsx";
import { heavensOf } from "./heavens.js";
import { earthNow, paintHeavens } from "./heavensOn.js";
import { cityThere } from "./hisCity.js";
import { cityOf } from "./plan.js";
import { createWalk } from "./scene.js";
import { useFoot, useFootKeys } from "./useFoot.js";
import "./walk.css";

const hourNow = () => { const { hour, minute } = timeNow(); return hour + minute / 60; };
const today = () => { const game = getRuntimeValue("game"); return { world: getRuntimeValue("world"), date: String(game?.gameDate ?? "").slice(0, 10), player: String(game?.country ?? "") }; };
const breath = () => new Promise((go) => { requestAnimationFrame(() => { setTimeout(go, 30); }); });
// How somebody of the city looks: as he made them or as their card says, a dealer dressed for standing about, and whoever he doesn't know as their name makes them.
const looksIn = (made, { world, player, date }) => { const ages = looksHere(world, player, date); return (one) => { const own = one.drawn === "her" && (hasOwnLook(made, one.name) || findPerson(world?.circle, one.name, { loose: false })) ? looksOf(made, [one.name], null, ages)[0] : null, look = own || newcomer(one.drawn, one.name, { age: one.age }); return one.kind === "dealer" ? { ...look, look: dealerWears(look.look) } : look; }; };

/** `colony`: its id, or that of a base; `onEnd()`: back to its page. */
export default function Walk({ colony: id, onEnd }) {
  const [stage, setStage] = useState("wait"), canvas = useRef(null), left = useRef(onEnd), ready = stage === "walk", foot = useFoot(), { own } = foot; useEffect(() => { left.current = onEnd; });
  const mode = useSeat({ kind: "foot", can: !foot.busy && stage !== "wait", onEsc: () => left.current() }), plays = ready && mode === "in" && !foot.busy; useFootKeys(foot, { plays, mode });

  // --- The city, as it is today
  useEffect(() => {
    let gone = false, frame = 0, before = 0, ratio = Math.min(window.devicePixelRatio || 1, 1.5), slow = 0, frames = 0, painted = null, walk = null, lit = -1, part = "", next = null; const calm = reduceMotionEnabled(), box = canvas.current;
    const size = () => walk?.size(Math.max(1, window.innerWidth), Math.max(1, window.innerHeight), ratio);
    // (Every minute of the day the light has gone on a little; those who are about change with the part of the day.)
    const pass = () => { const hour = hourNow(); if (hour === lit) return; lit = hour; next.afoot.light(hour); if (partOfDay(hour) !== part) { part = partOfDay(hour); next.afoot.about(next.people(hour)); } };
    const turn = (now) => {
      if (gone) return; frame = requestAnimationFrame(turn); const real = (now - before) / 1000; before = now; if (!own.moves()) return; pass(); own.turn(Math.min(0.05, Math.max(0, real)), box.height);
      // (On a slow graphics card the picture is drawn with fewer points, until it goes smoothly.)
      if (real < 0.5) { slow += real; frames += 1; } if (slow > 2) { if (slow / frames > 0.024 && ratio > 0.5) { ratio = Math.max(0.5, ratio * 0.8); size(); } slow = 0; frames = 0; }
    };
    (async () => {
      const now = today(), its = asColony(now.world, id, now.date), colony = its.id ? colonyBy(its.world, its.id) : null; if (!colony) { left.current(); return; }
      const made = (await madeLists.load("people").catch(() => null)) || []; await breath(); if (gone) return;
      const hour = hourNow(), people = (at) => { const { world, date } = today(), here = asColony(world, id, date), its_ = here.id ? colonyBy(here.world, here.id) : null; return its_ && colonyBy(world, here.id) ? everybodyNow(here.world, its_, { date, hour: Math.floor(at) }) : []; }; lit = hour; part = partOfDay(hour); const stands = cityThere(its.world, colony, now.date), city = cityOf(stands), sky = heavensOf(stands.place, stands.bars), earth = sky.bodies.some((one) => (one.skin || one.key) === "earth") ? await earthNow().catch(() => null) : null; if (gone) return; painted = paintHeavens(sky, { pictures: earth ? { earth } : {} });
      walk = createWalk({ canvas: box, city, painted, place: stands.place, seed: stands.seed, near: stands.near, sun: sunAt(hour) });
      const afoot = createAfoot({ walk, city, place: stands.place, people: people(hour), made, looks: looksIn(made, now), base: MAKER_BASE, hour, rules: leakRules(its.world, LEAK), airless: airlessIn(colony, now.date), calm, tell: own.tell }); own.begin(afoot, { colony: its.id, box }); next = { afoot, people };
      size(); afoot.step(0, {}); afoot.draw(); await afoot.fill().catch((error) => console.warn("[walk] the people could not be fetched", error)); if (gone) return;
      before = performance.now(); setStage("walk"); frame = requestAnimationFrame(turn);
    })().catch((error) => { console.warn("[walk]", error); if (!gone) setStage("none"); });
    window.addEventListener("resize", size);
    return () => { gone = true; cancelAnimationFrame(frame); window.removeEventListener("resize", size); own.end(); walk?.dispose(); painted?.dispose(); };
  }, [id, own]);

  useEffect(() => slowTime(), []);
  const { its, name } = useMemo(() => { const { world, date } = today(), found = world ? asColony(world, id, date) : {}; return { its: found.id || id, name: found.id ? colonyBy(found.world, found.id)?.name || "" : "" }; }, [id]);
  return createPortal(<section className="oh-walk oh-seat" data-mode={mode} data-stage={stage} data-steers={plays ? "" : undefined} aria-label={`On foot in ${name}`}>
    <canvas ref={canvas} />
    {stage === "wait" && <p className="oh-walk-word" role="status">On your way into <span data-no-translate="">{name}</span></p>}
    {stage === "none" && <p className="oh-walk-word" role="alert">The city can&apos;t be drawn: this browser gives the game no 3D.</p>}
    {!ready && mode === "in" && <nav className="oh-walk-ways"><button type="button" onClick={() => left.current()}>Leave</button></nav>}
    <FootScreen foot={foot} plays={plays} shown={ready && mode === "in"} colony={its} onLeave={() => left.current()} />
  </section>, document.body);
}
