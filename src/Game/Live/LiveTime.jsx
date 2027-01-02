/*! Open Historia — play, fast and pause on the date bar © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Time on Earth running by itself (AI/liveTime.js): the buttons, the date as it goes, and what the days bring, each as its day comes.
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { letTimeGo, pauseTime, useTime } from "./clock.js";
import { boxGoes, liveNow, liveSpeed, onLive, seeBoxes } from "./liveClock.js";
import "./liveTime.css";

const useLive = () => useSyncExternalStore(onLive, liveNow, liveNow);
// Whether it runs, for a page that needn't know the day.
export const useLiveSpeed = () => useSyncExternalStore(onLive, liveSpeed, liveSpeed);

const SHAPES = { pause: "M6 5h4v14H6zM14 5h4v14h-4z", play: "M8 5l11 7-11 7z", fast: "M4 5l8.5 7L4 19zM12.5 5l8.5 7-8.5 7z" };
const Press = ({ shape, name, says, on = false, onClick }) => <button type="button" className="oh-tap oh-live-press" aria-label={name} aria-pressed={on} title={says} onClick={onClick}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={SHAPES[shape]} /></svg></button>;
// `press("play" | "fast" | "pause")`
export function LiveButtons({ press }) {
  const speed = useLiveSpeed();
  return <div className="oh-live-buttons" role="group" aria-label="Time">
    <Press shape="pause" name="Pause" says="Pause" on={!speed} onClick={() => press("pause")} />
    <Press shape="play" name="Play" says="Play: a day a second" on={speed === "play"} onClick={() => press("play")} />
    <Press shape="fast" name="Fast" says="Fast: a month a second" on={speed === "fast"} onClick={() => press("fast")} />
  </div>;
}
// The date on the bar: the day time has come to while it runs, else `still`, the game's own.
export function LiveDate({ still, pattern }) {
  const { day } = useLive();
  return day ? formatGameDateReadable(day, pattern) : still;
}
// Each box goes by itself after a while, or by its own ✕. Only the time it can be seen counts: not while the pointer or the keyboard is on them, nor
// behind another page. `ids`: those that go, from the top down. Answers [ref for what holds them, the one just going, close(id)].
const LOOKS_MS = 250, FADES_MS = 300;
const inSight = (box) => { const { left, top, width, height } = box.getBoundingClientRect(), there = width && document.elementFromPoint(left + width / 2, top + height / 2); return Boolean(there && box.contains(there)); };
const useBoxes = (ids) => {
  const holder = useRef(null), now = useRef(ids), [going, setGoing] = useState("");
  now.current = ids;
  const close = (id) => { if (reduceMotionEnabled()) { boxGoes(id); return; } setGoing(id); setTimeout(() => { boxGoes(id); setGoing((one) => (one === id ? "" : one)); }, FADES_MS); };
  const some = ids.length > 0;
  useEffect(() => {
    if (!some) return undefined;
    let last = performance.now();
    const timer = setInterval(() => {
      const at = performance.now(), ms = Math.min(at - last, 4 * LOOKS_MS), all = holder.current, box = all?.querySelector("[data-oh-live-box]");
      last = at;
      if (!box || document.hidden || !inSight(box) || all.matches(":hover") || all.querySelector(":focus-visible")) return;
      const goes = seeBoxes(now.current, ms);
      if (goes) close(goes);
    }, LOOKS_MS);
    return () => clearInterval(timer);
  }, [some]);
  return [holder, going, close];
};
const Shut = ({ onClick }) => <button type="button" className="oh-tap oh-live-shut" aria-label="Close" title="Close" onClick={onClick}>✕</button>;
// Under the bar: why time waits or stopped, and the newest of what happened, while the game stands on that day (`date`). A press on one opens the Events.
export function LiveNews({ onOpen, date }) {
  const { speed, on, waits, why, read, news } = useLive(), shows = speed || (why && (!on || on === date)), told = shows && why && !waits && !read;
  const [holder, going, close] = useBoxes(shows ? [...(told ? ["why"] : []), ...news.map((one) => one.id)] : []);
  if (!shows) return null;
  return <div ref={holder} className="oh-live-news" data-still={reduceMotionEnabled() ? "" : undefined} role="status">
    {waits && <div className="oh-live-box"><p>{waits}</p></div>}
    {told && <div className="oh-live-box" data-oh-live-box="" data-why="" data-going={going === "why" ? "" : undefined}><p>{why}</p><Shut onClick={() => close("why")} /></div>}
    {news.map((one) => <div className="oh-live-box" data-oh-live-box="" data-going={going === one.id ? "" : undefined} key={one.id}>
      <button type="button" className="oh-tap-row" onClick={onOpen}><small>{formatGameDateReadable(one.date, "D MMM YYYY")}</small><span>{one.title}</span></button><Shut onClick={() => close(one.id)} />
    </div>)}
  </div>;
}
// For a screen of its own over the date bar (the ship, a walk): the day and the hour, and a pause. Why time stands is said under it.
export function TimeHere() {
  const { waits, why, read } = useLive(), { date, hour, minute, runs } = useTime(), told = why && !waits && !read;
  const [holder, going, close] = useBoxes(told ? ["why"] : []);
  return <div ref={holder} className="oh-live-here">
    <span data-no-translate="">{formatGameDateReadable(date, "D MMM YYYY")}, {String(hour).padStart(2, "0")}:{String(minute).padStart(2, "0")}</span>
    <Press shape={runs ? "pause" : "play"} name={runs ? "Pause time" : "Let time go on"} says={runs ? "Pause time" : "Let time go on"} onClick={() => void (runs ? pauseTime() : letTimeGo())} />
    {waits && <p role="status">{waits}</p>}
    {told && <div className="oh-live-said" data-oh-live-box="" data-going={going === "why" ? "" : undefined}><p role="status">{why}</p><Shut onClick={() => close("why")} /></div>}
  </div>;
}
