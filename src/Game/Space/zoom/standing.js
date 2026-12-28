/*! Open Historia — what stands on a ground of the map of space, told to its picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The ground he was on is kept while he is elsewhere. It is told what stands on it only while he is over that very place (`over`: { place, spot }): told over
// another world, it was drawn with that world's seas and grass, and without his base. It is `late` then, and put right when he comes back. Pure.
// `ask`: what stands there now, `was`: what it was told last, `all`: told even if it is the same. Gives what it has been told by then.
export const toldTo = (ground, over, ask, was, all = false) => {
  if (!ground) return was; if (ground.place !== over.place || ground.spot !== over.spot) { ground.late = true; return was; }
  const now = ask(); if (!all && !ground.late && JSON.stringify(now) === JSON.stringify(was)) return was; ground.late = false; ground.own.show(now); return now;
};
