/*! Open Historia — how many points the picture is drawn with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On a slow graphics card the picture is drawn with fewer points, until it goes smoothly. It gets them back once it does, and right away where fewer points don't make it any
// quicker: then it is the screen, or something else than the card, that is slow.
const TOP = 1.5, LEAST = 0.7, STEP = 0.8, LOOKS = 2, SLOW = 0.024, SMOOTH = 0.0175, CALM = 3, HELPS = 0.9, WORSE = 1.3, AGAIN = 60;

/** `dots`: how many points the screen has to each of the page's. `ratio` is how many are drawn; frame(dt), once for every picture, says whether that has just changed. */
export const createSharpness = (dots = 1) => {
  const most = Math.min(dots || 1, TOP), least = Math.min(most, LEAST);
  // `was`: how long a picture took before it was drawn with fewer; `vain`: the same, once fewer had been no help; `roof`: as sharp as it was once too slow at, for a while.
  let ratio = most, spent = 0, count = 0, calm = 0, was = 0, vain = 0, roof = Infinity, since = 0;
  const to = (next) => { const changes = next !== ratio; ratio = next; return changes; };
  return {
    get ratio() { return ratio; },
    frame(dt) {
      if (!(dt > 0 && dt < 0.5)) return false; spent += dt; count += 1; since += dt; if (since > AGAIN) roof = Infinity; if (spent <= LOOKS) return false;
      const each = spent / count; spent = 0; count = 0; calm = each < SMOOTH ? calm + 1 : 0;
      if (each > SLOW) {
        if (vain && each < vain * WORSE) return false; vain = 0;
        if (ratio > least) { was ||= each; roof = ratio; since = 0; return to(Math.max(least, ratio * STEP)); }
        if (was && each > was * HELPS) { vain = each; was = 0; roof = Infinity; return to(most); }
        return false;
      }
      if (calm < CALM || ratio >= most) return false; const next = Math.min(most, ratio / STEP); if (next >= roof) return false; calm = 0; was = 0; return to(next);
    },
  };
};
