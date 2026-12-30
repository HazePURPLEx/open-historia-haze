/*! Open Historia — the market's window by itself, to look at and to press © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import "../../../src/Game/GameUI/window/window.css";
import "../../../src/Game/GameUI/window/rows.css";
import "../../../src/Game/GameUI/power/power.css";
import "../../../src/Game/Space/space.css";
import "../../../src/Game/Space/walk/walk.css";
import "../../../src/Game/Space/stations/station.css";
import { Trade } from "../../../src/Game/Space/stations/Trade.jsx";
import { withBought } from "../../../src/runtime/space/age/buying.js";
import { withLoaded } from "../../../src/runtime/space/age/hold.js";
import { game } from "./routes.mjs";

const ask = new URLSearchParams(location.search), at = ask.get("at") || "st-moon", when = { date: "2040-01-01", round: 1 };
let start = game(Number(ask.get("credits") ?? 48250)); if (!ask.has("empty")) { start = withBought(start, { at: "st-earth", key: "medicine", many: 6 }, when).world; start = withLoaded(start, { key: "curio", many: 1, from: "pirates" }).world; start = withLoaded(start, { key: "ice", many: 3, from: "ceres" }).world; }
const names = { "st-moon": "Moon Wheel", "st-earth": "Earth Wheel", "st-mars": "Mars Wheel", "st-ceres": "Ceres Wheel" }; for (const one of start.hisSpace.age.stations) one.name = names[one.id] || `${one.place[0].toUpperCase()}${one.place.slice(1)} Wheel`;
function Page() {
  const [world, setWorld] = useState(start), [error, setError] = useState(""), said = { busy: false, error, clear: () => setError(""), write: async (change) => { const got = change(world); if (got.problem) setError(got.problem); else { setError(""); setWorld(got.world); window.world = got.world; } } };
  const inner = <Trade {...{ world, player: "Alex Carter", when, said, station: { id: at } }} />;
  if (ask.has("card")) return <div className="oh-win ohc-screen oh-space"><aside><article><small>{names[at]}</small>{inner}</article></aside></div>;
  return <section className="oh-walk oh-seat oh-station" data-stage="walk"><section className="oh-win oh-space oh-station-panel" data-what="market" role="dialog"><aside><header><h2>Market</h2><button type="button" className="oh-win-quiet">Walk on <kbd>Esc</kbd></button></header><p className="oh-station-keeper"><b>Ines Okafor</b> We never have enough of it here: medicine. I'll pay well.</p>{inner}</aside></section></section>;
}
createRoot(document.getElementById("root")).render(<Page />);
