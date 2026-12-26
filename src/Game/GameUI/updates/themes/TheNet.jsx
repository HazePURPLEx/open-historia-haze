/*! Open Historia — the Net's update: its banners behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (docs/integration/the-net/plan.md.) Three pages, each a piece of the map itself that works:
//   break    Spain, a system at a time turning gold from the first city out; each of the six is there to be pressed
//   uses     Spain all his: control, siphon and chaos, by three buttons
//   caught   Europe on Political with his gold marks, and a country's Notice filling until it catches him; going quiet empties it
// With Reduce motion each is drawn as it ends, and nothing travels. Flat shapes only: nothing is a gradient, nothing purple.

import React, { useEffect, useId, useState } from "react";

import { NET_CAUGHT, NET_CHAOS, NET_SYSTEMS, noticeColour } from "../../../PoliticalMap/netSystems.js";
import { FeatureCards, Plate, Reveal, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { NET_GLOW, NET_HIS, NET_INK, NET_LINE, NET_PALE, NET_PANEL, NET_SEA } from "./theNetChrome.js";
import SHAPES from "./theNetShapes.json";

const SPAIN = SHAPES.find(([name]) => name === "Spain")[1], REST = SHAPES.filter(([name]) => name !== "Spain");
// Its first city, and one for each of the six in the order the game has them; and his own data centre, out to the west.
const MADRID = [104, 359], CITIES = [[112, 322], [166, 345], [80, 400], [109, 397], [139, 374], [62, 327]], HOME = [-2, 372];
const WIDE = [-128, 304, 336, 118], CLOSE = [22, 304, 180, 118], REACH = 27;
const box = (view) => view.join(" "), line = (...points) => ["M", points.map((point) => point.join(" ")).join("L")].join(""), wire = ([x, y]) => line(MADRID, [MADRID[0] + (x - MADRID[0]) / 2, MADRID[1]], [x, y]);
const hexagon = (x, y, r) => line(...[0, 1, 2, 3, 4, 5, 6].map((turn) => { const at = (turn * Math.PI) / 3 - Math.PI / 2; return [(x + Math.cos(at) * r).toFixed(2), (y + Math.sin(at) * r).toFixed(2)]; }));

// Land in points of light: one colour of them on the dark of its ground.
const Dots = ({ id, ground, colour }) => <pattern height="3.2" id={id} patternUnits="userSpaceOnUse" width="3.2"><rect fill={ground} height="3.2" width="3.2" /><circle cx="1.6" cy="1.6" fill={colour} r="0.72" /></pattern>;

// `his`: the systems that are his, by their place among the six; `use`: what they are all put to, "" for nothing.
const Spain = ({ his, use = "", view, still, onPress = null }) => {
  const id = useId().replace(/\W/g, ""), whole = his.length === 6, colour = use === "chaos" ? NET_CHAOS : NET_HIS, [x0, y0, wide, high] = view;
  const lit = `url(#${id}${use === "chaos" ? "bad" : "his"})`, eased = still ? undefined : { transition: "opacity 420ms cubic-bezier(0.3, 0, 0.3, 1)" };
  return (
    <div style={{ aspectRatio: `${wide} / ${high}`, position: "relative", width: "100%" }}>
      <svg aria-hidden="true" style={{ display: "block", height: "100%", width: "100%" }} viewBox={box(view)}>
        <defs>
          <Dots colour={NET_LINE} ground="#04161a" id={`${id}land`} /><Dots colour="#d9a52f" ground="#241800" id={`${id}his`} /><Dots colour="#e0641f" ground="#2b0f00" id={`${id}bad`} />
          <clipPath id={`${id}clip`}><path d={SPAIN} /></clipPath>
        </defs>
        {REST.map(([name, shape]) => <path d={shape} fill={`url(#${id}land)`} key={name} stroke={NET_LINE} strokeLinejoin="round" strokeWidth="0.4" />)}
        <path d={SPAIN} fill={`url(#${id}land)`} />
        <g clipPath={`url(#${id}clip)`}>
          {CITIES.map(([x, y], n) => <circle cx={x} cy={y} fill={lit} key={n} opacity={his.includes(n) ? 1 : 0} r={REACH} style={eased} />)}
          <path d={SPAIN} fill={lit} opacity={whole ? 1 : 0} style={eased} />
        </g>
        <path d={SPAIN} fill="none" stroke={whole ? colour : NET_PALE} strokeLinejoin="round" strokeWidth={whole ? 1 : 0.6} />
        <path d={line(HOME, [40, HOME[1]], MADRID)} fill="none" stroke={use === "chaos" ? NET_CHAOS : NET_HIS} strokeWidth="0.7" style={{ "--oh-upd-length": 130, ...(still ? {} : { strokeDasharray: 130 }), ...motion(still, "ohUpdDraw", 1100, 500) }} />
        {CITIES.map((city, n) => <path d={wire(city)} fill="none" key={n} stroke={his.includes(n) ? colour : NET_LINE} strokeWidth={his.includes(n) ? 0.8 : 0.45} />)}
        {/* His money on its way home, or the points that travel any line. */}
        {!still && use === "siphon" && CITIES.map((city, n) => <rect fill={NET_HIS} height="2.4" key={n} width="2.4" x="-1.2" y="-1.2"><animateMotion begin={`${n * 0.55}s`} dur="3.3s" path={line(city, [MADRID[0] + (city[0] - MADRID[0]) / 2, MADRID[1]], MADRID, [40, HOME[1]], HOME)} repeatCount="indefinite" /></rect>)}
        {/* His servers: a white box with gold bars. */}
        <g><rect fill="#191204" height="12" stroke="#ffffff" strokeWidth="0.7" width="12" x={HOME[0] - 6} y={HOME[1] - 6} />{[-3, 0, 3].map((down) => <rect fill={NET_HIS} height="1.5" key={down} width="7" x={HOME[0] - 3.5} y={HOME[1] + down - 0.75} />)}</g>
        <circle cx={MADRID[0]} cy={MADRID[1]} fill={his.length ? colour : NET_GLOW} r="2.2" stroke={NET_SEA} strokeWidth="1" />
        {/* Whom its cameras see. */}
        {use === "control" && [[95, 344], [129, 356], [150, 351], [91, 377], [122, 389], [73, 341]].map(([x, y], n) => <g key={n}><circle className={still ? undefined : "oh-upd-anim"} cx={x} cy={y} fill="none" r="4" stroke={NET_SYSTEMS[0].colour} strokeWidth="0.6" style={{ transformBox: "fill-box", transformOrigin: "center", ...(still ? { opacity: 0 } : forever(still, "ohUpdRing", 3200, n * 520, "linear")) }} /><circle cx={x} cy={y} fill={NET_SEA} r="2.1" stroke={NET_SYSTEMS[0].colour} strokeWidth="0.8" /><circle cx={x} cy={y} fill={NET_SYSTEMS[0].colour} r="0.8" /></g>)}
        {CITIES.map(([x, y], n) => {
          const mine = his.includes(n), own = mine ? colour : NET_SYSTEMS[n].colour;
          return (
            <g key={n}>
              <path d={hexagon(x, y, 7.4)} fill={NET_SEA} /><path d={hexagon(x, y, 6.2)} fill={mine ? own : "#0b1519"} stroke={own} strokeWidth="0.7" />
              <path d={NET_SYSTEMS[n].mark} fill="none" stroke={mine ? NET_INK : own} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" transform={`translate(${x - 3.2} ${y - 3.2}) scale(${6.4 / 24})`} />
              <text fill={NET_PALE} fontSize="4.4" fontWeight="700" paintOrder="stroke" stroke={NET_SEA} strokeLinejoin="round" strokeWidth="1.6" textAnchor="middle" x={x} y={y + 12.2}>{NET_SYSTEMS[n].name}</text>
            </g>
          );
        })}
      </svg>
      {onPress && CITIES.map(([x, y], n) => <button aria-label={NET_SYSTEMS[n].name} aria-pressed={his.includes(n)} key={n} onClick={() => onPress(n)} style={{ background: "transparent", border: "none", borderRadius: "50%", cursor: "pointer", height: "2.75rem", left: `${((x - x0) / wide) * 100}%`, padding: 0, position: "absolute", top: `${((y - y0) / high) * 100}%`, transform: "translate(-50%, -50%)", width: "2.75rem" }} type="button" />)}
    </div>
  );
};

