// THE PLAYER: shows a move he has made, without the maker. This is what his game uses while a scene is played.
//   const player = await openPlayer(element, { base, light, quality, still });
//   player.show({ place, furniture, people, covers })   who they are and where; people: { him: { shape, look }, her: … }, and `more`, as a move is saved with it;
//                                              `others`: [{ shape, look }], more women who are there too
//   player.play(move, { seconds })              flows out of whatever they are doing into it, and goes round until something else is asked
//   player.rest()                               they stay as they are, breathing
//   player.away(true | false)                   nobody in the picture: only the room, and the rain at the window
//   player.dispose()
//   `first`: the people of what will be shown first, where that is known: they are made as they are at once, instead of two others before them
// Nothing is drawn while the page is hidden, the element can't be seen, or nothing moves. `still`: for Reduce motion, the first picture of a move.
import { createCrew, firstTwo } from "./crew.js";
import { blankAnimation, mendAnimation } from "./move/move.js";
import { blankPose } from "./move/pose.js";
import { asKept, idsOf, joinedBy, moveOf, peopleOf, poseAlone, standIns } from "./page/others.js";
import { WHO, soundMove, soundScene } from "./page/scene.js";
import { mendAll } from "./parts/parts.js";
import { mendCovers, mendView } from "./stage/bed-covers.js";
import { DEFAULT_LOOK, loadPeople } from "./people/people.js"; import { headed } from "./people/newcomer.js";
import { createStage } from "./stage/stage.js"; import { roomHere } from "./stage/away.js"; import { createBedding } from "./stage/bedding.js";

