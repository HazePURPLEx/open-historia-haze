// THE MOVEMENT. How two people are posed, held together and brought to life. No page and no three.js in here: it only needs bones to write to.
//
// ── What a pose holds ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// { time,            seconds it takes to get to the NEXT pose (the last one's is the way back to the first)
//   hold,            seconds it stays in this one first
//   ease,            "smooth" (flows through, the usual) | "soft" (comes to rest) | "quick" (starts fast, lands softly)
//   both: { x, z, yaw },   where the couple stands in the room and which way: everything below is measured from here, so turning or moving
//                          this moves the two of them together
//   him: PERSON, her: PERSON,
//   links: [LINK],         who holds what of whom, while this pose lasts
//   act: null | ACT }      something they go on doing for as long as the pose is held: dancing, talking, swaying
//
// PERSON: metres and degrees. L and R are the person's own.
//   hips  { x, z, up, yaw, lean, tilt, roll }   up: 1 stands tall, 0 rests on whatever is under them (sofa, bed, floor); lean -90 lies on the
//                                               back; roll 90 then lies on a side
//   chest { turn, lean, side }                  against the hips
//   head  { turn, nod, tilt, look }             look: a key of LOOKS; turn and nod are then added to it
//   handL, handR { out, up, fwd, elbow, turn, bend, side, shape }   out/up/fwd: from the shoulder, in arm lengths, as the chest faces;
//                                               shape: a key of FINGERS
//   footL, footR { x, z, up, turn, lift, knee }  up: metres off what's beneath; lift: + heel up, - toes up; knee: + out, - in
//   face  { key, much }                         a key of FACES, 0..1
//
// LINK: { key, who, part, side, at: [along, round], give, style, strength }
//   key: of LINKS. who: whoever does it; the other one is who it's done to (or themselves, where LINKS says `own`).
//   part: "handL" | "handR" where LINKS says `hands`. side: "L" | "R" of whoever is touched, where LINKS says `sides`; left out, the nearer.
//   at: how far from the usual spot, -1..1 each way. give: 0 the other comes to `who`, 1 `who` goes to the other, 0.5 both.
//   style, strength: for a kiss ("peck" | "slow" | "deep", 0..1); style for holding hands too.
// ACT:  { key: "dance" | "talk" | "sway", …options }: see ACTS.
// ANIMATION: { v: 1, name, words, what, place, poses: [pose…], life: 0 stiff .. 1 loose, loop: true unless he says false, … }
//
// ── How the page uses it ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
// const mover = createMover({ ground, places }); mover.attach("him", person); mover.attach("her", person);
//   (places may be the list or a function giving it: it is asked afresh each time, as furniture moves.)
//
// Making a pose. The mover keeps its own copy of the pose being worked on; every call here changes that copy and shows it at once. They all
// give back the same thing, SHOWN = { pose, parts: { him: { [part]: [x,y,z] }, her: … }, links: [{ ok, at }], offer }: `pose` is a clean copy
// to keep in the row of poses (and for undo), `parts` is for the dots, links[i].ok is false if that link can't reach.
//   mover.pose(pose)            show this one, and work on it
//   mover.current()             a copy of it at any time
//   mover.grab(who, part)       take hold of a part of PARTS ("body": the whole person over the floor; who "both": the couple)
//   mover.drag([x,y,z])         put it there, in the world. The rest of the body follows, whoever is linked comes along. (pose left out of SHOWN)
//   mover.turn(deg, axis, who, part)   turn it by so much; axis: one of PARTS[].turns. who and part may be left out while something is held
//   mover.release()             let go. If a hand was dropped on somebody, `offer` is a LINK he may want: mover.link(offer.key, offer.who, offer)
//   mover.get(who, part, key) / mover.set(who, part, key, value)      single numbers, for sliders: PARTS[].sliders. Also head look, face key…
//   mover.link(key, who, { part, side, style, … })     join them; they come together as far as it takes. `why` says it in words if it can't
//   mover.unlink(index) / mover.changeLink(index, { … })
//   mover.canLink(key, who, { part }) → { ok, why }    whether they could from where they are now
//   mover.together({ gap, facing, swap, mirror, move: [dx,dz], turn, lead })     the two of them: gap = metres between them (between their
//                               middles), facing = "each" | "same" | "away" | "side", lead = "him" | "her": who stays put
//   mover.ready(key, who)       drop a ready part-pose (READY) on one person
//   mover.place(who, spot)      sat or laid on a spot of `places`; who may be "both"
//   mover.act(key | null, { …options })    what they go on doing in this pose; a dance also puts them in its hold (holding, near, between)
//   mover.reset(who, part)      that part back to relaxed
//
// Playing.
//   const clip = mover.compile(animation)       → { length, loop, starts: [when each pose begins], sample(t), poseAt(t), at(t) → { index, along } }
//   clip.sample(t)              both people as they are at t seconds. Any t, in any order; past the end it goes round if it loops → SHOWN-like parts
//   mover.blend(from, animation, seconds)       → a clip that flows out of a pose, or out of { clip, t }, into the animation. Given an animation (not a
//                               clip) it starts at once and works the new one out a few milliseconds a picture while they carry on
//   mover.absent(who, how)      true: that one isn't there at all, and does nothing to the other; "as": they stand where somebody else is, to be held
//                               and kept clear of, but never pull, push or move themselves; false: there
//   mover.around                for what they wear that is loose: .wing(who 0|1, side 1|-1, reach, drop, root) → { back, lift } in degrees,
//                               .tail(who) → degrees about their upright, .push(who, {x,y,z}, r) moves a point out of bodies and floor
//   mover.play(animation)       the same without anything before it. mover.warm(ms) → true when done: call it a few times while something loads,
//                               as code is slow the first time it runs
//   mover.fit(move of glb.js, "him"|"her") → { clip, seconds, cut }   a move of his own from a file, on that body      mover.own(pose, who, { name, clip }, taken) → the pose in
//     which they do it, { …, act: { key: "own", who, name, clip } }, standing where there is room (own.js)
//   mover.toPoses(animation, i) → a new animation in which what pose i goes on doing (a dance, a talk) has become ordinary poses, one a beat
//   mover.pace(from, to) → seconds it would take, unhurried, to get from one pose to another: a good `time` until he changes it himself
//   mover.start(key, { place }) → a starting animation for the two as they are and the furniture as it stands
//   mover.play(clip, { from, speed, onEnd }) / mover.stop() / mover.playing / mover.time
//   mover.update(dt)            call every frame → true if anything moved, false when there is nothing to draw
//   mover.dispose()
export { ACTS, FACES, FINGERS, LINKS, LOOKS, PARTS, READY } from "./lists.js";
export { blankPose, blankAnimation, copyPose, mend, mendAnimation } from "./pose.js";
export { STARTS } from "./starts.js"; // [{ key, label, what, words, place, spot, make() -> animation }]: Talk, Hug, Dance, Kiss, and Start fresh
export { createMover } from "./mover.js";
