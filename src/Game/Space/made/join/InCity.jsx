/*! Open Historia — on foot in a made city, as his game has it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Round doings/CityWalk.jsx, which knows no game: his save, the clock, the two keys to the map and his menus, and the people as the game draws them. While he is down there he is at their station
// for the save, so that nothing new is written: a game saved in the city is one saved at the station.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useDoing } from "../../../../runtime/useDoing.js";
import { useRuntimeState } from "../../../../runtime/useRuntimeState.js";
import { himOn } from "../../../../runtime/space/age/him.js";
import { stationBy } from "../../../../runtime/space/age/stations.js";
import { MAKER_BASE } from "../../../GameUI/makerReady.js";
import { goOn, holdTime, slowTime } from "../../../Live/clock.js";
import { setMode } from "../../seat/seat.js";
import { useSeat } from "../../seat/useSeat.js";
import { hourNow } from "../../walk/company.js";
import CityWalk from "../doings/CityWalk.jsx";
import { lightAt } from "./cities.js";
import "../../../GameUI/window/window.css";
import "../../../GameUI/power/power.css";
import "../../space.css";
import "../../walk/walk.css";
import "../../stations/station.css";
import "./inCity.css";

const BASE = import.meta.env?.BASE_URL || "/", GRAPHICS = import.meta.env?.VITE_MADE_GRAPHICS || "high";
const packOf = (name) => fetch(`${BASE}space-age/made/${name}`).then((got) => { if (!got.ok) throw new Error(`${name}: ${got.status}`); return got.arrayBuffer(); });

/** `station`: the id of the one it lies under; `under`: cities.js's; `said`: as at every counter; `onUp()`: back up to the station; `onEnd()`: back to the map. */
export default function InCity({ station: id, under, said, onUp, onEnd }) {
  const [its, setIts] = useState(null), [ready, setReady] = useState(false), [busy, setBusy] = useState(false), latest = useRef({});
  const world = useRuntimeState("world", (value) => value), date = useRuntimeState("game", (game) => String(game?.gameDate ?? "").slice(0, 10)) || "", player = useRuntimeState("game", (game) => String(game?.country ?? "")) || "", round = useRuntimeState("game", (game) => Number(game?.round) || 0), when = useMemo(() => ({ date, round }), [date, round]);
  const row = stationBy(world, id, date), stays = Boolean(row) && himOn(world, date)?.at === id;
  useDoing("on foot in a city"); useDoing(ready ? "" : "opening it");
  const mode = useSeat({ kind: "foot", can: ready && !busy, onEsc: () => { if (!latest.current.busy) latest.current.onEnd(); } }); useEffect(() => { latest.current = { busy, onEnd }; });
  useEffect(() => slowTime(), []);
  // (Time stands still at a counter and over the map of the city, as everywhere on foot.)
  useEffect(() => { if (!busy) return undefined; holdTime(); return goOn; }, [busy]);
  // (He is no longer there: he has gone home, or a turn was taken back.)
  useEffect(() => { if (world && !stays) latest.current.onEnd(); }, [world, stays]);
  useEffect(() => {
    let gone = false; (async () => { const { city, crowd, dressed } = await under.load(), own = await dressed(); const { peopleIn } = await import("./peopleIn.js"), folk = ({ made }) => peopleIn(made, { base: BASE, assets: MAKER_BASE, dressed: own }), hour = hourNow(); if (gone) return;
      setIts({ city, options: { base: BASE, hour: lightAt(hour), clock: hour, graphics: GRAPHICS, start: under.from, folk, crowd: crowd({ file: packOf, residents: (made, wears) => peopleIn(made, { base: BASE, assets: MAKER_BASE, dressed: wears }) }) } });
    })().catch((error) => { console.warn("[city]", error); if (!gone) latest.current.onEnd(); }); return () => { gone = true; };
  }, [under]);
  const began = useCallback(() => setReady(true), []); if (!its || !row) return null;
  return createPortal(<CityWalk city={its.city} options={its.options} {...{ world, player, when, said, onUp, mode }} station={row} clock={hourNow} onBusy={setBusy} onReady={began}>
    <nav className="oh-walk-ways oh-in-city" hidden={mode !== "in" || busy}>{ready && <><button type="button" onClick={() => setMode("map")}>Map <kbd>M</kbd></button><button type="button" onClick={() => setMode("menus")}>Menus <kbd>Tab</kbd></button></>}<button type="button" onClick={onEnd}>Leave <kbd>Esc</kbd></button></nav>
  </CityWalk>, document.body);
}
