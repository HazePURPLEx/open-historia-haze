# Plan: the three Mirrors (approved by the owner, 2026-12-20)

Status (2026-12-20, 05:00): Parts 1, 2 and 3 (engine and page) done and in the trunk; the 6.2 scenario content waits on the owner's approval of the drafts sent in chat. After screenshots in `mirrors-after/` (rendered with the real page and a stand-in world, headless Chrome). End-to-end check: 68 of 68.

Previously: approved, not started. Trunk `fix-advisor-integration` at `adf75ecf`. Scenario changes ship as Fate London Roboticist 6.2 (built from 6.1 like 6.1 was from 6.0: only the fields named here change; every guidance passage within its editor limit, `src/runtime/roboticist61.test.js` shows how to check).

## Part 1: Sophie (engine)

1. **Her picks reach the Advisor.** `mirrorsBlock` (`src/runtime/mirrors.js`) computes `picks` and never prints them. Print each (name, about, status, what she said) in the Advisor's block. Test: two picks appear with their status.
2. **All her code phrases in her own chat.** Once `knows: "yes"`, her text chat and scenes (`herMirrorText`, used by `sceneHer.js` and the phone text in `gameplay.js`) get every `code` line with its meaning, as the Advisor does; none before. Test: "Shall we kneel together?" present only once she knows him.
3. **Her weekly news never runs dry.** `settleMirrors` stops once the 12 authored `doings` are used. After that, the skip writes one new deed a week from her job and recent deeds (through the skip's own characterUpdates `circle update | deed:` path, which `mirrorsBlock(..., { skip: true })` already asks for). Skip any authored doing that mentions her husband once `husband.left`. Test: six months keeps adding deeds after week 12; no husband lines after she left.
4. **Recognition by text** (Part 3 below).

## Part 2: the same page for Valeria and Seraphina

- Make `src/Game/GameUI/sophieTab.jsx` one Mirror page for any of the three: each section shows only where her record has it (no husband section for the two who have none). A tab for each on the Character screen (`character.jsx`, today the single `hers` tab).
- Engine places that assume one Mirror with `craves` (`mirrorsBlock`: `mirrors.find((m) => m.craves)`) work for every Mirror that has it: her meter, her missing-you texts (`asks`), `fedTonight` already loops all.
- Scenario 6.2 content, drafted for the owner's approval before it ships, in Sophie's voice. Like Sophie's, each one's `code` lines and `asks` are double meanings about what wins her (owner, 2026-12-20): Seraphina's about rough sex in soldiers' talk ("Are we still on for sparring?" = do you want it rough tonight; "I need a debrief. Hands-on." = I need you, hard, today; "Gloves off this time." = don't hold back; "I've been off the range too long." = too long since you took me properly; "The contract's open-ended." = no limits tonight), Valeria's about being ordered about in briefings and clearances ("I'm awaiting instructions." = tell me what to do; "Is that an order?" = make it one):
  - Seraphina: `feeds` (a Bedroom act for rough, intense sex: check the Bedroom's acts first; a night is recognised only when the act name matches), `craves`, `secret` (Warlord era), about 7 `code` lines in soldiers' and contracts' language, about 7 `asks`, and her equivalent of Sophie's account: Gaskell Group men and protection at his disposal.
  - Valeria: the same, with being ordered about as her act, the Architect era for her secret, code in briefings and clearances, and MI5 intelligence quietly found for him as her equivalent.

## Part 3: recognition by text, all three

Each Mirror's chat gets the recognition rule: when he says or texts something only the two of them share (her own line below, her secret, their past, her code), she knows it is him at once and reacts as the rules say (relief, anger at the wait, tears). Her chat files it as the Advisor does: `[LEDGER] mirror | name: <her> | knows: yes`. Anything vaguer stays a stranger's riddle.

Recognition lines (scenario 6.2, each on her record, e.g. a `recognise` field, and in her chat's prompt while she does not know him):

| Mirror | Line |
| --- | --- |
| Seraphina | "You ended the world because I went soft. I didn't." |
| Valeria | "Our child still calls you Mother." |
| Sophie | "The saint can come down from the balcony now." |
| All three (once all are his) | "Blood, Shadows and Light. I came back for all of you." |

## Before (owner's game, 2026-12-20)

Screenshots in `mirrors-before/`: Sophie's page top and bottom, and the Mirrors page with all three. The Women section's tabs are The Mirrors, Sophie and Dick: the new pages go beside Sophie's. One layout fault to fix with the shared page: on Sophie's page the "Your secret" card stretches to the height of "In front of people" and stands mostly empty.

## Order and checks

Part 1 items 1 to 3, then the page for all three, then 6.2 content once its drafts are approved, then recognition. Each step: tests, an update notice (minor cards; the page for all three may warrant a theme), the full suite (only the language packs and multiplayer key check are known failures), then fast-forward the trunk. No paid AI calls.
