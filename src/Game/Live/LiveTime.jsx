/*! Open Historia — play, fast and pause on the date bar © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Time on Earth running by itself (AI/liveTime.js): the buttons, the date as it goes, and what the days bring, each as its day comes.
import React, { useSyncExternalStore } from "react";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { letTimeGo, pauseTime, useTime } from "./clock.js";
import { liveNow, liveSpeed, onLive } from "./liveClock.js";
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
// Under the bar: why time waits or stopped, and the newest of what happened, while the game stands on that day (`date`). A press on one opens the Events.
export function LiveNews({ onOpen, date }) {
  const { speed, on, waits, why, news } = useLive(), says = waits || why;
  if (!speed && (!why || (on && on !== date))) return null;
  return <div className="oh-live-news" data-still={reduceMotionEnabled() ? "" : undefined} role="status">
    {says && <p data-why={why && !waits ? "" : undefined}>{says}</p>}
    {news.map((one) => <button type="button" className="oh-tap-row" key={one.id} onClick={onOpen}><small>{formatGameDateReadable(one.date, "D MMM YYYY")}</small><span>{one.title}</span></button>)}
  </div>;
}
// For a screen of its own over the date bar (the ship, a walk): the day and the hour, and a pause. Why time stands is said under it.
export function TimeHere() {
  const { waits, why } = useLive(), { date, hour, minute, runs } = useTime(), says = waits || why;
  return <div className="oh-live-here">
    <span data-no-translate="">{formatGameDateReadable(date, "D MMM YYYY")}, {String(hour).padStart(2, "0")}:{String(minute).padStart(2, "0")}</span>
    <Press shape={runs ? "pause" : "play"} name={runs ? "Pause time" : "Let time go on"} says={runs ? "Pause time" : "Let time go on"} onClick={() => void (runs ? pauseTime() : letTimeGo())} />
    {says && <p role="status">{says}</p>}
  </div>;
}
