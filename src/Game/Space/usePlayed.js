/*! Open Historia — a world going from how he last saw it to how it is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "After a skip it plays through what changed." The bars to draw: they start at what he saw the last time, or, the first time he looks, at what they were a
// year ago, and go to today's by themselves. `again(from)` goes through it from any bars. With Reduce motion they are today's at once.
import { useEffect, useRef, useState } from "react";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { barsBetween, playMs, sameBars } from "./world/worldLook.js";

const seen = new Map();
export const usePlayed = (key, bars, yearAgo, ready = true) => {
  const [shown, setShown] = useState(() => (reduceMotionEnabled() ? bars : seen.get(key) || yearAgo || bars)), [playing, setPlaying] = useState(false), [begin, setBegin] = useState(null), at = useRef(null), begun = useRef(null);
  useEffect(() => {
    if (!ready) return undefined;
    const from = begin && begun.current !== begin ? begin.from : at.current || seen.get(key) || yearAgo || bars, ms = reduceMotionEnabled() || sameBars(from, bars) ? 0 : playMs(from, bars); let raf = 0, start = 0; begun.current = begin; seen.set(key, bars);
    const step = (now) => { start ||= now; const part = ms ? Math.min(1, (now - start) / ms) : 1, next = part < 1 ? barsBetween(from, bars, part * part * (3 - 2 * part)) : bars; at.current = next; setShown(next); setPlaying(part < 1); if (part < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [key, bars, yearAgo, ready, begin]);
  return { shown, playing, again: (from) => setBegin({ from }) };
};
