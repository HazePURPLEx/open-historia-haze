// Opens the maker on this page. (His game calls openMaker itself, with his own AI as `ask`.)
import { openMaker } from "./main.js";

// Asks Claude, where the page can: one request each time it is called, words only.
const ask = async ({ system, user, signal }) => {
  const sample = await globalThis.claude?.use?.("sample"); if (!sample) throw new Error("Claude can't be asked from here.");
  const { text } = await sample(`${system}\n\n${user}`, { signal, cache: false }); return text;
};
const inClaude = async () => { try { return Boolean(await Promise.race([globalThis.claude?.use?.("sample"), new Promise((r) => setTimeout(r, 4000))])); } catch { return false; } };
const root = document.getElementById("maker"), canAsk = inClaude(), wanted = new URLSearchParams(location.search);
const maker = await openMaker(root, { ask: (await canAsk) ? ask : null, quality: wanted.get("quality") || "auto" });
if (wanted.has("try")) globalThis.makerForTests = maker;