// How long the most that is waited for till a place, and those in it, can be drawn (ms).
const READY = 20000, SETTLE = .3, SETTLED = 2.6, pause = () => new Promise((on) => setTimeout(on, 0));
const weak = () => (globalThis.navigator?.deviceMemory || 8) < 4 || (globalThis.navigator?.hardwareConcurrency || 8) < 4;
export const openPlayer = async (root, { base = "assets/", light = weak(), quality = "auto", still = false, onProgress = null, first: begins = null } = {}) => {
  const canvas = document.createElement("canvas"); Object.assign(canvas.style, { width: "100%", height: "100%", display: "block" }); root.append(canvas);
  let gone = false, stage = null, cast = null, crew = null, bedding = null, scene = null, raf = 0, last = 0, seen = true, gap = 0, away = false, doing = false, framed = "", asked = 0, newest = null, getting = 0, follow = null;
  const dispose = () => { gone = true; cancelAnimationFrame(raf); eye?.disconnect(); document.removeEventListener("visibilitychange", wake); bedding?.dispose(); crew?.dispose(); cast?.dispose(); stage?.dispose(); canvas.remove(); };
  const wake = () => { if (!gone && !raf && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
  const eye = globalThis.IntersectionObserver ? new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }) : null;
  const loose = (dt) => crew.loose(dt, Boolean(doing)), ids = () => (scene ? idsOf(scene) : ["1"]), pairs = () => ids().map((id) => crew.get(id));
  const seenNow = () => { const there = ids(); for (const c of crew.all()) for (const w of WHO) { const p = there.includes(c.id) && scene && peopleOf(scene, c.id)[w]; c.people[w].root.visible = Boolean(!away && p && !p.away && c.people[w].worn.under); } };
  // At most sixty pictures a second, thirty where the machine is slow: two in a row later than that halve it.
  const tick = (ms) => {
    raf = 0; if (gone || !seen || document.hidden || getting) return; const dt = last ? Math.min(.05, (ms - last) / 1000) : 1 / 60; if (gap && last && ms - last < gap - 4) { raf = requestAnimationFrame(tick); return; } last = ms;
    let moved = false; if (!away) for (const c of pairs()) moved = c.mover.update(dt) || moved; if (moved) keepUp(dt); const swung = !away && loose(dt); bedding.set(away ? null : scene?.covers || null); const cloth = !away && bedding.tick(dt); stage.setLively(moved || away); const eased = stage.render(dt); stage.every = gap = stage.level === "low" ? 33 : 0; if (moved || swung || cloth || eased || (away && !still)) raf = requestAnimationFrame(tick); else stage.rest();
  };
  try {
    [stage, cast] = await Promise.all([createStage(canvas, { base, quality }), loadPeople({ light, base, onProgress })]); if (gone) { stage.dispose(); cast.dispose(); return null; }
    const as = Object.fromEntries(WHO.flatMap((w) => { const one = begins?.[w]; if (!one || one.away || !Object.keys(one.look || {}).length) return []; const { shape, look } = headed(w, one, one.npc || one.name); return [[w, { shape, look }]]; })), first = await firstTwo(cast, as); if (gone) { for (const w of WHO) first[w].dispose(); stage.dispose(); cast.dispose(); return null; } crew = createCrew({ cast, stage, first }); bedding = createBedding({ stage, base, people: () => pairs().flatMap((c) => WHO.map((w) => c.people[w]).filter((p) => p.root.visible)) });
  } catch (e) { dispose(); throw e; }
  // The first go at a move is the slow one: got over with now, a little at a time, before anything is asked for.
  await new Promise((yes) => { const on = () => { if (gone || crew.get("1").mover.warm?.(4) !== false) yes(); else setTimeout(on, 0); }; on(); }); if (gone) return null;
  document.addEventListener("visibilitychange", wake); eye?.observe(root);
  const frame = (soon) => { const at = !away && (scene?.view || (scene?.covers && bedding.view())); if (at) stage.lookAt(...at); else stage.compose(soon ? { turn: "anew" } : undefined); follow = at || away ? null : { t: 0, next: SETTLE }; if (soon) stage.snap(); wake(); };
  // Where they go, the camera goes, without haste: from wherever is best while they get up, sit down or come to each other, and from then on from that side.
  const keepUp = (dt) => { if (!follow || still) return; follow.t += dt; if (follow.t < follow.next) return; follow.next += SETTLE; stage.compose({ turn: follow.t < SETTLED, soft: follow.t < SETTLED ? 3 : 1.2 }); };
  // Nobody is seen before the covers are over them.
  const lay = () => { bedding.set(away ? null : scene?.covers || null); if (scene?.covers && !away) bedding.now(); };
  // Whoever is to be seen, dressed: only what is another than it was. Whoever nobody sees yet is made at once as they will be, a little at a time.
  const dress = async (c, w, one) => {
    const him = c.people[w], look = one.look && Object.keys(one.look).length ? one.look : DEFAULT_LOOK[w], [a, b] = [JSON.stringify(one.shape ?? null), JSON.stringify(look)], [sa, sb] = c.worn[w] || [], same = b === sb && !him.coming(look); c.worn[w] = [a, b]; if (sb === undefined) him.root.visible = false;   // (what everybody is made with may have come in by now)
   
    if (same && a === sa) await him.settled; else if (!same && !him.root.visible) await him.setLook(look, false, true, one.shape ?? null); else { if (one.shape && a !== sa) him.setShape(one.shape); await (same ? him.settled : him.setLook(look)); }
    await c.extras[w].set(mendAll(one.look?.extras)); c.pieces.set(w, one.look?.pieces); c.mover.absent?.(w, one.away ? (one.as ? "as" : true) : false); return !same;
  };
  // Nobody is drawn, nor any place, before what draws them is ready: made in the middle of a picture, it would hold everything up. (`over`: they are gone, or something else is shown by now.)
  const shows = async ({ place: kept = "living", stay = false, furniture = null, people = {}, more = null, on = "1", moves = null, others = null, covers = null, view = null }, over) => {
    const place = stay ? kept : roomHere(kept), instead = async () => { if (!gone) await newest; return false; };   // (a home or a bar is the one of where he is, unless he picked just that one)
    await stage.goTo(place, READY); if (over()) return instead(); stage.furniture(Array.isArray(furniture) && furniture.length ? furniture : null);
    scene = standIns(joinedBy(asKept(soundScene({ place, ...(stay ? { stay } : {}), people, covers, view, ...(more ? { more, on } : {}), moves: moves || [{ poses: blankAnimation().poses }] })), others, blankPose(), (x, z) => stage.free(x, z), stage.spots)); crew.turn("1"); for (const c of crew.all()) if (!ids().includes(c.id)) crew.drop(c.id);
    const anew = await Promise.all(ids().flatMap((id) => WHO.map((w) => { const there = peopleOf(scene, id)[w]; return dress(crew.get(id), w, there.away ? there : headed(w, there, there.npc || there.name)); }))); if (over()) return instead();
    if (!doing) { const [p] = scene.moves[0].poses; for (const c of pairs()) { c.mover.pose(poseAlone(p, c.id, scene)); await pause(); if (over()) return instead(); } loose(0); } seenNow(); lay(); if (framed !== place) { framed = place; frame(true); } else if (scene.covers || scene.view) frame(false);
    if (anew.includes(true)) { await pause(); await stage.readied(READY); if (over()) return instead(); } return true;
  };
  const api = {
    dispose, stage,
    /** Gives false where something else was shown meanwhile: then that is there by now. */
    show(what = {}) { const mine = asked += 1, first = !scene || getting > 0; if (first) getting += 1; return newest = shows(what, () => gone || mine !== asked).finally(() => { if (first) getting -= 1; wake(); }); },
    async play(move, { seconds = .9 } = {}) {
      if (!move?.people && scene && move?.place) { const mine = asked; await stage.goTo(move.stay ? move.place : roomHere(move.place), READY); if (gone || mine !== asked) return; stage.furniture(move.furniture?.length ? move.furniture : null); scene.covers = mendCovers(move.covers); scene.view = mendView(move.view); } else if (move?.people || !scene) { if (await api.show({ place: move.place, stay: move.stay, furniture: move.furniture, people: move.people, covers: move.covers, view: move.view, more: move.more, on: move.on, moves: [move], others: move.others }) === false) return; } if (gone) return; api.away(false);
      const m = move?.people && Array.isArray(move.others) ? scene.moves[0] : soundMove(move); if (!m) return; scene.moves = [m]; standIns(scene); const start = !doing, mine = (id) => (id === "1" || m.poses.every((q) => q.more?.[id]) ? mendAnimation(moveOf(scene, 0, id)) : null);   // (whoever a move says nothing of stays as they are)
      // (Seen from where the move says, first: whoever looks at the camera looks to where it is.)
      if (still && scene.view) { frame(true); stage.render(0); }
      if (still) { for (const c of pairs()) { const a = mine(c.id); c.mover.stop?.(); if (a) c.mover.pose(a.poses[0]); } doing = false; loose(0); lay(); frame(true); return; }
      for (const c of pairs()) { let to = mine(c.id); if (!to) { c.mover.stop?.(); c.clip = null; continue; } if (!start && c.clip) to = c.mover.blend({ clip: c.clip, t: c.mover.time }, to, seconds); c.clip = c.mover.play(to, {}) || to; } if (start) { loose(0); lay(); } doing = true; frame(false);
    },
    rest() { doing = false; for (const c of pairs()) c.mover.stop?.(); wake(); },
    away(on) { if (away === Boolean(on)) return; away = Boolean(on); seenNow(); if (away) stage.lookAt([.2, 1.45, -2.2], 3.4, 8, 2); else frame(false); wake(); },
  };
  return api;
};
