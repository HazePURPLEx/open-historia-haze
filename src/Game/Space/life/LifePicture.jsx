/*! Open Historia — a kind of animal or plant as it looks, on a card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useEffect, useRef } from "react";

// `size`: how wide, in pixels. It is worked out the first time it comes into sight. Dark and empty until then, and where the browser has no 3D.
export function LifePicture({ kind, place, size }) {
  const canvas = useRef(null), high = Math.round((size * 420) / 640), { id } = kind, own = useRef(kind); useEffect(() => { own.current = kind; });
  useEffect(() => {
    let gone = false; const at = canvas.current;
    const watch = new IntersectionObserver(([one]) => {
      if (!one.isIntersecting) return; watch.disconnect();
      void import("./lifePictures.js").then(({ lifePicture }) => lifePicture(own.current, place, () => !gone)).then((picture) => { if (gone || !picture) return; const ratio = Math.min(2, window.devicePixelRatio || 1); at.width = Math.min(picture.width, Math.round(size * ratio)); at.height = Math.round((at.width * picture.height) / picture.width); at.getContext("2d").drawImage(picture, 0, 0, at.width, at.height); });
    });
    watch.observe(at); return () => { gone = true; watch.disconnect(); };
  }, [id, place, size]);
  return <canvas ref={canvas} className="oh-life-picture" width={size} height={high} aria-hidden="true" />;
}
