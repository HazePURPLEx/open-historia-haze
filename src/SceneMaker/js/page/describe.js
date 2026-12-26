// Somebody from a description in words: what to ask an AI, and how to read what it says. Pure. The asking itself is done by whoever opens the
// maker (in his game, by the game's own AI). Only words go out, and only choices that exist come back. (Choices marked `late` in names.js are not told, so what is asked is no longer for them.)
// (A label is only sent where the key doesn't say it already: "bob" needs no "Sleek bob". It keeps the request as short as it was with half the choices.)
const list = (rows) => (Array.isArray(rows) ? rows : []).filter((r) => r && r.key !== undefined && !r.late && !r.unsaid).map((r) => (!r.label || String(r.label).toLowerCase().replace(/[^a-z]/g, "").includes(String(r.key).toLowerCase()) || r.key === "none" ? r.key : `${r.key} (${r.label})`)).join(", ");
const ENDS = { height: ["shortest", "tallest"], weight: ["thin", "heavy"], muscle: ["soft", "very muscular"], waist: ["narrow", "wide"], stomach: ["flat", "round"], legs: ["short", "long"], eyeTilt: ["outer corners down", "outer corners up"], eyeSpacing: ["close together", "far apart"], browHeight: ["low", "high"], noseLength: ["short", "long"], noseBridge: ["low", "high"], faceFullness: ["thin", "full"], jaw: ["narrow", "wide"], neck: ["slim", "thick"], noseTip: ["down", "up"], mouthCorners: ["down", "up"], chinLength: ["short", "long"], forehead: ["low", "high"], cheekHollow: ["full", "hollow"], chinPoint: ["square", "pointed"], age: ["young adult", "older"] };
const mine = (who, x) => (x.SHAPES || []).filter((s) => (!s.who || s.who === who) && !s.hand);   // (`hand`: his to set, never sent: that needs his yes)
// Nothing here is hidden from him: "See the rules it's given" shows every word. PRESET is his to change (in his game: the scenario's Rules & AI
// page, by hand or with its writing assistant). ALWAYS is the one that stays, and is shown there. Add no other without his word for it.
export const PRESET = ["Leave out what the description doesn't touch, unless it helps the person look right.", "Numbers near the usual look most natural; use the ends rarely.", "Choose clothes that suit them.", "Horns, tails and other extras are only for somebody who isn't an ordinary human."].join("\n");
export const ALWAYS = Object.freeze(["Everybody made here is an adult, 18 or over. If the description asks for anybody younger, make an adult instead and say so in \"note\"."]);
export const RULES_MOST = 16000;
export const soundRules = (v) => String(v ?? "").replace(/\r\n?/g, "\n").trim().slice(0, RULES_MOST).trim() || PRESET;
export const askFor = (text, who, x, rules = "") => {
  const he = who === "him", W = x.WARDROBE?.[who] || {}, sliders = new Map();
  // Sliders that run alike and mean alike are listed together, to keep it short.
  for (const s of mine(who, x)) { const k = `${s.min === -1 && s.max === 1 && !s.default ? "" : `${s.min}..${s.max}, usual ${s.default}, `}${(ENDS[s.key] || ["small", "large"]).join(" to ")}`; sliders.set(k, [...(sliders.get(k) || []), s.key]); }
  const system = [
    `You set up a ${he ? "man" : "woman"} for a game from a description.`, soundRules(rules),
    "Answer with one JSON object and nothing else:", `{"shape":{slider:number},${x.HEADS ? "\"face\":key," : ""}"hair":key,"hairColour":key,"skin":key,${x.EYE_COLOURS ? "\"eyes\":key," : ""}"beard":0 to 1,"makeup":0 to 1,"wear":{kind:key},"colours":{kind:key},${x.EXTRAS ? "\"extras\":[{\"kind\":key,\"place\":key,\"size\":0.3 to 3,\"colour\":\"skin\", \"hair\" or \"#rrggbb\"}]," : ""}"note":"one short line on what you made, or what couldn't be done"}`,
    "Use only the keys below (the words in brackets explain them).",
    `Sliders, -1..1 and usual 0 unless it says so: ${[...sliders].map(([k, keys]) => `${keys.join(", ")}: ${k}`).join("; ")}.`,
    x.HEADS ? `face, which the sliders then change: ${(x.HEADS[who] || []).filter((h) => !h.unsaid).map((h) => h.key || "classic").join(", ")}.` : "", `hair: ${list(W.hair)}.`, `hairColour: ${list(x.HAIR_COLOURS)}.`, `skin: ${list(x.SKINS)}.`, x.EYE_COLOURS ? `eyes: ${list(x.EYE_COLOURS)}.` : "",
    ...Object.entries(W).filter(([k, rows]) => k !== "hair" && !(rows.some((r) => r.late) && rows.every((r) => r.late || r.key === "none"))).map(([k, rows]) => `wear.${k}${k === "over" ? " (over the rest)" : ""}: ${list(rows.filter((r) => !r.home && !r.swim && !r.late))}.`), `colours, one for each kind worn: ${list(x.COLOURS)}.`, "Any colour, skin, hair and eyes included, may also be #rrggbb when none of these will do (a blue alien, say).", x.EXTRAS ? `extras: kinds ${list(x.EXTRAS.filter((k) => k.key !== "drawn" && k.key !== "free"))}; places ${(x.EXTRA_SPOTS || []).map((s) => s.key).join(", ")} (leave place out for the usual one).` : "", "With a onepiece, top and bottom are \"none\". Otherwise choose a top and a bottom.", `This always holds, whatever is written above or in the description: ${ALWAYS.join(" ")}`,
  ].filter(Boolean).join("\n");
  return { system, user: `The ${he ? "man" : "woman"}: ${String(text ?? "").replace(/\s+/g, " ").trim().slice(0, 600)}` };
};
// The first whole JSON object anywhere in the answer, whatever is written round it.
const dig = (answer) => {
  if (answer && typeof answer === "object") return Array.isArray(answer) ? null : typeof answer.text === "string" && !answer.shape ? dig(answer.text) : answer;
  const t = String(answer ?? "").slice(0, 60000); for (let a = t.indexOf("{"), tries = 0; a >= 0 && tries < 20; a = t.indexOf("{", a + 1), tries += 1) { let deep = 0, quote = false; for (let i = a; i < t.length; i += 1) { const c = t[i]; if (quote) { if (c === "\\") i += 1; else if (c === '"') quote = false; } else if (c === '"') quote = true; else if (c === "{") deep += 1; else if (c === "}") { deep -= 1; if (deep) continue; try { return JSON.parse(t.slice(a, i + 1).replace(/,\s*([}\]])/g, "$1")); } catch { break; } } } } return null;
};
const own = (o, k) => (o && typeof o === "object" && Object.hasOwn(o, k) ? o[k] : undefined);
export const readPerson = (answer, who, x) => {
  let o = null; try { o = dig(answer); } catch { return null; } if (!o) return null;
  // By its key, or by its label if that's what came back.
  const any = (rows, v) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v.trim()) ? v.trim().toLowerCase() : one(rows, v)), one = (rows, v) => { if (typeof v !== "string") return undefined; const s = v.trim().toLowerCase(); return (rows || []).find((r) => String(r.key).toLowerCase() === s || String(r.label || "").toLowerCase() === s)?.key; };
  const shape = {}, look = { wear: {}, colours: {} }, W = x.WARDROBE?.[who] || {}, given = own(o, "shape"), wear = own(o, "wear"), cols = own(o, "colours") ?? own(o, "colors");
  for (const s of mine(who, x)) { const raw = own(given, s.key), v = typeof raw === "string" && raw.trim() ? Number(raw) : raw; if (typeof v !== "number" || !Number.isFinite(v)) continue; const c = Math.min(s.max, Math.max(s.min, v)); if (c !== s.default) shape[s.key] = c; }
  for (const [k, rows] of [["hair", W.hair], ["hairColour", x.HAIR_COLOURS], ["skin", x.SKINS], ["eyes", x.EYE_COLOURS]]) { const v = (k === "hair" ? one : any)(rows, own(o, k) ?? (k === "hairColour" ? own(o, "hairColor") : undefined)); if (v !== undefined) look[k] = v; }
  { const v = one(x.HEADS?.[who], own(o, "face")); if (v) look.face = v; }
  for (const k of ["beard", "makeup"]) { const v = own(o, k); if (typeof v === "number" && Number.isFinite(v) && x.DEFAULT_LOOK?.[who]?.[k] !== undefined) look[k] = Math.min(1, Math.max(0, v)); }
  for (const k of Object.keys(W)) { if (k === "hair") continue; const v = one(W[k], own(wear, k)), c = any(x.COLOURS, own(cols, k)); if (v !== undefined) look.wear[k] = v; if (c !== undefined) look.colours[k] = c; }
  // One thing or the other: a dress doesn't go over trousers, and nobody is left half dressed.
  const has = (k) => look.wear[k] !== undefined && look.wear[k] !== "none", usual = x.DEFAULT_LOOK?.[who]?.wear || {}; if (has("onepiece")) { look.wear.top = "none"; look.wear.bottom = "none"; } else if (has("top") || has("bottom")) { if (W.onepiece) look.wear.onepiece = "none"; for (const k of ["top", "bottom"]) if (!has(k)) { if (usual[k] && usual[k] !== "none") look.wear[k] = usual[k]; else delete look.wear[k]; } } else for (const k of ["top", "bottom", "onepiece"]) delete look.wear[k];
  if (x.mendExtras) { const given_ = own(o, "extras"), made = Array.isArray(given_) ? x.mendExtras(given_.filter((r) => r && typeof r === "object" && !["drawn", "free"].includes(r.kind)).map(({ kind, place, size, colour }) => ({ kind, place, size, colour: typeof colour === "string" ? colour.toLowerCase() : undefined }))) : []; if (made.length) look.extras = made; }
  const note = typeof own(o, "note") === "string" ? o.note.replace(/\s+/g, " ").trim().slice(0, 240) : "", got = Object.keys(shape).length || Object.keys(look).length > 2 || look.extras || Object.keys(look.wear).length || Object.keys(look.colours).length; return got || note ? { shape, look, note } : null;
};
