/*! Open Historia — keeping the small card beside what it is about © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map says where the world, the land or the fleet is in its picture (zoomView.js, `placed`), and the card stands beside it with a line to it, on whichever side has room.
// Nothing is drawn again for it: the card is moved by itself, picture by picture, and only when it has somewhere else to be.
import { useLayoutEffect } from "react";
import { sized } from "../../../runtime/interfaceSize.js";

const styled = (one, how) => { if (one) Object.assign(one.style, how); };
const GAP = 44, EDGE = 14, ABOVE = 46;
// Where the card goes: `at` { x, y, r } on the screen, how large the card is, and the part of the screen it has [left, top, right, bottom]. Gives { left, top, line: { x, y, long } }, `long` below 0 where it stands to the left.
export const besideOf = ({ x, y, r }, { wide, high }, [left, top, right, bottom], { gap = GAP, above = ABOVE } = {}) => {
  const up = Math.min(r * 0.34, 74), out = Math.sqrt(Math.max(0, r * r - up * up)), edge = x + out + 4, fits = edge + gap + wide <= right, back = x - out - 4, side = fits || back - gap - wide < left ? 1 : -1;
  const from = side > 0 ? edge : back, at = Math.max(left, Math.min(right - wide, side > 0 ? from + gap : from - gap - wide)), lineY = y - up, its = Math.max(top, Math.min(bottom - high, lineY - above));
  return { left: at, top: its, line: { x: from, y: lineY, long: side > 0 ? at - from : at + wide - from } };
};
/** `on`: whether the card stands beside something now; `what`: the fleet it is about, or "" for the world or land the map is at. */
export function useBeside({ card, line, zoom, box, on, what = "", right = 0 }) {
  useLayoutEffect(() => {
    const its = card.current, to = line.current; if (!on || !its) { if (its) styled(its, { translate: "", opacity: "" }); return undefined; }
    let frame = 0, was = "";
    const follow = () => {
      frame = requestAnimationFrame(follow); const spot = zoom.current?.placed(what), from = box.current?.offsetLeft || 0;
      // (On the way there it is out of sight: what it is about isn't in the picture yet.)
      if (!spot || spot.moving) { if (was !== "away") { was = "away"; styled(its, { opacity: "0", pointerEvents: "none" }); styled(to, { opacity: "0" }); } return; }
      const put = besideOf({ x: spot.x + from, y: spot.y, r: spot.r }, { wide: its.offsetWidth, high: its.offsetHeight }, [sized(EDGE), sized(56), window.innerWidth - right - sized(EDGE), window.innerHeight - sized(64)], { gap: sized(GAP), above: sized(ABOVE) }), now = [put.left, put.top, put.line.x, put.line.y].map(Math.round).join();
      if (now === was) return; was = now; styled(its, { opacity: "1", pointerEvents: "", translate: `${Math.round(put.left)}px ${Math.round(put.top)}px` });
      const long = Math.abs(put.line.long), seen = long > 3 && put.line.y > put.top + 6 && put.line.y < put.top + its.offsetHeight - 6; styled(to, { opacity: "1", width: `${Math.round(long)}px`, visibility: seen ? "" : "hidden", translate: `${Math.round(Math.min(put.line.x, put.line.x + put.line.long))}px ${Math.round(put.line.y)}px` });
    };
    follow(); return () => { cancelAnimationFrame(frame); styled(its, { translate: "", opacity: "", pointerEvents: "" }); };
  }, [card, line, zoom, box, on, what, right]);
}
