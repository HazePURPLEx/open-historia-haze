/*! Open Historia — a plot's card: what is on it, buying it, building on it and selling it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What everything costs and brings is runtime/plots.js's, and said here before he presses. Each press is a line of its own in the history of
// changes, with its Undo.
import React, { useMemo, useState } from "react";
import { assertNoTurnRunning } from "../../AI/simulationStatus.js";
import { addGameDays, formatGameDateReadable } from "../../../runtime/gameDates.js";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { buildOn, buyPlot, PLOT_USES, plotPlan, plotPrice, plotRent, plotWorth, ratesAt, saleOf, sellPlot } from "../../../runtime/plots.js";
import { withRecordChange } from "../../../runtime/recordChanges.js";
import { PARTS_FROM } from "./findPlots.js";

export const sizeOf = (m2) => (m2 < 1000 ? `${Math.round(m2 / 10) * 10} square metres` : m2 < 100_000 ? `${(m2 / 10_000).toFixed(1)} hectares` : `${Math.round(m2 / 10_000)} hectares`);
// By the two streets it has the most of; land with no named street, by where it is. One he has keeps the name it was bought under.
export const plotName = ({ streets = [], name }, place) => name || (streets.length > 1 ? `${streets[0]} and ${streets[1]}` : streets[0] || (place ? `Land in ${place}` : "Land with no name"));
// £1.28 billion, £356 million, £12,600.
export const poundsOf = (value) => { const [by, word] = value >= 1e9 ? [1e9, " billion"] : value >= 1e6 ? [1e6, " million"] : [1, ""]; return `£${(value / by).toLocaleString("en-GB", { maximumFractionDigits: by > 1 ? (value / by >= 100 ? 0 : 2) : 0 })}${word}`; };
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
// 0 for all; `onOwn(id)`: show the one he has just bought, "" for none.
export function PlotCard(props) {
  const { plot, place, onClose } = props;
  return <>
    <button type="button" className="oh-flat-close" onClick={onClose} aria-label="Close plot">✕</button>
    <h2 data-no-translate>{plotName(plot, place?.name)}</h2>
    <p data-no-translate>{place?.name && (plot.name || plot.streets.length) ? `${plot.own ? "Your plot" : "A plot"} in ${place.name}` : plot.own ? "Your plot" : "A plot"}</p>
    {plot.own ? <Own {...props} /> : <Land {...props} />}
  </>;
}

function Land({ plot, whole, place, world, date, player, round, onPiece, onOwn }) {
  const { streets, buildings, built, tallest, use, m2 } = plot, more = streets.length - STREETS, { busy, problem, press } = usePress({ date, round, player });
  const land = { id: plot.id, name: plotName(plot, place?.name), place: place?.id || "", rings: plot.rings.map((ring) => ring.map((value) => Math.round(value * 1e4) / 1e4)), m2, floor: plot.floor, open: plot.open, high: Math.round(tallest / FLOOR_M) };
  const price = useMemo(() => plotPrice(plot, ratesAt(world, { place: place?.id, rings: plot.rings }, date)), [world, plot, place, date]);
  return <>
    <Rows rows={[
      streets.length > 0 && ["Streets", streets.slice(0, STREETS).join(", ") + (more > 0 ? ` and ${more} more` : "")],
      ["Size", plot === whole && plot.more ? `${sizeOf(m2)}, and it goes on` : sizeOf(m2)],
      ["On it now", buildings ? `${buildings.toLocaleString("en-GB")} ${buildings === 1 ? "building" : "buildings"}` : "No buildings"],
      buildings > 0 && ["Built on", built < 0.01 ? "Under 1%" : `${Math.round(built * 100)}%`],
      tallest > 0 && ["Tallest", `About ${tallest} metres`],
      use && ["Mostly", use],
      ["Owner", STATE.has(use) ? "The state" : "Somebody else"],
      ["Price", poundsOf(price)],
    ]} />
    <div className="oh-flat-spend">
      {whole.m2 > PARTS_FROM && <label className="oh-plot-many"><span>Hectares to buy</span><input type="number" min="0.1" step="any" max={(whole.m2 / HECTARE).toFixed(1)} placeholder={(whole.m2 / HECTARE).toFixed(1)} onChange={(event) => { const many = Number(event.target.value) * HECTARE; onPiece(many >= HECTARE / 10 && many < whole.m2 ? many : 0); }} /></label>}
      <button type="button" className="oh-flat-more oh-flat-power" disabled={busy || !place} onClick={() => void press((now) => buyPlot(now, player, land, date), ({ id }) => onOwn(id))}>Buy</button>
      {problem && <p role="status">{problem}</p>}
    </div>
  </>;
}

function Own({ plot, world, date, player, round, onOwn }) {
  const { build, use, floors, units, m2 } = plot, { busy, problem, press } = usePress({ date, round, player }), [open, setOpen] = useState(false), [selling, setSelling] = useState(false);
  const [wanted, setWanted] = useState("homes"), [high, setHigh] = useState(String(plot.high || FLOORS_USUAL));
  const rates = useMemo(() => ratesAt(world, plot, date), [world, plot, date]), many = Math.round(Number(high)), plan = many >= 1 ? plotPlan(world, plot, rates, { use: wanted, floors: many }) : null, rent = plotRent(world, plot, rates), sale = saleOf(world, plot, rates);
  const ready = (days) => formatGameDateReadable(addGameDays(date, Math.ceil(days)), "MMMM YYYY");
  return <>
    <Rows rows={build ? [
      ["Size", sizeOf(m2)],
      ["Being built", `${PLOT_USES[build.use].name}, ${build.floors} ${build.floors === 1 ? "floor" : "floors"}`],
      ["Ready", ready(build.days - build.done)],
      ["Paid so far", `${poundsOf(build.spent)} of ${poundsOf(build.cost)}`],
      ["Land bought for", poundsOf(plot.paid)],
    ] : [
      ["Size", sizeOf(m2)],
      use ? ["On it now", `${PLOT_USES[use].name}, ${floors} ${floors === 1 ? "floor" : "floors"}`] : ["On it now", plot.floor ? "What was there" : "Nothing"],
      units > 0 && ["Homes", units.toLocaleString("en-GB")],
      ["Worth", poundsOf(plotWorth(world, plot, rates))],
      rent > 0 && ["Rent a year", poundsOf(rent)],
      ["Land bought for", poundsOf(plot.paid)],
    ]} />
    {open && !build && <div className="oh-flat-spend">
      <div role="group" aria-label="What to build">{Object.entries(PLOT_USES).map(([key, { name }]) => <button type="button" key={key} aria-pressed={wanted === key} onClick={() => setWanted(key)}>{name}</button>)}</div>
      <label className="oh-plot-many"><span>Floors</span><input type="number" min="1" max="1000" step="1" value={high} onChange={(event) => setHigh(event.target.value)} /></label>
      {plan && <Rows rows={[
        plan.units > 0 && ["Homes", `${plan.units.toLocaleString("en-GB")}, for ${plan.people.toLocaleString("en-GB")} people`],
        ["Cost to build", poundsOf(plan.cost)],
        ["Ready", ready(plan.days)],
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
