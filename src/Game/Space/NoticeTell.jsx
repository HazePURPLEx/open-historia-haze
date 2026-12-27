/*! Open Historia — the galaxy Advisor's page of the space age's notice © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Press something to say, and it is said, answered and done, in a small space age of the page's own and by the same door his own words go through
// (runtime/space/age/orders.js): the ticks under the answer are the game's. With Reduce motion all of it is there at once.
import React, { useEffect, useMemo, useState } from "react";
import { withOrders } from "../../runtime/space/age/orders.js";
import { TREE } from "../../runtime/space/age/tree.js";
import { AGE_GOLD, AGE_INK, AGE_LINE, AGE_NIGHT, AGE_PANEL, AGE_SOFT } from "../GameUI/updates/themes/spaceAgeChrome.js";

const DAY = "2040-03-01", PLAYER = "You";
const WORLD = {
  person: { name: PLAYER, stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 9e12 } }, character: { settings: { fortuneStat: "fortune" } },
  hisSpace: { on: "2030-01-01", site: { name: "Your launch site", lng: 0, lat: 51, own: true }, age: { tree: { found: TREE.filter((one) => one.level <= 7).map(({ name }) => ({ name, on: "2039-01-01" })) }, colonies: [{ id: "colony-1", name: "Haven", place: "p:tau-ceti:3", since: "2038-01-01", people: 90000, plots: [] }], fleets: [{ id: "fleet-1", name: "First Fleet", ships: { cruiser: 20, scout: 4 }, at: "earth", knew: "warp" }] } },
};
// i18n-ignore: the lines the Advisor writes to the game, never shown.
const LINES = { fleet: "[SPACE] fleet | name: First Fleet | do: go | to: Tau Ceti", homes: "[SPACE] build | what: homes | where: Haven | count: 3\n[SPACE] build | what: farm | where: Haven" };
const SAYS = Object.freeze([
  { key: "fleet", asked: "Send the First Fleet to Tau Ceti", reply: "The First Fleet leaves for Tau Ceti." },
  { key: "homes", asked: "Three homes for Haven, and a farm", reply: "Haven gets three homes and a farm." },
  { key: "ask", asked: "Is anybody idle out there?", reply: "Only the First Fleet, in port over the Earth. Say where you want it." },
]);
const SIX = Array.from({ length: 6 }, (_, n) => [Math.cos((n * Math.PI) / 3), Math.sin((n * Math.PI) / 3)]), sixAt = (x, y, size) => SIX.map(([a, b]) => `${(x + a * size).toFixed(1)},${(y + b * size).toFixed(1)}`).join(" ");
const PLOTS = [[0, 0], [0, 1], [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1]].map(([q, r]) => [200 + q * 51, 120 + (r + q / 2) * 59]);

// What comes of it: the fleet on its road, Haven's ground, or the fleet in port.
const Seen = ({ what, step, still }) => {
  const eased = still ? undefined : { transition: "transform 2.6s cubic-bezier(.4,0,.2,1), fill .5s ease, opacity .5s ease" }, gone = what === "fleet" && step > 1;
  return (
    <svg aria-hidden="true" viewBox="0 0 400 240" style={{ display: "block", width: "100%" }}>
      {what === "homes" ? PLOTS.map(([x, y], n) => { const mine = step > 1 && n < 4; return <g key={n}><polygon points={sixAt(x, y, 32)} style={eased} fill={mine ? AGE_GOLD : AGE_PANEL} stroke={mine ? AGE_GOLD : AGE_LINE} strokeWidth="1.5" />{n < 3 ? <path d={`M${x - 11} ${y + 9}V${y - 2}L${x} ${y - 11}L${x + 11} ${y - 2}V${y + 9}Z`} fill={AGE_NIGHT} opacity={mine ? 1 : 0} style={eased} /> : n === 3 ? <path d={`M${x} ${y + 11}V${y - 11}M${x} ${y + 4}l-9 -7M${x} ${y + 4}l9 -7M${x} ${y - 4}l-7 -6M${x} ${y - 4}l7 -6`} stroke={AGE_NIGHT} strokeWidth="2.6" strokeLinecap="round" fill="none" opacity={mine ? 1 : 0} style={eased} /> : null}</g>; }) : <>
        {[[38, 30], [92, 208], [150, 44], [214, 200], [262, 26], [318, 214], [372, 122], [24, 122], [180, 222]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.4" fill={AGE_SOFT} />)}
        <path d="M72 168L320 72" stroke={what === "fleet" ? AGE_GOLD : AGE_LINE} strokeDasharray="4 7" strokeWidth="1.6" fill="none" />
        <circle cx="72" cy="168" r="24" fill="#4d86b8" /><path d="M54 160q10 -9 18 -3t13 -5M60 180q12 -8 25 0" stroke="#7fb27a" strokeWidth="5" strokeLinecap="round" fill="none" />
        <circle cx="320" cy="72" r="15" fill="#e2c07a" />
        <text x="72" y="212" fill={AGE_SOFT} fontSize="15" fontWeight="600" textAnchor="middle">The Earth</text><text x="320" y="108" fill={AGE_SOFT} fontSize="15" fontWeight="600" textAnchor="middle">Tau Ceti</text>
        <g style={{ ...eased, transform: gone ? "translate(262px, 94px)" : "translate(112px, 152px)" }}>{[[0, 0], [-15, -4], [-10, 13]].map(([x, y]) => <path key={x} d="M9 0L-7 6L-4 0L-7 -6Z" transform={`translate(${x} ${y}) rotate(-21)`} fill={AGE_GOLD} />)}</g>
      </>}
    </svg>
  );
};

export function TellPage({ still, narrow }) {
  const [at, setAt] = useState(0), [step, setStep] = useState(still ? 3 : 0), one = SAYS[at], came = useMemo(() => (LINES[one.key] ? withOrders(WORLD, PLAYER, LINES[one.key], { date: DAY, round: 1 }).answers : []), [one]);
  useEffect(() => { if (still || step >= 3) return undefined; const wait = window.setTimeout(() => setStep((was) => was + 1), [500, 900, 700][step]); return () => window.clearTimeout(wait); }, [still, step]);
  const seen = (from) => ({ opacity: step >= from ? 1 : 0, transition: still ? undefined : "opacity 420ms ease" });
  return (
    <div>
      <div aria-label="Something to say" role="group" style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginBottom: "0.9rem" }}>
        {SAYS.map(({ key, asked }, n) => <button aria-pressed={n === at} key={key} type="button" onClick={() => { setAt(n); setStep(still ? 3 : 0); }} style={{ background: n === at ? AGE_GOLD : "transparent", border: `1px solid ${n === at ? AGE_GOLD : AGE_LINE}`, borderRadius: "999px", color: n === at ? AGE_NIGHT : AGE_INK, cursor: "pointer", font: "inherit", fontSize: "0.95rem", fontWeight: 700, minHeight: "2.6rem", padding: "0.3rem 1rem" }}>{asked}</button>)}
      </div>
      <div style={{ alignItems: "center", display: "grid", gap: narrow ? "0.8rem" : "1.8rem", gridTemplateColumns: narrow ? "minmax(0, 1fr)" : "minmax(0, 1.25fr) minmax(0, 1fr)" }}>
        <div aria-live="polite" style={{ background: AGE_PANEL, borderRadius: "14px", display: "grid", fontSize: narrow ? "0.98rem" : "1.05rem", gap: "0.8rem", lineHeight: 1.5, minHeight: narrow ? "15rem" : "14.5rem", alignContent: "start", padding: "1.1rem 1.2rem" }}>
          <div style={{ border: `1px solid ${AGE_GOLD}`, borderRadius: "14px 14px 4px", color: AGE_INK, justifySelf: "end", maxWidth: "80%", padding: "0.5rem 0.9rem" }}>{one.asked}</div>
          <div style={{ ...seen(1), color: AGE_INK }}>{one.reply}</div>
          {came.length > 0 && <div style={{ ...seen(2), border: `1px solid ${AGE_LINE}`, borderRadius: "10px", color: AGE_SOFT, display: "grid", fontSize: "0.94em", gap: "0.3rem", padding: "0.6rem 0.8rem" }}>{came.map(({ says }) => <div key={says} style={{ display: "grid", gap: "0.6rem", gridTemplateColumns: "1rem minmax(0, 1fr)" }}><span aria-hidden="true" style={{ color: "#8fbf8a", fontWeight: 700 }}>✓</span><span>{says}</span></div>)}</div>}
        </div>
        <Seen what={one.key} step={step} still={still} />
      </div>
    </div>
  );
}
