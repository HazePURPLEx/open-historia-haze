/*! Open Historia — on foot in a made city, as his game has it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Round boat/Sea.jsx (doings/CityWalk.jsx and the way over the sea to the other islands), which knows no game: his save, the clock, the two keys to the map and his menus, and the people as the game draws them. While he is down there he is at their station
// for the save, so that nothing new is written: a game saved in the city is one saved at the station. In a town he lands at (cities.js townOn) he is in his ship over that world for the save, and one can't sail anywhere from it.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useDoing } from "../../../../runtime/useDoing.js";
import { getRuntimeValue } from "../../../../runtime/runtimeStore.js";
import { useRuntimeState } from "../../../../runtime/useRuntimeState.js";
import { heldOn } from "../../../../runtime/space/age/held.js";
import { himOn } from "../../../../runtime/space/age/him.js";
import { fliesRound, flownShip } from "../../../../runtime/space/age/pilot.js";
import { stationBy } from "../../../../runtime/space/age/stations.js";
import { MAKER_BASE } from "../../../GameUI/makerReady.js";
import { goOn, holdTime, hourExactly, letTimeGo, passTime, timeNow } from "../../../Live/clock.js";
import { liveSpeed } from "../../../Live/liveClock.js";
import { addGameDays } from "../../../../runtime/gameDates.js";
import { pressSpaceTime } from "../../spaceTimePress.js";
import { setMode } from "../../seat/seat.js";
import { useSeat, useSlowTime } from "../../seat/useSeat.js";
import Sea from "../../boat/Sea.jsx";
import CityWalk from "../doings/CityWalk.jsx";
import { craftFor } from "../../fly/craft.js";
import { descentNow } from "../travel/passage.js";
import "../../../GameUI/window/window.css";
import "../../../GameUI/power/power.css";
import "../../space.css";
import "../../walk/walk.css";
import "../../stations/station.css";
import "./inCity.css";

const BASE = import.meta.env?.BASE_URL || "/", GRAPHICS = import.meta.env?.VITE_MADE_GRAPHICS || "high";
const packOf = (name) => fetch(`${BASE}space-age/made/${name}`).then((got) => { if (!got.ok) throw new Error(`${name}: ${got.status}`); return got.arrayBuffer(); });

/** `station`: the id of the one it lies under, or `place`: the world of a town he landed at; `under`: cities.js's; `said`: as at every counter; `from`: where he stood before, { isle: the key of the place, and made/doings/cityWalk.js `where` }, or null; `falls`: he comes down out of the sky in his ship, under what travel/passage.js draws; `onUp()`: back up to the station or his ship; `onEnd()`: back to the map. */
export default function InCity({ station: id = "", place = "", under, said, from = null, falls = false, onUp, onEnd: leaves }) {
  const [its, setIts] = useState(null), [ready, setReady] = useState(false), [busy, setBusy] = useState(false), [days, setDays] = useState(0), [goes, setGoes] = useState(false), latest = useRef({}), walk = useRef(null), spot = useRef(from?.isle ? from : null);
  const onEnd = useCallback(() => { descentNow()?.dispose(); leaves(); }, [leaves]);
  const world = useRuntimeState("world", (value) => value), date = useRuntimeState("game", (game) => String(game?.gameDate ?? "").slice(0, 10)) || "", player = useRuntimeState("game", (game) => String(game?.country ?? "")) || "", round = useRuntimeState("game", (game) => Number(game?.round) || 0), when = useMemo(() => ({ date, round }), [date, round]);
  const [comes] = useState(() => { const now = falls && getRuntimeValue("world"); return now && flownShip(now) ? craftFor(now) : null; });
  const row = stationBy(world, id, date), stays = place ? fliesRound(world, date) === place : Boolean(row) && himOn(world, date)?.at === id;
  useDoing("on foot in a city"); useDoing(ready ? "" : "opening it");
  const mode = useSeat({ kind: "foot", can: ready && !busy && !days, spot: () => { const { it, isle } = walk.current || {}, at = it?.where; if (at) spot.current = { ...at, isle }; return spot.current; } }); useEffect(() => { latest.current = { ...latest.current, busy, onEnd }; });
  useSlowTime(mode);
  // (Time stands still at a counter and over the map of the city, as everywhere on foot.)
  useEffect(() => { if (!busy) return undefined; holdTime(); return goOn; }, [busy]);
  // What he got for a crime: the days go by as those of a flight do, once he has read it. Where time stops by itself for what needs him, he is out sooner.
  useEffect(() => { if (!days || busy) return undefined; let gone = false; void passTime(addGameDays(timeNow().date, days)).catch((error) => console.warn("[city]", error)).then(() => { if (!gone) setDays(0); }); return () => { gone = true; }; }, [days, busy]);
  // In his cell he lets time go by himself (prison/KeepScreen.jsx): that is the Timeline's own skip, and with the Earth stopped only space moves on. Gives why it didn't, or stopped sooner than he said, or "".
  const waits = useCallback(async (long) => { const { date: from } = timeNow(), went = liveSpeed(); setGoes(true); const why = await pressSpaceTime({ what: "wait", days: long, from: "space" }).catch((caught) => String(caught?.message || caught)); setGoes(false); if (went) void letTimeGo(); const { date: to } = timeNow(); return why || (to >= addGameDays(from, long) || !heldOn(getRuntimeValue("world"), to) ? "" : to > from ? "Something came up that needs you: open your menus" : "The Timeline says why: open your menus"); }, []);
  const onDays = useCallback((long) => (heldOn(getRuntimeValue("world"), timeNow().date) ? waits(long) : void setDays(long)), [waits]);
  // (He is no longer there: he has gone home, or a turn was taken back.)
  useEffect(() => { if (world && !stays) latest.current.onEnd(); }, [world, stays]);
  useEffect(() => {
    let gone = false; (async () => { const { city, one, many, crowd, town, dressed } = await under.load(), own = await dressed(); const { peopleIn } = await import("./peopleIn.js"), folk = ({ made }) => peopleIn(made, { base: BASE, assets: MAKER_BASE, dressed: own }); if (gone) return;
      // (The same thing each time it is asked for the same place; the light goes on from the hour it is when he comes there.)
      const residents = (made, wears) => peopleIn(made, { base: BASE, assets: MAKER_BASE, dressed: wears }), had = new Map(), optionsOf = (key) => ({ base: BASE, moves: true, get clock() { return hourExactly(); }, graphics: GRAPHICS, ...(key === city ? { start: under.from, folk, crowd: crowd({ file: packOf, residents }), ...(many ? { many } : {}) } : town(key, { file: packOf, residents })) });
      setIts({ city, one, options: (key) => { if (!had.has(key)) had.set(key, optionsOf(key)); return had.get(key); } });
    })().catch((error) => { console.warn("[city]", error); if (!gone) latest.current.onEnd(); }); return () => { gone = true; };
  }, [under]);
  const began = useCallback((it, isle = its.city) => { walk.current = { it, isle }; setReady(true); }, [its]); if (!its || !(row || place)) return null;
  const Way = its.one ? CityWalk : Sea, to = its.one ? { city: its.one, options: { ...its.options(its.city), ...(spot.current?.isle === its.city ? { again: spot.current } : {}) } } : { first: its.city, again: spot.current, options: its.options };
  return createPortal(<Way {...to} {...{ world, player, when, said, onUp, comes }} station={row} mode={days && !busy ? "cell" : mode} clock={hourExactly} onBusy={setBusy} onDays={onDays} onReady={began}>
    {goes && <div className="oh-in-cell" role="status"><p>Time goes by in your cell</p></div>}
    {days > 0 && !busy && <div className="oh-in-cell" role="status"><p>{days === 1 ? "A day in a cell" : `${days} days in a cell`}</p></div>}
    <nav className="oh-walk-ways oh-in-city" hidden={mode !== "in" || busy || days > 0 || Boolean(comes && !ready)}>{ready && <><button type="button" onClick={() => setMode("map")}>Map <kbd>M</kbd></button><button type="button" onClick={() => setMode("menus")}>Menus <kbd>Tab</kbd></button></>}{ready ? <button type="button" onClick={() => setMode("pause")}>Pause <kbd>Esc</kbd></button> : <button type="button" onClick={onEnd}>Leave</button>}</nav>
  </Way>, document.body);
}
