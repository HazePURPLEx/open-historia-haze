/*! Open Historia — which part of a cover picture is kept © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A cover fills its card or the whole screen, so part of it is cut off. A picture as tall as it is wide, or taller, is
// one of somebody: cut round its middle it lost the eyes. It keeps its upper left part, where the face is. A wide picture
// is cut round its middle, as every cover was.
import { useEffect, useState } from "react";

const MIDDLE = "center", UPPER = "22% 5%", TALL = 1.2;
const known = new Map();

export const placeOfCover = (width, height) => (width > 0 && height > 0 && width / height < TALL ? UPPER : MIDDLE);

export const useCoverPlace = (url) => {
  const [, setSeen] = useState(0);
  useEffect(() => {
    if (!url || known.has(url)) return undefined;
    let on = true;
    const picture = new Image();
    picture.onload = () => { known.set(url, placeOfCover(picture.naturalWidth, picture.naturalHeight)); if (on) setSeen((n) => n + 1); };
    picture.src = url;
    return () => { on = false; };
  }, [url]);
  return known.get(url) || MIDDLE;
};
