/*! Open Historia — filing the household's changes from the replies that make them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A keeper's reply (the scenario's Velvet or Scarlet, in their diplomacy channels) and the Advisor's carry the
// household's changes as [HOUSEHOLD] lines, and the Advisor its night and household reports (runtime/household.js).
// Here they are filed into the world as the reply arrives, the player's Brides and Children stats follow the records,
// and the reply is handed back without the lines. A reply from anyone else is left as it is. The Advisor's [CHARACTER]
// lines change the player's character sheet the same way (runtime/character.js), Fortune moved by what was paid, and its
// [SCHEDULE] lines his schedule (runtime/schedule.js).

import { isSimulationBusy } from "./simulationStatus.js";
import { getLibraryState } from "../../runtime/library.js";
import { assertActorStamp } from "../../../server/runtimeActorTransition.js";
import { playerWriteOptions } from "../../runtime/playerControlActions.js";
import { isSharedMultiplayerSession } from "../../multiplayer/client/sharedGameBridge.js";
import { applyFilingSteps, filingReplay, prepareFilingSteps, rejectedTurn, validFilingTurn } from "../../runtime/advisorFiling.js";
import { proposalsOf, heldNote, marksAsked, orderLinesIn, vetAdvisorReply, withProposal } from "../../runtime/advisorProposals.js";
import { applyOrderLines } from "../../runtime/advisorCommands.js";
import { fileAiReply } from "../../runtime/ais.js";
import { robotNamed } from "../../runtime/robotPeople.js";
import { notHis } from "../../runtime/notHis.js";
import { underAges } from "../../runtime/sceneGate.js";
import { mutateWorldState, readEventsState, readGameData } from "../../runtime/gameState.js";
import { cardsHandedOut, cultNamed, fileReply, householdNameFor, keepsHousehold, keeperRole, normalizeHousehold, withContactSpoken, withGifts, withHouseholdStats, withoutReportBlocks } from "../../runtime/household.js";
import { isPersonContact } from "../../runtime/contacts.js";
import { companyAccountOf, fortuneOf, normalizeCharacter, parseAmount, readCharacterLines, cardsTakenIn, fileCharacterReply, withCardsHandedOut, withHomeNamed, wornIdentity } from "../../runtime/character.js";
import { fileScienceReply, statBoundsFrom } from "../../runtime/science.js";
import { flattenStatSheetRows, loadStatSheetDefinition } from "../../runtime/statsSheet.js";
import { logDebugEvent } from "../../runtime/debugLog.js";
import { withRecordChange, withUnsaved } from "../../runtime/recordChanges.js";
import { fileScheduleReply } from "../../runtime/schedule.js";
import { fileGovernmentReply } from "../../runtime/government.js";
import { fileCircleReply } from "../../runtime/circle.js";
import { keepEditedCompanyDecisions } from "../../runtime/companyDesk.js";
import { fileVentureReply } from "../../runtime/ventures.js";
import { fileFirmLines } from "../../runtime/firmsForSale.js";
import { fileDealReply } from "../../runtime/deals.js";
import { fileThreadReply } from "../../runtime/lifeThreads.js";
import { fileVoteReply, homeNow } from "../../runtime/votes.js";
import { fileLawReply } from "../../runtime/hisOffice.js";
import { fileArmyReply } from "../../runtime/hisPart.js";
import { fileReligionReply } from "../../runtime/religions/advisor.js";
import { fileNetReply } from "../../runtime/net/byChat.js";
import { withStatPushes } from "../../runtime/countrySums.js";
import { withRegionPushes } from "../../runtime/regions/days.js";
import { fileRegionReply } from "../../runtime/regions/lines.js";
import { getActiveWorldDirection } from "../../runtime/gameFeatures.js";
import { leaderOf } from "../../runtime/socialFeed.js";
import { keepsPerson, readPersonLines } from "../../runtime/person.js";
import { fileStreetsReply } from "../../runtime/turf/told.js";
import { fileLedgerReply } from "../../runtime/warlordsLedger.js";
import { fileParagonReply } from "../../runtime/paragonsLedger.js";
import { fileBookReply } from "../../runtime/dicksBook.js";
import { fileHerRecognition, fileMirrorsReply, mirrorLinesIn } from "../../runtime/mirrors.js";
import { fileFormsReply } from "../../runtime/threeForms.js";
import { fileWebReply } from "../../runtime/webTold.js";
import { fileHouseReply } from "../../runtime/theHouse.js";
import { giftedOnCards, settleAges } from "../../runtime/people.js";
import { agesRightedBy, withAdultsNoted } from "../../runtime/ageRight.js";

const HAS_SOMETHING = /\[AI\]|\[HOUSEHOLD\]|\[CHARACTER\]|\[SCIENCE\]|\[SCHEDULE\]|\[CIRCLE\]|\[VENTURES?\]|\[DEALS?\]|\[DECISIONS?\]|\[PRESS\]|\[INVESTORS?\]|\[GOVERNMENT\]|\[STORYLINES?\]|\[(?:PUSH|COUNTRY|STAND|LAW|ARMY|NET|RELIGION)\]|\[(?:LEDGER|MIRROR|WAR|WARLORD'?S? LEDGER|SHADOW LEDGER|PARAGON'?S? LEDGER)\]|\[HOME\]|\[STATS?\]|\[YOU\](?=[^\n]*\|)|\[(FOR SCARLET|NIGHT LOG|NIGHT REPORT|FOR VELVET|FOR THE RECORDS)\]/i;

// Whether a reply carries anything to file (outside its ``` code fences).
export const hasRecordLines = (reply) => HAS_SOMETHING.test(withoutFences(reply).text);
// A record line the model labelled ("Filed: [DEAL] update | …", "**Saved:** [VENTURE] …") is the record line it is: the
// label in front of one of the tags above is taken off, so each record's reader (anchored to a line's start) reads it.
// By the tag alone, never by the label's words: GLM 5.3 wrote "Filed: " before every record line it gave, and none of
// them was filed by the reply (a contract signed in the chat: HazePURPLEx, 2026-12-21).
const LABELLED = new RegExp(`^([ \\t>]*)[*_]{0,2}[A-Za-z]{2,12}[*_]{0,2}:[*_]{0,2}[ \\t]*(?=${HAS_SOMETHING.source})`, "gim");
// The tag with a colon after it ("[CHARACTER]: item add | …"), or the line as a row of a table, is that line too: the first was taken out of the
// reply and filed nowhere, the second shown to him as it stood.
const COLONED = new RegExp(`^([ \\t>*_-]*(?:${HAS_SOMETHING.source})[*_]{0,2}):[*_]{0,2}[ \\t]*(?=[A-Za-z])`, "gim");
// (The tags have a group of their own, so the line is the second.)
const IN_A_ROW = new RegExp(`^[ \\t]*\\|[ \\t]*(?=(?:${HAS_SOMETHING.source}))(.*?)[ \\t]*\\|?[ \\t]*$`, "gim");
// (Outside ``` fences: a block is shown as it was written.)
export const unlabelRecordLines = (reply) => {
  if (typeof reply !== "string") return reply;
  const { text, blocks } = withoutFences(reply);
  return withFences(text.replace(LABELLED, "$1").replace(IN_A_ROW, "$2").replace(COLONED, "$1 "), blocks);
};

// A ``` fenced block is what the Advisor shows (an example of a line, an actions block), never a change: the readers
// are given the reply with each block set aside behind a mark, and the block is put back in what is shown (review,
// 2026-12-10).
const FENCED = /```[\s\S]*?```/g;
// (Plain text: the readers take out characters out of the ordinary.)
const markOf = (index) => `{{oh-fence-${index}}}`;
function withoutFences(reply) {
  const blocks = [];
  const text = String(reply ?? "").replace(FENCED, (block) => markOf(blocks.push(block) - 1));
  return { text, blocks };
}
const withFences = (text, blocks) => blocks.reduce((shown, block, index) => shown.split(markOf(index)).join(block), String(text ?? ""));
// The [ORDER] lines, done by the game and not shown as written (advisorProposals.js).
const withoutOrderLines = (text) => String(text ?? "").split("\n").filter((line) => !orderLinesIn(line).length).join("\n");

// `speaker`: who wrote the reply; `advisor`: the Advisor wrote it, and its reports are filed too. What it changed is
// entered in the history of changes (runtime/recordChanges.js) as `journalId`, by `source` (the Advisor, or the
// speaker), for `messageId` where it came from one: the reply shows it, with its Undo, by that id.
// `asked`: the player's own message the Advisor answered, where the caller knows it. Then its lines are checked first
// (runtime/advisorProposals.js): what the Advisor marks as only asked about, or would last where he sent nothing but
// questions, is held as a proposal he can confirm with "do it", repeats are filed once, and [ORDER] lines are done only through the game's own
// parser (advisorCommands.js applyOrderLines). Without `asked`, filing is as it always was (a reply he ticked lines of).
// One of the Mirrors in her own chat (a text, her chat window): the one change hers to make is that she knows him
// (runtime/mirrors.js fileHerRecognition). Her Mirror lines are taken out of what is filed and shown either way.
export const prepareHouseholdFiling = async (reply, options = {}, game = {}) => {
  const speaker = String(options?.speaker ?? "").trim();
  if (!options?.advisor && !options?.fromSkip && speaker) {
    const { lines, rest } = mirrorLinesIn(reply);
    if (lines.length) {
      const apply = await prepareFiling(rest, options, game);
      return (world) => {
        const out = apply(world);
        const knew = fileHerRecognition(out.world, lines, speaker, { date: String(game?.gameDate || "") });
        return knew.changed ? { ...out, world: knew.world, notes: [...out.notes, ...knew.notes] } : out;
      };
    }
  }
  return prepareFiling(reply, options, game);
};
const prepareFiling = async (reply, { speaker = "", advisor = false, mayLaunch = true, fromSkip = false, sceneId = "", sceneParticipants = [], asked = null, proposalId = "", typed = [] } = {}, game = {}) => {
  const original = String(reply ?? "");
  // `typed`: the record lines he typed himself in the message, already filed as his (main.jsx): the reply's repeat of
  // one is not his purchase again.
  const vetted = advisor && !fromSkip && ((asked !== null && asked !== undefined) || marksAsked(original)) ? vetAdvisorReply(withoutFences(original).text, { asked, filed: typed }) : null;
  const orders = vetted ? orderLinesIn(vetted.reply) : [];
  const pendingPayment = vetted?.held.some(companyPayment);
  const parts = vetted && [withoutOrderLines(vetted.reply), pendingPayment
    ? 'Transfer pending. No money moved. Say "do it" to approve the proposed changes.'
    : heldNote(vetted.held)];
  // Put the authoritative status before any unverified narrative.
  const whole = vetted ? withFences((pendingPayment ? parts.reverse() : parts).filter(Boolean).join("\n\n"), withoutFences(original).blocks) : original;
  const { text, blocks } = withoutFences(whole);
  if (vetted && (vetted.held.length || orders.length)) {
    const inner = HAS_SOMETHING.test(text) ? await prepareHouseholdFiling(whole, { speaker, advisor, mayLaunch, fromSkip, sceneId, sceneParticipants }, game) : (world) => ({ world, reply: whole, notes: [] });
    return (world) => {
      const id = proposalId || `proposal-${String(game?.round ?? "")}-${String(game?.gameDate || "")}-${original.length}`;
      let start = withProposal(world, { id, player: String(game?.country || ""), date: String(game?.gameDate || ""), lines: vetted.held });
      const ordered = orders.length ? applyOrderLines(start, orders.map((row) => row.text), { player: String(game?.country || ""), date: String(game?.gameDate || ""), round: Number(game?.round) || 0, id }) : { world: start, notes: [] };
      const out = inner(ordered.world);
      return { ...out, reply: [out.reply, ...ordered.notes].filter(Boolean).join("\n"), notes: [...out.notes, ...(vetted.held.length ? [`${vetted.held.length} proposed change(s) held for his confirmation`] : []), ...ordered.notes] };
    };
  }
  if (!HAS_SOMETHING.test(text)) return world => ({ world, reply: whole, notes: [] });
  const restored = (filed) => (blocks.every((_, index) => String(filed).includes(markOf(index))) ? withFences(filed, blocks) : whole);
  const date = String(game?.gameDate || "");
  const player = String(game?.country || "");
  const bounds = advisor && /\[SCIENCE\]/i.test(text) ? statBoundsFrom(flattenStatSheetRows(await loadStatSheetDefinition().catch(() => null) || {})) : {};
  // The events his storylines are worked out from, only where the reply lets one go.
  const threadEvents = advisor && !fromSkip && /\[STORYLINES?\]/i.test(text) ? await readEventsState().catch(() => []) : null;
  return before => {
    // Who is an adult before this reply is kept on their card, so that a slip can be put right, and only for that same person (runtime/ageRight.js).
    const noted = withAdultsNoted(before, date);
    // A wrong age he has told the Advisor of is put right first, so that everything else in the reply finds it so .
    const ages = advisor && !fromSkip ? agesRightedBy(noted, text, date) : null, world = ages ? ages.world : noted;
    let shown = text, notes = [];
    // (A record that would make a person of a robot he built is not filed, and the reply says so: runtime/robotPeople.js.)
    const robots = new Set(), robot = (name) => { const one = robotNamed(world, name); if (one) robots.add(one.name); return Boolean(one); };
    // (Nor a night, a lover or an arrangement of somebody under 18, of his family, or of anybody who truly lives: runtime/notHis.js.)
    const young = (name) => Boolean(notHis(world, name, date)), under = underAges(world, date);
    const told = (filed) => [filed, ...[...robots].map((name) => `${name} is a robot you built, so nobody was added. If it's somebody else, give their surname too.`)].filter(Boolean).join("\n\n");
      // Only the keepers the records name, and the Advisor, write to them; a cult's channel its own members alone (its
      // head announces a promotion there).
      const household = normalizeHousehold(world?.household);
      const ownCult = cultNamed(household, String(speaker).trim());
      // A woman of his records in her own chat files her own night report (herNightReport), and nothing else.
      const herself = !advisor && !ownCult && !keeperRole(speaker, world?.household) && String(speaker).trim() ? householdNameFor(household, String(speaker).trim(), { loose: true }) : "";
      if (!advisor && !keeperRole(speaker, world?.household) && !ownCult && !herself) return { world: before, reply: whole, notes: [] };
      const filed = herself
        ? (() => {
          const done = fileReply(household, text, { date, reports: true, hers: true, robot, young, under, kinds: ["night", "lover", "chronicle", "spoke", "pregnancy"] });
          return { ...done, reply: withoutReportBlocks(done.reply) };
        })()
        : fileReply(household, text, { date, reports: advisor, sceneId, sceneParticipants, robot, young, under, kinds: !advisor && ownCult ? ["sister", "member"] : null, cult: !advisor && ownCult ? ownCult.name : "" });
      // The character sheet is the Advisor's alone to change.
      const sheetOnly = advisor ? fileCharacterReply(world, filed.reply, { player, date }) : { world, changed: false, notes: [], reply: filed.reply };
      // What he decides of London's streets, done as a press on the Underworld page would do it (runtime/turf/told.js); then the Warlord's Ledger on the
      // sheet (runtime/warlordsLedger.js): his enemies and his turf. The Advisor's too.
      const streets = advisor ? fileStreetsReply(sheetOnly.world, sheetOnly.reply, { player, date }) : { world: sheetOnly.world, changed: false, notes: [], reply: sheetOnly.reply };
      const ledgers = advisor ? fileLedgerReply(streets.world, streets.reply, { date }) : streets, warBook = { ...ledgers, changed: ledgers.changed || streets.changed, notes: advisor ? [...streets.notes, ...ledgers.notes] : [] };
      // And the Paragon's Ledger (runtime/paragonsLedger.js): what he brings to the world, and his movements.
      const ledger = advisor ? fileParagonReply(warBook.world, warBook.reply, { date }) : { world: warBook.world, changed: false, notes: [], reply: warBook.reply };
      const sheet = { ...sheetOnly, world: ledger.world, reply: ledger.reply, changed: sheetOnly.changed || warBook.changed || ledger.changed, notes: [...sheetOnly.notes, ...warBook.notes, ...ledger.notes] };
      // And the science (runtime/science.js), the Advisor's too.
      const science = advisor ? fileScienceReply(sheet.world, sheet.reply, { date, round: Number(game?.round) || 0, player, bounds }) : { world: sheet.world, changed: false, notes: [], reply: sheet.reply };
      // And his schedule (runtime/schedule.js), the Advisor's too.
      const scheduled = advisor ? fileScheduleReply(science.world, science.reply, { date, source: "Advisor" }) : { world: science.world, changed: false, notes: [], reply: science.reply };
      if (scheduled.changed) scheduled.world = withHomeNamed(scheduled.world, science.world?.schedule?.settings?.home);
      // And his inner circle and friends (runtime/circle.js), the Advisor's too.
      const people = advisor ? fileCircleReply(scheduled.world, scheduled.reply, { date, robot, righted: ages?.lines }) : { world: scheduled.world, changed: false, notes: [], reply: scheduled.reply };
      // And his government's institutions (runtime/government.js), the Advisor's too.
      const state = advisor ? fileGovernmentReply(people.world, people.reply, { date, polity: player }) : { world: people.world, changed: false, notes: [], reply: people.reply };
      // And where he lives and his own stats (runtime/person.js), the Advisor's too.
      const own = advisor && keepsPerson(state.world) ? readPersonLines(state.world, state.reply, { date, player }) : { world: state.world, changed: false, notes: [], reply: state.reply };
      // And his ventures (runtime/ventures.js), the Advisor's too.
      // (A firm he buys first, with the money for it, so that a line after it can name it: firmsForSale.js. Never one read back off a story.)
      const bought = advisor && mayLaunch && !fromSkip ? fileFirmLines(own.world, own.reply, { date, player }) : { world: own.world, changed: false, notes: [], reply: own.reply };
      const lined = advisor ? fileVentureReply(bought.world, bought.reply, { date, mayLaunch, as: wornIdentity(bought.world?.character)?.name || "" }) : { world: own.world, changed: false, notes: [], reply: own.reply };
      const made = { ...lined, changed: lined.changed || bought.changed, notes: [...bought.notes, ...lined.notes] };
      if (made.changed && mayLaunch && !fromSkip && vetted) {
        made.world = keepEditedCompanyDecisions(own.world, made.world, player);
      }
      // And his deals, and what he has settled (runtime/deals.js), the Advisor's too: what is read back off a story
      // signs nothing, and off a time skip's speaks for the other side alone.
      const dealt = advisor ? fileDealReply(made.world, made.reply, { date, player, leader: leaderOf(made.world, player)?.name || player, maySign: mayLaunch, skip: fromSkip }) : { world: made.world, changed: false, notes: [], reply: made.reply };
      // And his AIs (runtime/ais.js), the Advisor's alone: "build 100 Minor AIs and put them on Z-ed support".
      const minds = advisor && !fromSkip ? fileAiReply(dealt.world, dealt.reply) : { world: dealt.world, changed: false, notes: [], reply: dealt.reply };
      // And a storyline of his life he has had enough of (runtime/lifeThreads.js), by its name.
      const letGo = threadEvents ? fileThreadReply(minds.world, minds.reply, { events: threadEvents }) : { world: minds.world, changed: false, notes: [], reply: minds.reply };
      // And what he did for a side of a vote (runtime/votes.js), by the size his Advisor says it was.
      // (A line about one place of his country alone is that place's, runtime/regions/lines.js, and the country's by its share.)
      const placed = advisor && !fromSkip && /\[COUNTRY\]/i.test(letGo.reply) ? fileRegionReply(letGo.world, letGo.reply, { country: homeNow(letGo.world), date }) : { regions: [], stats: [], notes: [], reply: letGo.reply };
      const voted = advisor && !fromSkip && /\[(?:PUSH|COUNTRY|STAND)\]/i.test(placed.reply) ? fileVoteReply(letGo.world, placed.reply, { date, player, beats: getActiveWorldDirection()?.scriptedEvents }) : { world: letGo.world, changed: false, notes: [], reply: placed.reply, stats: [] };
      if (voted.stats.length || placed.stats.length) voted.world = withStatPushes(voted.world, [...voted.stats, ...placed.stats], date);
      if (placed.regions.length) { voted.world = withRegionPushes(voted.world, placed.regions, date); voted.changed = true; voted.notes = [...placed.notes, ...voted.notes]; }
      // And a law of the country he leads (runtime/hisOffice.js), made as he decides it.
      const lawful = advisor && !fromSkip && /\[LAW\]/i.test(voted.reply) ? fileLawReply(voted.world, voted.reply, { player, date, round: Number(game?.round) || 0 }) : { world: voted.world, changed: false, notes: [], reply: voted.reply };
      // And his part in a war (runtime/hisPart.js): it waits for the war's next day.
      const armed = advisor && !fromSkip && /\[ARMY\]/i.test(lawful.reply) ? fileArmyReply(lawful.world, lawful.reply, { date, player, beats: getActiveWorldDirection()?.scriptedEvents }) : { world: lawful.world, changed: false, notes: [], reply: lawful.reply };
      // And what he does on the Net (runtime/net/byChat.js), as a press there would do it.
      const netted = advisor && !fromSkip && /\[NET\]/i.test(armed.reply) ? fileNetReply(armed.world, armed.reply, { date, player, beats: getActiveWorldDirection()?.scriptedEvents }) : { world: armed.world, changed: false, notes: [], reply: armed.reply };
      // And what he does for a religion (runtime/religions/advisor.js), as a press on the Political map would do it.
      const believed = advisor && !fromSkip && /\[RELIGION\]/i.test(netted.reply) ? fileReligionReply(netted.world, netted.reply, { date, player, beats: getActiveWorldDirection()?.scriptedEvents }) : { world: netted.world, changed: false, notes: [], reply: netted.reply };
      const days = { ...scheduled, world: believed.world, reply: believed.reply, changed: scheduled.changed || people.changed || state.changed || own.changed || made.changed || dealt.changed || minds.changed || letGo.changed || voted.changed || lawful.changed || armed.changed || netted.changed || believed.changed };
      shown = days.reply;
      notes = [...(ages?.notes || []), ...filed.notes, ...sheet.notes, ...science.notes, ...scheduled.notes, ...people.notes, ...state.notes, ...own.notes, ...made.notes, ...dealt.notes, ...minds.notes, ...letGo.notes, ...voted.notes, ...lawful.notes, ...armed.notes, ...netted.notes, ...believed.notes];
      // A black card he gave (or took back), as the records now say, comes off (or goes back on) the card item on his
      // sheet, by whoever recorded it: the Advisor or a keeper. Not twice where the Advisor's own lines gave it.
      let after = days.world;
      const handed = filed.changed ? cardsHandedOut(household, filed.household) : 0;
      if (handed) {
        const cards = withCardsHandedOut(after.character, handed, { already: advisor ? cardsTakenIn(filed.reply, world?.character) : 0 });
        if (cards.taken) {
          after = { ...after, character: cards.character };
          notes.push(cards.note);
        }
      }
      // What he gave a woman of his records goes on her profile and in the chronicle (household.js withGifts).
      let household2 = filed.changed ? filed.household : null;
      if (sheet.gifts?.length) {
        const gifts = withGifts(household2 || household, sheet.gifts, { date, people: giftedOnCards(after), under });
        if (gifts.given.length) {
          household2 = gifts.household;
          notes.push(...gifts.given.map((gift) => `gift to ${gift.name}: ${gift.item}`));
        }
      }
      // What his three forms keep of his women (runtime/threeForms.js), last: someone new this reply has her card, and
      // her age on it, by now.
      const asked = advisor ? fileFormsReply(household2 ? { ...after, household: household2 } : after, shown, { date }) : null;
      // And how it stands with the women from his past lives (runtime/mirrors.js).
      const mirrored = asked ? fileMirrorsReply(asked.world, asked.reply, { date }) : null;
      // And the little black book his talking voice keeps (runtime/dicksBook.js).
      const booked = mirrored ? fileBookReply(mirrored.world, mirrored.reply, { date }) : null;
      // And what he has learned of a woman on his web (runtime/webTold.js).
      const webbed = booked ? fileWebReply(booked.world, booked.reply, { date }) : null;
      // And which way the parties go in a vote a woman of his has brought (runtime/theHouse.js).
      const housed = webbed ? fileHouseReply(webbed.world, webbed.reply) : null;
      const forms = asked ? { world: housed.world, reply: housed.reply, changed: asked.changed || mirrored.changed || booked.changed || webbed.changed || housed.changed, notes: [...asked.notes, ...mirrored.notes, ...booked.notes, ...webbed.notes, ...housed.notes] } : null;
      if (forms) {
        shown = forms.reply;
        notes.push(...forms.notes);
        if (forms.changed) { after = forms.world; household2 = null; }
      }
      // (What his Advisor's lines asked and could not be done as written, said under the reply: it went to the diagnostics alone.)
      const unsaved = advisor && !fromSkip ? [...(ages?.refused || []), ...(filed.refused || []), ...(people.refused || []), ...(sheetOnly.warnings || []), ...(scheduled.warnings || []), ...(lined.warnings || []), ...(dealt.warnings || [])] : [];
      if (unsaved.length) notes = notes.filter((note) => !unsaved.includes(note));
      if (!filed.changed && !sheet.changed && !science.changed && !days.changed && !forms?.changed && world === noted) return { world: before, reply: told(restored(shown)), notes: [], unsaved };
      // Ages as their cards keep them, brought up to today, and whoever has died or left him (runtime/people.js settleAges).
      const next = withHouseholdStats(settleAges(household2 ? { ...after, household: household2 } : after, date), player);
      return { world: next, reply: told(restored(shown)), notes, unsaved };
  };
};

// "Do it" used to save the approval first and file its lines in a second write.
// For a company transfer, stage the whole proposal in memory instead. Return no
// fileLines to the legacy second writer, including on rejection. Only the local
// chief's guarded command path calls this, never the model's reply.
const companyPayment = line => readCharacterLines(line).find(op => op.kind === "business" && op.op === "money");
export const heldProposalId = (world, player) => proposalsOf(world, player).findLast(row => row.status === "held")?.id || "";

export async function confirmBusinessTransfer(before, command, { player, date, round, id, proposalId }) {
  const lines = command?.fileLines;
  if (!lines?.length) return command;
  const transfers = lines.map(companyPayment);
  if (!transfers.some(Boolean)) return command;
  const refuse = text => ({ world: before, text });
  const held = proposalsOf(before, player).findLast(row => row.status === "held");
  if (!proposalId || held?.id !== proposalId || held.date !== date ||
      before.recordChanges?.some(row => row.id === id) ||
      JSON.stringify(held.lines) !== JSON.stringify(lines)) {
    return refuse("The proposal has changed or expired. Please review it again.");
  }

  // Apply accompanying setup records first, so a newly opened account can
  // receive its first deposit. A failed transfer discards the entire draft.
  const rest = lines.filter((_, index) => !transfers[index]);
  let draft = command.world;
  if (rest.length) {
    const apply = await prepareHouseholdFiling(rest.join("\n"), { advisor: true }, { country: player, gameDate: date, round });
    draft = keepEditedCompanyDecisions(draft, apply(draft).world, player);
  }
  const invalid = () => refuse("Check the company, amount and available funds. Nothing was transferred.");
  const pennies = n => Math.round(Number(n) * 100);
  for (const [index, op] of transfers.entries()) {
    if (!op) continue;
    const { name, amount, price, value, from, to } = op.fields;
    const sum = pennies(parseAmount(amount || price || value));
    const firm = companyAccountOf(draft.character, name);
    if (!Number.isSafeInteger(sum) || sum <= 0 || !firm || firm.heldBy || firm.stake <= 0 ||
        ["closed", "sold"].includes(firm.status) || (from && to) ||
        normalizeCharacter(draft.character).businesses.filter(b => b.name.toLowerCase() === name?.toLowerCase()).length !== 1) return invalid();
    const opening = fortuneOf(draft, player);
    const result = fileCharacterReply(draft, [lines[index]], { player, date });
    const closing = fortuneOf(result.world, player);
    const posted = companyAccountOf(result.world.character, name);
    const change = pennies(posted?.bank) - pennies(firm.bank);
    if (!result.changed || change !== (to ? -sum : sum)) return invalid();
    const personal = pennies(closing) - pennies(opening);
    // The character writer distinguishes company earnings from an owner's
    // transfer. Verify both sides without parsing its human-readable notes.
    const earned = pennies(posted.taxable || 0) - pennies(firm.taxable || 0);
    if (earned === sum && !to) {
      if (personal !== 0) return invalid();
    } else if (earned !== 0 || opening == null || closing == null || personal !== -change || closing < 0) return invalid();
    draft = result.world;
  }
  const world = withRecordChange(before, draft, { id, messageId: id + "-reply", player, date, round, source: "Advisor (confirmed proposal)" });
  return { world, recordChangeId: id, text: "Company transfer saved." };
}

export const fileHouseholdReply = async (reply, { speaker = "", advisor = false, journalId = "", source = "", messageId = "", since = null, mayLaunch = true, fromSkip = false, guard = null, asked = null, typed = [] } = {}) => {
  reply = unlabelRecordLines(String(reply ?? ""));
  const whole = reply;
  if (!HAS_SOMETHING.test(withoutFences(whole).text) && !(advisor && orderLinesIn(whole).length)) return whole;
  let outcome;
  try {
    const game = await readGameData({ force: true });
    // `typed`: his own typed lines, filed already this message: passed on, or the Advisor's repeat of them is filed
    // again (Astra 1's retest, 2026-12-20: the watch bought twice through this wrapper).
    const apply = await prepareHouseholdFiling(reply, { speaker, advisor, mayLaunch, fromSkip, asked, typed, proposalId: messageId || journalId }, game);
    await mutateWorldState(async (world) => {
      if (guard && !await guard(world)) return null;
      // A legacy checker must not re-file a handled turn under another journal ID.
      if (advisor && world?.advisorOrders?.processed?.some?.(r =>
          (journalId && r?.id === journalId) || (messageId && r?.id === messageId))) return null;
      if (world?.recordChanges?.some(entry => (journalId && entry?.id === journalId) ||
          (messageId && entry?.filing && (entry.messageId === messageId || entry.id === messageId)))) return null;
      outcome = apply(world);
      if (outcome.world === world && !outcome.unsaved?.length) return null;
      const entry = {
        id: journalId, source: source || (advisor ? "Advisor" : String(speaker || "").trim() || "Unknown"),
        date: String(game?.gameDate || ""), round: Number(game?.round) || 0, player: String(game?.country || ""), messageId,
      };
      const saved = outcome.world === world ? world : withRecordChange(since ? { ...world, ...since } : world, outcome.world, entry);
      const next = withUnsaved(saved, outcome.unsaved, entry);
      return next === world ? null : next;
    });
    if (outcome?.notes.length) logDebugEvent("household", `Household records: ${outcome.notes.join("; ")}.`, undefined, { verbose: true });
  } catch (error) {
    logDebugEvent("household", "The household's changes in a reply could not be filed.", error);
    return whole;
  }
  return outcome?.reply ?? whole;
};

// He wrote to someone: a person he messages is on the household's contacts, with his number, and her last word dated
// (runtime/household.js withContactSpoken). Only a person made a contact (runtime/contacts.js), never a government or
// a scenario's channel (nor one of his circle, his institutions or a cult: isPersonContact), and only in a game that
// keeps a household. A name the records already know her by, whole or by her first name ("Mia Torres" in the chat,
// "Mia" on the roster), dates that record; a new contact is made only where none matches (review, 2026-12-10).
export const noteHouseholdContact = async (name) => {
  try {
    const game = await readGameData({ force: true });
    const date = String(game?.gameDate || "");
    await mutateWorldState((world) => {
      // Nothing to note is no write at all (a null from the mutator writes nothing).
      if (!keepsHousehold(world) || !isPersonContact(world, name)) return null;
      const before = normalizeHousehold(world?.household);
      const known = householdNameFor(before, name, { loose: true }) || name;
      const after = withContactSpoken(before, known, date);
      return JSON.stringify(after.contacts) === JSON.stringify(before.contacts) ? null : { ...world, household: after };
    });
  } catch (error) {
    logDebugEvent("diplomacy", "Household: the contact could not be noted.", String(error?.message || error), { verbose: true });
  }
};


// The live adapter uses the same world queue and server-side campaign/actor
// fences as player edits. Tests substitute a disposable persistent store here.
export function createAdvisorFiler({
  mutate = mutateWorldState, readGame = readGameData, busy = isSimulationBusy,
  shared = isSharedMultiplayerSession, campaign = () => getLibraryState()?.activeGameId,
} = {}) {
  return async function fileTurn(input) {
    if (!validFilingTurn(input)) return rejectedTurn(input,"Missing or invalid chief request.");
    const turn = {...input, steps:input.steps.map(s=>({...s,lines:Array.isArray(s.lines) ? [...s.lines] : []}))};
    const current = () => !turn.signal?.aborted && !turn.shouldAbort?.() &&
      campaign() === turn.campaign && !shared();
    const matches = game => game?.country === turn.player && game.gameDate === turn.date &&
      Number(game.round) === turn.round;
    const stale = () => rejectedTurn(turn,"Request no longer current. Check Changes before retrying.");
    const wait = () => rejectedTurn(turn,"A turn or scene is active. Retry when it finishes.","pending");
    try {
      if (!current()) return stale();
      if (busy()) return wait();
      const game = await readGame({force:true});
      if (!matches(game) || !current()) return stale();
      const options = playerWriteOptions(game,turn.campaign);
      const steps = await prepareFilingSteps(turn,game,prepareHouseholdFiling);
      let outcome;
      const saved = await mutate(async world=>{
        if (!current() || !await turn.guard(world) || !current()) { outcome=stale(); return null; }
        if (busy() || world.scene || world.activeInteractive) { outcome=wait(); return null; }
        const prior = filingReplay(world,turn);
        if (prior) { outcome=prior; return null; }
        const {world:next,...receipt}=await applyFilingSteps(world,turn,game,steps,prepareHouseholdFiling);
        if (next===world) { outcome=receipt; return null; }
        const live=await readGame({force:true});
        try { assertActorStamp(options.expectedActor,live); } catch { outcome=stale(); return null; }
        if (!matches(live) || !await turn.guard(world) || !current()) { outcome=stale(); return null; }
        if (busy()) { outcome=wait(); return null; }
        outcome=receipt;
        return next;
      },options);
      if (!current()) return stale();
      if (outcome?.saved && !outcome.duplicate &&
          !saved?.recordChanges?.some(r=>r.id===turn.turnId && r.filing && !r.undone))
        return rejectedTurn(turn,"Save unconfirmed. Retry this same request.","failed");
      return outcome || stale();
    } catch (error) {
      logDebugEvent("advisor","Advisor record save not confirmed.",error);
      return rejectedTurn(turn,"Could not confirm the save. Retry this same request.","failed");
    }
  };
}

export const fileAdvisorTurn = createAdvisorFiler();
