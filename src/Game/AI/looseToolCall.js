/*! Open Historia — a tool call written out as text © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Some models (Gemma 4 through Ollama, the Oxford game's log, 2026-12-14) write their tool call as text in their own
// native form instead of sending it: call:submit_scene_beat{choices:[Hold her close,Sneak out],her:100,herMove:,
// text:He doesn't slow down. …}. Keys bare, strings unquoted, commas inside the prose. The game rejected every such
// answer and asked again, doubling each wait. Read here instead, for a tool whose fields are flat (strings, numbers,
// booleans, lists of strings): each known field is found where ",key:" or "{key:" begins it, and runs to where the
// next known field begins, so commas and colons inside prose stay in it. A field of objects is left out (the caller's
// own fallbacks cover it). null when the text is no such call, or a required flat field is missing.

const FLAT = new Set(["string", "integer", "number", "boolean"]);
const typeOf = (spec) => (Array.isArray(spec?.type) ? spec.type.find((t) => t !== "null") : spec?.type);
const isFlat = (spec) => FLAT.has(typeOf(spec)) || (typeOf(spec) === "array" && FLAT.has(typeOf(spec?.items)));

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const unquote = (text) => {
  const t = text.trim();
  if (t.length >= 2 && ((t[0] === '"' && t.at(-1) === '"') || (t[0] === "'" && t.at(-1) === "'"))) {
    try { return t[0] === '"' ? JSON.parse(t) : t.slice(1, -1); } catch { return t.slice(1, -1); }
  }
  return t;
};
const readValue = (raw, spec) => {
  const type = typeOf(spec);
  const text = raw.trim();
  if (type === "integer" || type === "number") {
    const n = Number(unquote(text));
    return Number.isFinite(n) ? (type === "integer" ? Math.round(n) : n) : undefined;
  }
  if (type === "boolean") return /^(true|yes)$/i.test(unquote(text));
  if (type === "array") {
    const inner = text.startsWith("[") ? text.slice(1, text.lastIndexOf("]") > 0 ? text.lastIndexOf("]") : undefined) : text;
    if (!inner.trim()) return [];
    // Quoted items may hold commas; bare ones are split on them.
    if (/^\s*"/.test(inner)) {
      try { return JSON.parse(`[${inner}]`).map(String); } catch { /* bare after all */ }
    }
    return inner.split(",").map((item) => unquote(item)).filter(Boolean);
  }
  return unquote(text);
};

export const readLooseToolCall = (text, tool) => {
  const raw = String(text ?? "");
  const name = String(tool?.name ?? "");
  const properties = tool?.schema?.properties;
  if (!name || !properties || typeof properties !== "object") return null;
  const start = raw.search(new RegExp(`(?:call:)?${escapeRegExp(name)}\\s*\\{`));
  if (start < 0) return null;
  let body = raw.slice(raw.indexOf("{", start) + 1);
  const end = body.lastIndexOf("}");
  if (end >= 0) body = body.slice(0, end);
  body = `,${body.replace(/^\s+/, "")}`;
  const keys = Object.keys(properties);
  // Where each field begins: the first ",key:" for it (its own field, never a word inside another's prose, which
  // runs on after its comma with a space).
  const found = keys
    .map((key) => ({ key, at: body.search(new RegExp(`,\\s*"?${escapeRegExp(key)}"?\\s*:`)) }))
    .filter((entry) => entry.at >= 0)
    .sort((a, b) => a.at - b.at);
  if (!found.length) return null;
  const value = {};
  found.forEach((entry, index) => {
    const from = body.indexOf(":", entry.at) + 1;
    const to = index + 1 < found.length ? found[index + 1].at : body.length;
    if (!isFlat(properties[entry.key])) return;
    const read = readValue(body.slice(from, to), properties[entry.key]);
    if (read !== undefined) value[entry.key] = read;
  });
  // A required field left out is empty (a list, a word, a nought), so long as most of them are there: a model that
  // skips one of them has still answered.
  const required = (Array.isArray(tool.schema.required) ? tool.schema.required : []).filter((key) => isFlat(properties[key]));
  const missing = required.filter((key) => !(key in value));
  if (missing.length * 2 > required.length) return null;
  for (const key of missing) {
    const type = typeOf(properties[key]);
    value[key] = type === "array" ? [] : type === "string" ? "" : type === "boolean" ? false : 0;
  }
  return value;
};
