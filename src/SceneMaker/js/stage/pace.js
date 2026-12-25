// How finely it is drawn while something moves, coarsest first; once all is still one picture is drawn as finely as this screen can show (`rest`).
export const STEPS = Object.freeze([{ dpr: .8, shadow: 1024, rim: false }, { dpr: 1, shadow: 1024, rim: false }, { dpr: 1.25, shadow: 2048, rim: true }, { dpr: 1.5, shadow: 2048, rim: true }, { dpr: 2, shadow: 2048, rim: true }].map(Object.freeze));
export const NAMED = { low: 0, medium: 1, high: 3 };
// Which step comes next, from how long the pictures take (ms) beside how often one is wanted (`every`): down when they are late, up again when there is time to spare. A step that was tried and proved
// too much is not tried again for a while, each time longer, so that it settles. Pure.
export const createPace = (most, first = most) => {
  let step = first, slow = 0, quick = 0, wait = 90, bad = most + 1;
  return { get step() { return step; }, set step(n) { step = Math.max(0, Math.min(most, Math.round(n))); slow = quick = 0; },
    took(ms, every = 1000 / 60) { if (!(ms > 2 && ms < 400)) return false; if (ms > every * 1.62) { slow += ms > every * 3.5 ? 3 : 1; quick = 0; } else { slow = Math.max(0, slow - .25); if (ms < every * 1.18) quick += 1; }
      if (slow > 14 && step > 0) { bad = step; wait = Math.min(1800, wait * 2); step -= 1; slow = quick = 0; return true; }
      if (step >= bad && quick > 100) { bad = step + 1; wait = Math.max(90, wait / 4); }   // (it holds now)
      if (step < most && quick > (step + 1 >= bad ? wait : 60)) { step += 1; slow = quick = 0; return true; } return false; } };
};
