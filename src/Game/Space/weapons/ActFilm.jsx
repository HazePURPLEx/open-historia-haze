/*! Open Historia — a superweapon at work, over the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It plays once and goes away by itself; the button or Escape ends it sooner. With Reduce motion it is one still picture, till he closes it.
import React, { useEffect, useRef } from "react";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { weaponNamed } from "../../../runtime/space/age/weapons.js";
import "./actFilm.css";

export function ActFilm({ kind, onDone }) {
  const box = useRef(null), done = useRef(onDone); useEffect(() => { done.current = onDone; });
  useEffect(() => {
    let gone = false, frame = 0, stage = null, watch = null; const canvas = document.createElement("canvas"), still = reduceMotionEnabled();
    const key = (event) => { if (event.key === "Escape") { event.stopPropagation(); event.preventDefault(); done.current(); } }; window.addEventListener("keydown", key, true);
    void import("./actStage.js").then(({ createActStage }) => {
      if (gone) return; stage = createActStage(canvas, kind); if (!stage) { done.current(); return; } box.current.prepend(canvas); let from = 0;
      const fit = () => { const { width, height } = box.current.getBoundingClientRect(); if (width && height) { stage.resize(width, height, Math.min(2, window.devicePixelRatio || 1)); if (still) stage.draw(stage.lasts * 0.6); } }; watch = new ResizeObserver(fit); watch.observe(box.current); fit(); if (still) return;
      const step = (time) => { from ||= time; const seconds = (time - from) / 1000; if (seconds > stage.lasts) { done.current(); return; } stage.draw(seconds); frame = requestAnimationFrame(step); }; frame = requestAnimationFrame(step);
    }).catch(() => { if (!gone) done.current(); });
    return () => { gone = true; window.removeEventListener("keydown", key, true); cancelAnimationFrame(frame); watch?.disconnect(); stage?.dispose(); canvas.remove(); };
  }, [kind]);
  const { name } = weaponNamed(kind);
  return <div ref={box} className="oh-act-film" role="dialog" aria-label={name}><p>{name}</p><button type="button" className="oh-space-go" data-quiet="" onClick={onDone}>Close</button></div>;
}
