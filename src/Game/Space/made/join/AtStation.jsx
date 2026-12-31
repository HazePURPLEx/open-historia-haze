/*! Open Historia — on foot in a station, and in the city under it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The station as it always is (stations/StationWalk.jsx). Where a made city lies under it (cities.js) its lift also beams him down, and the city's space port beams him up again. One of the two is
// there at a time: the other's shapes and pictures are given back while the light hides both.
import React, { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { reduceMotionEnabled } from "../../../../runtime/mapSettings.js";
import { getRuntimeValue } from "../../../../runtime/runtimeStore.js";
import { stationBy } from "../../../../runtime/space/age/stations.js";
import { beam } from "../../beam/beam.js";
import StationWalk from "../../stations/StationWalk.jsx";
import { cityUnder } from "./cities.js";
import "./inCity.css";

const InCity = lazy(() => import("./InCity.jsx")), breath = () => new Promise((go) => { setTimeout(go, 120); });
// (Should something in the city go wrong, he is back at the station: the game itself goes on.)
class OrBack extends Component {
  constructor(props) { super(props); this.state = { wrong: false }; }
  static getDerivedStateFromError() { return { wrong: true }; }
  componentDidCatch(error) { console.error("[city]", error); this.props.onWrong(); }
  render() { return this.state.wrong ? null : this.props.children; }
}
export default function AtStation(props) {
  const { station: id, said, onEnd } = props, [under] = useState(() => cityUnder(stationBy(getRuntimeValue("world"), id))), [down, setDown] = useState(false), [was, setWas] = useState(false), [lit, setLit] = useState(null), light = useRef(null);
  const go = useCallback((to) => setLit((had) => had || { to }), []);
  useEffect(() => { if (!lit) return undefined; const ray = beam({ canvas: light.current, made: breath, onDark: () => { said.clear?.(); setDown(lit.to); if (lit.to) setWas(true); }, look: { calm: reduceMotionEnabled() } }); void ray.over.then(() => setLit(null)); return () => ray.stop(); }, [lit]);
  return <>{down ? <OrBack onWrong={() => setDown(false)}><Suspense fallback={<div className="oh-space-aboard" />}><InCity station={id} under={under} said={said} onUp={() => go(false)} onEnd={onEnd} /></Suspense></OrBack> : <StationWalk {...props} below={under?.name || ""} byLift={was} onBeam={under ? () => go(true) : null} />}
    {lit && <canvas ref={light} width="960" height="540" className="oh-beam-light" aria-hidden="true" />}</>;
}
