/*! Open Historia — a scenario's quick commands © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Buttons on each person in the panels … MENU ON/OFF becomes a switch" (HazePURPLEx, 2026-12-11): a scenario whose
// Advisor reads typed commands (PROFILE > Name, trace > Name, MENU ON) may ship them as buttons, kept as
// world.quickCommands:
//   { person: [{ label, text }], advisor: [{ label, text }] }
// `person` buttons stand on each person of the Household (her profile) and of the Inner Circle (a card), "{name}" in
// their text being that person's name; `advisor` buttons stand over the Advisor's message box. A button puts its text
// in the Advisor's message box (ADVISOR_PROMPT_EVENT, Game/GameUI/main.jsx), never sends it: the player still reads
// and sends it.
//
// Pure, and runs in bare node (askAdvisor needs a window, and does nothing without one).

const line = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const commandsOf = (raw) => (Array.isArray(raw) ? raw : []).map((entry) => {
  const label = line(entry?.label, 40);
  const text = String(entry?.text ?? "").replace(/\r\n?/g, "\n").trim().slice(0, 600);
  return label && text ? { label, text } : null;
}).filter(Boolean).slice(0, 12);

export const normalizeQuickCommands = (raw) => {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  return { person: commandsOf(source.person), advisor: commandsOf(source.advisor) };
};

// The one that waits for who he is to be, by its exact form: his identities stand under it to pick from.
export const asksWho = (command) => /^AS\s*>$/.test(command?.text ?? "");
// A person button's words for one person.
export const commandText = (command, name = "") => String(command?.text ?? "").replace(/\{name\}/gi, line(name, 120));

export const ADVISOR_PROMPT_EVENT = "oh:advisor-prompt";
// Opens the Advisor with these words in its message box.
export const askAdvisor = (text) => {
  const words = String(text ?? "").trim();
  if (!words || typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(ADVISOR_PROMPT_EVENT, { detail: { text: words } }));
};
