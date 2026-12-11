/*! Open Historia — a scenario's start form © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "can you create me a basic panel that achieves this" (HazePURPLEx, 2026-12-11): a scenario that opens by asking
// the player questions in the Advisor's chat (a date of birth, a city, the letter's three choices) may ship them as a
// form instead, kept as world.startForm:
//   { title, intro, heading, fields: [{ id, label, kind: "date" | "text" | "choice", hint, required, latest,
//     earliest, options: [{ value, label }] }] }
// The Advisor's panel shows it above the chief advisor's conversation until it is sent. Sending it posts one message
// to the Advisor, opened by `heading` (default "[NEW LIFE]"), with each answer on its own line; a conversation that
// holds a message of his opened by that heading has had it, so the form is not shown again.
//
// A field, or a choice's option, may carry `lines`: record lines the game files itself the moment the form is sent
// (startFormLines), before the Advisor reads the answers, so the start does not hang on the model writing them
// ("the start form files its own records", HazePURPLEx, 2026-12-11). "{<field id>}" in a line is that field's
// answer; a line whose answer is empty is left out, and a field's own lines only when it was answered.
//
// Pure, and runs in bare node.

const line = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const block = (value, most) => String(value ?? "").replace(/\r\n?/g, "\n").trim().slice(0, most);
const DATE = /^-?\d{4,6}-\d{2}-\d{2}$/;
const KINDS = new Set(["date", "text", "choice"]);
const linesOf = (raw) => (Array.isArray(raw) ? raw : []).map((entry) => line(entry, 600)).filter((entry) => /^\[[A-Z]+\]/i.test(entry)).slice(0, 12);

const normalizeField = (raw, index) => {
  const label = line(raw?.label, 120);
  if (!label) return null;
  const kind = KINDS.has(raw.kind) ? raw.kind : "text";
  const options = kind === "choice"
    ? (Array.isArray(raw.options) ? raw.options : []).map((option) => {
      const value = line(option?.value ?? option?.label, 40);
      return value ? { value, label: line(option?.label ?? value, 300), lines: linesOf(option?.lines) } : null;
    }).filter(Boolean).slice(0, 12)
    : [];
  if (kind === "choice" && !options.length) return null;
  return {
    id: line(raw.id, 40) || `field-${index + 1}`,
    label,
    kind,
    hint: line(raw.hint, 300),
    required: raw.required !== false,
    latest: DATE.test(raw.latest ?? "") ? raw.latest : "",
    earliest: DATE.test(raw.earliest ?? "") ? raw.earliest : "",
    options,
    lines: linesOf(raw.lines),
  };
};

// null when the scenario has no form, or none with a field in it.
export const normalizeStartForm = (raw) => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const fields = (Array.isArray(raw.fields) ? raw.fields : []).map(normalizeField).filter(Boolean).slice(0, 20);
  if (!fields.length) return null;
  return {
    title: line(raw.title, 120) || "Start",
    intro: block(raw.intro, 1200),
    heading: line(raw.heading, 60) || "[NEW LIFE]",
    fields,
  };
};

// "1994-03-05" as the player reads it: 05/03/1994.
const shownDate = (date) => {
  const match = String(date).match(/^(-?\d{4,6})-(\d{2})-(\d{2})$/);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : String(date);
};
const before = (a, b) => (Number(a.split("-")[0]) - Number(b.split("-")[0])) || a.slice(-5).localeCompare(b.slice(-5));

// What is wrong with the answers: { [field id]: problem }; empty when they can be sent.
export const startFormProblems = (form, values) => {
  const problems = {};
  for (const field of form?.fields ?? []) {
    const value = line(values?.[field.id], 600);
    if (!value) {
      if (field.required) problems[field.id] = "Required";
      continue;
    }
    if (field.kind === "date") {
      if (!DATE.test(value)) problems[field.id] = "Not a date";
      else if (field.latest && before(field.latest, value) < 0) problems[field.id] = `On or before ${shownDate(field.latest)}`;
      else if (field.earliest && before(value, field.earliest) < 0) problems[field.id] = `On or after ${shownDate(field.earliest)}`;
    }
    if (field.kind === "choice" && !field.options.some((option) => option.value === value)) problems[field.id] = "Choose one";
  }
  return problems;
};

// The message the form sends: its heading, then one line per answer given.
export const startFormMessage = (form, values) => [
  form.heading,
  ...form.fields.map((field) => {
    const value = line(values?.[field.id], 600);
    if (!value) return "";
    if (field.kind === "date") return `${field.label}: ${shownDate(value)}`;
    if (field.kind === "choice") return `${field.label}: ${field.options.find((option) => option.value === value)?.label || value}`;
    return `${field.label}: ${value}`;
  }),
].filter(Boolean).join("\n");

// Whether the conversation already holds the form's answers.
export const startFormSent = (form, messages) =>
  Boolean(form) && (Array.isArray(messages) ? messages : []).some((message) => message?.role === "user" && String(message.text ?? "").trimStart().startsWith(form.heading));

// The record lines the answers file, in the form's order: each answered field's own, then its chosen option's,
// "{id}" filled with that field's answer (a date as written, 1994-03-05).
export const startFormLines = (form, values) => {
  const answer = (id) => line(values?.[id], 600);
  const fill = (text) => {
    let empty = false;
    const out = text.replace(/\{([A-Za-z0-9_-]+)\}/g, (_, id) => {
      const value = answer(id).replace(/\|/g, "/");
      if (!value) empty = true;
      return value;
    });
    return empty ? "" : out;
  };
  return (form?.fields ?? []).flatMap((field) => {
    const value = answer(field.id);
    if (!value) return [];
    const option = field.kind === "choice" ? field.options.find((entry) => entry.value === value) : null;
    return [...field.lines, ...(option?.lines ?? [])].map(fill).filter(Boolean);
  });
};

// What the Advisor is told the game already filed from the form, so it writes none of it again.
export const startFormFiledNote = (lines) => (lines.length
  ? ["", "Already filed by the game from this form (do not write these again):", ...lines].join("\n")
  : "");
