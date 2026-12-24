// Lists of things he has saved: his animations, and his people. They live with the page itself, so they are there on any of his devices; if
// that can't be reached, in this browser. `where` is the list's name on the page, `key` its name in the browser, `field` what is kept.
let base = null; const reach = () => (base ||= (async () => { try { return (await window.claude?.use?.("db")) || null; } catch { return null; } })());
export const createKeep = ({ where, key, field }, changed) => {
  const read = () => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } }, write = (all) => { try { localStorage.setItem(key, JSON.stringify(all)); return true; } catch { return false; } };
  let all = read(), db = null; const ready = (async () => { db = await reach(); if (!db) return; try { db.collection(where).onSnapshot((snap) => { if (snap.metadata?.fromCache) return; const there = {}; for (const d of snap.docs) { const v = d.data(); try { there[d.id] = { name: String(v.name), at: Number(v.at) || 0, [field]: JSON.parse(v[field]) }; } catch { /* not one of ours */ } } for (const id in all) if (!there[id] && all[id].here) there[id] = all[id]; all = there; write(all); changed(); }, () => { db = null; }); } catch { db = null; } })();
  return {
    list: () => Object.entries(all).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.at - a.at),
    // Says where it went: "page", "browser", or nothing if it couldn't be kept at all.
    async save(id, name, what) { const v = { name, at: Date.now(), [field]: what, here: true }; all[id] = v; const local = write(all); changed(); await Promise.race([ready, new Promise((r) => setTimeout(r, 4000))]); if (db) try { await db.doc(`${where}/${id}`).set({ name, at: v.at, [field]: JSON.stringify(what) }); delete v.here; write(all); return "page"; } catch { /* kept here instead */ } return local ? "browser" : ""; },
    async remove(id) { delete all[id]; write(all); changed(); if (db) try { await db.doc(`${where}/${id}`).delete(); } catch { /* gone from here at least */ } },
  };
};
export const newId = (letter) => `${letter}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
