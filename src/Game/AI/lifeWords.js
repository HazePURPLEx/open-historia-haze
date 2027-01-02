/*! Open Historia — what the AI is told of a game about one person, outside the skip and the Advisor © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "The ai rules too" (HazePURPLEx, 2027-01-01). Project plans, suggestions, scenes, goals, posts, talks, texts and the summary still told the AI that this
// is a strategy game about a country. Here each is said for one person, in exactly the words of AI-WORDS.md (branch agents/board, 500692929), which the owner
// said yes to; another word needs another yes. lifeAdvisor.js does the same for the Advisor, lifeSkipText.js for the skip.
//
// Only where the player is one person: a game about a country keeps the shipped words. A scenario's own passages are put in first (promptGuidance.js), and
// what it wrote itself is never touched: a passage is swapped only where it still stands word for word as shipped. Each pattern finds it in the shipped prompt. Pure.

import { COST_SHARE_OF_BUDGET_MOST } from "../../runtime/projectEngine.js";
import { personFundsOf, personMoneyOf } from "../../runtime/personFunds.js";

// The places the game fills in, as the templates write them.
const slot = (name) => `\${${name}}`;
const PLAYER_POLITY = slot("PLAYER_POLITY"), ORIGIN_ROUND_DATE = slot("ORIGIN_ROUND_DATE"), language = slot("language"), goalText = slot("goalText");
const rostraFeedSituation = slot("rostraFeedSituation"), rostraMessageFrom = slot("rostraMessageFrom"), placeFeedPlace = slot("placeFeedPlace");

// i18n-ignore: the model's instructions, never shown.
const LIFE_PROJECT = [
  [/You are the[\s\S]*?as ground truth\./,
    `You plan a project for ${PLAYER_POLITY}, one person, whose life the player lives. Current date: ${ORIGIN_ROUND_DATE}. Language: ${language}. He has named something he wants to do, build or found. Plan it as it would really go at this time and with what he has: his money, his skills, his people, his companies, his machines and his powers, as the record has them. Say how many days of work it takes at normal funding, what it costs him a month, the checkpoints on the way, and what has changed when it is done. Treat what is recorded of him, the simulation rules, the world snapshot and the recent events as ground truth.`],
  [/\[The Country\]\n/,
    `[His Means]\n`],
];
const LIFE_SUGGESTIONS = [
  [/We are making a[\s\S]*?\$\{PLAYER_POLITY\}\./,
    `This is a game told as one person's life. The player lives the life of ${PLAYER_POLITY}, and everything he does is that one person's doing. However high he climbs, as the owner of firms, the head of a party or the leader of a country, he stays one person with a life.`],
  [/\[Your Role\] Your[\s\S]*?suggested actions\./,
    `[Your Role] Suggest what he could do next, in his own life. First find six to nine topics that matter to him now: his work and money, his home, his family and friends, somebody he wants to know better, his inventions and powers, his companies, somebody who stands against him, a promise he has made, something in the news that reaches him, and the goals his own actions show. Take them from what has happened in this game. Then give two to five things he could do about each. Politics, war and other countries only where his life has really reached them.`],
  [/\[Proper Format\][\s\S]*?and executable\./,
    `[Proper Format] For each topic:
Title: a few plain words naming it ("The rent is due", "Your first robot").
Description: one to three sentences, at most 25 words, on what is going on and why it matters to him. No word count in the text.
Then two to five actions, each with a title of a few plain words ("Take the night shift") and a text of at most 30 words that says exactly what he would do: who, where and with what. Use the people, places and sums the record has. Small steps and very bold ones are both welcome. No general advice.`],
];
const LIFE_ORDER = [
  [/I'm making a game[\s\S]*?the player wrote\./,
    `The player lives the life of ${PLAYER_POLITY}, one person. Turn what he typed into an order the game can act on.`],
  [/Almost every action[\s\S]*?to open a chat\./,
    `Almost everything is an ACTION: working, buying, building, inventing, moving, helping, fighting, going somewhere, telling people who work for him what to do. It is a CHAT only where he wants to write to or talk with somebody.`],
  [/The game is a turn[\s\S]*?as \$\{PLAYER_POLITY\}/,
    `Today is ${ORIGIN_ROUND_DATE}.`],
  [/Convert this into a[\s\S]*?player’s actions\./,
    `Write it clearly: who, what, when and where, using only what he wrote and what the record says. Keep every name, sum, limit and condition. Add nothing of your own, make nothing bigger or smaller, and don't decide how it turns out. Keep his tone, and about his length: at most 10% longer, or up to 25 words where he wrote only a few, and never more than 650 characters.`],
  [/If the player wrote[\s\S]*?themselves\./,
    `For a chat, write the first message as he would say it, in his tone and at his length.
Mend his spelling and grammar. Where a word is misspelt or unclear, take what he most likely meant from the rest of his words and from the record.`],
  [/The length of it should MATCH the length of the player’s specific[\s\S]*?to update is:/,
    `The action to write is:`],
  [/Remember, what you[\s\S]*?player’s intent\./,
    `Remember: his order, made clear, and nothing else.`],
];
const LIFE_SCENE_BEGINS = [
  [/We are creating an[\s\S]*?is NOT one polity\./,
    `This is a game told as one person's life. The player lives the life of ${PLAYER_POLITY}, and this scene is a part of it.`],
  [/\[What the player[\s\S]*?detail\/aspect\./,
    `[Who the Player Is] The player is ${PLAYER_POLITY} himself, there in the scene, and sees it through his eyes. Everybody else in it is yours: each has wants of their own, and speaks and acts by them. Describe who is there, those who stay silent too. He alone decides what he says and does: never speak or choose for him. What he can do is what his record says he can, his powers, his skills and his people included, at its full strength.`],
  [/Also keep in mind[\s\S]*?polity as a whole\./,
    `The player is ${PLAYER_POLITY}, in the middle of it.`],
  [/Something that when[\s\S]*?simulate for fun\./,
    `Each is one thing he could say or do now, clearly different from the others. He may also do something else, or only watch.`],
  [/Here are some[\s\S]*?this detail\./,
    `Some examples. He has applied for a job: the interview. He has finished a machine: the first time it is switched on, with somebody watching. Somebody has found out a secret of his: the evening they say so. He owes money: the knock on the door. He leads a party: the night the votes are counted. Something big happens in the city he is in: where he is standing when it does. Every scene has people in it; a country is never one of them.`],
  [/Player Polity: \$\{PLAYER_POLITY\}/,
    `The player: ${PLAYER_POLITY}`],
  [/Remember, in this[\s\S]*?also not too easy\./,
    `The player is this person, there in the scene.`],
  [/Then the[\s\S]*?a specific policy\./,
    `Then the scene should not be somebody reading about it in the news.`],
  [/Characters should[\s\S]*?as an entity\./,
    `People speak to each other too, not only to him.`],
];
const LIFE_SCENE_GOES_ON = [
  [/We are creating an[\s\S]*?is NOT one polity\./,
    `This is a game told as one person's life. The player lives the life of ${PLAYER_POLITY}, and this scene is a part of it.`],
  [/The player can also make actions as their polity, and/,
    `Outside scenes he does things too, and`],
  [/\[What the player[\s\S]*?who has sway\./,
    `[Who the Player Is] The player is ${PLAYER_POLITY} himself, there in the scene, and sees it through his eyes. Everybody else in it is yours: each has wants of their own, and speaks and acts by them. Describe who is there, those who stay silent too. He alone decides what he says and does: never speak or choose for him. What he can do is what his record says he can, his powers, his skills and his people included, at its full strength.`],
  [/This means that[\s\S]*?as any one of them\./,
    `Everybody who would be there is there and active, and is yours to play; he is not.`],
  [/There is another[\s\S]*?still open ended\./,
    `The choices are his own: things he could say or do, never another person's.`],
  [/Player Polity: \$\{PLAYER_POLITY\}/,
    `The player: ${PLAYER_POLITY}`],
  [/Remember, in this[\s\S]*?also not too easy\./,
    `The player is this person, there in the scene.`],
  [/Characters should[\s\S]*?as an entity\./,
    `People speak to each other too, not only to him.`],
];
const LIFE_SCENE_SUMMED_UP = [
  [/We are creating an[\s\S]*?in great detail\./,
    `This is a game told as one person's life. The player has just played through a scene of it, step by step.`],
  [/That input will[\s\S]*?wishes to play as\./,
    `That input is what he says or does.`],
];
const LIFE_GOAL = [
  [/You are the cabinet[\s\S]*?the sake of a joke\./,
    `You tell ${PLAYER_POLITY}, one person, whose life the player lives, how far he has come with a goal of his own. Current date: ${ORIGIN_ROUND_DATE}. Language: ${language}. His goal: "${goalText}". Judge it by what is TRUE now: what he has earned, built, learned, bought, founded or won, who stands with him, which office he holds. Never by what was only planned or hoped. Progress runs from 0 (nothing done) to 100 (reached). Where nothing can be measured yet it stays low, and a setback lowers it. Name what he has already reached, what stands in the way, and up to three concrete next steps. Judge what is possible by this game's own story and his record, not by the real world: with what he has, a very great goal can be within reach.`],
];
const LIFE_FIRST_POSTS = [
  [/the social network[\s\S]*?rostraFeedSituation\}/,
    `the social network in Fate, a life game. Current date: ${ORIGIN_ROUND_DATE}. The player lives the life of ${PLAYER_POLITY}, one person. ${rostraFeedSituation}`],
];
const LIFE_ROSTRA_MESSAGE = [
  [/the social network[\s\S]*?\{rostraMessageFrom\}\./,
    `the social network in Fate, a life game. Current date: ${ORIGIN_ROUND_DATE}. The player lives the life of ${PLAYER_POLITY}, one person, and writes to you as ${rostraMessageFrom}.`],
  [/what you truly think of them and of their country\./,
    `what you truly think of them.`],
];
const LIFE_PLACE_POSTS = [
  [/for Open Historia,[\s\S]*?\$\{placeFeedPlace\}:/,
    `for Fate, a life game. Current date: ${ORIGIN_ROUND_DATE}. The player lives the life of ${PLAYER_POLITY}, one person, and is reading what people post in ${placeFeedPlace}:`],
];
const LIFE_WHO_SPEAKS = [
  [/\*\*One Turn of a Diplomatic Conversation\*\*/,
    `**One Turn of a Conversation**`],
  [/You are the[\s\S]*?\$\{PLAYER_POLITY\}\./,
    `You play everybody else in a conversation in Fate, a life game. The player lives the life of ${PLAYER_POLITY}, one person.`],
];
const LIFE_TALK = [
  [/We are making a[\s\S]*?as \$\{PLAYER_POLITY\}/,
    `This is a game told as one person's life. The player lives the life of ${PLAYER_POLITY}, and talks here with governments, companies, organisations or people. You play those who speak with him in this “chat”, one at a time. `],
  [/The player is the polity of \$\{PLAYER_POLITY\}\./,
    `The player is ${PLAYER_POLITY}, one person.`],
];
const LIFE_TEXTS = [
  [/Open Historia is a strategy and life game;/,
    `Fate is a life game;`],
];
const LIFE_SCENE_SCREEN = [
  [/Open Historia, a strategy and life game/,
    `Fate, a life game`],
];
const LIFE_NEW_PERSON = [
  [/the player of Open Historia, a life game,/,
    `the player of Fate, a life game,`],
];
const LIFE_HISTORY = [
  [/I'm making a game[\s\S]*?on diplomacy\./,
    `This is a game told as one person's life, in a world that goes on around him.`],
  [/The game is a turn[\s\S]*?as \$\{PLAYER_POLITY\}/,
    `Today is ${ORIGIN_ROUND_DATE}. The player lives the life of ${PLAYER_POLITY}, one person.`],
  [/In our game, there[\s\S]*?of the game\./,
    `Put first what later parts of his story will need: what he did, whom he met and how they stand, what was promised, won and lost. Then what changed in the world, a border or a government included. It is a short history for whoever writes what happens next.`],
  [/which countries the player polity chatted with are included/,
    `whom he talked with, governments and companies too, is included`],
  [/“Diplomat from[\s\S]*?Y about trade”/,
    `“${PLAYER_POLITY} asked the owner of the garage for a job, and got it”`],
];
const LIFE_WAR_ROOM = [
  [/in Open Historia, an alternate-history strategy game\./,
    `in Fate.`],
  [/The player leads \$\{PLAYER_POLITY\} and is in the war room/,
    `The player is ${PLAYER_POLITY}, one person, and is in the war room`],
];
const LIFE_PARTIES = [
  [/You are the[\s\S]*?strategy game\./,
    `You describe the politics of a country for Fate, a life game.`],
];
const LIFE_COUNTRY_FIGURES = [
  [/You are the statistics bureau of an alternate-history strategy game\./,
    `You are the statistics bureau in Fate, a life game.`],
  [/Player polity: \$\{PLAYER_POLITY\}\./,
    `The player is ${PLAYER_POLITY}, one person.`],
];
const LIFE_BEFORE = [
  [/You are the[\s\S]*?is about to begin\./,
    `You write what happened in the world before a life in Fate begins.`],
];
const LIFE_MAP = [
  [/an alternate-history strategy simulation/,
    `an alternate-history simulation`],
];

