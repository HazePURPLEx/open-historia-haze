/*! Open Historia — a life sim's Advisor prompt without the strategy game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The engine's own words around the Advisor's data are a strategy game's: "the player leads their polity", every army on
// the map and how an intelligence chief would speak of them, "the rounds they engaged in diplomacy". In one person's life
// sim (lifeFocus.js) they were some 3,900 characters of every message, and told it that the scenario's rules were "not
// written with you as the intended reader" (HazePURPLEx, 2026-12-17: "do 3 as well"). Here each is said as it is for one
// man, or left out. A passage that is not found word for word (a scenario's own prompt) stays as it is. Import-free.
//
// And its order: what is the same from one message to the next goes first, since a provider charges a fraction for the
// opening it has just read, and only as far as the first difference (promptLayout.js). See main.jsx buildAdvisorSystemPrompt.

const PASSAGES = [
  [/\[Context for This Game\] Here we have the [\s\S]*?before the start date: (\$\{WORLD_BEFORE_ROUND_ONE_TEXT\}) Here are the instructions for other AI game simulators[\s\S]*?understanding of the gamestate: (\$\{HISTORICAL_PRESET_SIMULATION_RULES\})/,
    "[The World Before the Game]\n$1\n\n[The Rules of This Game: Keep to Them]\n$2"],
  [/\[Game Mechanics and Premise\] This is a history focused turn-based simulation game[\s\S]*?the next round for the player to take actions begins\./,
    "[How Time Passes] Time stands still while he talks and acts here. When he is ready he picks a later date, and the game plays what happens until then, to him and to the world."],
  [/\[Forces on the Map\] This is EVERY power's forces[\s\S]*?say that confidence is limited\. \$\{ALL_FORCES_POSTURE\} Player Actions Taken in THIS ROUND: /,
    "[What He Has Queued and Done] Queued since the last time skip: "],
  [/Player Actions Taken throughout the ENTIRE GAME, excluding the current round: (\$\{PLAYER_EVERY_ACTION_NOT_PREVIOUS\}) Date of the current round: This is important[\s\S]*?on which you are giving your advice\. (\$\{ORIGIN_ROUND_GRAMMATICAL_DATE\}) Remember, try to focus[\s\S]*?or if necessary\./,
    "Before that: $1 Today is $2."],
  [/\[Event History\] Here is the running history[\s\S]*?info on these events\) (\$\{ALL_EVENTS_WITH_CONSOLIDATION\})/, "[What Has Happened So Far]\n$1"],
  [/\[Recent Diplomacy\] If the player engaged in diplomacy[\s\S]*?nothing will be displayed for those rounds\. (\$\{CHATS_NON_CONSOLIDATED_ROUNDS\}) For all chats the player might have taken[\s\S]*?keep those in mind\./,
    "[His Letters and Talks With Governments and Organisations]\n$1"],
  [/\[Charts\] When comparing or displaying 3 or more data points[\s\S]*?most answers need none\./,
    `[Charts] Only where one really helps, for three or more figures side by side or over time: a fenced \`\`\`chart block holding one Chart.js config as JSON, with type (bar, line, pie or doughnut), data and options ("unit": "percent" in options when every value is one). Colours: #34d399, #f472b6, #fbbf24, #a78bfa, #f87171, #38bdf8. Example: {"type":"bar","data":{"labels":["A","B"],"datasets":[{"label":"Example","data":[42,67],"backgroundColor":["#34d399","#f472b6"]}]},"options":{"responsive":true}}`],
];
export const lifeAdvisorTemplate = (template) => PASSAGES.reduce((text, [said, instead]) => text.replace(said, instead), String(template ?? ""));

// How a reply is laid out (main.jsx ADVISOR_FORMATTING_DIRECTIVE), said for a story rather than a minister's briefing.
export const LIFE_FORMATTING_DIRECTIVE = `[How Your Replies Are Displayed]
Your prose is shown as GitHub-flavoured markdown in a narrow side panel. Use it lightly: most replies are a few short paragraphs and need no headings, lists or tables.
- **Bold** for the name or figure that matters, *italics* sparingly, ## and ### headings only in a long reply, lists with "- " or "1.", checklists with "- [ ] " and "- [x] ".
- A table only for two or more things compared on the same two to four fields, with short cells and none left blank. One thing is told in a sentence, and long cells are a list.
- No HTML, ever: he would see the tag itself, such as "<br>". Press return for a new line.
- Never a "> " blockquote but for the text of a message he can send, per [Drafting Messages to Send]: anything else in one becomes a send button.`;

// Lines of the game's details that only say there is nothing, or point at what is told in full elsewhere. By their exact words.
const NOTHING_TOLD = [
  /^World before round one: \(The pre-round-one briefing is reproduced in full earlier in this prompt\.\)\n/m,
  /^Simulation rules: \(The scenario's simulation rules are reproduced in full earlier in this prompt\.\)\n/m,
  /^Territorial changes from the base scenario:\nNo territorial changes from the base scenario are currently recorded\.\n\n?/m,
  /^What each country is \(ideology, alignment, posture\)\.[^\n]*\nNo countries have defining tags\.\n\n?/m,
];
export const withoutNothingTold = (prompt) => NOTHING_TOLD.reduce((text, line) => text.replace(line, ""), String(prompt ?? ""));

// Drafting a message: to a person or an office by name. Nobody here sits on an institution's council.
export const LIFE_MESSAGE_DRAFT_DIRECTIVE = `[Drafting Messages to Send]
Whenever you draft a message he could send right now, the literal text of it and not a summary, write it as a markdown blockquote (each line starting with "> "), and quote nothing else in the reply that way. After the blockquotes, add one fenced \`\`\`senddraft block holding a JSON array with one entry per draft, in the same order: {"targetType":"private","country":"<the exact name of the person, government or organisation it goes to>"}. Do not repeat the message in the JSON, and leave the block out when you drafted nothing.
Never draft again what he has already sent them, unless he asks: draft only what is new, such as a reply to their answer.`;
