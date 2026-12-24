/*! Open Historia — the night update's banner © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A bedroom window at night: the city's lights behind the glass, a little rain, a lamp beside it that can be switched off and on, and the scene screen's two
// speech bubbles over it. The second page is the same window the morning after (`scene: "morning"`). Flat shapes only; what moves is slow, and is where it ends with Reduce motion.
import React from "react";

import { FeatureCards, Plate, Reveal, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { NIGHT_CREAM, NIGHT_GROUND, NIGHT_PANEL, NIGHT_ROSE, NIGHT_SERIF, NIGHT_SOFT } from "./theNightChrome.js";

const dice = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const at = dice(77);
// The town: blocks one behind the other, and their windows.
const BLOCKS = Array.from({ length: 26 }, (_, i) => ({ x: 40 + i * 24 + at() * 10, w: 24 + at() * 26, h: 46 + at() * 96, near: i % 2 }));
const LIGHTS = Array.from({ length: 84 }, () => ({ x: 44 + at() * 612, y: 128 + at() * 100, r: 1.4 + at() * 2.6, warm: at() > 0.35, slow: 5200 + at() * 6000, late: at() * 5000 }));
const RAIN = Array.from({ length: 22 }, () => ({ x: 46 + at() * 608, y: 20 + at() * 130, long: 9 + at() * 13, slow: 5200 + at() * 5200, late: at() * 7000 }));

const Room = ({ still, day }) => {
  const [lit, setLit] = React.useState(!day), soft = still ? undefined : "opacity 500ms cubic-bezier(0.3, 0, 0.3, 1)";
  return (
    <div style={{ position: "relative" }}>
      <svg className="oh-upd-svg" viewBox="0 0 900 270" preserveAspectRatio="xMidYMid slice" style={{ display: "block", height: "clamp(190px, 30vw, 270px)", width: "100%" }} aria-hidden="true">
        <rect width="900" height="270" fill={day ? "#a98573" : "#2d1a1c"} />
        <rect width="900" height="270" fill="#7a4a34" style={{ opacity: lit ? 0.5 : 0, transition: soft }} />
        <rect x="40" y="16" width="620" height="222" fill={day ? "#f3d3bd" : "#17243a"} />
        {day ? <circle cx="500" cy="122" r="34" fill="#fbeee0" /> : null}
        {BLOCKS.map((block, i) => <rect key={i} x={block.x} y={238 - block.h} width={block.w} height={block.h} fill={day ? (block.near ? "#b98d86" : "#d3aca0") : block.near ? "#101a2b" : "#1f2f49"} />)}
        {day ? null : LIGHTS.map((one, i) => <circle key={i} cx={one.x} cy={one.y} r={one.r} fill={one.warm ? "#f0cfa0" : "#b9cbe4"} opacity="0.75" style={i % 4 ? undefined : forever(still, "ohUpdTwinkle", one.slow, one.late)} />)}
        <g stroke="#a9bdd8" strokeWidth="1.6" strokeLinecap="round" opacity="0.55">{day ? null : RAIN.map((drop, i) => <line key={i} x1={drop.x} x2={drop.x} y1={drop.y} y2={drop.y + drop.long} style={{ "--oh-upd-fall": "70px", ...forever(still, "ohUpdFall", drop.slow, drop.late) }} />)}</g>
        <g fill="#3b2422"><rect x="30" y="8" width="640" height="10" /><rect x="30" y="236" width="640" height="12" /><rect x="30" y="8" width="11" height="236" /><rect x="659" y="8" width="11" height="236" /><rect x="345" y="16" width="8" height="222" /></g>
        <g fill={day ? "#c27d8b" : "#8d4358"}><path d="M0 0H74C70 90 60 180 34 270H0Z" /><path d="M704 0H628C634 90 644 180 668 270H716Z" /></g>
        <g stroke={day ? "#a9647a" : "#6f3245"} strokeWidth="3" fill="none"><path d="M22 0C22 90 18 180 10 270" /><path d="M50 0C48 90 40 180 24 270" /><path d="M654 0C658 90 668 180 684 270" /><path d="M682 0C684 90 690 180 700 270" /></g>
        <circle cx="796" cy="118" r="104" fill="#f0c98e" style={{ opacity: lit ? 0.16 : 0, transition: soft }} /><circle cx="796" cy="118" r="70" fill="#f0c98e" style={{ opacity: lit ? 0.2 : 0, transition: soft }} />
        <rect x="726" y="214" width="150" height="56" fill="#5b3526" /><rect x="718" y="206" width="166" height="11" rx="3" fill="#7a4a34" />
        <path d="M782 206C770 190 772 168 790 158H802C820 168 822 190 810 206Z" fill="#23403a" /><rect x="792" y="146" width="8" height="14" fill="#c9a36a" />
        <path d="M766 78H826L846 148H746Z" fill="#8a7566" /><path d="M766 78H826L846 148H746Z" fill="#f7dfb4" style={{ opacity: lit ? 1 : 0, transition: soft }} />
      </svg>
      <button type="button" aria-label="The bedside lamp" aria-pressed={lit} onClick={() => setLit((was) => !was)} style={{ background: "none", border: 0, cursor: "pointer", height: "80%", position: "absolute", right: "3%", top: "18%", width: "18%" }} />
      <div aria-hidden="true" style={{ bottom: 14, display: "flex", justifyContent: "space-between", left: "4%", pointerEvents: "none", position: "absolute", width: "66%" }}>
        {[["#1d5e9e", "18px 18px 18px 4px", 700, [54, 34]], ["#b3265a", "18px 18px 4px 18px", 1500, [40, 58]]].map(([colour, corners, late, lines]) => <div key={colour} style={{ ...motion(still, "ohUpdRise", 600, late), background: colour, borderRadius: corners, display: "grid", gap: 7, padding: "13px 18px" }}>{lines.map((wide) => <span key={wide} style={{ background: "#fff", borderRadius: 9, height: 6, opacity: 0.85, width: wide }} />)}</div>)}
      </div>
    </div>
  );
};

const TheNight = ({ banner, update }) => {
  const still = useStill(), narrow = useNarrow();
  return (
    <Plate surface={{ background: NIGHT_GROUND, border: "1px solid #5c2a3c", borderRadius: "18px" }}>
      <Room key={banner.scene || "night"} still={still} day={banner.scene === "morning"} />
      <div style={{ padding: narrow ? "1.2rem 1.1rem 1.4rem" : "1.5rem 2rem 1.8rem" }}>
        <Reveal delay={150}>
          <div style={{ color: NIGHT_SOFT, fontSize: "0.9rem" }}>{noticeDate(update.date)}</div>
          <h2 style={{ color: "#fdf0f2", font: `italic 400 ${narrow ? "2.3rem" : "3.2rem"}/1.05 ${NIGHT_SERIF}`, margin: "0.2rem 0 0.3rem" }}>{banner.title}</h2>
          {banner.subtitle ? <div style={{ borderBottom: `3px solid ${NIGHT_ROSE}`, color: "#fdf0f2", display: "inline-block", fontWeight: 600, paddingBottom: 3 }}>{banner.subtitle}</div> : null}
          <p style={{ color: "#fdf0f2", fontSize: "1.05rem", lineHeight: 1.6, margin: "0.9rem 0 1.2rem", maxWidth: "62ch" }}>{banner.lead}</p>
        </Reveal>
        <FeatureCards accent={NIGHT_CREAM} soft={NIGHT_SOFT} caps={false} card={{ background: NIGHT_PANEL, border: "1px solid #401c2a", borderRadius: "14px" }} columns="repeat(auto-fit, minmax(min(100%, 20rem), 1fr))" delay={350} sections={banner.sections ?? []} />
      </div>
    </Plate>
  );
};
export default TheNight;
