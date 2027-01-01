/*! Open Historia — what somebody's traits do where they work © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every size is a number on the Rules & AI page (rules/numbers.js NATURE), and in a game without traits all of it does nothing. Nobody is ever worth less for
// a trait: what somebody Greedy keeps is less than they bring. Nothing here is told to the AI. Pure.
import { ruleNumber } from "../rules/numbers.js";
import { ledBy } from "../space/age/governed.js";
import { YOU } from "../family/tree.js";
import { answerWith } from "./asked.js";
import { geneStep, hasNatures, natureOf } from "./index.js";

const sized = (world, kind, step) => (step ? ruleNumber(world, `n-${kind}${6 + step}`) : 0);
const most = (world, sum) => Math.min(ruleNumber(world, "n-most"), sum);
const EARNS = Object.freeze(["ambitious", "ruthless", "greedy"]);
// What the life traits of somebody add to what they run, in hundredths, and what part of it reaches him.
const earning = (world, { life }) => most(world, EARNS.reduce((sum, key) => sum + (life.includes(key) ? ruleNumber(world, `n-${key}`) : 0), 0));
const leaves = (world, { life }) => (life.includes("greedy") ? 1 - ruleNumber(world, "n-keeps") / 100 : 1);

/** What whoever runs a company does for it: { growth, sells }, each a multiplier. */
export const runsCompany = (world, name) => {
  const one = natureOf(world, { name }); if (!one) return { growth: 1, sells: 1 };
  return { growth: 1 + most(world, sized(world, "c", one.genes.mind.step)) / 100, sells: (1 + earning(world, one) / 100) * leaves(world, one) };
};
/** The same in a few words: "grows 15% faster, makes 15% more money and keeps 5% of it", or "". */
export const runsSaid = (world, name) => {
  const one = natureOf(world, { name }); if (!one) return "";
  const faster = most(world, sized(world, "c", one.genes.mind.step)), more = earning(world, one), keeps = one.life.includes("greedy") ? ruleNumber(world, "n-keeps") : 0;
  return [faster ? `grows ${faster}% faster` : "", more ? `makes ${more}% more money${keeps ? ` and they keep ${keeps}% of it` : ""}` : ""].filter(Boolean).join(", ");
};
/** What whoever governs a place makes of one of its lines ("mind" is its research), or of its "money". */
export const governs = (world, who, what) => {
  const one = what === "mind" || what === "money" ? natureOf(world, who) : null; if (!one) return 1;
  return what === "mind" ? 1 + most(world, sized(world, "", one.genes.mind.step)) / 100 : (1 + earning(world, one) / 100) * leaves(world, one);
};
/** How much quicker research is at a place, for whoever governs it. */
export const quickerAt = (world, place) => ledBy(world, place, "mind");
/** What part of the loyalty they would lose a governor loses. */
export const losesLoyalty = (world, who) => (natureOf(world, who)?.life.includes("loyal") ? Math.max(0, 1 - ruleNumber(world, "n-loyal") / 100) : 1);
/** Whether somebody wants to rise: whoever is Ambitious, and in a game without traits `was`. */
export const wantsToRise = (world, who, was = false) => (hasNatures(world) ? Boolean(natureOf(world, who)?.life.includes("ambitious")) : Boolean(was));
/** How many years longer somebody lives for their Health. */
export const yearsMore = (world, who) => sized(world, "h", geneStep(world, who, "health"));
/** How much likelier a grown-up finds somebody for their Looks. */
export const findsSooner = (world, who, date) => 1 + sized(world, "", geneStep(world, who, "looks", date)) / 100;
// His own bars grow faster by what he was born with.
const BY = Object.freeze({ intellect: "mind", charm: "looks", publicProfile: "looks", fitness: "body" });
export const growsFaster = (world, bar) => (BY[bar] ? 1 + sized(world, "", geneStep(world, YOU, BY[bar])) / 100 : 1);
answerWith({ runsCompany, governs, losesLoyalty, wantsToRise, growsFaster, quickerAt });

// What a trait does, in plain words with this scenario's own numbers, for whoever presses it. None that isn't so.
const less = "It begins to help at 7. Under that it costs nothing.";
/** `as`: "you" for him. A list of sentences. */
export const geneDoes = (world, gene, step, as = "") => {
  const by = sized(world, "", step), him = as === YOU;
  if (him && gene === "looks") return ["Everybody who sees you goes by it.", step ? `Your Charm and Fame grow ${by}% faster.` : less];
  if (!step) return [less];
  if (gene === "mind") return [`Runs a company: it grows ${sized(world, "c", step)}% faster.`, `Governs a world: its research is ${by}% quicker.`, ...(him ? [`Your Intellect grows ${by}% faster.`] : [])];
  if (gene === "looks") return [`In your family: finds somebody ${by}% sooner.`];
  if (gene === "body") return him ? [`Your Fitness grows ${by}% faster.`] : ["Does nothing at work yet."];
  if (gene === "health") return him ? ["Does nothing for you yet."] : [`In your family: lives about ${sized(world, "h", step)} years longer.`];
  return ["Does nothing at work yet."];
};
export const lifeDoes = (world, key) => {
  const n = (id) => ruleNumber(world, `n-${id}`);
  if (key === "greedy") return [`What they run makes ${n("greedy")}% more money, and they keep ${n("keeps")}% of it.`];
  if (key === "ruthless") return [`What they run makes ${n("ruthless")}% more money.`];
  if (key === "ambitious") return [`What they run makes ${n("ambitious")}% more money. As a governor they want to rise.`];
  if (key === "loyal") return [`As a governor they lose ${n("loyal")}% less loyalty to you.`];
  return ["Does nothing at work yet."];
};
