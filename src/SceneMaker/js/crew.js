// Everybody in the scene. Two by two, as that is how the movement works: a pair (him and her) has its own movement, extras and body parts. The first
// pair is the two that every scene begins with; each person added after them is a pair whose other half is away, or stands for somebody of another
// pair, so that they can hold, hug and dance with whoever they like. The page always works on the pair in front (`on`): `people`, `mover`, `extras`
// and `pieces` here are that pair's, whichever it is.
import { createMover } from "./move/move.js"; import { createExtras, joinExtras } from "./parts/parts.js"; import { createPieces } from "./parts/pieces.js";
const WHO = ["him", "her"];
/** The first two, made one after the other, so that the page can go on between them: createCrew has them as `first`. */
// (`as`: { him, her }, each { shape, look }, where it is known already who will be seen: nobody is dressed twice then.)
export const firstTwo = async (cast, as = null) => { const first = {}; for (const w of WHO) { first[w] = cast.create(w, as?.[w] ?? undefined); await new Promise((done) => { setTimeout(done); }); } return first; };
export const createCrew = ({ cast, stage, insides = null, first = null }) => {
  const pairs = new Map(); let on = "1", inside = null;
  const key = (id, w) => (id === "1" ? w : `${id}:${w}`);
  const make = (id) => {
    const people = first ?? { him: cast.create("him"), her: cast.create("her") }; first = null; for (const w of WHO) { stage.setPerson(key(id, w), people[w]); people[w].root.visible = false; }
    const mover = createMover({ ground: stage.ground, places: () => stage.places }); for (const w of WHO) mover.attach(w, people[w]);
    const worn = (p) => createExtras(p, { skin: () => p.skinHex || "#c99b7d", hair: () => p.hairHex || "#4a3022" });
    return { id, people, mover, extras: { him: worn(people.him), her: worn(people.her) }, pieces: createPieces(people), worn: { him: "", her: "" }, posed: "", clip: null, seen: null };
  };
  const get = (id) => { if (!pairs.has(id)) pairs.set(id, make(id)); return pairs.get(id); }, now = () => get(on);
  const live = (part) => new Proxy({}, { get: (_, k) => { const o = now()[part], v = o?.[k]; return typeof v === "function" ? v.bind(o) : v; } });
  const end = (p) => { p.mover.dispose?.(); p.pieces.dispose(); for (const w of WHO) { p.extras[w].dispose(); p.seen?.[w]?.dispose(); stage.setPerson(key(p.id, w), null); p.people[w].dispose(); } };
  get("1");
  return {
    key, get, set woke(f) { cast.woke = f; }, get on() { return on; }, has: (id) => pairs.has(id), all: () => [...pairs.values()], turn(id) { get(id); on = id; },
    drop(id) { const p = pairs.get(id); if (!p || id === "1") return; if (on === id) on = "1"; pairs.delete(id); end(p); },
    get people() { return now().people; }, mover: live("mover"), pieces: live("pieces"), extras: { get him() { return now().extras.him; }, get her() { return now().extras.her; } },
    // Every frame, after the bones are set: what is loose on anybody. True while something still moves.
    loose(dt, playing, still = false) { let busy = false; const d = still ? 0 : dt; for (const p of pairs.values()) { if (!WHO.some((w) => p.people[w].root.visible)) continue; p.pieces.update(); joinExtras(p.extras.him, p.extras.her); for (const w of WHO) if (p.people[w].root.visible) { p.people[w].update?.(d); if (p.extras[w].update(d, playing)) busy = true; } } return busy; },
    // Through the skin: fetched the first time, then one for each of them.
    async look(base) { inside ||= insides(base).catch((e) => { inside = null; throw e; }); const lib = await inside; for (const p of pairs.values()) p.seen ||= Object.fromEntries(WHO.map((w) => [w, lib.attach(p.people[w], { kind: "human" })])); },
    dispose() { for (const p of [...pairs.values()]) end(p); pairs.clear(); },
  };
};