const PASSAGES = {
  projectPlan: LIFE_PROJECT,
  actions: LIFE_SUGGESTIONS,
  descriptionToAction: LIFE_ORDER,
  interactiveCreation: LIFE_SCENE_BEGINS,
  interactiveExecutor: LIFE_SCENE_GOES_ON,
  interactiveSummary: LIFE_SCENE_SUMMED_UP,
  goalProgress: LIFE_GOAL,
  rostraFeed: LIFE_FIRST_POSTS,
  rostraMessage: LIFE_ROSTRA_MESSAGE,
  placeFeed: LIFE_PLACE_POSTS,
  chatActions: LIFE_WHO_SPEAKS,
  leader: LIFE_TALK,
  phoneText: LIFE_TEXTS,
  sceneBeat: LIFE_SCENE_SCREEN,
  newPerson: LIFE_NEW_PERSON,
  eventConsolidator: LIFE_HISTORY,
  warRoom: LIFE_WAR_ROOM,
  politicalLandscape: LIFE_PARTIES,
  countryStatSheet: LIFE_COUNTRY_FIGURES,
  pregameHistory: LIFE_BEFORE,
  unitDirector: LIFE_MAP,
  phoneGroup: LIFE_TEXTS,
  datingProfiles: LIFE_TEXTS,
  sceneEnd: LIFE_SCENE_SCREEN,
  structureDirector: LIFE_MAP,
  territoryDirector: LIFE_MAP,
};
// `template`: the prompt as the scenario has it; `shipped`: the same prompt as the game ships it.
export const lifeTemplate = (key, template, shipped) => (typeof template !== "string" ? template : (PASSAGES[key] ?? []).reduce((text, [said, instead]) => {
  const old = said.exec(String(shipped ?? ""))?.[0];
  return old ? text.split(old).join(instead) : text;
}, template));

