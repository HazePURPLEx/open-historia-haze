/*! Open Historia — steps that leave a slow computer room © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `step` every `ms`, but never straight after a step the computer was slow to draw. A plain interval on such a computer
// is overdue the moment the map has been drawn, so one step followed the other with nothing between, and what React had
// still to put up (the war room, opened for the first time) was begun anew at each and never came.
// A step that comes late waits one turn more, once: whatever else keeps the computer busy, things go on moving.
export const restedSteps = (step, ms, { now = () => performance.now(), later = setTimeout, drop = clearTimeout } = {}) => {
  let due = 0, waited = false, timer = null;
  const wait = () => { due = now() + ms; timer = later(come, ms); };
  const come = () => {
    waited = !waited && now() - due > ms / 2;
    if (!waited) step();
    wait();
  };
  wait();
  return () => drop(timer);
};
