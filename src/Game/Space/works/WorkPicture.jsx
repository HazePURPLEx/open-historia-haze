/*! Open Historia — a great work as it looks, on a card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useEffect, useRef, useState } from "react";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { choiceNow, lookNow } from "../lighter.js";

const WIDE = 368, HIGH = 168, STILLS = `${import.meta.env?.BASE_URL || "/"}space-age/works/`;
// Each is made as it would look (real/card.js), and has a still picture of it: for Reduce motion, for the lighter picture of space, and till the moving one is there.
// It is a still one while it is scrolled out of sight too: a browser has room for few 3D pictures at once, and takes the map's own away when there are more.
// `built`: 0 to 1, how much of it stands.
export function WorkPicture({ one, built = 1, moves = true }) {
  const canvas = useRef(null), [shown, setShown] = useState(false), [seen, setSeen] = useState(false), goes = moves && built === 1 && !reduceMotionEnabled() && lookNow().turns;
  useEffect(() => { const watch = new IntersectionObserver(([it]) => setSeen(it.isIntersecting)); watch.observe(canvas.current); return () => watch.disconnect(); }, []);
  useEffect(() => {
    if (!seen || (!goes && built === 1)) return undefined;
    let gone = false, frame = 0, made = null; const own = document.createElement("canvas");
    void import("./real/card.js").then(({ createWorkGl }) => {
      made = gone ? null : createWorkGl(own, one.key, WIDE, HIGH, Math.min(2, window.devicePixelRatio || 1), { slow: built < 1 || choiceNow() === "off" }); if (!made) return;
      const from = performance.now(), step = (time) => { made.draw({ seconds: Math.max(0, time - from) / 1000, built }); if (goes) frame = requestAnimationFrame(step); };
      step(from); canvas.current?.append(own); setShown(true);
    }).catch(() => {});
    return () => { gone = true; cancelAnimationFrame(frame); made?.dispose(); own.remove(); setShown(false); };
  }, [one.key, built, goes, seen]);
  return <span ref={canvas} className={`oh-work-picture is-real${shown ? " is-shown" : ""}`} role="img" aria-label={one.name}><img src={`${STILLS}${one.key}.webp`} alt="" /></span>;
}
