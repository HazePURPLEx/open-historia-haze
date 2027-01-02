/*! Open Historia — one clock for the Earth, space, flying and walking © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "one clock" (the linking HazePURPLEx asked for, 28 December 2026): whatever shows a place at some hour asks here, and whoever makes time go does it here.
// The days themselves are the game's, on the Earth and in space alike (Game/AI/liveTime.js).
//
//   timeNow()          → { date, hour, minute, runs }: this very moment. Cheap: it may be asked for every picture
//   hourExactly()      the hour alone, 0 to 24, with every part of a second in it: for light that moves with it
//   useTime()          the same for a component, a few times a second at most; useDay(saved) for the day alone
//   slowTime()         → leave(): somebody flies or walks, so an hour of the day takes a minute till he leaves. Time then does what it did before
//   passTime(date)     → { date, why }: the days up to that one go by as fast as they can be worked out (a flight). It ends sooner where time stops by itself,
//                      and `why` says what for, "" once it is there. For `date`, an order may stand that the days begin with, and that says how long they
//                      take: (world, when) → { world, due } or { problem }. One that takes no day is given back, { set }, for its screen to write
//   sendOff(order, speed)   he sends a ship on the map (Space/SpaceMap.jsx). The days on the screen are written down first, so that it sets off from where he sees it; `order()` gives the day it is there, or "".
//                      Time that stood still goes till then, at `speed()`, and stands again; time that went goes on as it did
//   wayTime()          → { gone(days), left(), leave() }: he steers a way himself (Space/fly/system), and the days of it go by as he covers them; `left`: those told of that haven't gone by yet. After it an hour is a minute again.
//                      Time can still stop by itself for what needs him: `wayStops()` says what for then, "" while it goes
//   holdTime(), goOn() time stands still while a menu, a map or a talk is open over the flight or the walk. Counted: two that hold it both have to let go
//   pauseTime(), letTimeGo()   his own pause there, and on again
//   keepTime()         the days on the screen are written down, and it goes on
import { useSyncExternalStore } from "react";
import { getRuntimeValue } from "../../runtime/runtimeStore.js";
import { liveGoesTill, pauseLive, runLive } from "../AI/gameplayLazy.js";
import { heldNow, holdLive, liveNow, liveSpeed, onLive, partOfDay, tellPart, tellWay, wayLeft } from "./liveClock.js";

const saved = () => String(getRuntimeValue("game")?.gameDate ?? "").slice(0, 10);
export const timeNow = () => {
  const { speed, day } = liveNow(), minutes = Math.floor(partOfDay() * 1440);
  return { date: day || saved(), hour: Math.floor(minutes / 60), minute: minutes % 60, runs: Boolean(speed) && !heldNow() };
};
export const hourExactly = () => partOfDay() * 24;
const LOOKS_MS = 250;
let last = null;
const look = () => { const now = timeNow(); if (!last || ["date", "hour", "minute", "runs"].some((key) => last[key] !== now[key])) last = now; return last; };
const listen = (take) => { const timer = setInterval(take, LOOKS_MS), off = onLive(take); return () => { clearInterval(timer); off(); }; };
const listenNow = (take) => { let told = "", timer = 0; const tell = () => { timer = 0; if (told !== day()) { told = day(); take(); } }, off = onLive(() => { if (day() !== told && !timer) timer = setTimeout(tell, LOOKS_MS); }); return () => { clearTimeout(timer); off(); }; };
export const useTime = () => useSyncExternalStore(listen, look, look);

// The day time has come to, for a picture of where things are by now: told no oftener than a few times a second. `saved`: the day of the save.
const day = () => liveNow().day;
export const useDay = (saved) => useSyncExternalStore(listenNow, day, day) || saved;

let inside = 0, before = "";
export const holdTime = () => holdLive(1);
// (On a map over the walk he may have let it go faster: back on foot it goes slowly again.)
export const goOn = () => { holdLive(-1); if (inside && !heldNow() && liveSpeed()) void runLive("slow"); };
export const pauseTime = () => pauseLive();
// The days that have gone by on the screen are written into the save, and time goes on as it did.
export const keepTime = async () => { const goes = liveSpeed(); if (!goes) return; await pauseLive(); void runLive(goes); };
export const letTimeGo = () => runLive(inside ? "slow" : "play");
// The presses on the date bar: whatever holds it, he wants it to go.
export const pressTime = (speed) => { while (heldNow()) holdLive(-1); return runLive(speed); };
export const slowTime = () => {
  let left = false;
  inside += 1;
  if (inside === 1) { before = liveSpeed(); void runLive("slow"); }
  return () => {
    if (left) return;
    left = true; inside -= 1;
    // (He paused it himself: it stays so.)
    if (inside || !liveSpeed()) return;
    if (before) void runLive(before); else void pauseLive();
  };
};
// (He can be off the way again before its speed has come, as when he points at the ground: then it goes slowly as soon as it has, or time would stand still.)
let ways = 0;
// (Out of the ship altogether by then, it does what it did before he sat down.)
const offWay = () => { if (ways || liveSpeed() !== "way") return; if (inside) void runLive("slow"); else if (before) void runLive(before); else void pauseLive(); };
onLive(offWay);
export const wayTime = () => {
  let left = false;
  ways += 1; void runLive("way");
  return { gone: tellWay, left: wayLeft, leave: () => { if (left) return; left = true; ways -= 1; offWay(); } };
};
export const sendOff = async (order, speed = () => "play") => {
  let goes = liveSpeed(); const till = goes ? await liveGoesTill() : ""; if (goes) await pauseLive(); if (goes === "slow" && !inside) goes = "";
  const due = (await order()) || ""; if (heldNow()) return;
  if (goes) void runLive(goes, { until: till && due > till ? due : till > saved() ? till : "" }); else if (due > saved()) void runLive(speed(), { until: due });
};
export const wayStops = () => (liveSpeed() ? "" : liveNow().why || "Time stopped.");
export const passTime = async (to) => {
  const goes = liveSpeed(), order = typeof to === "function" ? to : null;
  if (goes) await pauseLive();
  // (Asked only now: the days that went by till here are written down.)
  const game = getRuntimeValue("game"), set = order?.(getRuntimeValue("world"), { date: saved(), round: Number(game?.round) || 0, player: game?.country }), date = order ? set.due : to;
  if (set?.problem || date <= saved()) { if (goes) void runLive(goes); return { date: saved(), why: set?.problem || "", ...(set && !set.problem ? { set } : {}) }; }
  // (He is there at the hour he left: the days are what a way takes.)
  const hour = partOfDay();
  await runLive("trip", { until: date, sets: order });
  tellPart(hour);
  const there = saved(), { why } = liveNow();
  if (goes && there >= date) void runLive(goes);
  return { date: there, why: there >= date ? "" : why || "Time stopped." };
};
