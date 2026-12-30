/*! Open Historia — an answer put in the shape it was asked in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A model left without strict tool schemas writes a right answer in a slightly wrong shape: the whole of it under one more name, an age as "34", one
// message where a list was asked, a thought beside the answer. Each was sent back, a second request each time, and lost where the second came the same.
// What can be read in one way only is read so; nothing is guessed, made up or rounded, and what is still wrong the schema's own check refuses. By the
// schema and the type of each value, never by what the words say. Pure.

const isRecord = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const holds = (record, key) => Object.hasOwn(record, key);

// { result: { …the answer… } }: none of its own names is one that was asked for, and a single thing in it holds one that has to be there.
const outOfItsWrapper = (schema, value) => {
  const asked = schema.properties || {}, names = Object.keys(value);
  if (names.some((name) => holds(asked, name))) return value;
  const inside = names.map((name) => value[name]).filter((one) => isRecord(one) && (schema.required || []).some((name) => holds(one, name)));
  return inside.length === 1 ? inside[0] : value;
};

const NUMBER = /^[+-]?\d+(?:\.\d+)?$/;
const inShape = (schema, value) => {
  if (!schema || schema.anyOf) return value;
  if (schema.type === "object") {
    if (!isRecord(value)) return value;
    const asked = schema.properties || {}, must = schema.required || [];
    return Object.fromEntries(Object.entries(value).flatMap(([name, one]) => {
      if (!holds(asked, name)) return schema.additionalProperties === false ? [] : [[name, one]];
      return one === null && !must.includes(name) ? [] : [[name, inShape(asked[name], one)]];
    }));
  }
  if (schema.type === "array") {
    const items = schema.items || {};
    if (Array.isArray(value)) return value.map((one) => inShape(items, one));
    if (items.type === "object" && isRecord(value)) return [inShape(items, value)];
    return items.type === "string" && typeof value === "string" ? (value.trim() ? [value] : []) : value;
  }
  if (typeof value === "string") {
    const said = value.trim();
    if (schema.type === "integer" || schema.type === "number") return NUMBER.test(said) ? Number(said) : value;
    if (schema.type === "boolean") return ({ true: true, false: false })[said.toLowerCase()] ?? value;
    if (Array.isArray(schema.enum) && !schema.enum.includes(value)) return schema.enum.find((one) => String(one).toLowerCase() === said.toLowerCase()) ?? value;
    return value;
  }
  return schema.type === "string" && Number.isFinite(value) ? String(value) : value;
};

export const answerInShape = (schema, value) => (isRecord(value) && schema?.type === "object" ? inShape(schema, outOfItsWrapper(schema, value)) : value);
