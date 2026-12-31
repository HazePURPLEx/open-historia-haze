/*! Open Historia — the test page for the Liss' defences: the flight at their world, and a battle there, each with its screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. defend.mjs opens it and plays it: time goes on only when it is told to (`tick`), and nothing is drawn but what is photographed, so that it goes at a fair speed without a graphics card.
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import * as THREE from "three";
import Flight from "../../../src/Game/Space/fly/Flight.jsx";
import { setMode } from "../../../src/Game/Space/seat/seat.js";
import { useSpaceSaid } from "../../../src/Game/Space/useSpaceSaid.js";
import { getRuntimeValue, primeRuntimeValue } from "../../../src/runtime/runtimeStore.js";
import { withPriceSet } from "../../../src/runtime/space/age/wanted.js";
import BattleScreen from "../../../src/Game/Space/fly/battle/BattleScreen.jsx";
import { craftFor } from "../../../src/Game/Space/fly/craft.js";
import { fightBy } from "../../../src/Game/Space/fly/defence/theirs.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { skyAhead } from "../../../src/Game/Space/walk/skySkins.js";
import { attackOf, defenceAt, withDefended } from "../../../src/runtime/space/age/defences.js";
import { homeOf } from "../../../src/runtime/space/age/homes.js";
import { withKnown } from "../../../src/runtime/space/age/others.js";
import "../../../src/Game/Space/fly/flight.css";

const DAY = "2190-03-04", HIM = "Somebody", HOME = homeOf("liss"), ask = new URLSearchParams(location.search), BARS = { air: 0.8, warmth: 0.75, water: 0.95, life: 0.62, frost: 0 }, R = 1109.5;
// --- Time
let now = 0, waits = []; const blind = { on: false }; performance.now = () => now; window.requestAnimationFrame = (does) => { waits.push(does); return waits.length; }; window.cancelAnimationFrame = () => {};
for (const name of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) { const does = WebGL2RenderingContext.prototype[name]; WebGL2RenderingContext.prototype[name] = function draws(...all) { if (!blind.on) does.apply(this, all); }; }
const rest = (ms = 0) => new Promise((go) => { setTimeout(go, ms); });
/** So many seconds go by, `each`: after every picture. The last one is drawn. `till`: it stops there once that is so. */
const its = () => window.flight || window.fly;
window.tick = async (seconds, dt = 1 / 30, each = "", till = "") => { const ends = till ? new Function("fly", "flight", `return (${till})`) : null; const does = each ? new Function("fly", "THREE", "flight", each) : null, many = Math.max(1, Math.round(seconds / dt)); for (let n = 0; n < many; n += 1) { blind.on = n < many - 1; now += dt * 1000; const all = waits; waits = []; for (const one of all) one(now); does?.(window.fly, THREE, window.flight); if (ends?.(window.fly, window.flight) && n < many - 2) n = many - 2; if (n % 6 === 5) await rest(); } blind.on = false; await rest(60); return its()?.state.seconds; };
let save = withKnown({ builtInRules: {}, person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e9 } }, character: { settings: { fortuneStat: "fortune" }, name: HIM, possessions: [], builds: [], identities: [], businesses: [], movements: [] }, ventures: { ventures: [] }, hisSpace: { on: DAY, bases: [], age: { on: DAY, credits: 1e6, pilot: { ships: [{ id: "own-1", kind: ask.get("ship") || "kestrel", on: DAY }], flies: "own-1" }, him: { at: HOME, since: DAY, left: DAY, due: DAY, there: true } } } }, "liss", "met", "2189-01-01");
const k = R / 1000, near = JSON.parse(ask.get("near") || "null") || [k * 1500, 0, 0], by = fightBy(near, R), at = () => defenceAt(save, HOME, DAY), attack = () => ({ ...attackOf(save, at(), { place: HOME, date: DAY, cannons: by.cannons, seas: by.seas }), near });
let fight = attack(); for (let n = 0; ask.has("war") && n < 2; n += 1) { save = withDefended(save, HIM, { fight, result: { how: "away" } }, DAY).world; fight = attack(); }
window.game = { get save() { return save; }, fight, at, by, result: null, away: null }; const mood = {}; window.mood = mood;
function Page() {
  const [on, setOn] = useState(true); if (!on) return <p id="gone">Back in the flight</p>;
  const wrote = (result) => { const done = withDefended(save, HIM, { fight, result, ship: "own-1" }, DAY); save = done.world; return done; };
  return <section className="oh-flight" style={{ "--ink": "#f1f4f6", "--gold": "#dba94c", position: "fixed", inset: 0, color: "#f1f4f6", fontFamily: "Figtree, system-ui, sans-serif" }}><BattleScreen fight={fight} world={save} place={async () => { const made = await placeToFly({ place: HOME, bars: BARS, home: "liss", settled: "liss", over: "", marks: [], towns: [] }); await skyAhead(made, 24); window.place = made; return made; }} craft={craftFor(save)} name="Kestrel" own={false} date={DAY}
    onOver={async (result) => { window.game.result = result; const done = wrote(result); return { says: done.row.says, money: done.battle?.money || 0, wakes: done.wakes?.name || "", lost: Boolean(done.wakes?.lost), won: done.won, world: save }; }}
    onLoot={async () => save} onAway={(result) => { window.game.away = result || null; if (result) wrote(result); setOn(false); }} onOn={() => setOn(false)} /></section>;
}
// The flight itself, on a save made here: `price`: credits on his head, `flight`.
if (ask.has("price")) save = withPriceSet(save, "other:liss", "crime", DAY, { sum: Number(ask.get("price")) * 1000 }).world;
function InFlight() {
  const said = useSpaceSaid({ player: HIM, date: DAY, round: 1, onUp: () => {} }), [on, setOn] = useState(true); useEffect(() => { window.said = said; }); if (!on) return <p id="gone">Out of the ship</p>;
  return <Flight said={said} player={HIM} go={(to) => { window.went = to; }} bars={() => BARS} onEnd={() => setOn(false)} aboard={(id) => { window.aboard = id; }} city={() => {}} wish={null} />;
}
if (ask.has("flight")) { primeRuntimeValue("game", { gameDate: DAY, country: HIM, round: 1 }); primeRuntimeValue("world", save); setMode("in"); window.save = () => getRuntimeValue("world"); }
createRoot(document.getElementById("root")).render(ask.has("flight") ? <InFlight /> : <Page />);
