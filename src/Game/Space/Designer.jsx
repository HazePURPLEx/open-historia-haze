/*! Open Historia — designing his ships: hull, guns, engines and colours © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Over the whole of the one map (SpaceMap.jsx), from the card of his fleets: his design over the Earth, by itself or with a fleet that wears it, and what it is
// made of beside it. What a design is, is runtime/space/age/design.js; the picture is fly/designScene.js. Nothing here is told to the AI, and it has its Undo.
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { designKey, designOf, engineOf, ENGINES, FIRST_DESIGN, GUNS, HULLS, LIGHTS, PAINTS, withDesign } from "../../runtime/space/age/design.js";
import { harmOf, rowOf } from "./fly/design.js";
import { createDesignScene } from "./fly/designScene.js";
import { foundReady } from "./fly/found.js";
import { KM } from "./fly/flight.js";
import { readShips, shipsFile, withNavy } from "./ships/pictures.js";
import { loadMaps } from "./world/worldMaps.js";
import { earthMaps } from "./zoom/earthMaps.js";
import "./designer.css";

const number = (value) => Math.round(value).toLocaleString("en-GB"), WIDE = 290, HIGH = 116;
// A hull on its button: with its own gun, in grey and white.
const plainOf = (hull) => ({ ...FIRST_DESIGN, hull, gun: Object.keys(GUNS).find((key) => GUNS[key].from === hull) });

export default function Designer({ world, when, said, onClose }) {
  const had = designOf(world), [design, setDesign] = useState(() => had || FIRST_DESIGN), [fleet, setFleet] = useState(false), [none, setNone] = useState(false), [small, setSmall] = useState(null);
  const canvas = useRef(null), card = useRef(null), scene = useRef(null), shows = useRef(null); shows.current = { design, fleet };
  useEffect(() => {
    let gone = false, frame = 0, before = 0, own = null, watch = null;
    const size = () => { if (gone || !canvas.current || !card.current) return; const all = canvas.current.getBoundingClientRect(), beside = card.current.getBoundingClientRect(); own.size(all.width, all.height, Math.min(window.devicePixelRatio || 1, 2), Math.max(0, all.right - beside.left)); if (reduceMotionEnabled()) own.draw(0); };
    const draw = (now) => { frame = requestAnimationFrame(draw); const dt = before ? Math.min(0.05, (now - before) / 1000) : 0; before = now; if (!reduceMotionEnabled()) own.draw(dt); };
    void Promise.all([loadMaps("mars").then(({ clouds }) => earthMaps(clouds)), shipsFile().then((one) => withNavy(readShips(one))), foundReady(["design"]).catch((error) => console.warn("[design]", error))]).then(([maps, { ships }]) => {
      if (gone) return;
      own = scene.current = createDesignScene(canvas.current, { maps, ships, calm: reduceMotionEnabled() }); own.show(shows.current.design, shows.current.fleet);
      setSmall(Object.fromEntries(Object.keys(HULLS).map((hull) => [hull, own.small(plainOf(hull), WIDE, HIGH)])));
      size(); watch = new ResizeObserver(size); watch.observe(canvas.current); watch.observe(card.current); frame = requestAnimationFrame(draw);
    }).catch((error) => { console.warn("[design]", error); if (!gone) setNone(true); });
    return () => { gone = true; cancelAnimationFrame(frame); watch?.disconnect(); scene.current = null; own?.dispose(); };
  }, []);
  useEffect(() => { scene.current?.show(design, fleet); if (reduceMotionEnabled()) scene.current?.draw(0); }, [design, fleet]);
  const row = rowOf(design, world), same = designKey(had) === designKey(design), shared = { design, set: (change) => { said.clear(); setDesign({ ...design, ...change }); } };
  return createPortal(<div className="oh-win ohc-screen oh-space oh-design" role="dialog" aria-modal="true" aria-label="Design your ships">
    <canvas ref={canvas} aria-hidden="true" />
    <header><h2><button type="button" aria-label="Back to your fleets" onClick={onClose}>‹</button>Design your ships</h2><p>{none ? "The picture can't be drawn: this browser gives the game no 3D." : "Your Cruisers look like this, and you can fly it yourself. Your other ships take its colours."}</p></header>
    <nav aria-label="What to see">{[["One ship", false], ["Your fleet", true]].map(([name, all]) => <button type="button" key={name} aria-pressed={fleet === all} onClick={() => setFleet(all)}>{name}</button>)}</nav>
    <aside ref={card}>
      <Parts {...shared} title="Hull" part="hull" list={HULLS} picture={(hull) => <Small image={small?.[hull]} />} />
      <Parts {...shared} title="Guns" part="gun" list={GUNS} />
      <Parts {...shared} title="Engines" part="engine" list={ENGINES} what={(key) => engineOf(world, key).what} />
      <article><h3>Colours</h3><Paints {...shared} title="Main" part="main" list={PAINTS} /><Paints {...shared} title="Second" part="second" list={PAINTS} /><Paints {...shared} title="Engine light" part="light" list={LIGHTS} /></article>
      <article><h3>When you fly it</h3>
        <div className="oh-space-line"><span>Speed</span><b>{number(row.speed * KM)} km a second</b></div>
        <div className="oh-space-line"><span>Turns</span><b>{number((row.turn * 180) / Math.PI)}° a second</b></div>
        <div className="oh-space-line"><span>Damage a second</span><b>{number(harmOf(row.shot))}</b></div>
      </article>
      <div className="oh-design-use">
        {said.error && <p role="alert" className="oh-space-no">{said.error}</p>}
        <button type="button" className="oh-space-go" disabled={said.busy || same} onClick={() => void said.write((was) => withDesign(was, design, when), onClose)}>{same ? "Your ships look like this" : "Use this design"}</button>
      </div>
    </aside>
  </div>, document.body);
}
function Parts({ design, set, title, part, list, picture = null, what = null }) {
  const all = Object.entries(list);
  return <article><h3>{title}</h3><div className="oh-design-parts" role="group" aria-label={title} data-three={all.length === 3 ? "" : undefined}>{all.map(([key, one]) => <button type="button" key={key} aria-pressed={design[part] === key} onClick={() => set({ [part]: key })}>{picture?.(key)}<b>{one.name}</b>{(what ? what(key) : one.what) && <span>{what ? what(key) : one.what}</span>}</button>)}</div></article>;
}
function Paints({ design, set, title, part, list }) {
  return <div className="oh-design-paint"><span>{title}</span><div role="group" aria-label={title}>{Object.entries(list).map(([key, one]) => <button type="button" key={key} aria-label={one.name} title={one.name} aria-pressed={design[part] === key} onClick={() => set({ [part]: key })}><i style={{ background: one.dot }} /></button>)}</div></div>;
}
function Small({ image }) {
  const canvas = useRef(null);
  useEffect(() => { if (image) canvas.current.getContext("2d").putImageData(image, 0, 0); }, [image]);
  return <canvas ref={canvas} width={WIDE} height={HIGH} aria-hidden="true" />;
}
