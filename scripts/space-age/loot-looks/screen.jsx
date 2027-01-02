/*! Open Historia — a whole battle with its screen, to try picking up what is left © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: screen.mjs builds this page and plays it. The save is made here, and written to as the game writes to its own (Flight.jsx fought, looted).
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import BattleScreen from "../../../src/Game/Space/fly/battle/BattleScreen.jsx";
import { craftFor } from "../../../src/Game/Space/fly/craft.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { fightsHere, withFought } from "../../../src/runtime/space/age/bands.js";
import { asFound } from "../../../src/runtime/space/age/green.js";
import { withTaken } from "../../../src/runtime/space/age/loot.js";
import { worldsRound } from "../../../src/runtime/space/age/stars.js";
import "../../../src/Game/Space/fly/flight.css";

const DAY = "2060-01-01", HIM = "Zed Smith", LAIR = worldsRound("yz-ceti")[0].key, ask = new URLSearchParams(location.search), full = ask.has("full");
const hold = full ? [{ key: "ore-iron", many: 11, from: "moon" }, { key: "building", many: 7, from: "moon", paid: 7e6 }] : [];
let save = { person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e9 } }, character: { ...(ask.has("powers") ? { powers: [["Shield", "bubble"], ["Lightning", "leaps"], ["Slow Time", "slows"]].map(([name, space]) => ({ name, space })) } : {}), settings: { fortuneStat: "fortune" }, builds: [], identities: [], businesses: [], movements: [] }, ventures: { ventures: [] }, schedule: { entries: [], plans: [] },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { on: DAY, pilot: { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1", ...(hold.length ? { hold } : {}), gear: [{ id: "gear-1", item: "rail", grade: "common", on: DAY, from: "" }, { id: "gear-2", item: "plate", grade: "fine", on: DAY, from: "" }], fitted: { weapons: ["gear-1"], armor: "gear-2" } }, him: { at: LAIR, since: DAY, left: DAY, due: DAY, there: true }, pirates: ask.has("base") ? { since: DAY, warned: DAY, found: DAY, base: "yz-ceti", took: { money: 2e8 } } : { since: DAY, warned: DAY, base: "tau-ceti", meet: { star: "yz-ceti", by: "2060-02-01" } } } } };
const [fight] = fightsHere(save, DAY); if (ask.has("large")) fight.sides[1] = { ...fight.sides[1], ships: { flagship: 1, warship: 1, raider: 4 }, lead: "flagship" };
window.game = { get save() { return save; }, fight, result: null };
function Page() {
  const [on, setOn] = useState(true); if (!on) return <p id="gone">Back in the flight</p>;
  return <section className="oh-flight" style={{ "--ink": "#f1f4f6", "--gold": "#dba94c", position: "fixed", inset: 0, color: "#f1f4f6", fontFamily: "Figtree, system-ui, sans-serif" }}><BattleScreen fight={fight} world={save} place={() => placeToFly({ place: ask.get("at") || "saturn", bars: barsNow(asFound(ask.get("at") || "saturn")), towns: [] })} craft={craftFor(save)} name="Kestrel" own={false} date={DAY}
    onOver={async (result, got) => { window.game.result = result; const done = withFought(save, HIM, { fight, result, ship: "own-1" }, DAY); save = got.reduce((next, thing) => withTaken(next, thing, { date: DAY }).world, done.world); await new Promise((go) => { setTimeout(go, 300); }); return { says: done.row.says, money: done.battle.money || 0, wakes: done.wakes?.name || "", lost: Boolean(done.wakes?.lost), won: done.won, world: save }; }}
    onLoot={async (does) => { const came = does(save, { date: DAY }); if (!came.world) return null; save = came.world; return save; }} onAway={() => setOn(false)} onOn={() => setOn(false)} /></section>;
}
createRoot(document.getElementById("root")).render(<Page />);
