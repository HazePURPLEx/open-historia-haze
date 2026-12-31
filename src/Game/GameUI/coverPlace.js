/*! Open Historia — which part of a cover picture is kept © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A cover fills its card or the whole screen, so part of it is cut off. A picture as tall as it is wide, or taller, is
// one of somebody: cut round its middle it lost the eyes. It keeps its upper left part, where the face is. A wide picture
// is cut round its middle, as every cover was.
import { useEffect, useState } from "react";

const MIDDLE = "center", UPPER = "22% 5%", TALL = 1.2;
const known = new Map();

export const placeOfCover = (width, height) => (width > 0 && height > 0 && width / height < TALL ? UPPER : MIDDLE);

export const useCoverPlace = (url) => {
  const [seen, setSeen] = useState(() => ({ url, place: known.get(url) || MIDDLE }));
  useEffect(() => {
    if (!url) return undefined;
    let on = true;
    const tell = (place) => { known.set(url, place); if (on) setSeen({ url, place }); };
    if (known.has(url)) { tell(known.get(url)); return undefined; }
    const picture = new Image();
    picture.onload = () => tell(placeOfCover(picture.naturalWidth, picture.naturalHeight));
    picture.src = url;
    return () => { on = false; };
  }, [url]);
  return seen.url === url ? seen.place : MIDDLE;
};
