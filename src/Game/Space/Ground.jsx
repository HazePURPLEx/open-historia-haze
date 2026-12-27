/*! Open Historia — the ground of a colony © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One colony from the air: in 3D (ground/scene.js, fetched the first time), or as a plan from above (ground/GroundFlat.jsx) where he would rather,
// or where the computer has no 3D. Both are drawn from the same few numbers and answer to the same presses, so whoever uses this needn't know which.
//   `onFlat(why)`: 3D was given up, "none" (there is none) or "slow"; `patient`: never for being slow.
//   seed, near: which piece of ground, and what lies beside it (colonySaid.js groundOf)
//   shore: one of the three of Nova Prime, with nothing to build (ground/novaLand.js)
//   plots [{ at, what }] · free: the plots he may build on · pick: the one pressed, or -1 · bars { air, warmth, water, life } · towers: a city
import React, { useCallback, useEffect, useRef, useState } from "react";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { GroundFlat } from "./ground/GroundFlat.jsx";
import { ringsOf } from "./ground/land.js";
import "./ground/ground.css";

export function Ground({ place = "mars", seed = 0, near = "", shore = "", plots, free, pick = -1, bars, towers = false, flat = false, onPick, onPace, onFlat, patient = false, label = "The colony from the air" }) {
  const box = useRef(null), canvas = useRef(null), own = useRef(null), press = useRef(onPick), paced = useRef(onPace), latest = useRef(null), told = useRef(onFlat), slow = useRef(!patient), [failed, setFailed] = useState(false), [ready, setReady] = useState(false);
  useEffect(() => { press.current = onPick; paced.current = onPace; told.current = onFlat; slow.current = !patient; });
  const shown = flat || failed, rings = ringsOf(plots || [], free || []);
  useEffect(() => {
    if (shown) return undefined; let gone = false, scene = null, watch = null; setReady(false);
    void (async () => {
      try {
        const { createGround } = await import("./ground/scene.js"); if (gone) return;
        scene = await createGround(canvas.current, { place, seed, near, shore, rings, still: reduceMotionEnabled, onPick: (at) => press.current?.(at), onPace: (it) => paced.current?.(it), onSlow: () => { if (!slow.current) return; setFailed(true); told.current?.("slow"); } }); if (gone) { scene.destroy(); return; }
        own.current = scene; scene.show(latest.current); const fit = () => { const size = box.current?.getBoundingClientRect(); if (size?.width) scene.resize(size.width, size.height); }; fit(); watch = new ResizeObserver(fit); watch.observe(box.current); setReady(true);
      } catch (error) { console.warn("The ground in 3D couldn't be drawn, so it is shown from above.", error); if (!gone) { setFailed(true); told.current?.("none"); } }
    })();
    return () => { gone = true; watch?.disconnect(); if (own.current) { own.current.destroy(); own.current = null; } };
    // (another land is another scene; what stands on it is told to the one there is (below).)
  }, [place, seed, near, shore, rings, shown]);
  useEffect(() => { latest.current = { plots, free, pick, bars, towers }; own.current?.show(latest.current); }, [plots, free, pick, bars, towers]);
  const home = useCallback(() => own.current?.home(), []);
  return <div className="oh-ground" ref={box}>
    {shown ? <GroundFlat {...{ place, seed, near, shore, plots, free, pick, bars, onPick, label }} /> : <>
      {/* (A key: a canvas that has given its 3D back can't be drawn on again.) */}
      <canvas key={`${place}:${seed}:${near}:${shore}`} ref={canvas} aria-label={label} role="img" />
      {ready ? <button type="button" className="oh-ground-home" onClick={home}>Straighten the view</button> : <p className="oh-ground-wait" role="status">Laying out the land</p>}
    </>}
  </div>;
}
export default Ground;