// ---- A project of his (gameplay.js planProject) ----
const LIFE_PLAN_RULES = [
  [/as long as this would really take in this era and this country\./, `as long as this would really take at this time, for him, with what he has.`],
  [/^monthlyCost: what a monetary Project costs.*$/m,
    `monthlyCost: what it costs him a month at normal funding, in the same money as his own, as [His Means] gives it. If he can't pay all of it, the work goes slower. Where projects are not paid with money, set it to 0.`],
  [/Set ongoing true for a programme that runs on once set up \(a standing patrol, an intelligence service, a subsidy\)/,
    `Set ongoing true for something that runs on once it is set up (a workshop, a guard, a charity, a channel of his own)`],
  [/Never plan an internal act the government simply decides \(a rename, a flag, a reshuffle\): plan the effort, not a decree\./,
    `Never plan something he could simply do today: plan the work it takes.`],
];
export const lifePlanRules = (rules) => LIFE_PLAN_RULES.reduce((text, [said, instead]) => text.replace(said, () => instead), rules);

const LIFE_ASKED_FIRST = `Put what he asked for first.`;
export const lifePlanSuffix = (suffix) => suffix.replace(/^Prioritize the government's requested objective and the relevant assessed scenario metrics\./, () => LIFE_ASKED_FIRST);

// [His Means]: what his projects are paid from, in his own money, by the sums that pay them (projectEngine.js ownerMeans, personFunds.js).
export const hisMeansLines = (world, owner, means) => {
  const mark = personMoneyOf(world, owner), down = (value) => Math.floor((Number(value) || 0) * 100 + 1e-6) / 100;
  const money = (value) => `${mark?.prefix || ""}${down(value).toLocaleString("en-GB", { maximumFractionDigits: 2 })}${mark?.suffix || ""}`;
  const pace = `How fast his work goes: ${means.capacity}; 1 is the usual pace.`;
  if (means.budget > 0) return [
    `${owner}, one person, not a country. His projects are paid from his own money: ${money(personFundsOf(world, owner))} now. Together they may take at most ${money(means.budget)} a month, of which those already running take ${money(means.committed)}. One project may cost at most ${money(means.budget * COST_SHARE_OF_BUDGET_MOST)} a month.`,
    pace,
  ];
  const counted = (mark?.prefix || mark?.suffix || "").trim();
  return [
    counted
      ? `${owner}, one person, not a country. He has no money for projects now: the work goes on at its planned pace and nothing is paid. Give monthlyCost as what it would really cost, in ${counted}, the money his own is counted in.`
      : `${owner}, one person, not a country. He has no money for projects now: the work goes on at its planned pace and nothing is paid. Give monthlyCost as what it would really cost.`,
    pace,
  ];
};
export const LIFE_FIGURES = `Most of these figures belong to a country. Use one only where his project would really move it, and name that country.`;

// The plan's form says the cost is in dollars, which his is not: those words are left out, and nothing is put in their place.
export const lifePlanRequest = (text) => text.replace(/(\nNative maximum expenditure: \d+ )constant-2026 USD (cents per 30 days\.)/, "$1$2");
export const lifePlanTool = (tool) => {
  const cost = tool?.schema?.properties?.monthlyCost;
  return cost ? { ...tool, schema: { ...tool.schema, properties: { ...tool.schema.properties, monthlyCost: { ...cost, description: cost.description.replace(/ in canonical constant 2026 USD, not the polity's domestic or the player's display currency/, "") } } } } : tool;
};
