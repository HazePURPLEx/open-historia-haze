/*! Open Historia — reads what people are made of out of a few large files © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the test page only. A page online may have 256 files, and people alone are 251: build.mjs lays those of each head, of her, of him and the rest one behind the other, and packs.json says where each begins.
const real = window.fetch.bind(window), TYPES = { webp: "image/webp", bin: "application/octet-stream" }, held = new Map(); let index = null;
window.fetch = async (url, how) => {
  const name = typeof url === "string" && url.startsWith("assets/people/") ? url.slice(14) : ""; if (!name) return real(url, how);
  index ??= real("packs.json").then((res) => res.json()); const at = (await index)[name]; if (!at) return new Response("", { status: 404 }); const [pack, from, to] = at;
  if (!held.has(pack)) held.set(pack, real(`packs/${pack}.bin`).then((res) => { if (!res.ok) throw new Error(`${pack}: ${res.status}`); return res.blob(); })); return new Response((await held.get(pack)).slice(from, to, TYPES[name.split(".").pop()]));
};
