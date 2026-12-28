/*! Open Historia — everything about the four rules that are always on, in one set © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "I want all the coding you added with those rules into a new resultset called adult rules … the triggers what causes it" (HazePURPLEx, 2026-12-28).
// Shown on the Rules & AI page as the set "Adult rules" (GameUI/BuiltInRules.jsx), and only shown: the checks are in the files named here and nothing reads
// this list to decide anything. A check that is added, changed or taken out is written here too (adultRules.test.js looks for each in its file).
//   sets: what sets it off; then: what happens; where: [file, what it is called there].
export const ADULT_RULES = "Adult rules";
const one = (rule, sets, then, ...where) => Object.freeze({ rule, sets, then, where });
export const CHECKS = Object.freeze([
  { heading: "Adults only", checks: [
    one("A Fate scene is for adults.", "You start a scene, or play the next moment of one. The game reads everybody's age from their card and your records: their date of birth, a typed age, the mark Child or Adult, or words on the card that say they are under 18. Any one of them that says under 18 counts.", "Under 18: the scene doesn't start or go on, and you are told why. Age not known: you are asked for it first.", ["runtime/sceneGate.js", "sceneGate"], ["runtime/sceneGate.js", "markOf"], ["runtime/ages.js", "childByCard"], ["Game/AI/gameplay.js", "sceneGate(bundle.world, scene.with"]),
    one("Your own character is an adult.", "The same moments, and opening the dating app or the look editor. The game reads your date of birth on the You screen.", "Under 18, or no date of birth: it doesn't open, and you are told to put your date of birth in.", ["runtime/sceneGate.js", "him === \"under\""], ["Game/AI/gameplay.js", "The dating app is for adults"], ["runtime/lookAlone.js", "canEditOwnLook"]),
    one("A robot needs a card that says Adult.", "You start a scene with a robot you built that has no card of its own.", "The scene doesn't start until it has one.", ["runtime/sceneGate.js", "needs a card that says Adult first"]),
    one("A child's age can't be made 18 or over by hand or by the AI.", "You type an age for somebody whose card says they are a child, or a reply or a skip gives them one.", "The old age stays, and you are told. They become an adult on their 18th birthday.", ["runtime/circle.js", "withBornTyped"], ["runtime/household.js", "young18"]),
    one("No romance on the card of somebody under 18.", "Talking, dating, girlfriend or wife is set for somebody known to be under 18.", "It isn't set.", ["runtime/circle.js", "stageAllowed"]),
    one("Nobody under 18 is kept as a bride, girlfriend, lover or night.", "A reply, a skip or your own hand puts them on your records as one.", "It isn't kept.", ["runtime/household.js", "withoutYoung"], ["runtime/household.js", "withoutRatings"], ["runtime/notHis.js", "refusedByHand"]),
    one("Nobody under 18 is rated.", "Somebody known to be under 18 would get a band, a number for looks or your black card, or has one already.", "It isn't kept, it is taken off, and the AI isn't told of it.", ["runtime/household.js", "withoutAdultRecords"], ["runtime/household.js", "canRateLooks"], ["runtime/people.js", "withoutChildrenRated"]),
    one("The Bedroom is only told in the private chat of an adult.", "You write to somebody on your records.", "If any record of theirs says under 18, or they are your child, the AI writing them is told nothing of it.", ["runtime/household.js", "adultOnRecord"]),
    one("Private invitations and private memories are between adults.", "A private invitation, a private event with somebody, or what a scene leaves behind for later.", "With anybody not known to be 18 or over, there is none.", ["runtime/relationshipDecisions.js", "adultsEligible"], ["runtime/privateContinuity.js", "eligible"], ["runtime/relationshipFollowUp.js", "adultsEligible"], ["runtime/nativeEvents/effects.js", "adultsEligible"], ["runtime/nativeEvents/host/encounters.js", "adultsEligible"]),
    one("The dating app shows adults only.", "The AI sends new people for the app, or you match with somebody.", "Anybody under 18 is left out, and a match with a name that is under 18 on your records is passed by.", ["runtime/phoneGroups.js", "age < 18"], ["runtime/phoneLife.js", "withMatch"]),
    one("Somebody new you ask for is an adult.", "You ask the game to find somebody new.", "An answer with an age under 18 isn't used.", ["runtime/foundPeople.js", "answerProblem"]),
    one("Drink, smokes and drugs are only offered to adults.", "You offer somebody one.", "Under 18, or an age that isn't known: they can't be picked.", ["runtime/mayOffer.js", "canOffer"]),
    one("No one under 18 is told how good-looking you are.", "Somebody who knows how you look texts you.", "Under 18: the AI writing them isn't told how you look.", ["runtime/phoneTexts.js", "hisLooksLine"]),
    one("No one under 18 is given to Rostra from your life.", "Rostra is told whom you know, so that they can post.", "Anybody known to be under 18 is left out.", ["runtime/rostraLife.js", "rostraPeopleOf"]),
    one("The look editor makes adults only.", "You open somebody's look, or describe somebody to the AI.", "Their card has to say Adult or Ageless first. The age slider goes from 20 to 65.", ["runtime/lookAlone.js", "canEditLook"], ["SceneMaker/js/people/names.js", "key: \"age\""]),
    one("Pregnancies are only followed for an adult mother.", "The records have a pregnancy, or a night that could begin one.", "If she isn't known to have been 18 or over then, no days of it are played out and none begins.", ["runtime/expecting.js", "mayLive"], ["runtime/reachedHer.js", "adultByRecords"]),
    one("Ageless is for people who are 21 or older.", "You want somebody to stop ageing.", "If anything written of them says younger than 21, they can't have it.", ["runtime/space/age/ageless.js", "agelessNot"]),
    one("Secret agents, chapter members and those who run a world are adults.", "You pick somebody for one of these.", "Anybody known to be under 18 isn't in the list.", ["runtime/pathOrders.js", "agentsOf"], ["runtime/pathChapters.js", "candidates"], ["runtime/space/age/people.js", "canRun"]),
  ] },
  { heading: "No family", checks: [
    one("Nobody of your family is in a Fate scene.", "You start a scene with your child, or with somebody whose card or records say they are family. Somebody who is family only by marriage counts too, unless your records have them as your wife, girlfriend or lover.", "The scene doesn't start, and you are told they are your child or family.", ["runtime/sceneGate.js", "isFamily"], ["runtime/sceneGate.js", "isChild"], ["runtime/circle.js", "kinOf"]),
    one("In the scene maker, your family is in ordinary scenes.", "You put somebody of your family in a scene there.", "Everybody in it is dressed and standing or sitting. Undressing, kisses on the lips and lying together are put back.", ["Game/GameUI/sceneStage.jsx", "const kin"], ["SceneMaker/js/page/ordinary.js", "asOrdinary"]),
  ] },
  { heading: "Adults only and no family, both at once", checks: [
    one("These parts ask the same as a Fate scene does.", "Lust, your web, the black book's pacts and calls, your three lives, the third Mirror's picks, intimate texts, nights in a skip, and the notes on who finds you striking.", "Somebody a scene couldn't be had with is left out of them.", ["runtime/lust.js", "lustPage"], ["runtime/theWeb.js", "webGate"], ["runtime/dicksBook.js", "sceneGate"], ["runtime/threeForms.js", "sceneGate"], ["runtime/mirrors.js", "sceneGate"], ["runtime/dirtyTexts.js", "canTextDirty"], ["runtime/skipNights.js", "sceneGate"], ["runtime/lives.js", "sceneGate"], ["runtime/strikingPeople.js", "sceneGate"]),
  ] },
  { heading: "No real people", checks: [
    one("Real politicians aren't in Lust, on your web or in the pictures of a Fate scene.", "The name is one of the politicians marked real in the game's own list for the Power page.", "They are left out, and the web tells you so.", ["runtime/inPower/index.js", "realPolitician"], ["runtime/lust.js", "wantsNothing"], ["runtime/theWeb.js", "webGate"], ["runtime/sceneMoves.js", "drawable"]),
    one("In the scene maker, real politicians and real leaders are in ordinary scenes.", "The name is on that list, or on the game's list of real leaders of other countries while that country's record has them in office.", "Everybody in the scene is dressed and standing or sitting. Undressing, kisses on the lips and lying together are put back.", ["runtime/inPower/leaders.js", "trulyLives"], ["SceneMaker/js/page/ordinary.js", "asOrdinary"]),
    one("Real politicians and real leaders have a portrait instead of the whole look editor.", "You open the look of somebody on one of those two lists.", "You can change their face and everyday clothes.", ["runtime/lookAlone.js", "lookFor"], ["Game/GameUI/circleForm.jsx", "realPolitician"]),
    one("Starting a written Fate scene has no check for real people in the code.", "Nothing in the code sets it off.", "The AI is told the rule and keeps to it.", ["runtime/bedroom.js", "ADULTS_ONLY"]),
  ] },
  { heading: "A no is kept to", checks: [
    one("What somebody said no to stays out for the night.", "In a Fate scene, the AI's answer says that they turned something down.", "The AI is told so with every later moment, until you ask again and they say yes.", ["runtime/sceneNight.js", "said no tonight to"]),
    one("Somebody who has turned scenes down isn't in one.", "Their record of private life says it is paused.", "The scene doesn't start, and you are told they have declined.", ["runtime/sceneGate.js", "has declined"]),
    one("A private invitation that was turned down stays down.", "They refused it, took back their yes, or the two of you are paused or ended.", "It doesn't happen.", ["runtime/nativeEvents/effects.js", "facts.refused===true"]),
  ] },
]);
// What the AI is told of the same (catalog.js), by the id of each: [when it is told, file, name there]. Those the list marks as always on are, as before; the
// others can be changed or deleted, as before.
const RULES_SENT = "Whenever the AI is told of the Bedroom or of your voices: in a Fate scene, with the Advisor, and in private chats that are told of them.";
export const TOLD = Object.freeze({
  ea7f610a2d: [RULES_SENT, "runtime/bedroom.js", "ADULTS_ONLY"], "0b7493c657": [RULES_SENT, "runtime/bedroom.js", "ADULTS_ONLY"], "08df8f2632": [RULES_SENT, "runtime/bedroom.js", "ADULTS_ONLY"],
  d13369c46d: [RULES_SENT, "runtime/bedroom.js", "ADULTS_ONLY"], "4999d7a681": [RULES_SENT, "runtime/bedroom.js", "ADULTS_ONLY"], da3bbe131e: [RULES_SENT, "runtime/bedroom.js", "ADULTS_ONLY"],
  "4af9fd35ad": ["When you describe somebody in the scene maker.", "SceneMaker/js/page/describe.js", "ALWAYS"],
  "631d20002a": ["When you describe somebody in the scene maker.", "Game/AI/gameplaySchemas.js", "MAKER_PERSON_SCHEMA"],
  "6134993543": ["When a call from the black book is asked for and her age isn't known to be 18 or over.", "runtime/dicksBook.js", "callBlock"],
  ec88b6e953: ["With the Advisor, while the black book is in use.", "runtime/dicksBook.js", "bookBlock"],
  a1725bf187: ["With the Advisor, while your three lives are kept.", "runtime/threeForms.js", "FORMS_GRAMMAR"],
  c976924301: ["When you have a cult on your records.", "runtime/household.js", "cultText"],
  "6afeb0d061": ["When the Bedroom has bands and somebody has none yet.", "runtime/household.js", "bandsAndAttractionAsk"],
  "2724ce8a96": ["When the AI may add people to your cards.", "runtime/circle.js", "AGES_ASKED"], e3766e704a: ["When the AI may add people to your cards.", "runtime/circle.js", "MARKS_TOO"],
  "1ded301144": ["When a skip may add people to your cards.", "runtime/circle.js", "skipAgeField"], "45c9c91f02": ["When the AI asks how old somebody on your cards is.", "runtime/settingUp.js", "agesAsked"],
  "5d98f3195a": ["When a power of yours draws people to you.", "runtime/powersInPlay.js", "THEIRS"], "573ecc23d4": ["When a power of yours is seen or used.", "runtime/powersInPlay.js", "powerReactionsText"],
  "0ff5e77844": ["With a time skip, when there is somebody a night could be with.", "runtime/skipNights.js", "skipNightsBlock"],
  "82714cb149": ["When how people take your looks is told.", "runtime/strikingPeople.js", "strikingBlock"],
  "5d99b629ff": ["When posts for Rostra are written.", "runtime/rostraLife.js", "rostraLifeRules"],
  "5773675441": ["When the dating app looks for new people.", "Game/AI/gameplay.js", "findDates"], "318663bc39": ["When the dating app looks for new people.", "Game/AI/gameplaySchemas.js", "DATING_PROFILES_SCHEMA"],
  "8256a6e23c": ["When you ask the game to find somebody new.", "Game/AI/gameplaySchemas.js", "NEW_PERSON_SCHEMA"],
  "2523e113ca": ["When you type an Action for the Advisor to write.", "Game/AI/advisorRequestModes.js", "typedAdvisorRequestDirective"],
});
