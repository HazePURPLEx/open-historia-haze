// A stand-in until runtime/sceneNight.js is here.
import { normalizeScene } from "../../../runtime/scene.js";
export const nightOf = (world, scene) => {
  if (world?.sampleNight) return world.sampleNight;
  const s = normalizeScene(scene), last = s?.beats.at(-1); if (!s) return null;
  return { step: s.beats.length < 2 ? "mood" : (last.him ?? 0) >= 100 ? "peak" : s.beats.length < 3 ? "close" : "together", him: { at: last?.him ?? 0, finishes: 0 }, women: s.with.map((name) => ({ name, at: last?.women.find((w) => w.name === name)?.pct ?? 0, finishes: 0 })) };
};