const Head = ({ banner, update, narrow, children = null }) => (
  <>
    <div style={{ color: NET_GLOW, fontSize: "0.85rem" }}>{noticeDate(update.date)}</div>
    <div style={{ color: NET_HIS, fontSize: narrow ? "2.5rem" : "3.3rem", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.02, marginTop: "0.3rem" }}>{banner.title}</div>
    {banner.subtitle && <div style={{ color: NET_PALE, fontSize: "1.08rem", fontWeight: 700, lineHeight: 1.35, marginTop: "0.6rem" }}>{banner.subtitle}</div>}
    {children}
    {banner.lead && <p style={{ color: "#b9cccd", fontSize: "0.95rem", lineHeight: 1.55, margin: "0.8rem 0 0" }}>{banner.lead}</p>}
  </>
);
const press = (on) => ({ background: on ? NET_HIS : NET_PANEL, border: `1px solid ${on ? NET_HIS : NET_LINE}`, borderRadius: "3px", color: on ? NET_INK : NET_PALE, cursor: "pointer", font: "inherit", fontSize: "0.88rem", fontWeight: 700, minHeight: "2.75rem", padding: "0 1.05rem" });

// One of the first two pages: the map across the whole of it, and the words over the sea to its left. On a phone, under it.
const Across = ({ banner, update, narrow, picture, below }) => (
  <div style={{ position: "relative" }}>
    <Reveal delay={150} name="ohUpdFade">{picture}</Reveal>
    <Reveal delay={320} style={narrow ? { padding: "0.9rem 1.2rem 0" } : { left: "2.2rem", position: "absolute", top: "1.9rem", width: "19.5rem" }}><Head banner={banner} narrow={narrow} update={update} /></Reveal>
    <div style={narrow ? { padding: "0.9rem 1.2rem 0" } : { bottom: "1.1rem", left: "2.2rem", position: "absolute" }}>{below}</div>
  </div>
);

