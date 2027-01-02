/*! Open Historia — on foot in a station, and in the city under it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The station as it always is (stations/StationWalk.jsx). Where a made city lies under it (cities.js) its lift also beams him down, and the city's space port beams him up again. One of the two is
// there at a time: the other's shapes and pictures are given back while the light hides both. `from`: where he stood before, in the station or, with its `isle`, in the city. `falls`: he comes from his flight and goes straight down into the city, past the station (travel/passage.js). Whoever sits in their prison is down there and nowhere else (boat/Sea.jsx begins with it).
import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { reduceMotionEnabled } from "../../../../runtime/mapSettings.js";
import { getRuntimeValue } from "../../../../runtime/runtimeStore.js";
import { heldOn } from "../../../../runtime/space/age/held.js";
import { stationBy } from "../../../../runtime/space/age/stations.js";
import { beam } from "../../beam/beam.js";
import StationWalk from "../../stations/StationWalk.jsx";
import { descentNow } from "../travel/passage.js";
import { cityUnder } from "./cities.js";
import OrBack from "./OrBack.jsx";
import "./inCity.css";

const InCity = lazy(() => import("./InCity.jsx")), breath = () => new Promise((go) => { setTimeout(go, 120); }), today = () => String(getRuntimeValue("game")?.gameDate ?? "").slice(0, 10);
export default function AtStation(props) {
  const { station: id, said, onEnd, falls = false, from = null } = props, [under] = useState(() => cityUnder(stationBy(getRuntimeValue("world"), id))), [down, setDown] = useState(() => Boolean(under && (falls || from?.isle || heldOn(getRuntimeValue("world"), today())?.people === under.people))), [was, setWas] = useState(down), [lit, setLit] = useState(null), light = useRef(null), [sky, setSky] = useState(falls), [again, setAgain] = useState(from?.isle && !falls ? from : null);
  const go = useCallback((to) => setLit((had) => had || { to }), []);
  useEffect(() => { if (!lit) return undefined; const ray = beam({ canvas: light.current, made: breath, onDark: () => { said.clear?.(); setSky(false); setDown(lit.to); setAgain(null); if (lit.to) setWas(true); }, look: { calm: reduceMotionEnabled() } }); void ray.over.then(() => setLit(null)); return () => ray.stop(); }, [lit]);
  return <>{down ? <OrBack onWrong={() => { descentNow()?.dispose(); setDown(false); }}><Suspense fallback={<div className="oh-space-aboard" />}><InCity station={id} from={again} under={under} said={said} falls={sky} onUp={() => go(false)} onEnd={onEnd} /></Suspense></OrBack> : <StationWalk {...props} below={under?.name || ""} byLift={was} onBeam={under ? () => go(true) : null} />}
    {lit && <canvas ref={light} width="960" height="540" className="oh-beam-light" aria-hidden="true" />}</>;
}
