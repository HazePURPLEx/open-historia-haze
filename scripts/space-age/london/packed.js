/*! Open Historia — London: the people's files of the test page, some hundred in three © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// make-page.mjs puts what each place asks for first into one file, with packs.json saying what lies where (a file too long to be sent in one piece lies in several). Whoever fetches one of them gets it from there; everything else is fetched as ever.
const own = globalThis.fetch.bind(globalThis), root = new URL("./", import.meta.url), TYPES = { webp: "image/webp", bin: "application/octet-stream" }, had = new Map();
const table = own(new URL("packs.json", root)).then((r) => (r.ok ? r.json() : {}), () => ({}));
const pack = (name) => { if (!had.has(name)) had.set(name, own(new URL(name, root)).then((r) => { if (!r.ok) throw new Error(`${name}: ${r.status}`); return r.arrayBuffer(); })); return had.get(name); };
globalThis.fetch = async (what, how) => {
  const at = new URL(typeof what === "string" ? what : what.url ?? what, globalThis.document?.baseURI ?? globalThis.location).href, one = at.startsWith(root.href) && (await table)[at.slice(root.href.length).split("?")[0]]; if (!one) return own(what, how);
  return new Response(new Blob(await Promise.all(one.map(async ([name, from, long]) => (await pack(name)).slice(from, from + long)))), { headers: { "content-type": TYPES[at.split(".").pop()] ?? "application/octet-stream" } });
};