const Break = ({ banner, update, still, narrow }) => {
  const [his, setHis] = useState(still ? [0, 1, 2, 4] : []), [byHand, setByHand] = useState(still);
  useEffect(() => {
    if (byHand || his.length === 6) return undefined;
    const wait = setTimeout(() => setHis((was) => [...was, [2, 4, 1, 0, 5, 3][was.length]]), his.length ? 750 : 1500);
    return () => clearTimeout(wait);
  }, [byHand, his]);
  const onPress = (n) => { setByHand(true); setHis((was) => (was.includes(n) ? was.filter((one) => one !== n) : [...was, n])); };
  return <Across banner={banner} below={<span style={{ color: his.length ? NET_HIS : NET_GLOW, fontSize: "0.95rem", fontWeight: 700 }}>{his.length === 6 ? "All yours" : `${his.length} of 6 yours`}</span>} narrow={narrow} picture={<Spain his={his} onPress={onPress} still={still} view={narrow ? CLOSE : WIDE} />} update={update} />;
};

const USES = [["control", "Control"], ["siphon", "Siphon"], ["chaos", "Chaos"]], ALL = [0, 1, 2, 3, 4, 5];
const Uses = ({ banner, update, still, narrow }) => {
  const [use, setUse] = useState("siphon");
  return <Across banner={banner} below={<div role="group" style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>{USES.map(([key, name]) => <button aria-pressed={use === key} key={key} onClick={() => setUse(key)} style={press(use === key)} type="button">{name}</button>)}</div>} narrow={narrow} picture={<Spain his={ALL} still={still} use={use} view={narrow ? CLOSE : WIDE} />} update={update} />;
};

