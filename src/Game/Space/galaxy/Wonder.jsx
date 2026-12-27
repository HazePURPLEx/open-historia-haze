/*! Open Historia — a wonder on a page: its picture, what it is and what it gives © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On a region's card (Galaxy.jsx), on its star's (stars/NearStars.jsx), and on the card after a skip (HappenedPicture.jsx). What it is, is wonders.js's.
import React, { useEffect, useRef } from "react";
import { GIVES } from "../../../runtime/space/age/wonders.js";
import { wonderInRows } from "./wonderPicture.js";
import "./wonder.css";

const WIDE = 576, HIGH = 324, KEPT = 12, SLICE = 9;
// (The last dozen drawn are there at once when he comes back to them.)
const drawn = new Map();
export function WonderPicture({ one }) {
  const canvas = useRef(null);
  useEffect(() => {
    const own = canvas.current.getContext("2d"), put = (points) => own.putImageData(new ImageData(points, WIDE, HIGH), 0, 0); if (drawn.has(one.key)) { put(drawn.get(one.key)); return undefined; }
    // A few rows a frame, so that the map goes on moving while it is worked out; and shown when it is whole.
    const made = wonderInRows(one, WIDE, HIGH); own.clearRect(0, 0, WIDE, HIGH); let frame = 0;
    const step = () => { const until = performance.now() + SLICE; let done = false; do done = made.rows(4); while (!done && performance.now() < until); if (!done) { frame = requestAnimationFrame(step); return; } put(made.points); drawn.set(one.key, made.points); if (drawn.size > KEPT) drawn.delete(drawn.keys().next().value); };
    frame = requestAnimationFrame(step); return () => cancelAnimationFrame(frame);
  }, [one]);
  return <canvas className="oh-wonder-picture" ref={canvas} width={WIDE} height={HIGH} role="img" aria-label={one.name} />;
}
// `named`: with its name over it, where nothing else on the page has said it.
export function Wonder({ one, named = false }) {
  return <div className="oh-wonder"><WonderPicture one={one} />{named && <b>{one.name}</b>}<p>{one.says} {one.odd}</p><p>{one.made} <strong>{GIVES[one.gives].says}</strong></p></div>;
}
