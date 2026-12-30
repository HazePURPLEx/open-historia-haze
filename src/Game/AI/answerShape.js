/*! Open Historia — an answer put in the shape it was asked in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A model left without strict tool schemas writes a right answer in a slightly wrong shape: the whole of it under one more name, an age as "34", one
// message where a list was asked, a thought beside the answer. Each was sent back, a second request each time, and lost where the second came the same.
// What can be read in one way only is read so; nothing is guessed, made up or rounded, and what is still wrong the schema's own check refuses. By the
// schema and the type of each value, never by what the words say. Pure.
// `keep`: what nobody asked for stays where it is (a time skip's answer, which has a reader of its own for what stands in the wrong place, and says
// what it leaves out; so has a country's stats).

const isRecord = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const holds = (record, key) => Object.hasOwn(record, key);

// { result: { …the answer… } }: none of its own names is one that was asked for, and a single thing in it holds one that has to be there.
const outOfItsWrapper = (schema, value) => {
  const asked = schema.properties || {}, names = Object.keys(value);
  if (names.some((name) => holds(asked, name))) return value;
  const inside = names.map((name) => value[name]).filter((one) => isRecord(one) && (schema.required || []).some((name) => holds(one, name)));
  return inside.length === 1 ? inside[0] : value;
};

// A list or an object written as the text of one.
const writtenOut = (type, value) => {
  const said = value.trim();
  if (said[0] !== (type === "array" ? "[" : "{")) return value;
  try { const read = JSON.parse(said); return (type === "array" ? Array.isArray(read) : isRecord(read)) ? read : value; } catch { return value; }
};

const NUMBER = /^[+-]?\d+(?:\.\d+)?$/;
const inShape = (schema, value, keep, name = "") => {
  if (!schema || schema.anyOf) return value;
  if (typeof value === "string" && (schema.type === "object" || schema.type === "array")) value = writtenOut(schema.type, value);
  if (schema.type === "object") {
    if (!isRecord(value)) return value;
    const asked = schema.properties || {}, must = schema.required || [];
    return Object.fromEntries(Object.entries(value).flatMap(([written, one]) => {
      // (args where argsJson was asked: the same thing, under the plainer name.)
      const name = !holds(asked, written) && holds(asked, `${written}Json`) && !holds(value, `${written}Json`) ? `${written}Json` : written;
      if (!holds(asked, name)) return schema.additionalProperties === false && !keep ? [] : [[name, one]];
      return one === null && !must.includes(name) ? [] : [[name, keep && name === "stats" ? one : inShape(asked[name], one, keep, name)]];
    }));
  }
  if (schema.type === "array") {
    const items = schema.items || {};
    if (Array.isArray(value)) return value.filter((one) => one !== null).map((one) => inShape(items, one, keep));
    if (items.type === "object" && isRecord(value)) return [inShape(items, value, keep)];
    return items.type === "string" && typeof value === "string" ? (value.trim() ? [value] : []) : value;
  }
  if (typeof value === "string") {
    const said = value.trim();
    if (schema.type === "integer" || schema.type === "number") return NUMBER.test(said) ? Number(said) : value;
    if (schema.type === "boolean") return ({ true: true, false: false })[said.toLowerCase()] ?? value;
    if (Array.isArray(schema.enum) && !schema.enum.includes(value)) return schema.enum.find((one) => String(one).toLowerCase() === said.toLowerCase()) ?? value;
    return value;
  }
  if (schema.type !== "string" || schema.enum) return value;
  // Lines given one by one are those lines, and an object where its text was asked (argsJson) is written out.
  if (Array.isArray(value)) return value.length && value.every((one) => typeof one === "string") ? value.join("\n") : value;
  if (isRecord(value)) return name.endsWith("Json") ? JSON.stringify(value) : value;
  return Number.isFinite(value) ? String(value) : value;
};

export const answerInShape = (schema, value, { keep = false } = {}) => (isRecord(value) && schema?.type === "object" ? inShape(schema, outOfItsWrapper(schema, value), keep) : value);
