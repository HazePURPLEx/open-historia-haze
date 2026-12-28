/*! Open Historia — back to what he was playing, from the map or his menus © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { setMode } from "./seat.js";
import { useSeatNow } from "./useSeat.js";

export function SeatBack() {
  const seat = useSeatNow(); if (!seat || seat.mode === "in") return null;
  return <button type="button" className="oh-seat-back" onClick={() => setMode("in")}>{seat.kind === "foot" ? "Back to your walk" : "Back to your ship"} <kbd>{seat.mode === "map" ? "M" : "Tab"}</kbd></button>;
}
