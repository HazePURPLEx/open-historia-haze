/*! Open Historia — somebody of another people, face to face, on a card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The still picture of the people stands there from the first moment; the one who speaks for them comes over it, alive, once they are made. Where the browser gives no 3D the still stays.
import React, { useEffect, useRef, useState } from "react";
import { useDoing } from "../../../runtime/useDoing.js";
import { reduceMotionEnabled } from "../../../runtime/mapSettings.js";
import { speakerAfter } from "../../../runtime/space/age/races.js";
import { MAKER_BASE } from "../../GameUI/makerReady.js";
import { PeoplePicture } from "../others/PeoplePicture.jsx";
import "./races.css";

/** `id`: the people, as others.js has them. `now`: who has the first place among them on that day (highOnes.js highNow), where somebody can follow. */
export function FaceToFace({ id, now = null }) {
  const canvas = useRef(null), [there, setThere] = useState(false), who = speakerAfter(id, now);
  useDoing(who ? there ? "somebody of another people on a card" : "making somebody of another people for a card" : "");
  useEffect(() => {
    if (!who || !canvas.current) return undefined; let gone = false, it = null; const box = canvas.current;
    const size = () => it?.size(Math.max(1, box.clientWidth), Math.max(1, box.clientHeight), Math.min(window.devicePixelRatio || 1, 2));
    import("./faceToFace.js").then(({ createFaceToFace }) => (gone ? null : createFaceToFace({ canvas: box, who, base: import.meta.env?.BASE_URL || "/", maker: MAKER_BASE, calm: reduceMotionEnabled() }))).then((made) => { if (gone) { made?.dispose(); return; } it = made; size(); setThere(true); }).catch((error) => console.warn("[races] they can't be drawn", error));
    window.addEventListener("resize", size); return () => { gone = true; window.removeEventListener("resize", size); it?.dispose(); };
  }, [who]);
  return <div className="oh-face-to-face" data-there={there ? "" : undefined}><PeoplePicture id={id} />{who && <canvas ref={canvas} aria-hidden="true" />}</div>;
}
