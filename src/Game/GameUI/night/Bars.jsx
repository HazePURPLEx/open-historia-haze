/*! Open Historia — the bars of a night © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Him, her, the tension, his load and her fill bar, side by side on the scene screen. Every number comes from the night's sums (runtime/sceneNight.js).
import React from "react";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { openFill } from "./fillBar.js";
import { openTension } from "./tensionBar.js";
import { fillSaid, fillWhy, paceAt } from "./nightView.js";

const whole = (value) => Math.max(0, Math.round(Number(value) || 0));
export const Meter = ({ label, at, colour, said = "", small = false, dot = false }) => {
  const shown = said || `${whole(at)}%`;
  return <div className={`oh-night-meter${small ? " small" : ""}`}><div className="oh-night-head"><span>{dot ? <span className="oh-night-dot" style={{ background: colour }} aria-hidden="true" /> : null}{label}</span><span>{shown}</span></div>
    <div className="bar" role="img" aria-label={`${label}: ${shown}`}><i style={{ width: `${Math.min(100, whole(at))}%`, background: colour }} /></div></div>;
};
// `beats`: how many there have been, so that the strings answer each one.
export const Tension = ({ tension, creamer, pace, on, beats }) => {
  const box = React.useRef(null), bar = React.useRef(null), had = React.useRef(beats);
  React.useEffect(() => { const made = openTension(box.current, { still: reduceMotionEnabled() }); bar.current = made; return () => { bar.current = null; made.dispose(); }; }, []);
  React.useEffect(() => { bar.current?.set({ tension: tension.at / 100, creamer: creamer.at / 100, pace: paceAt(pace), on }); if (beats > had.current) bar.current?.hit(); had.current = beats; }, [tension.at, creamer.at, pace, on, beats]);
  return <div><div className="oh-night-head"><span>Tension</span><span>{`${whole(tension.at)}%`}</span></div>
    <canvas ref={box} className="tension" role="img" aria-label={`Tension: ${whole(tension.at)}%${creamer.stage ? `. The Creamer: ${creamer.stage}` : ""}`} />
    {tension.why.length ? <p className="oh-night-small">{`${tension.why.join(". ")}.`}</p> : null}</div>;
};
export const Fill = ({ label, fill }) => {
  const box = React.useRef(null), bar = React.useRef(null), said = fillSaid(fill), why = fillWhy(fill);
  React.useEffect(() => { const made = openFill(box.current, { still: reduceMotionEnabled() }); bar.current = made; return () => { bar.current = null; made.dispose(); }; }, []);
  React.useEffect(() => { bar.current?.set((fill?.at || 0) / 100); }, [fill?.at]);
  return <div style={{ marginTop: 10 }}><div className="oh-night-head"><span>{label}</span><span>{said}</span></div><canvas ref={box} className="fill" role="img" aria-label={`${label}: ${said}`} />{why ? <p className="oh-night-small">{why}</p> : null}</div>;
};
