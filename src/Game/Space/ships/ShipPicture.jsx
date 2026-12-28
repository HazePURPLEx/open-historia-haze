/*! Open Historia — one of his ships as it looks, on a card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useEffect, useRef } from "react";
import { designKey } from "../../../runtime/space/age/design.js";

// `long`: from end to end, in pixels. `design`: his own for it. Nothing at all where the browser has no 3D.
export function ShipPicture({ kind, long = 120, high = 62, design = null }) {
  const canvas = useRef(null), key = designKey(design);
  useEffect(() => {
    let gone = false;
    void import("./pictures.js").then((ships) => ships.shipPictures()).then((maker) => {
      const own = canvas.current, ratio = Math.min(2, window.devicePixelRatio || 1), picture = !gone && own && maker?.picture(kind, { way: -30, up: 20, long, ratio, design });
      if (!picture) return;
      own.width = Math.round((long + 24) * ratio); own.height = Math.round(high * ratio); const side = long * picture.share * ratio; own.getContext("2d").drawImage(picture.canvas, (own.width - side) / 2, (own.height - side) / 2, side, side);
    });
    return () => { gone = true; };
  }, [kind, long, high, key]);
  return <canvas ref={canvas} className="oh-ship" style={{ width: long + 24, height: high }} aria-hidden="true" />;
}
