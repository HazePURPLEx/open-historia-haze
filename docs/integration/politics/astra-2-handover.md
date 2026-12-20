# Astra 2 · Domestic simulation

Branch politics-simulation from 7529f7852209853f2a97de6052020fd14da8f90a. Initial contract for integration and UI. No shared files touched.

“Ask Sarah if she’d stand for the local council. Help if she agrees. Don’t spend anything.” Resolve an existing person, call applyDomesticAction with kind stand and limit 0. On acceptance expect selection and nomination deadlines, one election result, no personal debit and no powers transferred to the player.

Import from src/runtime/domesticPolitics.js. Pure synchronous functions:

- domesticView(world, context) returns {polity, parties, government, chamber, offices, careers, terms, results, bills, laws, news}. Arrays except polity, government and chamber. Unknown allocation stays unknown.
- applyDomesticAction(world, context, action) returns {world, outcome, reason, ids, due, next}. Save returned world only for saved. Other outcomes are blocked, pending or replay. Use {id, kind, personId, officeId, partyId, limit} as applicable. Stand with officeId council or commons. Also join, leave, withdraw, resign, campaign, fund, motion.
- advanceDomesticPolitics(world, context) returns world at context.date. Call on every committed skip even without orders. domesticPermission(world, context, personId, power, jurisdiction) returns boolean.
- Trusted context from engine only: {campaignId, polity, date, playerId, player, people}. player is the existing Fortune owner. people is an array of {id,name,polity,district,eligible,consent,support,reputation}. Require affirmative eligibility verified independently of residence. Follower consent is accept, decline or defer from the character system. Scores 0–100. Do not derive consent from loyalty. Missing jurisdiction needs clarification. Never accept context from AI output.
- Astra 1 owns confirmation, campaign and actor guards, undo coverage for world.domesticPolitics and linked schedule/character/balance/laws, direct dock checks, chat routing, notices and translation. Use only in solo life. Keep national and shared game handling intact.
