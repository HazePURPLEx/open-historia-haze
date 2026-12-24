/*! Open Historia — the end of a night, under the microscope © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He has ended the scene, and his AI is writing the night up: in place of the wait, the cells (cells.js), over the whole screen, where there is an
// egg to reach (runtime/reachedHer.js). One line under them once one is there; then it goes by itself, when the night is written up, or by Skip.
import React from "react";
import { createPortal } from "react-dom";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { reachedHer } from "../../runtime/reachedHer.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";

const LINGER = 4600;
const CSS = `.oh-ending{position:fixed;inset:0;z-index:10050;background:#0b0908;color:#f0e6d6;font-family:Figtree,Inter,system-ui,sans-serif}
.oh-ending canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.oh-ending-foot{position:absolute;left:0;right:0;bottom:0;padding:18px 20px calc(24px + env(safe-area-inset-bottom));display:grid;justify-items:center;gap:6px;text-align:center}
.oh-ending-line{margin:0;max-width:34em;font-size:clamp(17px,2.2vw,22px);line-height:1.45;font-weight:600;text-shadow:0 1px 10px #000,0 0 3px #000;opacity:0;transition:opacity .9s}
.oh-ending-line[data-there]{opacity:1}.oh-ending.still .oh-ending-line{transition:none}
.oh-ending-wait{margin:0;min-height:1.4em;font-size:14px;color:#d8cbb6;text-shadow:0 1px 6px #000}
.oh-ending-skip{position:absolute;right:16px;top:calc(16px + env(safe-area-inset-top));min-height:44px;padding:0 18px;border-radius:999px;border:1px solid rgba(240,230,214,.28);background:rgba(20,16,14,.82);color:#f0e6d6;font:600 15px Figtree,Inter,system-ui,sans-serif;cursor:pointer}
.oh-ending-skip:focus-visible{outline:2px solid #ffbd4a;outline-offset:2px}`;
const selectHousehold = (world) => world?.household ?? null;
export const SceneEnding = ({ scene, writing = false, onClose }) => {
  const household = useRuntimeState("world", selectHousehold), [shown] = React.useState(() => reachedHer(household, scene));
  const box = React.useRef(null), shut = React.useRef(onClose), [there, setThere] = React.useState(false), still = reduceMotionEnabled(); shut.current = onClose;
  React.useEffect(() => {
    if (!shown) { shut.current(); return undefined; }
    let cells = null, gone = false;
    (async () => { const { openCells } = await import("./cells.js"); if (gone) return; cells = openCells(box.current, { still }); cells.play(); await cells.done; if (!gone) setThere(true); })().catch((error) => { console.warn("The cells can't be shown here.", error); if (!gone) shut.current(); });
    const key = (event) => { if (event.key === "Escape") { event.stopPropagation(); shut.current(); } }; window.addEventListener("keydown", key, true);
    return () => { gone = true; window.removeEventListener("keydown", key, true); cells?.dispose(); };
  }, [shown, still]);
  // Its line has been up a few seconds and the night is written up.
  React.useEffect(() => { if (!there || writing) return undefined; const timer = setTimeout(() => shut.current(), LINGER); return () => clearTimeout(timer); }, [there, writing]);
  if (!shown) return null;
  return createPortal(<div className={`oh-ending${still ? " still" : ""}`} role="dialog" aria-modal="true" aria-label="The end of the night"><style>{CSS}</style>
    <canvas ref={box} role="img" aria-label="Under the microscope: one of them reaches the egg" />
    <div className="oh-ending-foot"><p className="oh-ending-line" role="status" data-there={there || undefined}>{there ? shown.line : ""}</p><p className="oh-ending-wait">{there && writing ? "The night is being written up…" : ""}</p></div>
    <button type="button" className="oh-ending-skip" autoFocus onClick={() => shut.current()}>Skip</button></div>, document.body);
};
