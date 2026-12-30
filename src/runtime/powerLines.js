/*! Open Historia — the lines that say how big something was © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One reader for every line by which the AI says that something moved a vote or a country (docs/integration/THE-PLAN.md, "Shared
// pieces"; HazePURPLEx said yes to it, 2026-12-22). The AI picks one of four words for the size; the game does the sum.
//
//   [PUSH] vote: EU referendum | side: Remain | size: large | what: … | as: … | secret: yes       a side in a vote (votes.js)
//   [COUNTRY] place: United Kingdom | part: support | way: down | size: small | lasts: fades | on: … | why: …   a country's number (countrySums.js)
//   … | in: Yorkshire | …                                                                             felt in one province alone (regions/days.js)
//   army | do: attack | war: … | country: … | size: large | place: … | action: …                      a war (warsTold.js), in a skip
//   [ARMY] do: send | war: … | country: … | name: … | count: 40                                       his own part in one (hisPart.js)
//   [ARMY] do: make | name: … | what: … | type: clone | count: 4000 | good: attack 5, speed 3 | can: heal      fighters he designs (unitsMade.js)
//   [ARMY] do: form | name: … | as: spearhead | who: Titans front, Echo Legion sides | by: Kane              a formation (formations.js)
//   [STAND] for: parliament | in: Leeds | party: Labour | who: …        standing for something (races.js)
//   leads | country: Italy | leader: Matteo Renzi | from: 2016-12-12 | action: …                    who leads abroad by his doing (leadersKept.js), in a skip
//   [LAW] op: pass | title: … | area: … | text: …                                                  a law of his own (hisOffice.js)
//   [NET] do: siphon | where: France | what: banks | at: … | claimed                                what he does on the Net (net/byChat.js)
//   supplier | do: deal | who: Ximena Arbeláez | action: …                                         what he does with a supplier (turf/suppliersTold.js), in a skip
//
// From the chief Advisor with the tag; in a skip's characterUpdates by the word ("push | side: …"), where `action: <id>` names
// the Action of his that did it. Every part is named. One that is not is the size where it is a size word and nothing else, and
// otherwise what it was about: a line without its names lost its reason in the first test skips.
//
// By a line's exact form alone: nothing here reads his words or the story's. An unknown word is never guessed at: what uses a
// line says what it refused. A kind of line more (the war's) is a row in FORMS.
//
// Pure.
import { lineBody, taggedLine, wordLine } from "./recordLine.js";

export const SIZES = Object.freeze(["small", "medium", "large", "huge"]);
const FORMS = {
  push: { parts: ["vote", "side", "size", "in", "what", "as", "secret", "action"], about: "what" },
  country: { parts: ["place", "part", "in", "way", "size", "to", "lasts", "on", "why", "action"], about: "why" },
  army: { parts: ["do", "war", "country", "size", "place", "by", "against", "on", "what", "why", "name", "count", "beside", "as", "type", "good", "can", "how", "who", "action"], about: "why", most: 400 },
  stand: { parts: ["do", "for", "in", "party", "who", "country", "front", "as", "threat", "size", "action"], about: "for" },
  leads: { parts: ["country", "leader", "from", "action"], about: "leader" },
  law: { parts: ["op", "place", "title", "area", "summary", "text"], about: "text", most: 1500 },
  net: { parts: ["do", "where", "what", "at", "action"], about: "do", flags: ["claimed", "unseen"], most: 400 },
  supplier: { parts: ["do", "who", "what", "paid", "action"], about: "who" },
};
const list = (value) => (Array.isArray(value) ? value : []);
const KINDS = Object.keys(FORMS);
const TAGGED = taggedLine(`(${KINDS.join("|")})`);
const WORDED = wordLine(`(${KINDS.join("|")})`);
const clean = (value, most = 160) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => clean(value).toLowerCase();

// Whether a line of the Advisor's reply is one of these, by its tag.
export const isPowerLine = (line) => TAGGED.test(String(line ?? ""));
// One line read: { kind, <each part it names> }, sizes, ways and parts in lower case; null for any other line.
export const readPowerLine = (line) => {
  const found = TAGGED.exec(String(line ?? "")) || WORDED.exec(String(line ?? ""));
  if (!found) return null;
  const kind = found[1].toLowerCase(), form = FORMS[kind];
  const named = new RegExp(`^(${form.parts.join("|")})\\s*:\\s*(.*)$`, "i");
  const row = { kind };
  for (const part of lineBody(found[2]).split("|").map((one) => one.trim())) {
    if (!part || fold(part) === kind) continue;
    const said = part.match(named), flag = list(form.flags).find((one) => fold(part).replace(/\s*:\s*(?:yes|true)$/, "") === one);
    if (flag) row[flag] = true;
    else if (said) row[said[1].toLowerCase()] = clean(said[2], form.most);
    else row[SIZES.includes(fold(part)) || fold(part) === "wins" ? "size" : form.about] ??= clean(part);
  }
  // (A name or a word of the game's own, without the emphasis round it or the full stop that ended the line.)
  for (const key of ["vote", "side", "size", "way", "part", "do", "for", "op", "secret", "threat"]) if (row[key]) row[key] = row[key].replace(/^[*_`"'“‘]+|[*_`"'”’.,;!]+$/g, "");
  for (const key of ["size", "way", "part", "do"]) if (row[key]) row[key] = fold(row[key]);
  if ("secret" in row) row.secret = /^(yes|true)(?![\p{L}\p{N}])/iu.test(row.secret);
  // An id set off as the list of Actions sets it ("(a12)", "[a12]").
  if (row.action) row.action = row.action.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
  return row;
};
