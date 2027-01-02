/*! Open Historia — a city over the flat map, as he zooms into it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "when you zoom in major city like london you see this" (HazePURPLEx, 2027-01-01). It is made ready out of sight as he comes near, lies over the map from cities.js INTO_ZOOM on,
// and is gone again as he zooms out: no button and no page. Until its streets are there, and where they can't be had, the map stays as it was.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { StreetCredits } from "../../Map/atlas/host/AtlasCredits.jsx";
import { cityAt } from "./cities.js";
import { createCity } from "./cityMap.js";
import "./city.css";

const FADE_MS = 350;
// `flat()`: the flat map (flatMap.js). `handRef`: a ref this puts { seen(view), zoomBy, bring } in, for as long as it is there. `shown`: what stands in the city (cityMap.js `show`).
// `onPress`, `onFound`, `room`: cityMap.js's. `onOpen(city or null)`.
export default function CityView({ name, flat, handRef, shown, room, onPress, onFound, onOpen }) {
  const box = useRef(null), own = useRef(null), heard = useRef({}), [open, setOpen] = useState(false), [still, setStill] = useState(true);
  useLayoutEffect(() => { heard.current = { onPress, onFound, onOpen, room }; });
  useEffect(() => {
    let on = false, ready = false, hiding = 0;
    const shut = () => { if (!on) return; on = false; city.shut(); setOpen(false); hiding = window.setTimeout(() => setStill(true), FADE_MS); flat()?.hold(null); heard.current.onOpen(null); };
    const enter = () => {
      const into = !on && ready && !flat().busy() && cityAt(flat().view); if (!into) return;
      on = true; window.clearTimeout(hiding); setStill(false); setOpen(true);
      flat().hold(shut); city.open(); heard.current.onOpen(into);
    };
    const city = createCity(box.current, {
      start: () => flat().view, still: reduceMotionEnabled, room: () => heard.current.room(),
      onReady: () => { ready = true; enter(); }, onFail: (error) => console.warn("[city] the streets can't be had.", error?.message || ""),
      onView: (view) => flat().follow(view), onOut: shut, onFound: (places) => heard.current.onFound(places), onPress: (press) => heard.current.onPress(press),
    });
    own.current = city;
    handRef.current = { seen: (view) => { if (on) return; city.follow(view); enter(); }, zoomBy: (times) => city.zoomBy(times), bring: (at, zoom) => city.bring(at, zoom) };
    enter();
    return () => { window.clearTimeout(hiding); handRef.current = null; own.current = null; shut(); city.destroy(); };
  }, [flat, handRef]);
  useEffect(() => { own.current?.show(shown); }, [shown]);
  return <div className="oh-city" data-open={open ? "" : undefined} data-gone={still ? "" : undefined} aria-hidden={open ? undefined : "true"}>
    <div ref={box} role="group" aria-label={`${name} from above`} />
    {open && <div className="oh-city-credit"><StreetCredits /></div>}
  </div>;
}
