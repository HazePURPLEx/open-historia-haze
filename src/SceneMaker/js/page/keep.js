// The lists of what he has saved: scenes and people. With the page itself where it has a place for them (so they are there on any of his
// devices), otherwise in this browser. `sound` turns whatever was read into something usable, or null: a broken one is left out, never fatal.
import { line, thing } from "./scene.js";
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); return "yes"; } catch (e) { return /quota|full/i.test(`${e?.name} ${e?.message}`) ? "full" : "refused"; } };
export const note = { read, write, drop(key) { try { localStorage.removeItem(key); } catch { /* nothing there */ } } };
export const newId = (letter) => `${letter}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

// `reach`: () => Promise<db or null>, the page's own store.
export const createKeep = ({ where, key, sound, reach = async () => null, changed = () => {} }) => {
  const entry = (v, what) => { const o = thing(v); if (!o) return null; let made = null; try { made = sound(what); } catch { return null; } return made && { name: line(o.name, 60) || "No name", at: Number(o.at) || 0, what: made, ...(typeof o.picture === "string" && o.picture.startsWith("data:image/") ? { picture: o.picture } : {}), ...(o.here ? { here: true } : {}) }; };
  let all = {}, db = null, over = false, stop = null, broken = 0; const inside = thing(read(key)) || {}; for (const [id, v] of Object.entries(inside)) { const e = entry(v, v?.what); if (e) all[id] = e; else broken += 1; }
  const send = (id, v) => db.doc(`${where}/${id}`).set({ name: v.name, at: v.at, picture: v.picture || "", what: JSON.stringify(v.what) });
  const ready = (async () => {
    try { db = await reach(); } catch { db = null; } if (!db || over) return;
    try {
      stop = db.collection(where).onSnapshot((snap) => {
        if (over || snap.metadata?.fromCache) return; const there = {}; broken = 0;
        for (const d of snap.docs) { try { const v = d.data(), e = entry(v, JSON.parse(v.what)); if (e) there[d.id] = e; else broken += 1; } catch { broken += 1; } }
        // Kept only here so far, because the page couldn't be reached then: sent now.
        for (const [id, v] of Object.entries(all)) if (v.here && !there[id]) { there[id] = v; send(id, v).then(() => { delete v.here; write(key, all); }, () => {}); }
        all = there; write(key, all); changed();
      }, () => { db = null; });
    } catch { db = null; }
  })();
  return {
    list: () => Object.entries(all).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.at - a.at), get: (id) => (all[id] ? { id, ...all[id] } : null), get broken() { return broken; },
    // Says how it went: "" when it is kept, otherwise why it isn't, in his words.
    async save(id, { name, picture }, what) {
      const was = all[id], v = { name, at: Date.now(), what, ...(picture ? { picture } : {}), here: true }; all[id] = v; const local = write(key, all);
      await Promise.race([ready, new Promise((r) => setTimeout(r, 4000))]);
      if (db) try { await send(id, v); delete v.here; write(key, all); changed(); return ""; } catch { /* kept here instead */ }
      if (local === "yes") { changed(); return ""; }
      if (was) all[id] = was; else delete all[id]; write(key, all); changed();
      return local === "full" ? "There's no room left in this browser. Delete something, or save this as a file." : "This browser won't keep anything (a private window, perhaps). Save it as a file instead.";
    },
    // Gone, and handed back so that it can be brought back.
    async remove(id) { const was = all[id]; delete all[id]; write(key, all); changed(); if (db) try { await db.doc(`${where}/${id}`).delete(); } catch { /* gone from here at least */ } return was || null; },
    dispose() { over = true; try { stop?.(); } catch { /* already gone */ } },
  };
};

// A file of his own. In the published page the page gives it to him; anywhere else the browser does.
export const giveFile = async (name, text, claude) => {
  const filename = `${name.replace(/[^\p{L}\p{N} _-]+/gu, "").trim().slice(0, 50) || "Scene"}.json`;
  try { const d = await claude?.("downloads"); if (d) { await d.save({ filename, data: text }); return true; } } catch { return false; }
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" })), a = document.createElement("a"); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 30000); return true;
};
// His own picture for a card: made small, whatever he picks.
export const smallPicture = async (file, long = 512) => { const url = URL.createObjectURL(file); try { const img = new Image(); img.src = url; await img.decode(); const k = Math.min(1, long / Math.max(img.naturalWidth, img.naturalHeight, 1)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k)); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); let q = .82, out = c.toDataURL("image/webp", q); while (out.length > 9e4 && q > .4) out = c.toDataURL("image/webp", q -= .12); return out.startsWith("data:image/") ? out : ""; } finally { URL.revokeObjectURL(url); } };