// Political, and what he holds on it.
const FLAT = ["#4d7ea3", "#3f8a80", "#8a8f4a", "#b98a4e", "#ad6448", "#5f9159", "#7d8b96", "#a4555c"], FRANCE = SHAPES.find(([name]) => name === "France")[1];
const PLAIN = { "United Kingdom": 1, Ireland: 0, France: 7, Spain: 4, Portugal: 1, Germany: 3, Italy: 6, Poland: 6, Belgium: 1, Netherlands: 5, Switzerland: 0, Austria: 7, "Czech Republic": 4, Denmark: 2, Norway: 2, Sweden: 1, Ukraine: 1, Romania: 2, Hungary: 4, Turkey: 4, Algeria: 4, Morocco: 7, Tunisia: 7 };
const MARKS = [[104, 362, 6], [131, 172, 2], [58, 152, 1], [262, 190, 3], [282, 316, 6], [362, 175, 4], [196, 197, 1], [390, 366, 2]];
const Mark = ({ x, y, held, caught = false }) => { const colour = caught ? NET_CAUGHT : NET_HIS, whole = held === 6; return <g><path d={hexagon(x, y, 13.5)} fill="#0f1418" /><path d={hexagon(x, y, 11)} fill={whole ? colour : "#0f1418"} stroke={colour} strokeWidth="2" /><text fill={whole ? "#0f1418" : colour} fontSize="14" fontWeight="800" textAnchor="middle" x={x} y={y + 5}>{held}</text></g>; };
const Caught = ({ banner, update, still, narrow }) => {
  const [notice, setNotice] = useState(still ? 100 : 5), caught = notice >= 100;
  useEffect(() => {
    const to = { 5: 35, 35: 65, 65: 100 }[notice];
    if (still || !to) return undefined;
    const wait = setTimeout(() => setNotice(to), 1300);
    return () => clearTimeout(wait);
  }, [still, notice]);
  return (
    <div style={{ alignItems: "center", display: "grid", gap: narrow ? "1.2rem" : "2rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 25rem) minmax(0, 1fr)", padding: narrow ? "1.2rem 1.2rem 0" : "1.8rem 2.2rem 0" }}>
      <Reveal delay={150} name="ohUpdFade">
        <svg aria-hidden="true" style={{ background: "#10161b", border: `1px solid ${NET_LINE}`, display: "block", width: "100%" }} viewBox="10 70 430 350">
          {SHAPES.map(([name, shape], n) => <path d={shape} fill={FLAT[PLAIN[name] ?? n % FLAT.length]} key={name} stroke="#10161b" strokeLinejoin="round" strokeWidth="1.6" />)}
          <path d={FRANCE} fill="none" opacity={caught ? 1 : 0} stroke={NET_CAUGHT} strokeLinejoin="round" strokeWidth="4" style={still ? undefined : { transition: "opacity 420ms cubic-bezier(0.3, 0, 0.3, 1)" }} />
          {MARKS.map(([x, y, held]) => <Mark held={held} key={`${x} ${y}`} x={x} y={y} />)}
          <Mark caught={caught} held={5} x={170} y={258} />
        </svg>
      </Reveal>
      <Reveal delay={320}>
        <Head banner={banner} narrow={narrow} update={update}>
          <div style={{ background: NET_PANEL, border: `1px solid ${caught ? NET_CAUGHT : NET_LINE}`, borderRadius: "3px", margin: "1rem 0 0", padding: "0.75rem 0.9rem 0.85rem" }}>
            <div style={{ color: NET_PALE, display: "flex", fontWeight: 700, justifyContent: "space-between" }}><span>Notice</span><span style={{ fontVariantNumeric: "tabular-nums" }}>{`${notice} of 100`}</span></div>
            <div style={{ background: "#1b2a2e", height: "0.5rem", margin: "0.5rem 0 0.7rem" }}><div style={{ background: noticeColour(notice), height: "100%", width: `${notice}%`, ...(still ? {} : { transition: "width 700ms cubic-bezier(0.3, 0, 0.2, 1)" }) }} /></div>
            <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.6rem", justifyContent: "space-between", minHeight: "2.75rem" }}>
              <span style={{ color: caught ? NET_CAUGHT : NET_GLOW, fontWeight: 700 }}>{caught ? "France has caught you" : notice === 49 ? "They've lost you" : "Unnoticed"}</span>
              {caught ? <button onClick={() => setNotice(49)} style={press(true)} type="button">Go quiet</button> : notice === 49 && <button onClick={() => setNotice(still ? 100 : 5)} style={press(false)} type="button">Again</button>}
            </div>
          </div>
        </Head>
      </Reveal>
    </div>
  );
};

const PAGES = { break: Break, uses: Uses, caught: Caught };
const TheNet = ({ banner, update }) => {
  const still = useStill(), narrow = useNarrow(820), Page = PAGES[banner.scene] || Break;
  return (
    <Plate surface={{ background: NET_SEA, border: `1px solid ${NET_LINE}`, borderRadius: "4px" }}>
      <Page banner={banner} key={banner.scene} narrow={narrow} still={still} update={update} />
      <div style={{ padding: narrow ? "1.2rem" : "1.3rem 2.2rem 1.9rem" }}>
        <FeatureCards accent={NET_HIS} caps={false} card={{ background: NET_PANEL, border: `1px solid ${NET_LINE}`, borderRadius: "3px" }} columns={narrow ? "minmax(0, 1fr)" : `repeat(${(banner.sections ?? []).length}, minmax(0, 1fr))`} delay={520} sections={banner.sections ?? []} soft="#cfdedf" />
      </div>
    </Plate>
  );
};

export default TheNet;
