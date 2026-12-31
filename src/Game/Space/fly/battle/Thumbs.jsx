/*! Open Historia: a battle flown with two thumbs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For BattleScreen.jsx, on a screen that is touched: a stick at the lower left, which does what the mouse does, and what the keys and the mouse's button do at the lower right. His ship flies ahead by itself here;
// "Slow" stops it. `holds(what, on)`: a key is held down or let go; `steers(x, y)`: where the pointer would be, -1 to 1; `does(what)`: "dodge", "target", "above" or "leave"; `flies`: the fight is over and he only flies (Loot.jsx).
import React, { useCallback, useEffect, useRef, useState } from "react";

const WIDE = 58, clamp = (v) => Math.max(-1, Math.min(1, v));
export default function Thumbs({ holds, steers, does, still, flies = false }) {
  const [knob, setKnob] = useState({ x: 0, y: 0 }), [slow, setSlow] = useState(false), from = useRef(null);
  useEffect(() => { holds("ahead", !slow); return () => { for (const what of ["ahead", "boost", "fire"]) holds(what, false); }; }, [holds, slow]);
  const steer = useCallback((x, y) => { setKnob({ x, y }); steers(x * 0.8, -y * 0.8); }, [steers]);
  const start = (event) => { event.preventDefault(); event.stopPropagation(); event.currentTarget.setPointerCapture?.(event.pointerId); from.current = { id: event.pointerId, box: event.currentTarget.getBoundingClientRect() }; move(event); };
  const move = (event) => { const it = from.current; if (!it || it.id !== event.pointerId) return; event.stopPropagation(); steer(clamp((event.clientX - it.box.left - it.box.width / 2) / WIDE), clamp((event.clientY - it.box.top - it.box.height / 2) / WIDE)); };
  const stop = (event) => { if (from.current?.id !== event.pointerId) return; from.current = null; steer(0, 0); };
  // (A button that works for as long as it is held.)
  const hold = (what) => ({ onPointerDown: (event) => { event.preventDefault(); event.stopPropagation(); event.currentTarget.setPointerCapture?.(event.pointerId); holds(what, true); event.currentTarget.dataset.on = ""; }, onPointerUp: (event) => { holds(what, false); delete event.currentTarget.dataset.on; }, onPointerCancel: (event) => { holds(what, false); delete event.currentTarget.dataset.on; } });
  const once = (what) => ({ onPointerDown: (event) => { event.preventDefault(); event.stopPropagation(); does(what); } });
  return <div className="oh-battle-thumbs">
    {!flies && <div className="oh-battle-top"><button type="button" {...once("above")}>{still ? "Go on" : "From above"}</button><button type="button" {...once("leave")}>Leave</button></div>}
    {!still && <>
      <div className="oh-battle-stick" role="application" aria-label="Steer" onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}><i style={{ transform: `translate(${knob.x * WIDE}px, ${knob.y * WIDE}px)` }} /></div>
      <div className="oh-battle-press"><button type="button" onPointerDown={(event) => { event.preventDefault(); event.stopPropagation(); setSlow((had) => !had); }} data-on={slow ? "" : undefined}>Slow</button><button type="button" {...hold("boost")}>Faster</button>{!flies && <><button type="button" {...once("target")}>Target</button><button type="button" {...once("dodge")}>Dodge</button><button type="button" className="oh-battle-fire" {...hold("fire")}>Fire</button></>}</div>
    </>}
  </div>;
}
