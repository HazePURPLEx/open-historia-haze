/*! Open Historia — a superweapon at work, on its own screen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It has the whole window, plays once and goes away by itself; the button or Escape ends it sooner. With Reduce motion it is one still picture, till he closes it.
import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { useEscape } from "../../GameUI/useEscape.js";
import { weaponNamed } from "../../../runtime/space/age/weapons.js";
import "./actFilm.css";

export function ActFilm({ kind, onDone }) {
  const box = useRef(null), done = useRef(onDone); useEffect(() => { done.current = onDone; }); useEscape(onDone);
  useEffect(() => {
    const own = box.current; let gone = false, frame = 0, stage = null, watch = null; const canvas = document.createElement("canvas"), still = reduceMotionEnabled();
    void import("./actStage.js").then(({ createActStage }) => {
      if (gone) return; stage = createActStage(canvas, kind); if (!stage) { done.current(); return; } own.prepend(canvas); let from = 0;
      const fit = () => { const { width, height } = own.getBoundingClientRect(); if (width && height) { stage.resize(width, height, Math.min(2, window.devicePixelRatio || 1)); if (still) stage.draw(stage.lasts * 0.6); } }; watch = new ResizeObserver(fit); watch.observe(own); fit(); if (still) return;
      const step = (time) => { from ||= time; const seconds = (time - from) / 1000; if (seconds > stage.lasts) { done.current(); return; } stage.draw(seconds); frame = requestAnimationFrame(step); }; frame = requestAnimationFrame(step);
    }).catch(() => { if (!gone) done.current(); });
    return () => { gone = true; cancelAnimationFrame(frame); watch?.disconnect(); stage?.dispose(); canvas.remove(); };
  }, [kind]);
  const { name } = weaponNamed(kind);
  return createPortal(<div ref={box} className="oh-win oh-space oh-act-film" role="dialog" aria-label={name}><p>{name}</p><button type="button" className="oh-space-go" data-quiet="" onClick={onDone}>Close</button></div>, document.body);
}
