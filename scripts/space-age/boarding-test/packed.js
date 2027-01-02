/*! Open Historia — the trial page for boarding ships: many small files out of one © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only for the page that goes online, where a page may have so many files and no more (build.mjs `pack`): what is asked for by its own name is cut out of packed-0.bin and those after it.
const plain = self.fetch.bind(self), base = new URL("./", self.location.href).href, lots = new Map(); let listed = null;
const kept = (promise, lost) => { promise.catch(lost); return promise; }, list = () => (listed ||= kept(plain(`${base}packed.json`).then((answer) => answer.json()), () => { listed = null; }));
const lot = (n) => { if (!lots.has(n)) lots.set(n, kept(plain(`${base}packed-${n}.bin`).then((answer) => { if (!answer.ok) throw new Error(`packed-${n}.bin: ${answer.status}`); return answer.blob(); }), () => lots.delete(n))); return lots.get(n); };
self.fetch = async (what, how) => {
  const name = typeof what === "string" || what instanceof URL ? new URL(what, base).href : ""; if (!name.startsWith(base) || !/\.(bin|mp3)$/.test(name)) return plain(what, how); const row = (await list())[decodeURIComponent(name.slice(base.length))]; if (!row) return plain(what, how);
  const [at, long, n] = row; return new Response((await lot(n)).slice(at, at + long), { headers: { "content-type": name.endsWith("mp3") ? "audio/mpeg" : "application/octet-stream" } });
};
