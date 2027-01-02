/*! Open Historia — a plot's card: what is on it, buying it, building on it and selling it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What everything costs and brings is runtime/plots.js's, and said here before he presses. Each press is a line of its own in the history of
// changes, with its Undo.
import React, { useMemo, useState } from "react";
import { assertNoTurnRunning } from "../../AI/simulationStatus.js";
import { devModeOn } from "../../../runtime/devMode.js";
import { addGameDays, formatGameDateReadable } from "../../../runtime/gameDates.js";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { buildOn, buyPlot, landPrice, plotHolder, PLOT_USES, plotPlan, plotRent, plotSize as sizeOf, plotWorth, pounds as poundsOf, ratesAt, saleOf, sellPlot } from "../../../runtime/plots.js";
import { withRecordChange } from "../../../runtime/recordChanges.js";
import { tableProvince } from "../../../runtime/regions/provinces.js";
import { ruleNumber } from "../../../runtime/rules/numbers.js";
import { Elsewhere } from "../../GameUI/window/Elsewhere.jsx";

// By the two streets it has the most of; land with no named street, by where it is. One he has keeps the name it was bought under.
export const plotName = ({ streets = [], name }, place) => name || (streets.length > 1 ? `${streets[0]} and ${streets[1]}` : streets[0] || (place ? `Land in ${place}` : "Land with no name"));
const STREETS = 4, HECTARE = 10_000, FLOOR_M = 3.5, FLOORS_USUAL = 3;
// What the state has: by what the street map says the land is for.
const STATE = new Set(["Park", "School", "Hospital", "Military", "Cemetery"]);

const Rows = ({ rows }) => <dl>{rows.filter(Boolean).map(([name, say]) => <div key={name}><dt>{name}</dt><dd data-no-translate>{say}</dd></div>)}</dl>;
// Saying one thing to the record, one at a time. `change(world)` gives { world, problem }.
const usePress = ({ date, round, player }) => {
  const [busy, setBusy] = useState(false), [problem, setProblem] = useState("");
  const press = async (change, done = () => {}) => {
    setBusy(true); setProblem("");
    try {
      assertNoTurnRunning();
      let out = {};
      await mutateWorldState((now) => { out = change(now); return out.world === now ? now : withRecordChange(now, out.world, { source: "You (The map)", date, round, player }); });
      if (out.problem) setProblem(out.problem); else done(out);
    } catch (caught) { setProblem(String(caught?.message || caught)); } finally { setBusy(false); }
  };
  return { busy, problem, press };
};

// `plot`: as it is outlined now; `whole`: all of it, where he takes a part. `place`: the province it is in. `onPiece(m2)`: how much of it he wants,
// 0 for all; `onOwn(id)`: show the one he has just bought, "" for none; `get`: how to get there.
export function PlotCard(props) {
  const { plot, place, onClose, get = null } = props;
  return <>
    <button type="button" className="oh-flat-close" onClick={onClose} aria-label="Close plot">✕</button>
    <h2 data-no-translate>{plotName(plot, place?.name)}</h2>
    <p data-no-translate>{place?.name && (plot.name || plot.streets.length) ? `${plot.own ? "Your plot" : "A plot"} in ${place.name}` : plot.own ? "Your plot" : "A plot"}</p>
    {get}
    {plot.own ? <Own {...props} /> : <Land {...props} />}
  </>;
}

function Land({ plot, whole, place, world, date, player, round, onPiece, onOwn }) {
  const { streets, buildings, built, tallest, use, m2 } = plot, more = streets.length - STREETS, { busy, problem, press } = usePress({ date, round, player });
  const land = { id: plot.id, name: plotName(plot, place?.name), place: place?.id || "", rings: plot.rings.map((ring) => ring.map((value) => Math.round(value * 1e4) / 1e4)), m2, floor: plot.floor, open: plot.open > 0 && plot.open >= ruleNumber(world, "n-plot-country") * HECTARE, high: Math.round(tallest / FLOOR_M) };
  const price = useMemo(() => landPrice(world, { ...plot, open: land.open }, ratesAt(world, { place: place?.id, rings: plot.rings }, date)), [world, plot, place, date, land.open]);
  return <>
    <Rows rows={[
      streets.length > 0 && ["Streets", streets.slice(0, STREETS).join(", ") + (more > 0 ? ` and ${more} more` : "")],
      ["Size", plot === whole && plot.more ? `${sizeOf(m2)}, and it goes on` : sizeOf(m2)],
      ["On it now", buildings ? `${buildings.toLocaleString("en-GB")} ${buildings === 1 ? "building" : "buildings"}` : "No buildings"],
      buildings > 0 && ["Built on", built < 0.01 ? "Under 1%" : `${Math.round(built * 100)}%`],
      tallest > 0 && ["Tallest", `About ${tallest} metres`],
      use && ["Mostly", use],
      ["Owner", STATE.has(use) ? "The state" : "Somebody else"],
      ["Price", devModeOn(world) ? "Free" : poundsOf(price)],
    ]} />
    <div className="oh-flat-spend">
      {whole.m2 > ruleNumber(world, "n-plot-part") * HECTARE && <label className="oh-plot-many"><span>Hectares to buy</span><input type="number" min="0.1" step="any" max={(whole.m2 / HECTARE).toFixed(1)} placeholder={(whole.m2 / HECTARE).toFixed(1)} onChange={(event) => { const many = Number(event.target.value) * HECTARE; onPiece(many >= HECTARE / 10 && many < whole.m2 ? many : 0); }} /></label>}
      <button type="button" className="oh-flat-more oh-flat-power" disabled={busy || !place} onClick={() => void press((now) => buyPlot(now, player, land, date), ({ id }) => onOwn(id))}>Buy</button>
      {problem && <p role="status">{problem}</p>}
    </div>
  </>;
}

function Own({ plot, world, date, player, round, onOwn }) {
  const { build, use, floors, units, m2 } = plot, holder = plotHolder(world, plot), { busy, problem, press } = usePress({ date, round, player }), [open, setOpen] = useState(false), [selling, setSelling] = useState(false);
  const [wanted, setWanted] = useState("homes"), [high, setHigh] = useState(String(plot.high || FLOORS_USUAL));
  const rates = useMemo(() => ratesAt(world, plot, date), [world, plot, date]), many = Math.min(Math.round(Number(high)), ruleNumber(world, "n-plot-tallest")), plan = many >= 1 ? plotPlan(world, plot, rates, { use: wanted, floors: many }) : null, rent = plotRent(world, plot, rates), sale = saleOf(world, plot, rates);
  const ready = (days) => formatGameDateReadable(addGameDays(date, Math.ceil(days)), "MMMM YYYY");
  return <>
    <Rows rows={build ? [
      ["Size", sizeOf(m2)],
      ["Being built", `${PLOT_USES[build.use].name}, ${build.floors} ${build.floors === 1 ? "floor" : "floors"}`],
      ["Ready", ready(build.days - build.done)],
      ["Paid so far", `${poundsOf(build.spent)} of ${poundsOf(build.cost)}`],
      holder && ["Owner", holder],
      ["Land bought for", poundsOf(plot.paid)],
    ] : [
      ["Size", sizeOf(m2)],
      use ? ["On it now", `${PLOT_USES[use].name}, ${floors} ${floors === 1 ? "floor" : "floors"}`] : ["On it now", plot.floor ? "What was there" : "Nothing"],
      units > 0 && ["Homes", units.toLocaleString("en-GB")],
      ["Worth", poundsOf(plotWorth(world, plot, rates))],
      rent > 0 && ["Rent a year", poundsOf(rent)],
      holder && ["Owner", holder],
      ["Land bought for", poundsOf(plot.paid)],
    ]} />
    {use && !build && !open && <div className="oh-flat-spend"><Elsewhere bare world={world} part={use} country={tableProvince(plot.place)?.from || ""} date={date} player={player} /></div>}
    {open && !build && <div className="oh-flat-spend">
      <div role="group" aria-label="What to build">{Object.entries(PLOT_USES).map(([key, { name }]) => <button type="button" key={key} aria-pressed={wanted === key} onClick={() => setWanted(key)}>{name}</button>)}</div>
      <label className="oh-plot-many"><span>Floors</span><input type="number" min="1" step="1" value={high} onChange={(event) => setHigh(event.target.value)} /></label>
      {plan && <Rows rows={[
        plan.units > 0 && ["Homes", `${plan.units.toLocaleString("en-GB")}, for ${plan.people.toLocaleString("en-GB")} people`],
        ["Cost to build", devModeOn(world) ? "Free" : poundsOf(plan.cost)],
        ["Ready", devModeOn(world) ? "At once" : ready(plan.days)],
        ["Worth when finished", poundsOf(plan.worth)],
        ["Rent a year", poundsOf(plan.rent)],
      ]} />}
      {plot.floor > 0 && <p>What stands here now will be pulled down.</p>}
    </div>}
    <div className="oh-plot-does">
      {!build && !open && <button type="button" className="oh-flat-more oh-flat-power" onClick={() => setOpen(true)}>Build here</button>}
      {!build && open && <button type="button" className="oh-flat-more oh-flat-power" disabled={busy || !plan} onClick={() => void press((now) => buildOn(now, plot.id, { use: wanted, floors: many }, date), () => setOpen(false))}>Build</button>}
      {open && <button type="button" className="oh-flat-more" onClick={() => setOpen(false)}>Cancel</button>}
      {!open && <button type="button" className="oh-flat-more" disabled={busy} onClick={() => (selling ? void press((now) => sellPlot(now, player, plot.id, date), () => onOwn("")) : setSelling(true))}><span>{selling ? "Sell it for" : "Sell"}</span>{selling && <span data-no-translate>{` ${poundsOf(sale)}`}</span>}</button>}
      {selling && !open && <button type="button" className="oh-flat-more" onClick={() => setSelling(false)}>Keep it</button>}
    </div>
    {problem && <p role="status">{problem}</p>}
  </>;
}
