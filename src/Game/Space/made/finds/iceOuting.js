/*! Open Historia — what there is to do on an ice planet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. On every planet the danger is also the key (docs/integration/worlds/finds.md). Here it is the geysers: the one under the great ice bursts it open from below, so that one can jump in after it, and the ice grows over again. It is also the way out: whoever stands where it comes up
// is thrown out. When they blow is the planet's own matter (runtime/space/age/geysers.js): they don't ask whether he is there.
const TOUCH = { recorder: 3, bones: 7, lamp: 2.7 };
/** How long the ice is thin again before it bears, in hours. */
export const HEALS = 0.06;
/** `geysers`: geysersOn's. How the ice over the hole is at the hour `t`: { open, whole: 0 to 1, as it grows over again }. */
export const iceAt = (geysers, t) => { const { ended } = geysers.at(0, t), left = geysers.heals - ended; return { open: left > 0, whole: left > 0 ? 0 : Math.min(1, -left / HEALS) }; };
/** `places`: iceLay.js's; `had`: { found, home } from before, or null. Gives what outing.js gives. `sky` of a moment: { open, blows, until }: how the ice and the geyser under it are; `him`: { x, y, z, driving, down: he is in the hole }. */
export const createIceOuting = (places, { had = null } = {}) => {
  const it = { found: [...(had?.found || [])], home: Boolean(had?.home) }, has = (id) => it.found.includes(id); let now = { open: false, blows: false, until: 9 }, down = false;
  const spots = () => [{ id: "recorder", kind: "recorder", ...places.recorder, there: !has("recorder") }, { id: "swimmer", kind: "bones", ...places.bones, there: !has("swimmer") }, { id: "lamp", kind: "lamp", ...places.hall, there: !has("lamp") }];
  const near = ({ x, y, z, driving }) => { if (driving) return null; let best = null, least = 1e9; for (const one of spots()) { const d = Math.hypot(one.x - x, one.z - z); if (one.there && Math.abs(one.y - y) < 4 && d < TOUCH[one.kind] && d < least) { least = d; best = one; } } return best; };
  return {
    it, has, step(him, sky) { now = sky; down = him.down; if (has("lamp") && him.driving && !down && !it.home) { it.home = true; return ["home"]; } return []; },
    offers(him) { const one = near(him); return one ? { ...one, can: true } : null; },
    use(him) { const one = near(him); if (!one) return []; it.found.push(one.id); return [one.id]; },
    /** What his scanner points to. */
    marks() { const all = spots().filter(({ there, kind }) => there && (down ? kind !== "recorder" : kind === "recorder")); if (down) all.push({ id: "mouth", kind: "mouth", ...places.mouths[0] }); else if (!has("lamp")) all.push({ id: "light", kind: "light", ...places.hole }); return all; },
    /** What to do next, by name: ice.js has the words. */
    aim() { if (it.home) return "done"; if (has("lamp")) return down ? (now.blows ? "blows" : "out") : "home"; if (down) return "down"; if (!has("recorder")) return "look"; return now.open ? "open" : "wait"; },
  };
};
