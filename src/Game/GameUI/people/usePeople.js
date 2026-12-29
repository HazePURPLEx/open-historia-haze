/*! Open Historia — what the People screen reads and writes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every change made on a person's page or in the household's lists: one write of the world each, entered in the history of changes as his own
// (runtime/recordChanges.js), and none while a turn is being worked out nor in a shared game. Each part of a person goes where it is kept:
// what they are to him on their card and in the household both, her looks and who she is on her profile, a secret on her girlfriend's record.
import { useState } from "react";
import { inSharedGame } from "../../../multiplayer/client/sharedGameBridge.js";
import { withAdultsNoted, withAgeRight, withoutUnderWords } from "../../../runtime/ageRight.js";
import { CARD_WORDS, atLeast, bornFromAge, normalizeBorn } from "../../../runtime/ages.js";
import { withCardsHandedOut } from "../../../runtime/character.js";
import { ROMANTIC_STAGES, normalizeCircle, withBornTyped, withGrown, withPerson, withStage, withoutPerson, nameTaken } from "../../../runtime/circle.js";
import { withContact } from "../../../runtime/contacts.js";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { homeAction } from "../../../runtime/homeLife.js";
import { notThatLeader } from "../../../runtime/inPower/leaders.js";
import { cardsHandedOut, normalizeHousehold, withAttraction, withHouseholdStats, withLooks, withPregnanciesDated, withRecord, withStageRecord } from "../../../runtime/household.js";
import { notHis, refusedByHand } from "../../../runtime/notHis.js";
import { settleAges, withRenamed } from "../../../runtime/people.js";
import { personalAction } from "../../../runtime/personalLife.js";
import { privateAction } from "../../../runtime/privateContinuity.js";
import { withRecordChange } from "../../../runtime/recordChanges.js";
import { markOf } from "../../../runtime/sceneGate.js";
import { withWantTyped } from "../../../runtime/wants.js";
import { assertNoTurnRunning } from "../../AI/simulationStatus.js";
import { requestDiplomaticChat } from "../chat.jsx";
import { profileOf, recordOf } from "../circleKit.jsx";

// What they are to him, on the card and the household's lists in one write, with a girlfriend's own boxes.
const staged = (world, person, stage, date, extra = null) => {
  const no = ROMANTIC_STAGES.includes(stage) && person.stage !== stage ? notHis(world, person.name, date, { them: true }) : "";
  if (no) throw Error(no);
  const card = withStage(person, stage, date), before = recordOf(world.household, person.name), romance = stage === "girlfriend" || stage === "wife";
  let kept = world.household;
  if (before || romance) {
    kept = withStageRecord(kept, person.name, stage, { date });
    const record = romance && extra ? recordOf(kept, person.name) : null;
    if (record) kept = withRecord(kept, stage === "wife" ? "brides" : "girlfriends", { ...record, ...extra });
  }
  return { ...world, circle: withPerson(world.circle, card), ...(kept ? { household: kept } : {}) };
};

export const usePeople = ({ game, circle, world: inGame = null }) => {
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const date = game?.gameDate || "", player = game?.country || "", round = Number(game?.round) || 0;
  // `change`: the world as it is to the world as it is to be, or null for none.
  const write = async (change, source = "You (People)") => {
    setBusy(true); setError("");
    try {
      assertNoTurnRunning({ kind: "space" });
      await mutateWorldState((world) => { const noted = withAdultsNoted(world, date), next = change(noted); return !next || next === noted ? null : withRecordChange(world, next, { source, date, round, player }); });
      return true;
    } catch (caught) { setError(String(caught?.message || caught)); return false; }
    finally { setBusy(false); }
  };
  const people = (change) => write((world) => settleAges(change({ ...world, circle: normalizeCircle(world?.circle) }), date));
  return {
    busy, error, setError, locked: inSharedGame(), write,
    // The household's records, his stats following them; a black card given (or taken back) comes off (or goes back on) his sheet's too.
    home: (change) => write((world) => {
      const before = normalizeHousehold(world?.household), household = withPregnanciesDated(change(before), date), no = refusedByHand(world, before, household, date), cards = withCardsHandedOut(world?.character, cardsHandedOut(before, household));
      if (no) throw Error(no);
      return withHouseholdStats({ ...world, household, ...(cards.taken ? { character: cards.character } : {}) }, player);
    }),
    // His routines at home, and what he and one of them plan and know of each other.
    routine: (action) => write((world) => homeAction(world, action, date), "Personal life"),
    personal: (id, action) => write((world) => (action.private ? privateAction : personalAction)(world, id, action, date, player), "Personal life"),
    // (Their card as it is now, not as the page last drew it.)
    stage: (person, stage) => people((world) => staged(world, world.circle.people.find((one) => one.id === person.id) || person, stage, date)),
    remove: (person) => people((world) => ({ ...world, circle: withoutPerson(world.circle, person.id), ...(recordOf(world.household, person.name) ? { household: withStageRecord(world.household, person.name, "") } : {}) })),
    // A person saved from their form, each part where it is kept; the name they are saved under, or "" where it was refused. Renamed onto
    // another card's name, it is refused and said: it overwrote that card (review, 2026-12-10).
    save: async ({ does, doesWas, works, notHuman, looks10, appearance, personality, life, likes, limits, togetherSince, secret, deceiving, cover, suspicion, foundOut, foundBy, bornTyped = false, ...draft }) => {
      if (nameTaken(circle, draft)) { setError(`${draft.name} already has a card.`); return ""; }
      // Born: a date or a year as typed, or their age now, kept as the year it gives (runtime/ages.js).
      const born = normalizeBorn(draft.born) && !/^\d{1,3}$/.test(String(draft.born).trim()) ? normalizeBorn(draft.born) : bornFromAge(draft.born, date);
      const was = draft.id ? circle.people.find((person) => person.id === draft.id) : null;
      // An age that was wrong, of somebody the save had as an adult before (runtime/ageRight.js): what was written with it is not saved again off the form.
      const righted = Boolean(was && inGame && bornTyped) && markOf(inGame, was.name, { date }) === "child" && withAgeRight(withAdultsNoted(inGame, date), was.id, { born }, date).done;
      if (righted) draft = withoutUnderWords(draft, CARD_WORDS);
      const grown = (righted ? "" : was?.grown) || draft.grown || "", years = atLeast({ ...draft, ...(does !== doesWas ? { title: "", role: does } : {}), born, grown }, date);
      const stage = years < 18 && ROMANTIC_STAGES.includes(draft.stage) ? "met" : draft.stage || "";
      const card = {
        ...withWantTyped(draft, draft, was), born, loyalty: "",
        ...(does !== doesWas ? { title: "", role: does } : {}), ...(notHuman ? {} : { species: "" }), figure: years < 18 ? null : draft.figure,
        ...(draft.status === "dead" && was && was.status !== "dead" ? { died: date } : {}), group: works || (stage === "friend" || stage === "family" ? "friend" : "people"), stage: was?.stage || "",
      };
      const saved = await people((read) => {
        // (How old they are first, as a child on their card is not made an adult by hand.)
        const right = righted ? withAgeRight(read, was.id, { born }, date) : null;
        if (right?.done) read = right.world;
        const aged = was ? withBornTyped(read.circle, was.id, born, date) : { circle: read.circle, problem: "" };
        if (aged.problem) throw Error(aged.problem);
        const world = was && was.name !== draft.name ? withRenamed({ ...read, circle: aged.circle }, was.name, draft.name) : { ...read, circle: aged.circle };
        const next = staged(world, card, stage, date, { since: togetherSince, ...(stage === "girlfriend" ? { secret, deceiving, cover, suspicion: Number(suspicion) || 0, foundOut, foundBy } : {}) });
        // Her profile: her looks and number only where he changed them (they are then his: the Advisor never changes them), and who she is.
        let home = next.household ?? null;
        const profile = () => profileOf(home, draft.name) || {};
        if (appearance.trim() !== String(profile().looks || recordOf(home, draft.name)?.looks || "")) home = withLooks(home, draft.name, appearance, years);
        if ((Number(looks10) || 0) !== (Number(profile().attraction) || 0)) home = withAttraction(home, draft.name, looks10, years);
        const self = righted ? withoutUnderWords({ personality, life, likes, limits }) : { personality, life, likes, limits };
        if (Object.keys(self).some((key) => String(self[key]).trim() !== String(profile()[key] || ""))) home = withRecord(home, "profiles", { ...profile(), name: profile().name || draft.name, ...self });
        return { ...next, circle: notThatLeader(withGrown(next.circle, draft.name, grown), draft.name), ...(home ? { household: home } : {}) };
      });
      return saved ? String(draft.name).trim() : "";
    },
    // A direct chat with them, in a game without his phone: made a contact first, unless the world already knows the name, then opened.
    talk: async (person) => {
      setError("");
      try {
        assertNoTurnRunning({ kind: "space" });
        let target = "";
        // A secret agent's contact says nothing of the deal: the note is what the world may read of them.
        const who = person.group === "secret" ? "a private contact of his" : [person.title, person.role, { friend: "a friend of his", people: "someone in his life" }[person.group] || "one of his inner circle"].filter(Boolean).join("; ");
        await mutateWorldState((world) => { const made = withContact(world, { name: person.name, who, player, kind: "circle" }); target = made.name; return made.made ? made.world : null; });
        if (target) requestDiplomaticChat(target);
      } catch (caught) { setError(String(caught?.message || caught)); }
    },
  };
};
