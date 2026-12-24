// THE PLAYER: shows a move he has made, without the maker. This is what his game uses while a scene is played.
//   const player = await openPlayer(element, { base, light, quality, still });
//   player.show({ place, furniture, people })   who they are and where; people: { him: { shape, look }, her: … }
//   player.play(move, { seconds })              flows out of whatever they are doing into it, and goes round until something else is asked
//   player.rest()                               they stay as they are, breathing
//   player.away(true | false)                   nobody in the picture: only the room, and the rain at the window
//   player.dispose()
// Nothing is drawn while the page is hidden, the element can't be seen, or nothing moves. `still`: for Reduce motion, the first picture of a move.
import { createMover, blankAnimation, mendAnimation } from "./move/move.js";
import { createExtras, joinExtras, mendAll } from "./parts/parts.js";
import { createPieces } from "./parts/pieces.js";
import { DEFAULT_LOOK, loadPeople } from "./people/people.js";
import { createStage } from "./stage/stage.js";

const weak = () => (globalThis.navigator?.deviceMemory || 8) < 4 || (globalThis.navigator?.hardwareConcurrency || 8) < 4;
export const openPlayer = async (root, { base = "assets/", light = weak(), quality = "auto", still = false, onProgress = null } = {}) => {
  const canvas = document.createElement("canvas"); Object.assign(canvas.style, { width: "100%", height: "100%", display: "block" }); root.append(canvas);
  let gone = false, stage = null, cast = null, mover = null, raf = 0, last = 0, seen = true, gap = 0, extras = null, pieces = null, away = false, doing = null, framed = "";
  const dispose = () => { gone = true; cancelAnimationFrame(raf); eye?.disconnect(); document.removeEventListener("visibilitychange", wake); mover?.dispose(); pieces?.dispose(); extras?.him.dispose(); extras?.her.dispose(); cast?.dispose(); stage?.dispose(); canvas.remove(); };
  const wake = () => { if (!gone && !raf && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
  const eye = globalThis.IntersectionObserver ? new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }) : null;
  const people = {}, loose = (dt) => { let on = false; joinExtras(extras.him, extras.her); for (const w of ["him", "her"]) { people[w].update(dt); on = extras[w].update(dt, Boolean(doing)) || on; } pieces.update(); return on; };
  // At most sixty pictures a second, thirty where the machine is slow: two in a row later than that halve it.
  const tick = (ms) => {
    raf = 0; if (gone || !seen || document.hidden) return; const dt = last ? Math.min(.05, (ms - last) / 1000) : 1 / 60; if (gap && last && ms - last < gap - 4) { raf = requestAnimationFrame(tick); return; } last = ms;
    const moved = !away && mover.update(dt), swung = !away && loose(dt); stage.setLively(moved || away); const eased = stage.render(dt); if (stage.level === "low") gap = 33; if (moved || swung || eased || (away && !still)) raf = requestAnimationFrame(tick);
  };
  try {
    [stage, cast] = await Promise.all([createStage(canvas, { base, quality }), loadPeople({ light, base, onProgress })]); if (gone) { stage.dispose(); cast.dispose(); return null; }
    for (const w of ["him", "her"]) { people[w] = cast.create(w); stage.setPerson(w, people[w]); }
    extras = Object.fromEntries(["him", "her"].map((w) => [w, createExtras(people[w], { skin: () => people[w].skinHex || "#c99b7d", hair: () => people[w].hairHex || "#4a3022" })])); pieces = createPieces(people); mover = createMover({ ground: stage.ground, places: () => stage.places }); for (const w of ["him", "her"]) mover.attach(w, people[w]);
  } catch (e) { dispose(); throw e; }
  // The first go at a move is the slow one: got over with now, a little at a time, before anything is asked for.
  await new Promise((yes) => { const on = () => { if (gone || !mover.warm || mover.warm(4)) yes(); else setTimeout(on, 0); }; on(); }); if (gone) return null;
  document.addEventListener("visibilitychange", wake); eye?.observe(root);
  const frame = (soon) => { stage.fit(12, 5); if (soon) stage.snap(); wake(); };
  const api = {
    dispose, stage,
    async show({ place = "living", furniture = null, people: who = {} } = {}) {
      stage.setPlace(place); stage.furniture(Array.isArray(furniture) && furniture.length ? furniture : null);
      await Promise.all(["him", "her"].map(async (w) => { const one = who[w] || {}; if (one.shape) people[w].setShape(one.shape); await people[w].setLook(one.look && Object.keys(one.look).length ? one.look : DEFAULT_LOOK[w]); extras[w].set(mendAll(one.look?.extras)); })); for (const w of ["him", "her"]) pieces.set(w, who[w]?.look?.pieces); if (gone) return; if (!doing) { mover.pose(blankAnimation().poses[0]); loose(0); } if (framed !== place) { framed = place; frame(true); } wake();
    },
    async play(move, { seconds = .9 } = {}) {
      const next = mendAnimation(move); if (move?.people || move?.place) await api.show({ place: next.place || move.place, furniture: move.furniture, people: move.people }); if (gone) return; api.away(false);
      if (still) { mover.stop?.(); mover.pose(next.poses[0]); doing = null; loose(0); frame(true); return; }
      doing = doing ? mover.blend({ clip: doing, t: mover.time }, next, seconds) : next; doing = mover.play(doing, {}) || doing; frame(false);
    },
    rest() { doing = null; mover.stop?.(); wake(); },
    away(on) { if (away === Boolean(on)) return; away = Boolean(on); for (const w of ["him", "her"]) people[w].root.visible = !away; if (away) stage.lookAt([.2, 1.45, -2.2], 3.4, 8, 2); else frame(false); wake(); },
  };
  return api;
};
