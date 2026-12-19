// A missing Advisor Action proposal is an incomplete reply, not authorization.
// The same parser that the Advisor panel uses still owns proposal validation.
// No inferred operation, approval or world mutation happens here.
import { parseAdvisorReply } from "./advisorReply.js";
import { actionProposalsFromReply } from "./advisorActionReview.js";
import { parseUnambiguousContainer } from "../AI/politicalWorldV3/factTransportJson.js";

const ACTIONS_ONLY = /^```actions[ \t]*\r?\n([\s\S]*?)\r?\n```[ \t]*$/;
const UNRESOLVED = "The advisor's Action paperwork could not be completed for review. No Action was queued; ask for the missing proposal.";

export const completeAdvisorActionReply = async ({ reply, canPropose, check, allowedUnitTypes = null }) => {
  const source = String(reply ?? "");
  const current = parseAdvisorReply(source, { allowedUnitTypes });
  // Existing malformed blocks already have native errors; never replace them
  // or ask another model to reinterpret the original operation.
  // Invalid public-statement paperwork has its own review/diagnostic route.
  // Do not turn a rejected speech into a missing Action or spend a repair call.
  if (!canPropose || current.actionsProposal !== null || current.actionBlockProblems.length > 0 || current.publicProblems.length > 0) {
    return { reply: source, status: "skipped", problem: "" };
  }
  // Receipts are derived from accepted native parsing, not the advisor's claims.
  // They inform the bounded semantic check without granting any Action authority.
  const delivered = {
    deployments: current.deployments?.length ?? 0,
    projects: current.projectsProposal?.length ?? 0,
    diplomaticDrafts: current.messageDrafts?.length ?? 0,
    institutionDrafts: current.institutionDrafts?.length ?? 0,
    publicStatements: current.publicDrafts?.filter(Boolean).length ?? 0,
  };
  let response;
  try {
    response = String(await check({ delivered })).trim();
  } catch {
    return {
      reply: source, status: "unavailable",
      problem: "The advisor's Action-completeness check was unavailable. No Action was queued; check for a review card before proceeding.",
    };
  }
  if (response === "NO_MISSING_ACTION") {
    return { reply: source, status: "none", problem: "" };
  }
  if (response === "UNRESOLVED_ACTION") {
    return { reply: source, status: "unresolved", problem: UNRESOLVED };
  }
  // Completion can ONLY supply an actions fence, never a projects, deploy,
  // institution or diplomatic operation. Reject extra text or extra fences.
  const match = ACTIONS_ONLY.exec(response);
  if (!match) {
    return { reply: source, status: "unresolved", problem: UNRESOLVED };
  }
  // The bounded format check has one job: return a single complete array of
  // new draft Actions. Do not salvage its own broken JSON, guess an omitted
  // field, accept duplicate keys or allow another structured operation.
  let operations;
  try { operations = parseUnambiguousContainer(match[1]); } catch {
    return { reply: source, status: "unresolved", problem: UNRESOLVED };
  }
  if (!Array.isArray(operations) || !operations.length || operations.some(op =>
    !op || typeof op !== "object" || Array.isArray(op)
    || Object.keys(op).some(key => !["title", "text", "kind"].includes(key))
    || typeof op.title !== "string" || !op.title.trim()
    || typeof op.text !== "string" || !op.text.trim()
    || (Object.hasOwn(op, "kind") && !["action", "chat"].includes(op.kind)))) {
    return { reply: source, status: "unresolved", problem: UNRESOLVED };
  }
  // Use the same native review limits as actual Action cards. This does not
  // create a message or mutate the board; the real reply still needs review.
  const validation = actionProposalsFromReply(operations, "advisor-reply-completenesscheck");
  if (validation.problems.length || validation.proposals.length !== operations.length) {
    return { reply: source, status: "unresolved", problem: UNRESOLVED };
  }
  const proposed = parseAdvisorReply(response);
  if (!Array.isArray(proposed.actionsProposal) || proposed.actionsProposal.length === 0
      || proposed.actionBlockProblems.length || proposed.text
      || proposed.projectsProposal || proposed.deployments?.length || proposed.institutionDrafts?.length
      || proposed.messageDrafts?.length || proposed.publicDrafts?.length || proposed.chartConfig
      // There is no canonical planned-order reference in the bounded check.
      // It may only recover a CREATE draft, never guess an edit/remove target.
      || proposed.actionsProposal.some((op) => !op || typeof op !== "object" || Array.isArray(op)
        || Object.hasOwn(op, "id") || Object.hasOwn(op, "remove"))) {
    return { reply: source, status: "unresolved", problem: UNRESOLVED };
  }
  return { reply: source.trimEnd() + "\n\n" + response, status: "recovered", problem: "" };
};
