/*! Open Historia — a great work as it looks, on a card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useEffect, useRef, useState } from "react";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { choiceNow, lookNow } from "../lighter.js";
import { DRAWS, glow, ROUND } from "./drawWork.js";

const WIDE = 368, HIGH = 168, TURN = 26000;
// Where each stands in its picture: { x, y, size }, in shares of it. Those that go round a star have it in the middle; the wide ones have theirs far off.
const LIES = { ring: [0.5, 0.5, 0.25], well: [0.5, 0.8, 0.21], cage: [0.5, 0.5, 0.24], crown: [0.5, 0.62, 0.22], bridge: [0.52, 0.5, 0.42], yard: [0.52, 0.5, 0.42], cradle: [0.5, 0.5, 0.38], lanterns: [0.52, 0.52, 0.46], house: [0.52, 0.52, 0.42] };
// Those made as they would look (real/card.js), each with a still picture of it: for Reduce motion, for the lighter picture of space, and till the moving one is there.
const REAL = Object.freeze({ ring: `${import.meta.env?.BASE_URL || "/"}space-age/works/ring.webp` });
function RealPicture({ one, built, moves }) {
  const canvas = useRef(null), [shown, setShown] = useState(false), goes = moves && built === 1 && !reduceMotionEnabled() && lookNow().turns;
  useEffect(() => {
    if (!goes && built === 1) return undefined;
    let gone = false, frame = 0, made = null; const own = document.createElement("canvas");
    void import("./real/card.js").then(({ createWorkGl }) => {
      made = gone ? null : createWorkGl(own, one.key, WIDE, HIGH, Math.min(2, window.devicePixelRatio || 1), { slow: built < 1 || choiceNow() === "off" }); if (!made) return;
      const from = performance.now(), step = (time) => { made.draw({ seconds: Math.max(0, time - from) / 1000, built }); if (goes) frame = requestAnimationFrame(step); };
      step(from); canvas.current?.append(own); setShown(true);
    }).catch(() => {});
    return () => { gone = true; cancelAnimationFrame(frame); made?.dispose(); own.remove(); setShown(false); };
  }, [one.key, built, goes]);
  return <span ref={canvas} className={`oh-work-picture is-real${shown ? " is-shown" : ""}`} role="img" aria-label={one.name}><img src={REAL[one.key]} alt="" /></span>;
}
// `built`: 0 to 1, how much of it stands.
export const WorkPicture = ({ one, built = 1, moves = true }) => (REAL[one.key] ? <RealPicture {...{ one, built, moves }} /> : <DrawnPicture {...{ one, built, moves }} />);
function DrawnPicture({ one, built, moves }) {
  const canvas = useRef(null);
  useEffect(() => {
    const own = canvas.current, g = own.getContext("2d"), ratio = Math.min(2, window.devicePixelRatio || 1), dice = sameDice(one.key.length * 97 + one.key.charCodeAt(0)), stars = Array.from({ length: 70 }, () => [dice() * WIDE, dice() * HIGH, 0.4 + dice() ** 4 * 1.1, 0.25 + dice() * 0.6]); let frame = 0;
    own.width = WIDE * ratio; own.height = HIGH * ratio;
    const draw = (time) => {
      g.setTransform(ratio, 0, 0, ratio, 0, 0); g.fillStyle = "#080b0f"; g.fillRect(0, 0, WIDE, HIGH);
      for (const [x, y, r, much] of stars) { g.fillStyle = `rgba(226,234,240,${much})`; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
      const lies = LIES[one.key], [x, y, size] = lies || [0.55, 0.5, 0.42], [sx, sy, sr] = lies ? [0.07, 0.2, 5] : [0.17, 0.66, 15];
      if (!ROUND[one.key]) { glow(g, "255,206,120", WIDE * sx, HIGH * sy, sr, 1.2); g.fillStyle = "#ffe6ae"; g.beginPath(); g.arc(WIDE * sx, HIGH * sy, sr, 0, Math.PI * 2); g.fill(); }
      DRAWS[one.key]?.(g, { x: WIDE * x, y: HIGH * y, size: HIGH * size, turn: ((time / TURN) + 0.06) % 1, built, star: true });
    };
    const still = !moves || reduceMotionEnabled() || built < 1, step = (time) => { draw(time); frame = requestAnimationFrame(step); }; if (still) draw(0); else frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [one.key, built, moves]);
  return <canvas ref={canvas} className="oh-work-picture" role="img" aria-label={one.name} />;
}
