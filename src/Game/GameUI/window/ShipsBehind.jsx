/*! Open Historia — which of his ships brought a sum in his Bank © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Under the line "What your ships found", in his Bank and on the pages of his money: each trip it is made of, with its own sum. A press opens it on the map of space (runtime/links/trips.js).
import React, { useMemo } from "react";
import { tripsBehind } from "../../../runtime/links/trips.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { openSpace } from "../../Space/openSpace.js";
import "./window.css";

const whole = (value) => value;
export const useTripsBehind = (ledger) => { const world = useRuntimeState("world", whole); return useMemo(() => tripsBehind(world, ledger), [world, ledger]); };
// (The page he came from makes way for the map.)
const show = (one) => { window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel: "map" } })); openSpace({ place: one.place, craft: one.id }); };
export const ShipsBehind = ({ trips, fmt }) => (trips || []).map((one) => <button type="button" className="oh-win-row" key={one.id + one.pounds} onClick={() => show(one)}><span data-no-translate>{one.name}</span><b data-no-translate>{fmt(one.pounds, { signed: true })}</b></button>);
