// Opens the maker on this page. (His game calls openMaker itself, without `ask`: there nobody is made by an AI.)
import { openMaker } from "./main.js"; import { askFor, readPerson } from "./page/describe.js";

// Asks Claude, where the page can: one request each time it is called, words only.
const ask = async ({ system, user, signal }) => {
  const sample = await globalThis.claude?.use?.("sample"); if (!sample) throw new Error("Claude can't be asked from here.");
  const { text } = await sample(`${system}\n\n${user}`, { signal, cache: false }); return text;
};
const inClaude = async () => { try { return Boolean(await Promise.race([globalThis.claude?.use?.("sample"), new Promise((r) => setTimeout(r, 4000))])); } catch { return false; } };
// What the page can reach: Claude's own things where they are, and the browser's own way of giving him a file where they aren't.
const link = { save: async ({ filename, data }) => { const url = URL.createObjectURL(new Blob([data], { type: "application/json" })), a = document.createElement("a"); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 30000); } };
const reach = async (name = "db") => { const got = await Promise.resolve(globalThis.claude?.use?.(name)).catch(() => null); return got || (name === "downloads" ? link : null); };
const root = document.getElementById("maker"), canAsk = inClaude(), wanted = new URLSearchParams(location.search);
const maker = await openMaker(root, { ask: (await canAsk) ? { send: ask, askFor, readPerson } : null, reach, quality: wanted.get("quality") || "auto" });
if (wanted.has("try")) globalThis.makerForTests = maker;
