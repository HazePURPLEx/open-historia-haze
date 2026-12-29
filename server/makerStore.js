/*! Open Historia — what he makes in the scene maker, kept with his games © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One file for each scene and each person, under <data>/maker/scenes, people, parts, moves, photos, portraits (runtime/personPhotos.js) and races (runtime/ownRaces.js), so that every game of his has them, on every
// device that plays from this computer. { name, at, picture, what }, `what` the maker's own text (src/SceneMaker/js/page/keep.js), never read here.
import fs from "node:fs";
import path from "node:path";

export const MAKER_LISTS = Object.freeze(["scenes", "people", "parts", "moves", "photos", "portraits", "races"]);
export const MAKER_MOST = 500, MAKER_BYTES = 8_000_000;
const ID = /^[a-z0-9_-]{1,64}$/i;
const sound = (raw) => (raw && typeof raw === "object" && typeof raw.what === "string" ? { name: String(raw.name ?? "").slice(0, 80), at: Number(raw.at) || 0, picture: typeof raw.picture === "string" && raw.picture.startsWith("data:image/") ? raw.picture : "", what: raw.what } : null);

export const createMakerStore = (root) => {
  const folder = (list) => { if (!MAKER_LISTS.includes(list)) throw Object.assign(new Error("No such list."), { status: 404 }); return path.join(root, "maker", list); };
  const file = (list, id) => { const at = folder(list); if (!ID.test(String(id ?? ""))) throw Object.assign(new Error("Not a name this can be kept under."), { status: 400 }); return path.join(at, `${id}.json`); };
  const names = (list) => { try { return fs.readdirSync(folder(list)).filter((name) => name.endsWith(".json")); } catch (error) { if (error.status) throw error; return []; } };
  return {
    // (One that can't be read is left where it is and passed over.)
    all: (list) => names(list).flatMap((name) => { try { const one = sound(JSON.parse(fs.readFileSync(path.join(folder(list), name), "utf8"))); return one ? [{ id: name.slice(0, -5), ...one }] : []; } catch { return []; } }),
    keep(list, id, raw) {
      const at = file(list, id), one = sound(raw); if (!one) throw Object.assign(new Error("Nothing to keep."), { status: 400 });
      const text = JSON.stringify(one); if (text.length > MAKER_BYTES) throw Object.assign(new Error("That is too big to keep."), { status: 413 });
      if (!fs.existsSync(at) && names(list).length >= MAKER_MOST) throw Object.assign(new Error(`You have ${MAKER_MOST} already, the most there can be. Delete one first.`), { status: 409 });
      // (Written beside it and moved into place, so that a stop halfway never leaves half of one.)
      fs.mkdirSync(folder(list), { recursive: true }); fs.writeFileSync(`${at}.new`, text); fs.renameSync(`${at}.new`, at); return { id, ...one };
    },
    drop(list, id) { fs.rmSync(file(list, id), { force: true }); },
  };
};
