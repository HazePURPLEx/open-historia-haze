/*! Open Historia — keeping the small card beside what it is about © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map says where the world, the land or the fleet is in its picture (zoomView.js, `placed`), and the card stands beside it with a line to it, on whichever side has room.
// Nothing is drawn again for it: the card is moved by itself, picture by picture, and only when it has somewhere else to be.
import { useLayoutEffect } from "react";
import { sized } from "../../../runtime/interfaceSize.js";

const styled = (one, how) => { if (one) Object.assign(one.style, how); };
const GAP = 44, EDGE = 14, ABOVE = 46, CLEAR = 12;
// Where the card goes: `at` { x, y, r } on the screen, how large the card is, and the part of the screen it has [left, top, right, bottom]. Gives { left, top, line: { x, y, long } }, `long` below 0 where it stands to the left.
// `name`: where the words under a fleet stand, [left, top, right, bottom]: never covered where there is room beside them.
// `world`: the world a fleet lies beside, { x, y, r }. Its card stands on the fleet's far side from it, or under the fleet where there is no room, so that it doesn't cover the world.
export const besideOf = ({ x, y, r, ships = null, name = null }, { wide, high }, [left, top, right, bottom], { gap = GAP, above = ABOVE, world: globe = null } = {}) => {
  if (globe && x < globe.x && x + r + gap + wide > globe.x - globe.r) {
    const from = Math.min(ships ? ships[0] : x - r, name ? name[0] : Infinity) - 4, its = from - gap - wide, lineY = y - Math.min(r * 0.34, 74);
    if (its >= left) return { left: its, top: Math.max(top, Math.min(bottom - high, lineY - above)), line: { x: from, y: lineY, long: -gap } };
    return { left: Math.max(left, Math.min(right - wide, (ships ? (ships[0] + ships[2]) / 2 : x) - wide / 2)), top: Math.max(top, Math.min(bottom - high, Math.max(ships ? ships[3] + gap / 2 : y + r, name ? name[3] + CLEAR : 0))), line: { x, y, long: 0 } };
  }
  const up = Math.min(r * 0.34, 74), out = Math.sqrt(Math.max(0, r * r - up * up)), edge = x + out + 4, back = x - out - 4, after = Math.max(edge + gap, name ? name[2] + CLEAR : 0), before = Math.min(back - gap, name ? name[0] - CLEAR : Infinity) - wide, fits = after + wide <= right, side = fits || before < left ? 1 : -1;
  const from = side > 0 ? edge : back, at = Math.max(left, Math.min(right - wide, side > 0 ? after : before)), lineY = y - up, its = Math.max(top, Math.min(bottom - high, lineY - above));
  // (No room on either side of the words: under them, or over them.)
  if (name && at < name[2] && at + wide > name[0] && its < name[3] && its + high > name[1]) { const low = name[3] + CLEAR; return { left: Math.max(left, Math.min(right - wide, x - wide / 2)), top: low + high <= bottom ? low : Math.max(top, Math.min(name[1], y - r) - CLEAR - high), line: { x, y, long: 0 } }; }
  // (The line begins past the words, where they stand between: it was drawn through them.)
  const past = name && lineY > name[1] - 2 && lineY < name[3] + 2 ? (side > 0 ? Math.max(from, name[2] + 4) : Math.min(from, name[0] - 4)) : from;
  return { left: at, top: its, line: { x: past, y: lineY, long: side > 0 ? at - past : at + wide - past } };
};
/** `head`: the words at the top left, which stand right of whatever page is open there; the card does too. `on`: whether the card stands beside something now; `what`: the fleet it is about, or "" for the world or land the map is at; `looks()`: whether he looks at a road from the card (SeeWay.jsx): what it is about is far off then, and the card, with the way back on it, stands at the right edge. */
export function useBeside({ card, line, zoom, box, head, on, what = "", right = 0, looks = null }) {
  useLayoutEffect(() => {
    const its = card.current, to = line.current; if (!on || !its) { if (its) styled(its, { translate: "", opacity: "" }); return undefined; }
    let frame = 0, was = "", lost = 0;
    const follow = () => {
      frame = requestAnimationFrame(follow); const spot = zoom.current?.placed(what), from = box.current?.offsetLeft || 0;
      // (His own ship can lie over the world itself: then the card stands as beside a land of it.)
      const by = what ? zoom.current?.placed() : null, near = spot && by && Math.hypot(spot.x - by.x, spot.y - by.y) > by.r ? by : null;
      // (A ship far from what the map shows is nowhere to stand beside: its card stood nowhere either. It has the right edge too, once the map isn't merely on its way to it.)
      if (spot || !what) lost = 0; else lost ||= performance.now();
      if (looks?.() || (lost && performance.now() - lost > 1200)) {
        const as = [window.innerWidth - right - sized(EDGE) - its.offsetWidth, sized(56)].map(Math.round), so = `road ${as.join()}`; if (so === was) return;
        was = so; styled(its, { opacity: "1", pointerEvents: "", maxHeight: "", translate: `${as[0]}px ${as[1]}px` }); styled(to, { opacity: "0" }); return;
      }
      // (On the way there it is out of sight: what it is about isn't in the picture yet.)
      if (!spot || spot.moving) { if (was !== "away") { was = "away"; styled(its, { opacity: "0", pointerEvents: "none" }); styled(to, { opacity: "0" }); } return; }
      const least = Math.max(sized(EDGE), head?.current?.offsetLeft || 0);
      const own = document.querySelector(".oh-along-own")?.getBoundingClientRect(), place = (low) => besideOf({ x: spot.x + from, y: spot.y, r: spot.r, ships: spot.ships && [spot.ships[0] + from, spot.ships[1], spot.ships[2] + from, spot.ships[3]], name: spot.name && [spot.name[0] + from, spot.name[1], spot.name[2] + from, spot.name[3]] }, { wide: its.offsetWidth, high: its.offsetHeight }, [least, sized(56), window.innerWidth - right - sized(EDGE), low], { gap: sized(GAP), above: sized(ABOVE), world: near && !near.moving ? { ...near, x: near.x + from } : null });
      // (Never over the second bar at the bottom, with his own pages: the card ends above it, and what doesn't fit is scrolled to.)
      let put = place(window.innerHeight - sized(64)); const over = own?.width > 0 && put.left < own.right && put.left + its.offsetWidth > own.left, low = over ? own.top - sized(8) : 0; if (over) put = place(low);
      const now = [put.left, put.top, put.line.x, put.line.y, low].map(Math.round).join();
      if (now === was) return; was = now; styled(its, { opacity: "1", pointerEvents: "", maxHeight: over ? `${Math.round(low - sized(56))}px` : "", translate: `${Math.round(put.left)}px ${Math.round(put.top)}px` });
      const long = Math.abs(put.line.long), seen = long > 3 && put.line.y > put.top + 6 && put.line.y < put.top + its.offsetHeight - 6; styled(to, { opacity: "1", width: `${Math.round(long)}px`, visibility: seen ? "" : "hidden", translate: `${Math.round(Math.min(put.line.x, put.line.x + put.line.long))}px ${Math.round(put.line.y)}px` });
    };
    follow(); return () => { cancelAnimationFrame(frame); styled(its, { translate: "", opacity: "", pointerEvents: "", maxHeight: "" }); };
  }, [card, line, zoom, box, head, on, what, right, looks]);
}
