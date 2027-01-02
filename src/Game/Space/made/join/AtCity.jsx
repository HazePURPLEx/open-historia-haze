/*! Open Historia — in the city of a people on the world he has landed on, or in a town he lands at from his ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The city as it always is (cities/CityWalk.jsx), or a made town (cities.js townOn).
import React, { lazy, Suspense, useState } from "react";
import { getRuntimeValue } from "../../../../runtime/runtimeStore.js";
import CityWalk from "../../cities/CityWalk.jsx";
import { townOn } from "./cities.js";
import OrBack from "./OrBack.jsx";

const InCity = lazy(() => import("./InCity.jsx"));
/** `place`: the world; `from`: where in it he stood before, or null; `onShip()`: back into his ship; the rest as InCity.jsx has it. */
export default function AtCity({ place, from = null, leaving = false, said, onShip, onEnd }) {
  const [town] = useState(() => townOn(getRuntimeValue("world"), place, String(getRuntimeValue("game")?.gameDate ?? "").slice(0, 10)));
  return town ? <OrBack onWrong={onShip}><Suspense fallback={<div className="oh-space-aboard" />}><InCity place={place} from={from} under={town} said={said} onUp={onShip} onEnd={onEnd} /></Suspense></OrBack> : <CityWalk {...{ place, from, leaving, onShip, onEnd }} />;
}
