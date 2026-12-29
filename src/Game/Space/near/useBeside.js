/*! Open Historia — keeping the small card beside what it is about © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map says where the world, the land or the fleet is in its picture (zoomView.js, `placed`), and the card stands beside it with a line to it, on whichever side has room.
// Nothing is drawn again for it: the card is moved by itself, picture by picture, and only when it has somewhere else to be.
import { useLayoutEffect } from "react";
import { sized } from "../../../runtime/interfaceSize.js";

const styled = (one, how) => { if (one) Object.assign(one.style, how); };
const GAP = 44, EDGE = 14, ABOVE = 46;
// Where the card goes: `at` { x, y, r } on the screen, how large the card is, and the part of the screen it has [left, top, right, bottom]. Gives { left, top, line: { x, y, long } }, `long` below 0 where it stands to the left.
// `world`: the world a fleet lies beside, { x, y, r }. Its card stands on the fleet's far side from it, or under the fleet where there is no room, so that it doesn't cover the world.
export const besideOf = ({ x, y, r, ships = null }, { wide, high }, [left, top, right, bottom], { gap = GAP, above = ABOVE, world: globe = null } = {}) => {
  if (globe && x < globe.x && x + r + gap + wide > globe.x - globe.r) {
    const from = (ships ? ships[0] : x - r) - 4, its = from - gap - wide, lineY = y - Math.min(r * 0.34, 74);
    if (its >= left) return { left: its, top: Math.max(top, Math.min(bottom - high, lineY - above)), line: { x: from, y: lineY, long: -gap } };
    return { left: Math.max(left, Math.min(right - wide, (ships ? (ships[0] + ships[2]) / 2 : x) - wide / 2)), top: Math.max(top, Math.min(bottom - high, ships ? ships[3] + gap / 2 : y + r)), line: { x, y, long: 0 } };
  }
  const up = Math.min(r * 0.34, 74), out = Math.sqrt(Math.max(0, r * r - up * up)), edge = x + out + 4, fits = edge + gap + wide <= right, back = x - out - 4, side = fits || back - gap - wide < left ? 1 : -1;
  const from = side > 0 ? edge : back, at = Math.max(left, Math.min(right - wide, side > 0 ? from + gap : from - gap - wide)), lineY = y - up, its = Math.max(top, Math.min(bottom - high, lineY - above));
  return { left: at, top: its, line: { x: from, y: lineY, long: side > 0 ? at - from : at + wide - from } };
};
/** `head`: the words at the top left, which stand right of whatever page is open there; the card does too. `on`: whether the card stands beside something now; `what`: the fleet it is about, or "" for the world or land the map is at. */
export function useBeside({ card, line, zoom, box, head, on, what = "", right = 0 }) {
  useLayoutEffect(() => {
    const its = card.current, to = line.current; if (!on || !its) { if (its) styled(its, { translate: "", opacity: "" }); return undefined; }
    let frame = 0, was = "";
    const follow = () => {
      frame = requestAnimationFrame(follow); const spot = zoom.current?.placed(what), from = box.current?.offsetLeft || 0;
      // (His own ship can lie over the world itself: then the card stands as beside a land of it.)
      const by = what ? zoom.current?.placed() : null, near = spot && by && Math.hypot(spot.x - by.x, spot.y - by.y) > by.r ? by : null;
      // (On the way there it is out of sight: what it is about isn't in the picture yet.)
      if (!spot || spot.moving) { if (was !== "away") { was = "away"; styled(its, { opacity: "0", pointerEvents: "none" }); styled(to, { opacity: "0" }); } return; }
      const least = Math.max(sized(EDGE), head?.current?.offsetLeft || 0);
      const put = besideOf({ x: spot.x + from, y: spot.y, r: spot.r, ships: spot.ships && [spot.ships[0] + from, spot.ships[1], spot.ships[2] + from, spot.ships[3]] }, { wide: its.offsetWidth, high: its.offsetHeight }, [least, sized(56), window.innerWidth - right - sized(EDGE), window.innerHeight - sized(64)], { gap: sized(GAP), above: sized(ABOVE), world: near && !near.moving ? { ...near, x: near.x + from } : null }), now = [put.left, put.top, put.line.x, put.line.y].map(Math.round).join();
      if (now === was) return; was = now; styled(its, { opacity: "1", pointerEvents: "", translate: `${Math.round(put.left)}px ${Math.round(put.top)}px` });
      const long = Math.abs(put.line.long), seen = long > 3 && put.line.y > put.top + 6 && put.line.y < put.top + its.offsetHeight - 6; styled(to, { opacity: "1", width: `${Math.round(long)}px`, visibility: seen ? "" : "hidden", translate: `${Math.round(Math.min(put.line.x, put.line.x + put.line.long))}px ${Math.round(put.line.y)}px` });
    };
    follow(); return () => { cancelAnimationFrame(frame); styled(its, { translate: "", opacity: "", pointerEvents: "" }); };
  }, [card, line, zoom, box, head, on, what, right]);
}
