/*! Open Historia — how what is changed on People is kept © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The writes of People, as the Inner Circle and the Household had them: a card, what they are to him, and the household's records, each in one
// write, entered in the history of changes as his own. Nothing is written while a turn is being worked out, nor in a shared game.
import { useState } from "react";
import { inSharedGame } from "../../../multiplayer/client/sharedGameBridge.js";
import { ageOn, bornFromAge, normalizeBorn } from "../../../runtime/ages.js";
import { withCardsHandedOut } from "../../../runtime/character.js";
import { ROMANTIC_STAGES, nameTaken, normalizeCircle, withPerson, withStage, withoutPerson } from "../../../runtime/circle.js";
import { withContact } from "../../../runtime/contacts.js";
import { mutateWorldState } from "../../../runtime/gameState.js";
import { homeAction } from "../../../runtime/homeLife.js";
import { cardsHandedOut, normalizeHousehold, withAttraction, withHouseholdStats, withLooks, withRecord, withStageRecord } from "../../../runtime/household.js";
import { settleAges, withRenamed } from "../../../runtime/people.js";
import { personalAction } from "../../../runtime/personalLife.js";
import { privateAction } from "../../../runtime/privateContinuity.js";
import { withRecordChange } from "../../../runtime/recordChanges.js";
import { withWantTyped } from "../../../runtime/wants.js";
import { assertNoTurnRunning } from "../../AI/simulationStatus.js";
import { requestDiplomaticChat } from "../chat.jsx";
import { profileOf, recordOf } from "../circleKit.jsx";

// `game`: { country, gameDate, round }; `circle`: his people as they are read.
export const useRecords = (game, circle) => {
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const gameDate = game?.gameDate || "", locked = inSharedGame();

  const write = async (change) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      // Entered in the history of changes as the player's own (runtime/recordChanges.js).
      await mutateWorldState((world) => withRecordChange(world, settleAges(change({ ...world, circle: normalizeCircle(world?.circle) }), gameDate), { source: "You (Inner Circle)", date: gameDate, round: Number(game?.round) || 0, player: game?.country || "" }));
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  // What they are to him, on the card and the household's lists in one write, with a girlfriend's own boxes.
  const staged = (world, person, stage, extra = null) => {
    const card = withStage(person, stage, gameDate);
    const before = recordOf(world.household, person.name);
    const romance = stage === "girlfriend" || stage === "wife";
    let kept = world.household;
    if (before || romance) {
      kept = withStageRecord(kept, person.name, stage, { date: gameDate });
      const record = romance && extra ? recordOf(kept, person.name) : null;
      if (record) kept = withRecord(kept, stage === "wife" ? "brides" : "girlfriends", { ...record, ...extra });
    }
    return { ...world, circle: withPerson(world.circle, card), ...(kept ? { household: kept } : {}) };
  };
  // A person saved from their form, each part where it is kept. Renamed onto another card's name, it is refused and
  // said: it overwrote that card (review, 2026-12-10).
  const save = async ({ does, doesWas, works, notHuman, looks10, appearance, personality, life, likes, limits, togetherSince, secret, deceiving, cover, suspicion, foundOut, foundBy, ...draft }) => {
    if (nameTaken(circle, draft)) {
      setError(`${draft.name} already has a card.`);
      return "";
    }
    // Born: a date or a year as typed, or their age now, kept as the year it gives (runtime/ages.js).
    const born = normalizeBorn(draft.born) && !/^\d{1,3}$/.test(String(draft.born).trim()) ? normalizeBorn(draft.born) : bornFromAge(draft.born, gameDate);
    const years = ageOn(born, gameDate) ?? NaN;
    const was = draft.id ? circle.people.find((person) => person.id === draft.id) : null;
    const stage = years < 18 && ROMANTIC_STAGES.includes(draft.stage) ? "met" : draft.stage || "";
    const card = {
      ...withWantTyped(draft, draft, was), born, loyalty: "",
      ...(does !== doesWas ? { title: "", role: does } : {}),
      ...(notHuman ? {} : { species: "" }),
      group: works || (stage === "friend" || stage === "family" ? "friend" : "people"),
      stage: was?.stage || "",
    };
    const saved = await write((read) => {
      const world = was && was.name !== draft.name ? withRenamed(read, was.name, draft.name) : read;
      const next = staged(world, card, stage, { since: togetherSince, ...(stage === "girlfriend" ? { secret, deceiving, cover, suspicion: Number(suspicion) || 0, foundOut, foundBy } : {}) });
      // Her profile: her looks and number only where he changed them (they are then his: the Advisor never changes
      // them), and who she is.
      let home = next.household ?? null;
      const profile = () => profileOf(home, draft.name) || {};
      if (appearance.trim() !== String(profile().looks || recordOf(home, draft.name)?.looks || "")) home = withLooks(home, draft.name, appearance, years);
      if ((Number(looks10) || 0) !== (Number(profile().attraction) || 0)) home = withAttraction(home, draft.name, looks10, years);
      const self = { personality, life, likes, limits };
      if (Object.keys(self).some((key) => String(self[key]).trim() !== String(profile()[key] || ""))) home = withRecord(home, "profiles", { ...profile(), name: profile().name || draft.name, ...self });
      return { ...next, ...(home ? { household: home } : {}) };
    });
    return saved ? String(draft.name).trim() : "";
  };
  const remove = async (person) => {
    return write((world) => ({ ...world, circle: withoutPerson(world.circle, person.id), ...(recordOf(world.household, person.name) ? { household: withStageRecord(world.household, person.name, "") } : {}) }));
  };
  // A direct chat with them: made a contact first, with who they are, unless the world already knows the name (a
  // scenario's own channel), then opened in the diplomacy panel (runtime/contacts.js, chat.jsx).
  const talk = async (person) => {
    setError("");
    try {
      assertNoTurnRunning();
      let target = "";
      // A secret agent's contact says nothing of the deal: the note is what the world may read of them.
      const who = person.group === "secret" ? "a private contact of his" : [person.title, person.role, { friend: "a friend of his", people: "someone in his life" }[person.group] || "one of his inner circle"].filter(Boolean).join("; ");
      await mutateWorldState((world) => {
        // One of his circle: a person, but not of the household (runtime/contacts.js kind, review, 2026-12-10).
        const made = withContact(world, { name: person.name, who, player: game?.country || "", kind: "circle" });
        target = made.name;
        return made.made ? made.world : null;
      });
      // Opening the chat panel takes this one's place in the dock (one panel open at a time).
      if (target) requestDiplomaticChat(target);
    } catch (caught) {
      setError(String(caught?.message || caught));
    }
  };
  const setStage = (person, stage) => write((world) => staged(world, person, stage));

  // Every change is one write of the records, with the player's stats following them.
  const keep = async (change, personal = null) => {
    setBusy(true);
    setError("");
    try {
      assertNoTurnRunning();
      await mutateWorldState((world) => {
        const before = normalizeHousehold(world?.household);
        if (personal) {
          const next = personal.home ? homeAction(world,personal.action,gameDate) : (personal.action.private ? privateAction : personalAction)(world, personal.id, personal.action, gameDate, game.country);
          return next === world ? world : withRecordChange(world, next, { source: "Personal life", date: gameDate, round: game.round, player: game.country });
        }
        const household = change(before);
        // A black card marked given (or taken back) here comes off (or goes back on) his sheet's card item too.
        const cards = withCardsHandedOut(world?.character, cardsHandedOut(before, household));
        // Entered in the history of changes as the player's own (runtime/recordChanges.js).
        return withRecordChange(world, withHouseholdStats({ ...world, household, ...(cards.taken ? { character: cards.character } : {}) }, game.country), { source: "You (Household)", date: gameDate, round: Number(game?.round) || 0, player: game?.country || "" });
      });
      return true;
    } catch (caught) {
      setError(String(caught?.message || caught));
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, locked, save, setStage, remove, talk, keep };
};
