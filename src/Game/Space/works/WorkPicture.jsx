/*! Open Historia — a great work as it looks, on a card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useEffect, useRef } from "react";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { DRAWS, glow } from "./drawWork.js";

const WIDE = 368, HIGH = 168, TURN = 26000;
// `built`: 0 to 1, how much of it stands.
export function WorkPicture({ one, built = 1, moves = true }) {
  const canvas = useRef(null);
  useEffect(() => {
    const own = canvas.current, g = own.getContext("2d"), ratio = Math.min(2, window.devicePixelRatio || 1), dice = sameDice(one.key.length * 97 + one.key.charCodeAt(0)), stars = Array.from({ length: 70 }, () => [dice() * WIDE, dice() * HIGH, 0.4 + dice() ** 4 * 1.1, 0.25 + dice() * 0.6]); let frame = 0;
    own.width = WIDE * ratio; own.height = HIGH * ratio;
    const draw = (time) => {
      g.setTransform(ratio, 0, 0, ratio, 0, 0); g.fillStyle = "#080b0f"; g.fillRect(0, 0, WIDE, HIGH);
      for (const [x, y, r, much] of stars) { g.fillStyle = `rgba(226,234,240,${much})`; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
      glow(g, "255,206,120", WIDE * 0.17, HIGH * 0.66, 15, 1.2); g.fillStyle = "#ffe6ae"; g.beginPath(); g.arc(WIDE * 0.17, HIGH * 0.66, 15, 0, Math.PI * 2); g.fill();
      DRAWS[one.key]?.(g, { x: WIDE * 0.55, y: HIGH * 0.5, size: HIGH * 0.42, turn: ((time / TURN) + 0.06) % 1, built });
    };
    const still = !moves || reduceMotionEnabled() || built < 1, step = (time) => { draw(time); frame = requestAnimationFrame(step); }; if (still) draw(0); else frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [one.key, built, moves]);
  return <canvas ref={canvas} className="oh-work-picture" role="img" aria-label={one.name} />;
}
