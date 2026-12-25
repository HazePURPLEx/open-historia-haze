/*! Open Historia — a scenario's start form © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "can you create me a basic panel that achieves this" (HazePURPLEx, 2026-12-11): a scenario that opens by asking
// the player questions in the Advisor's chat (a date of birth, a city, the letter's three choices) may ship them as a
// form instead, kept as world.startForm:
//   { title, intro, heading, fields: [{ id, label, kind: "date" | "text" | "choice", hint, required, latest,
//     earliest, value, options: [{ value, label }] }] }
// `value`: the answer it opens with, his to change (startFormValues).
// The Advisor's panel shows it above the chief advisor's conversation until it is sent. Sending it posts one message
// to the Advisor, opened by `heading` (default "[NEW LIFE]"), with each answer on its own line; a conversation that
// holds a message of his opened by that heading has had it, so the form is not shown again.
//
// A field, or a choice's option, may carry `lines`: record lines the game files itself the moment the form is sent
// (startFormLines), before the Advisor reads the answers, so the start does not hang on the model writing them
// ("the start form files its own records", HazePURPLEx, 2026-12-11). "{<field id>}" in a line is that field's
// answer; a line whose answer is empty is left out, and a field's own lines only when it was answered.
//
// The player may rewrite the whole form before sending it, and preset any of his stats ("i want the player to be able
// to edit the whole form before the game to be able to preset stuff", HazePURPLEx, 2026-12-12): `presets` [{ stat,
// value }] are filed first when it is sent, as "[STATS] <stat> | <value> | set before the start", so a preset Fortune
// stands over a money answer's (Fortune is set once). formIssues says what a draft needs before it can be kept.
//
// "{player}", "{firstname}" and "{surname}" anywhere in the form (its title, intro, labels, hints, options and lines)
// are the name the player chose before the game, on the start screen ("I want the name to be based on what the player
// choses pregame", HazePURPLEx, 2026-12-13: Fate: Oxford had its hero's name, and his parents' surname, written in).
// withPlayerName fills them; the form as kept, and as the builder edits it, keeps them.
//
// `homeSet: true`: the story says where he lives (Rise to Power's is written for London), so the page before the game doesn't ask for a home country
// ("Yes to all", HazePURPLEx, 2026-12-25; BUGS.md B-106: with Germany picked he sat in a room in Hackney, "London, Germany"). It comes off when
// other places are written.
//
// Pure, and runs in bare node.

const line = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const block = (value, most) => String(value ?? "").replace(/\r\n?/g, "\n").trim().slice(0, most);
const DATE = /^-?\d{4,6}-\d{2}-\d{2}$/;
const KINDS = new Set(["date", "text", "choice"]);
// The most record lines one option or question files. Past it, the form check says so (formIssues): lines over
// the old cap of 12 were dropped without a word (the Oxford start's thirteenth, its nights out, HazePURPLEx, 2026-12-13).
export const START_LINES_MOST = 24;
// How much a choice may say. At 300 the Roboticist's only choice stopped in the middle of a sentence (B-92, 2026-12-24).
const LABEL_MOST = 600;
const linesOf = (raw) => (Array.isArray(raw) ? raw : []).map((entry) => line(entry, 600)).filter((entry) => /^\[[A-Z]+\]/i.test(entry)).slice(0, START_LINES_MOST);

const normalizeField = (raw, index) => {
  const label = line(raw?.label, 120);
  if (!label) return null;
  const kind = KINDS.has(raw.kind) ? raw.kind : "text";
  const options = kind === "choice"
    ? (Array.isArray(raw.options) ? raw.options : []).map((option) => {
      const value = line(option?.value ?? option?.label, 40);
      return value ? { value, label: line(option?.label ?? value, LABEL_MOST), lines: linesOf(option?.lines) } : null;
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
    value: line(raw.value, 600),
  };
};
// The answers a form opens with.
export const startFormValues = (form) => Object.fromEntries((form?.fields ?? []).filter((field) => field.value).map((field) => [field.id, field.value]));

// null when the scenario has no form, or none with a field in it.
// The name's parts: its first word, its last (the whole name where it is one word).
const nameParts = (player) => {
  const words = line(player, 120).split(/\s+/).filter(Boolean);
  return { player: words.join(" "), firstname: words[0] || "", surname: words.at(-1) || "" };
};
// `text` with the player's name put in (withPlayerName).
export const fillPlayerName = (text, player) => {
  const parts = nameParts(player);
  if (!parts.player) return String(text ?? "");
  return String(text ?? "").replace(/\{(player|firstname|surname)\}/gi, (_, key) => parts[key.toLowerCase()]);
};
// The form with the player's name put in everywhere it says {player}, {firstname} or {surname}; as it was where no name
// is known yet.
export const withPlayerName = (form, player) => {
  if (!form || !nameParts(player).player) return form;
  const fill = (text) => (typeof text === "string" ? fillPlayerName(text, player) : text);
  return {
    ...form,
    title: fill(form.title),
    intro: fill(form.intro),
    fields: (form.fields ?? []).map((field) => ({
      ...field,
      label: fill(field.label),
      hint: fill(field.hint),
      lines: (field.lines ?? []).map(fill),
      options: (field.options ?? []).map((option) => ({ ...option, label: fill(option.label), lines: (option.lines ?? []).map(fill) })),
    })),
  };
};
export const normalizeStartForm = (raw) => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const fields = (Array.isArray(raw.fields) ? raw.fields : []).map(normalizeField).filter(Boolean).slice(0, 20);
  if (!fields.length) return null;
  return {
    title: line(raw.title, 120) || "Start",
    intro: block(raw.intro, 1200),
    heading: line(raw.heading, 60) || "[NEW LIFE]",
    ...(raw.homeSet === true ? { homeSet: true } : {}),
    fields,
    presets: (Array.isArray(raw.presets) ? raw.presets : []).map((preset) => ({ stat: line(preset?.stat, 60), value: line(preset?.value, 60).replace(/\|/g, "/") }))
      .filter((preset) => preset.stat && preset.value).slice(0, 40),
  };
};

// A question's id from its wording: "His home city" is "his-home-city".
export const fieldIdOf = (label) => line(label, 60).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "question";

// What a draft form (as edited, before it is kept) needs fixing: one plain sentence each, empty when it can be kept.
export const formIssues = (raw) => {
  const issues = [];
  const fields = Array.isArray(raw?.fields) ? raw.fields : [];
  if (!fields.length) issues.push("The form needs at least one question.");
  if (fields.length > 20) issues.push("A form can have at most 20 questions.");
  const ids = new Map();
  const badLine = (text) => line(text, 600) && !/^\[[A-Z]+\]/i.test(line(text, 600));
  fields.forEach((field, at) => {
    const name = line(field?.label, 120) || `Question ${at + 1}`;
    if (!line(field?.label, 120)) issues.push(`Question ${at + 1} has no wording.`);
    const id = line(field?.id, 40) || fieldIdOf(field?.label);
    if (ids.has(id)) issues.push(`"${name}" has the same id as "${ids.get(id)}" (${id}).`);
    ids.set(id, name);
    const options = Array.isArray(field?.options) ? field.options : [];
    if (field?.kind === "choice") {
      if (!options.some((option) => line(option?.label, LABEL_MOST))) issues.push(`"${name}" is a choice with no options.`);
      if (options.length > 12) issues.push(`"${name}" has more than 12 options.`);
      const values = new Set();
      for (const option of options) {
        const value = line(option?.value ?? option?.label, 40);
        if (value && values.has(value)) issues.push(`"${name}" has two options with the same id (${value}).`);
        values.add(value);
        if ((Array.isArray(option?.lines) ? option.lines : []).some(badLine)) issues.push(`An option of "${name}" has a record line that does not start with a tag such as [STATS].`);
        if ((Array.isArray(option?.lines) ? option.lines : []).length > START_LINES_MOST) issues.push(`An option of "${name}" has more than ${START_LINES_MOST} record lines: the rest are not filed.`);
      }
    }
    if ((Array.isArray(field?.lines) ? field.lines : []).some(badLine)) issues.push(`"${name}" has a record line that does not start with a tag such as [STATS].`);
    if ((Array.isArray(field?.lines) ? field.lines : []).length > START_LINES_MOST) issues.push(`"${name}" has more than ${START_LINES_MOST} record lines: the rest are not filed.`);
  });
  return issues;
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
    // (A question has its own mark: "How strong are you?:" had two.)
    const asked = /\?$/.test(field.label) ? field.label : `${field.label}:`;
    if (field.kind === "date") return `${asked} ${shownDate(value)}`;
    if (field.kind === "choice") return `${asked} ${field.options.find((option) => option.value === value)?.label || value}`;
    return `${asked} ${value}`;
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
  // His preset stats first: a preset Fortune stands over a money answer's (Fortune is set once).
  const presets = (form?.presets ?? []).map((preset) => `[STATS] ${preset.stat} | ${preset.value} | set before the start`);
  return [...presets, ...(form?.fields ?? []).flatMap((field) => {
    const value = answer(field.id);
    if (!value) return [];
    const option = field.kind === "choice" ? field.options.find((entry) => entry.value === value) : null;
    return [...field.lines, ...(option?.lines ?? [])].map(fill).filter(Boolean);
  })];
};

// What the Advisor is told the game already filed from the form, so it writes none of it again.
const FILED = "\nAlready filed by the game from this form (do not write these again):\n";
export const startFormFiledNote = (lines) => (lines.length ? `${FILED}${lines.join("\n")}` : "");
// His own message as he sees it: what he answered, without the note to the Advisor under it, which was record lines (B-93, 2026-12-24).
// (Nor the tag the message begins with, "[NEW LIFE]", which is the Advisor's too.)
export const withoutFiledNote = (text) => { const [said, filed] = String(text ?? "").split(FILED); return filed === undefined ? said : said.replace(/^\[[A-Z ]+\]\n/, ""); };

// The stats a form may preset: all of his, but the ones his Household counts (its Brides, Children and Partners
// stats, runtime/household.js withHouseholdStats), which a [STATS] line never sets (runtime/person.js).
export const presetStatsOf = (world) => {
  const fold = (text) => String(text ?? "").trim().toLowerCase();
  const settings = world?.household?.settings || {};
  const counted = [settings.bridesStat ?? "brides", settings.childrenStat ?? "children", settings.partnersStat ?? ""].filter(Boolean).map(fold);
  return (Array.isArray(world?.person?.stats) ? world.person.stats : [])
    .filter((stat) => stat?.key && !counted.includes(fold(stat.key)))
    .map((stat) => ({ key: stat.key, label: stat.label || stat.key }));
};
