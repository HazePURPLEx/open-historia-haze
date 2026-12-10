/*! Open Historia — a record line's tag, however the AI set it off © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The AI writes its record lines ("[HOUSEHOLD] contact add | name: …") bulleted, numbered, quoted, bold, italic or in
// backticks, and a line set off in a way one reader did not expect was dropped without a word: "**[HOUSEHOLD]** …"
// and "1. [CHARACTER] …" filed nothing, while the same line plain did (review, 2026-12-10). Every reader of a tag
// builds its pattern here, so they all take the same lines, and the lines taken out of what the player reads are the
// lines filed.

// Before the tag: spaces, quote marks, bullets, emphasis and backticks, and a list number ("1." or "2)") among them.
const BEFORE = "[ \\t>*_`\"'•-]*(?:\\d{1,3}[.)][ \\t]+)?[ \\t>*_`\"'•-]*";
// The tag itself, with the emphasis or backticks that close around it ("**[HOUSEHOLD]**").
export const taggedLine = (tag, flags = "i") => new RegExp(`^${BEFORE}\\[${tag}\\][*_\`"']*[ \\t]*(.*)$`, flags);
// An untagged line of a time skip's ("circle update | …"), set off the same ways.
export const wordLine = (word, flags = "i") => new RegExp(`^${BEFORE}${word}\\b[ \\t]*(.*)$`, flags);
// What follows the tag, without what closed the line around it (a backtick, emphasis, a closing quote mark).
export const lineBody = (body) => String(body ?? "").replace(/[ \t]*[`*_"”]+[ \t]*$/, "").trim();
