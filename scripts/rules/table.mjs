// Which files write what the AI is told, and where each stands in the Guidance column of the Scenario Designer's Rules & AI page:
// file (under src) | section | heading | only what these write (names of the file's own functions and constants; left out: the rest of the file).
// The first row that fits wins. A new file that tells the AI anything goes in here: node scripts/rules/unlisted.mjs shows what isn't.
export const FILES = `
Game/AI/schemaOutline.js|simulationRules|How the AI lays out its answers|buildAnswerFormatBlock
Game/AI/geminiAnswer.js|simulationRules|How the AI lays out its answers|GEMINI_TEXT_ANSWER_NOTE
Game/AI/anthropicToolChoice.js|simulationRules|How the AI lays out its answers|toolCallReminder
Game/AI/jsonSalvage.js|simulationRules|How the AI lays out its answers|ANSWER_SENTINEL_DIRECTIVE
Game/AI/toolTurns.js|simulationRules|How the AI lays out its answers|repeatedLookupResponse
Game/AI/providerErrors.js|simulationRules|How the AI lays out its answers|TOOL_CALL_INSISTENCE
Game/AI/main.jsx|simulationRules|How the AI lays out its answers|callOpenAIStyleChatCompletions,callAnthropicCompatible
Game/AI/politicalWorldGeneratorCore.js|pregameHistory|Making a new scenario: politics
Game/AI/politicalGoverningAlignmentRepairCore.js|pregameHistory|Making a new scenario: politics
Game/AI/politicalWorldV2/stagedActorContract.js|pregameHistory|Making a new scenario: politics|stagedActorTool
Game/AI/politicalWorldV3/minimalAuthoringProposal.js|pregameHistory|Making a new scenario: politics|minimalAuthoringSchema,buildMinimalAuthoringRequest,authoringContext,buildMinimalCompletionRequest
Game/AI/politicalWorldV3/foundationCandidateLab.js|pregameHistory|Making a new scenario: politics|buildFoundationCandidateRequest
Game/AI/geopoliticalWorldGenerator.js|pregameHistory|Making a new scenario: institutions and treaties
Game/AI/scenarioPromptWriting.js|pregameHistory|Making a new scenario: the writing assistant|WRITING_MODES,TOOL,SYSTEM,OWN,planPromptWriting
Game/AI/scenarioTranslation.js|pregameHistory|Making a new scenario: other languages
Game/AI/main.jsx|advisor|Several advisors at once|sendAdvisorGroupMessage,compactConversationHistory
Game/AI/main.jsx|advisor|What goes on his records|RECORD_LINES_FROM_MESSAGE_SYSTEM,proposeRecordsFromMessage
Game/AI/main.jsx|advisor|Actions it puts forward|LIFE_ACTIONS_DIRECTIVE,buildAdvisorActionsDirective,PLANNED_ACTIONS_IN_ACTION_PLANNING
Game/AI/main.jsx|advisor|How it answers
SceneMaker/js/page/describe.js|makerRules|What else it is told
runtime/difficulty.js|simulationRules|Difficulty
runtime/generationLimits.js|generationLimits|What the AI is told about your lists
runtime/bedroom.js|intimacyRules|Your body, voices and moves
runtime/sceneDrive.js|intimacyRules|The mood of a scene
runtime/sceneEase.js|intimacyRules|How she is with him
runtime/sceneHearing.js|intimacyRules|Who hears his voices
runtime/sceneHer.js|intimacyRules|Who she is
runtime/sceneLedger.js|intimacyRules|What a scene writes down
runtime/sceneNight.js|intimacyRules|After a scene
runtime/sceneNights.js|intimacyRules|Nights together
runtime/sceneOpeners.js|intimacyRules|How a scene opens
runtime/sceneRecap.js|intimacyRules|After a scene
runtime/scene.js|intimacyRules|How a scene starts
runtime/herSpot.js|intimacyRules|What she likes
runtime/reachedHer.js|intimacyRules|What she likes
runtime/sizeBets.js|intimacyRules|His size
runtime/sizeImpact.js|intimacyRules|His size
runtime/afterHim.js|intimacyRules|His size
runtime/dicksBook.js|intimacyRules|Dick's little black book
runtime/dirtyTexts.js|intimacyRules|Texts
runtime/threeForms.js|intimacyRules|His three lives
runtime/mirrors.js|chatRules|The three Mirrors
runtime/mirrorMoves.js|chatRules|The three Mirrors
runtime/privatePast.js|chatRules|What people keep to themselves
runtime/affairs.js|chatRules|Affairs
runtime/household.js|chatRules|The household
runtime/character.js|advisor|What he owns, his body and his powers
runtime/circle.js|advisor|People in his life
runtime/powersInPlay.js|simulationRules|His powers
runtime/readyPowers.js|simulationRules|His powers
runtime/person.js|simulationRules|He is one person
runtime/hisPart.js|simulationRules|Leading a country
runtime/hisOffice.js|simulationRules|Leading a country
runtime/theHouse.js|simulationRules|Leading a country
runtime/votes.js|simulationRules|Votes
runtime/domesticPoliticsContext.js|advisor|Politics at home
runtime/domesticPoliticsChat.js|leader|Politics at home
runtime/electionObligations.js|jumpForward|Elections
runtime/electionSchedule.js|jumpForward|Elections
runtime/government.js|jumpForward|Government and laws
runtime/laws.js|jumpForward|Government and laws
runtime/hisOwnDoing.js|jumpForward|What he does himself
runtime/lifeEvents.js|jumpForward|What goes on his records
runtime/lifeThreads.js|jumpForward|What carries on
runtime/skipNights.js|jumpForward|Nights in a skip
runtime/countryTold.js|jumpForward|How his country is doing
runtime/takenNames.js|jumpForward|New names
runtime/strikingPeople.js|simulationRules|How people take his looks
runtime/gameToday.js|advisor|Time stands still
runtime/ruleSections.js|advisor|Which rules are sent
runtime/science.js|simulationRules|Research
runtime/techAtWork.js|simulationRules|Research
runtime/ais.js|simulationRules|The AIs he builds
runtime/capabilities.js|simulationRules|The AIs he builds
runtime/workers.js|jumpForward|His robots at work
runtime/unitsMade.js|jumpForward|His forces
runtime/groups.js|simulationRules|Groups on the map
runtime/warsTold.js|jumpForward|Wars
runtime/spycraft.js|jumpForward|Spies
runtime/wants.js|simulationRules|What people want
runtime/deals.js|jumpForward|Deals
runtime/press.js|jumpForward|Press
runtime/socialFeed.js|jumpForward|Rostra in a skip
runtime/rostraLife.js|placeFeed|Rostra
runtime/advisorRostra.js|advisor|Rostra
runtime/phoneTexts.js|chatRules|Texts and calls
runtime/phoneReplies.js|chatRules|Texts and calls
runtime/talk/told.js|chatRules|Talking face to face
runtime/talk/dealer.js|chatRules|Talking face to face|heardOf,dealerBlock
runtime/space/age/vesper.js|chatRules|Talking face to face|computerTold,computerSpeaks
runtime/settingUp.js|advisor|Setting something up
runtime/schedule.js|advisor|His diary
runtime/ventures.js|simulationRules|His businesses
runtime/enterprise.js|jumpForward|Companies in the news
runtime/investors.js|jumpForward|Investors
runtime/turf/told.js|simulationRules|Turf and street income
runtime/turf/suppliersTold.js|simulationRules|Turf and street income
runtime/plotsTold.js|simulationRules|His businesses
runtime/religions/lines.js|jumpForward|Religions
runtime/religions/advisor.js|advisor|Religions|RULE
runtime/drugs.js|simulationRules|Turf and street income
runtime/warlordsLedger.js|simulationRules|The Warlord's ledger
runtime/paragonsLedger.js|simulationRules|The Paragon's ledger
runtime/webTold.js|simulationRules|The Architect's web
runtime/net/forAi.js|simulationRules|The Net
runtime/standoff.js|jumpForward|Standoffs
runtime/puppets.js|jumpForward|Client states
runtime/applicationReceipt.js|jumpForward|What the last skip did
runtime/commitments.js|advisor|Standing orders and invitations
runtime/campaignLore.js|leader|What a leader may know
runtime/contacts.js|leader|Whom he writes to
runtime/diplomaticEnvelope.js|leader|What a conversation remembers
runtime/demandCheck.js|leader|Demands
runtime/roundZeroCanonContext.js|jumpForward|History before the game
runtime/countryStats.js|advisor|A country's figures
runtime/statsDoctrine.js|jumpForward|A country's figures
runtime/i18n.js|simulationRules|Language
runtime/space/age/factionsTold.js|simulationRules|Space
runtime/space/age/legendTold.js|simulationRules|Space
runtime/space/age/namesTold.js|simulationRules|Space
runtime/space/age/galaxyAdvisor.js|advisor|Space
runtime/space/age/goodsTold.js|advisor|Space
runtime/lust.js|advisor|People in his life|wantsLine
runtime/workshopRecords.js|advisor|What he owns, his body and his powers|buildsText
runtime/suits.js|advisor|What he owns, his body and his powers|suitsText
runtime/identityWomen.js|intimacyRules|His three lives|knownAsText
runtime/threeFormsRecords.js|intimacyRules|His three lives|SKILL_MEANS
runtime/taking.js|intimacyRules|What a scene is told|DRUGS
runtime/privateContinuity.js|intimacyRules|Who she is|privateContext
runtime/relationshipDecisions.js|intimacyRules|Who she is|relationshipContext
runtime/restOfNight.js|intimacyRules|After a scene
runtime/lifeOnMap.js|advisor|What goes on his records|unplacedBlock
runtime/startForm.js|advisor|What goes on his records|FILED
runtime/advisorActions.js|advisor|Actions it puts forward|actionDirective
Game/AI/advisorActionHistory.js|advisor|Actions it puts forward|renderPendingAdvisorActionDrafts
runtime/governmentFinanceView.js|advisor|A country's figures|governmentFinanceAdvisorContext
runtime/nationalTreasuryFiscalView.js|advisor|A country's figures|treasuryFiscalContext
runtime/reportDelivery.js|advisor|What it remembers|describeDocumentsForAdvisor
runtime/reports.js|advisor|What it remembers|describeReportsForPrompt
runtime/gmChanges.js|simulationRules|Around the author's rules|renderGmChangeNarration,renderReminders
runtime/historyTiers.js|eventConsolidator|What is remembered|renderCanonFacts,renderHistoryTiers
runtime/worldChanges.js|leader|What a leader may know|worldChangesBlock
runtime/idleConversationContext.js|idleDiplomacy|Notes from other powers|buildIdleConversationBrief
Game/AI/relatedEvents.js|simulationRules|What it is reminded of
Game/AI/relatedEventsSearch.js|jumpForward|Looking things up
Game/AI/politicalWorldLookups.js|jumpForward|Looking things up|POLITICAL_WORLD_LOOKUP_TOOLS,politicalLookupInstruction
Game/AI/targetDossier.js|leader|What a leader may know|buildTargetLedgerLines
runtime/institutionLifecycleCore.js|leader|Councils and unions|buildInstitutionLifecycleDecisionContext
runtime/institutionalAuthority.js|jumpForward|Relations and treaties|buildOpenInstitutionalMandatesBlock
runtime/agreementEffects.js|leader|Treaties|AGREEMENT_EFFECTS_FORMAT
runtime/publicCommunications.js|jumpForward|Rostra in a skip|publicStatementContext
runtime/rostraPeople.js|placeFeed|Rostra|threadPromptLines,rostraPrivatePromptBlock
runtime/socialManager.js|placeFeed|Rostra|managerRules
runtime/phoneGroups.js|chatRules|Group chats|groupsThisRound
runtime/playerGoal.js|simulationRules|Leading a country
runtime/playerControlGoals.js|simulationRules|Leading a country
runtime/hisActionLines.js|jumpForward|What his Actions do
runtime/sinceLastSkip.js|jumpForward|What the last skip did
runtime/skipForecast.js|jumpForward|What a skip tells|researchForecastText
runtime/space/age/homecoming.js|jumpForward|Coming home from space|homecomingBlock
runtime/space/age/spaceLine.js|simulationRules|Space
runtime/space/age/together.js|chatRules|Texts and calls
runtime/laterYears.js|simulationRules|Real history
runtime/laterBritain.js|jumpForward|Elections|britishText
runtime/politics.js|jumpForward|Elections|describeElectionsDue
runtime/politicalActorOps.js|jumpForward|Politics|GENERATED_OP_NOTES,POLITICAL_ACTOR_GENERATED_ARG_GUIDANCE
runtime/territoryBasis.js|jumpForward|Places|TERRITORY_BASIS_DESCRIPTION,TERRITORY_BASIS_DESCRIPTION_SHORT
runtime/statsBackend.js|jumpForward|A country's figures|statsBackendTurnRule,statsBackendInstruction
runtime/militaryStanding.js|jumpForward|A country's figures|line,MILITARY_CHANGE_RULE
runtime/projectFinanceWorld.js|jumpForward|A country's money|projectFinancePrompt
runtime/ordinaryFiscalEffect.js|jumpForward|A country's money|ordinaryFiscalDirective
runtime/projectEngine.js|jumpForward|Projects|describeOutcomes,describeProjectStatTargets
runtime/unitMotion.js|jumpForward|What an army can do|describeTravelPace
runtime/unitTypes.js|jumpForward|What an army can do|describeUnitTypesForPrompt
runtime/regionTypes.js|jumpForward|What an army can do|regionTypeRuleText
runtime/fronts/airStrike.js|jumpForward|Wars|AIR_STRIKES_RULE,airStrikesBlock,airWarLine,describeAirStrike
runtime/fronts/brief.js|jumpForward|Battlefields
runtime/peaceTerms.js|jumpForward|Peace and alliances|TERMS_LINE_EXAMPLE,TERMS_FORM,describeReparation
Game/AI/intervene.js|jumpForward|What the last skip did|describeIntervention
Game/AI/frontTurn.js|jumpForward|The check after a skip|NOTE_TEXT,checkContests,runTurnFronts
Game/AI/nativeFrontLedger.js|jumpForward|The check after a skip|describeDroppedFrontOrders
Game/AI/militaryPosts.js|jumpForward|The check after a skip|describeUndeployedPost
Game/AI/storyMarch.js|jumpForward|The check after a skip|marchStoryCapturers
Game/AI/gameplayPrompts.js|descriptionToAction|The GM Console|NATIVE_GAME_MASTER_PROMPT
Game/AI/promptDedupe.js|simulationRules|How an answer is asked for
runtime/politicalStructuralPressure.js|jumpForward|Politics
Game/AI/lifeAdvisor.js|advisor|How it answers
Game/AI/lifeOrderLevers.js|jumpForward|What his Actions do
Game/AI/lifeOrderWords.js|jumpForward|What his Actions do
Game/AI/lifeSkipText.js|jumpForward|What a skip tells
Game/AI/recordsLast.js|advisor|What goes on his records
Game/AI/advisorMemory.js|advisor|What it remembers
Game/AI/advisorWeather.js|advisor|Weather
Game/AI/advisorWars.js|advisor|Wars
Game/AI/advisorLedgers.js|advisor|Wars and other powers
Game/AI/advisorPersona.js|advisor|How it answers
Game/AI/advisorRequestModes.js|advisor|Plans it writes for you
Game/AI/advisorActionCompletion.js|advisor|Actions it puts forward
Game/AI/advisorDiplomaticContext.js|advisor|What it knows of your chats
Game/AI/advisorPoliticalDiplomacyContextCore.js|advisor|What it knows of your chats
Game/AI/advisorProjectBudgetRecommendation.js|advisor|Plans it writes for you
Game/AI/advisorGroupBatching.js|advisor|Several advisors at once
Game/AI/advisorGroupMeetings.js|advisor|Several advisors at once
Game/AI/actionOutcomeAssociations.js|jumpForward|What his Actions do
Game/AI/jumpSegments.js|jumpForward|Long skips
Game/AI/playerFocus.js|jumpForward|How much is about him
Game/AI/playerTurnFailures.js|jumpForward|His events that fail
Game/AI/worldDirection.js|simulationRules|The author's settings
Game/AI/nativeWorldDirector.js|jumpForward|The world's own stories
Game/AI/nativeWorldIntegrity.js|jumpForward|The world's own stories
Game/AI/nativeWarLedger.js|jumpForward|Wars
Game/AI/nativeDiplomaticDirector.js|jumpForward|Relations and treaties
Game/AI/promptContext.js|simulationRules|Around the author's rules
Game/AI/futureHistoryBoundary.js|simulationRules|Real history
Game/AI/eventPlaces.js|jumpForward|Places
Game/AI/placement.js|jumpForward|Places
Game/AI/regionVocab.js|jumpForward|Places
Game/AI/projectsDirective.js|jumpForward|Projects
Game/AI/projectFinanceReview.js|jumpForward|Projects
Game/AI/projectPlanReview.js|jumpForward|Projects
Game/AI/covertOperationsDirective.js|jumpForward|Spies
Game/AI/spyOrdersDirective.js|jumpForward|Spies
Game/AI/spiesOnPlayers.js|jumpForward|Spies
Game/AI/standingContext.js|jumpForward|Relations and treaties
Game/AI/frontPrompt.js|jumpForward|Battlefields
Game/AI/frontOrderFunction.js|jumpForward|Battlefields
Game/AI/frontPlans.js|jumpForward|Battlefields
Game/AI/frontsGate.js|jumpForward|Battlefields
Game/AI/navalPrompt.js|jumpForward|War at sea
Game/AI/peacePrompt.js|jumpForward|Peace and alliances
Game/AI/warFiguresPrompt.js|jumpForward|Wars
Game/AI/warStatsPrompt.js|leader|Wars
Game/AI/warRoomContext.js|warRoom|The generals
Game/AI/militaryFeasibility.js|jumpForward|What an army can do
Game/AI/militaryRating.js|jumpForward|What an army can do
Game/AI/forcePosture.js|jumpForward|What an army can do
Game/AI/sharedGameDirective.js|jumpForward|Several players
Game/AI/worldTaskPeople.js|jumpForward|Several players
Game/AI/seatAdvice.js|jumpForward|Several players
Game/AI/turnReview.js|jumpForward|The check after a skip
Game/AI/nativeTerritoryDirector.js|jumpForward|The check after a skip
Game/AI/timelineConsequenceCorrection.js|jumpForward|The check after a skip
Game/AI/scriptedBindingRepair.js|jumpForward|The check after a skip
Game/AI/jumpDescriptionRepair.js|jumpForward|The check after a skip
Game/AI/scriptedEventImpacts.js|jumpForward|Written events
Game/AI/fiscalConsequenceReview.js|jumpForward|A country's money
Game/AI/treasuryBudgetAssessment.js|jumpForward|A country's money
Game/AI/treasuryOpeningAssessment.js|jumpForward|A country's money
runtime/fiscalAction.js|jumpForward|A country's money
Game/AI/statsRefresh.js|jumpForward|A country's figures
Game/AI/customStatsAssessment.js|jumpForward|A country's figures
Game/AI/customStatInfluence.js|jumpForward|A country's figures
Game/AI/customStatContinuity.js|jumpForward|A country's figures
Game/AI/nativeStatsScopeAssessment.js|jumpForward|A country's figures
Game/AI/countryStatsWorkerKernel.js|jumpForward|A country's figures
Game/AI/conflictBackends.js|jumpForward|A country's figures
Game/AI/politicalDecisionContext.js|leader|What moves a government
Game/AI/diplomaticPoliticalContext.js|leader|What moves a government
Game/AI/politicalReferences.js|jumpForward|Politics
Game/AI/politicalImpactCompleteness.js|jumpForward|Politics
Game/AI/politicalClaimRepair.js|jumpForward|Politics
Game/AI/diplomaticReplyLength.js|leader|How long a reply is
Game/AI/conversationCatchUp.js|leader|What a leader may know
Game/AI/crossChatKnowledge.js|leader|What a leader may know
Game/AI/chatArchive.js|leader|What a conversation remembers
Game/AI/chatActions.js|leader|How several answer at once
Game/AI/characterConversations.js|leader|Talking to one person
Game/AI/treatyTalk.js|leader|Treaties
Game/AI/groupDealTalk.js|leader|Deals with groups
Game/AI/institutionAutonomy.js|leader|Councils and unions
Game/AI/institutionIdleRouting.js|idleDiplomacy|Councils and unions
Game/AI/idlePoliticalDiplomacyContext.js|idleDiplomacy|What moves a government
Game/AI/historyConsolidation.js|eventConsolidator|What is remembered
Game/AI/campaignChronicle.js|eventConsolidator|What is remembered
Game/AI/placeFeedContext.js|placeFeed|Rostra
Game/AI/gameplay.js|intimacyRules|What a scene is told|sceneVariables,hintText,endScene,unavailableSceneRecap
Game/AI/gameplay.js|chatRules|Texts and calls|phoneVariables,answerPhoneText,answerPhoneGroup,sendPhoneTextFirst,rulesOfPerson
Game/AI/gameplay.js|placeFeed|Rostra|generatePlaceFeed,generateRostraPosts,answerRostraMessage
Game/AI/gameplay.js|pregameHistory|What came before|buildPregameBootstrapDirective,requestPregameHistoryPayload
Game/AI/gameplay.js|idleDiplomacy|Notes from other powers|IDLE_RELATION_DECISION_MODEL,IDLE_PERSON_RULE,noteVoiceText,processPendingEventOutreach,maybeSendIdleDiplomacy,buildWorldInitiativePoliticalDecisionContext
Game/AI/gameplay.js|leader|Councils and unions|institutionGovernancePrompt
Game/AI/gameplay.js|interactiveCreation|Interactive events|offeredSceneDirective
Game/AI/gameplay.js|interactiveSummary|Interactive events|resolveInteractiveScene
Game/AI/gameplay.js|eventConsolidator|What is remembered|foldHistoryAfterSkip
Game/AI/gameplay.js|actions|Suggestions|generateActionSuggestions
Game/AI/gameplay.js|descriptionToAction|The GM Console|GM_PREVIEW_EDIT_DIRECTIVE,previewGameMasterCommand,previewGameMasterRevision,buildGameMasterStorylineContext,gameMasterPoliticalActorReferenceContext,refinePlayerAction
Game/AI/gameplay.js|jumpForward|A country's figures|scenarioStatSheetDirective,scenarioStatIndicesDirective,buildStatsComponentSplitContract,buildTargetEconomicEvidence,buildStatsPopulationCalibrationCanon,generateCountryStats,generateScenarioCustomStatSheet,generateCountryStatSheet
Game/AI/gameplay.js|jumpForward|Spies|prepareSpyReport,assessIntelligenceService,intelligenceRatingInstruction,buildFoldedAgentReportsBlock
Game/AI/gameplay.js|jumpForward|Projects|projectMeansText,PROJECT_PLAN_RULES,planProject
Game/AI/gameplay.js|jumpForward|Wars|warLedgerRules,buildWarLedgerDirective,unitsOnTheMapBlock,TAKING_GROUND_BLOCK,describeWarsWithoutFormations
Game/AI/gameplay.js|jumpForward|What a skip tells
Game/AI/lookupTools.js|jumpForward|Looking things up
Game/AI/gameMasterPreviewEdit.js|descriptionToAction|The GM Console
Game/AI/gameplaySchemas.js|intimacyRules|The form it fills in|SCENE_BEAT_SCHEMA,SCENE_END_SCHEMA,SCENE_BEAT_TOOL,SCENE_END_TOOL
Game/AI/gameplaySchemas.js|chatRules|The form it fills in|PHONE_GROUP_SCHEMA,DATING_PROFILES_SCHEMA,NEW_PERSON_SCHEMA,PHONE_TEXT_SCHEMA,PHONE_GROUP_TOOL,DATING_PROFILES_TOOL,NEW_PERSON_TOOL,PHONE_TEXT_TOOL
Game/AI/gameplaySchemas.js|makerRules|The form it fills in|MAKER_PERSON_SCHEMA
Game/AI/gameplaySchemas.js|placeFeed|The form it fills in|PLACE_FEED_SCHEMA,ROSTRA_FEED_SCHEMA,ROSTRA_MESSAGE_SCHEMA,PLACE_FEED_TOOL,ROSTRA_FEED_TOOL,ROSTRA_MESSAGE_TOOL
Game/AI/gameplaySchemas.js|warRoom|The form it fills in|WAR_ROOM_SCHEMA,WAR_ROOM_TOOL
Game/AI/gameplaySchemas.js|leader|The form it fills in|chatActionSchema,CHAT_ACTIONS_SCHEMA,DEMAND_CHECK_SCHEMA,CHAT_ACTIONS_TOOL,DEMAND_CHECK_TOOL,peaceOfferSchema
Game/AI/gameplaySchemas.js|actions|The form it fills in|actionSchema,ACTIONS_SCHEMA,ACTIONS_TOOL
Game/AI/gameplaySchemas.js|pregameHistory|The form it fills in|pregameEventSchema,pregameWarAssessmentSchema,pregameCanonicalFactSchema,PREGAME_HISTORY_SCHEMA,PREGAME_HISTORY_TRANSPORT_SCHEMA,PREGAME_HISTORY_TOOL
Game/AI/gameplaySchemas.js|idleDiplomacy|The form it fills in|IDLE_DIPLOMACY_SCHEMA,IDLE_DIPLOMACY_TOOL
Game/AI/gameplaySchemas.js|descriptionToAction|The form it fills in|DESCRIPTION_TO_ACTION_SCHEMA,DESCRIPTION_TO_ACTION_TOOL,gmEventIndexesSchema,gmStorylineUpdateSchema,gmWarUpdateSchema,gmRelationUpdateSchema,gmAgreementUpdateSchema,gmCountryStatPatchSchema,gmTerritorialScopeSchema,gmPuppetUpdateSchema,GAME_MASTER_SCHEMA,GM_EVENTS_POSTURE_NOTE,GAME_MASTER_TRANSPORT_SCHEMA,GAME_MASTER_TOOL
Game/AI/gameplaySchemas.js|eventConsolidator|The form it fills in|EVENT_CONSOLIDATOR_SCHEMA,EVENT_CONSOLIDATOR_TOOL,FOLDED_HISTORY_SCHEMA
Game/AI/gameplaySchemas.js|interactiveCreation|The form it fills in|interactiveSchema,INTERACTIVE_CREATION_TOOL
Game/AI/gameplaySchemas.js|interactiveExecutor|The form it fills in|SCENE_MAP_CHANGED_WHEN,SCENE_MAP_CHANGED_DESCRIPTION,INTERACTIVE_EXECUTOR_SCHEMA,INTERACTIVE_EXECUTOR_TOOL
Game/AI/gameplaySchemas.js|interactiveSummary|The form it fills in|INTERACTIVE_SUMMARY_SCHEMA,INTERACTIVE_SUMMARY_TOOL
Game/AI/gameplaySchemas.js|jumpForward|The form it fills in
Game/AI/askAgain.js|simulationRules|When its answer can't be used
Game/AI/politicalWorldV3/factCompiler.js|pregameHistory|Making a new scenario: politics|publicFields,compactIssueRows,sections,directions,comprehensiveInstruction,entitySchema,buildRequest
Game/AI/politicalWorldV3/evidencePolicy.js|pregameHistory|Making a new scenario: politics|politicalEvidenceInstruction
runtime/scenarioLanguagePacks.js|pregameHistory|Making a new scenario: other languages|STRING_KINDS,buildTranslationSystemPrompt,buildTranslationRequest
runtime/aiTranslation.js|pregameHistory|Making a new scenario: other languages|aiTranslationPrompt
runtime/space/age/crew.js|chatRules|The crew of his ship|crewTold,FOR_AI,TASTES
`.trim().split("\n").map((row) => { const [file, section, heading, only] = row.split("|"); return { file, section, heading, only: only ? only.split(",") : null }; });

// The game's own prompts (Game/AI/defaultPrompts.json): the passages of each that could be edited before stay where they are on their page. The rest of it is listed here.
export const PROMPTS = `
advisor|advisor|The rest of the prompt
leader|leader|The rest of the prompt
actions|actions|The rest of the prompt
jumpForward|jumpForward|The rest of the prompt
autoJumpForward|autoJumpForward|The rest of the prompt
pregameHistory|pregameHistory|The rest of the prompt
descriptionToAction|descriptionToAction|The rest of the prompt
eventConsolidator|eventConsolidator|The rest of the prompt
interactiveCreation|interactiveCreation|The rest of the prompt
interactiveExecutor|interactiveExecutor|The rest of the prompt
interactiveSummary|interactiveSummary|The rest of the prompt
idleDiplomacy|idleDiplomacy|The rest of the prompt
placeFeed|placeFeed|The rest of the prompt
warRoom|warRoom|The rest of the prompt
rostraFeed|placeFeed|Posts on Rostra
rostraMessage|placeFeed|Messages on Rostra
phoneText|chatRules|Texts and calls
phoneGroup|chatRules|Group chats
datingProfiles|chatRules|The dating app
makerPerson|makerRules|The rest of the prompt
chatActions|leader|How several answer at once
demandCheck|leader|Demands
countryStatSheet|jumpForward|A country's figures
timelineCurator|jumpForward|The check after a skip
unitDirector|jumpForward|The check after a skip
structureDirector|jumpForward|The check after a skip
territoryDirector|jumpForward|The check after a skip
projects|jumpForward|Projects
projectPlan|jumpForward|Projects
spyIntercept|jumpForward|Spies
intelligenceAssessment|jumpForward|Spies
politicalLandscape|jumpForward|Politics
goalProgress|jumpForward|His goal
gameMaster|descriptionToAction|The GM Console
sceneBeat|intimacyRules|Each beat of a scene
sceneEnd|intimacyRules|After a scene
newPerson|chatRules|Somebody new
`.trim().split("\n").map((row) => { const [task, section, heading] = row.split("|"); return { task, section, heading }; });

// (Sent after his changes are put in, so not on the list: how a provider wants its answer laid out: callAnthropicCompatible, callOpenAIStyleChatCompletions.)
// What those files say to the player on the screen, or keep for themselves: no rule, and never sent.
export const NOT_SENT = new Set(`FILED_LATER CUT_SHORT NOT_FILED getGeminiUrl emptyReplyMessage matchServedModel sendCurrentMessage
reachedHer MOODS UNOPENED NOBODY lawBy eventOf votedOn withPush resultEvent resultsOf VOTES politicalReview WORKS techTold NEW_DOES launchText NEW_NOTE LINE_NOTES
move firmAsks businessCommand shortOfLine management reviewLine managePeriod marketCommand investmentCommand HITS cameForHim withLawyer tornUp warning freedToday judgedToday standoffsDay DO withThreat
answered delegateOp missedReport commitmentsReport campaignLoreMarkdown campaignChronicleMarkdown resolveEspionage playersChoice countryChanged withBornTyped withUnitsGone THREATS lineOf stepOn nightEnds toldOf
resolvePlacements describeUnresolvedTerritory maybeRepairWorldBreadthAfterCuration curatorUnavailable finishTimelineJump simulateTimelineJump expandGameMasterTerritorialScopes TABLE
howItGoes stuck warsChanged countryTold airShaped capabilitiesOf unavailableSceneRecap personalLeads movedByTheGame summarizeTerritorialState directGeneratedTerritoryOps salvageDiplomaticLedgerPayload
nonSovereignPlayerActivityReason eventAgencyAuthorityReason playerSovereignChoiceReason delegatedStructuredSovereignReason screenGeneratedWorldEvents restoreHeldElectionReason judgeSkipHistoryAnswer
structuredPoliticalImpactCompletenessIssue generatedTransferConflict completeGeneratedElectionAddresses officerSaid creditText gripOf requestTreasuryBudgetAssessment requestTreasuryOpeningAssessment withRecognition`.split(/\s+/));

// And what is told to the AI by something whose name says otherwise (build.mjs NAMES, NOT_SENT): "file name".
export const TOLD = new Set(`
Game/AI/gameplay.js refreshRostraAfterSkip findDates findSomebodyNew generateWarRoomReply runChatActionBatch runPostTurnInstitutionBallots runJumpSegments runSceneReview simulateTimelineJump resolvePlacements airShaped WITHHELD_ROUTE_WORDS runTargetedWorldMotionRepair runWorldBreadthRepair buildTransferFeedback buildProjectFeedback
Game/AI/main.jsx checkSkipForRecords
Game/AI/chatActions.js describeChatActionFeedback
Game/AI/frontPrompt.js NEWS_WORDS VOYAGE_WORDS
Game/AI/frontTurn.js checkContests runTurnFronts
Game/AI/nativeTerritoryDirector.js summarizeTerritorialState
Game/AI/treasuryBudgetAssessment.js requestTreasuryBudgetAssessment
Game/AI/treasuryOpeningAssessment.js requestTreasuryOpeningAssessment
runtime/laterYears.js ROWS
runtime/net/forAi.js countryTold
runtime/paragonsLedger.js creditText
runtime/person.js personalLeads movedByTheGame
runtime/press.js officerSaid
runtime/restOfNight.js toldOf
runtime/sceneNight.js toldOf refusedText lineOf
runtime/ventures.js launchText NEW_NOTE LINE_NOTES
runtime/warsTold.js howItGoes
runtime/webTold.js lineOf
`.trim().split("\n").flatMap((row) => { const [file, ...names] = row.split(" "); return names.map((name) => `${file} ${name}`); }));

// Files whose fields called "error", "note" or "hint" are told to the AI as well: the answers of its look-ups, and the forms it fills in.
export const WHOLE = new Set(["Game/AI/lookupTools.js", "Game/AI/gameplaySchemas.js", "Game/AI/scenarioPromptWriting.js"]);

// The checks whose message goes back to the AI when its answer can't be used (Game/AI/askAgain.js): file | functions.
export const REFUSED = `
Game/AI/gameplaySchemas.js|validate\\w*|\\w+Issue
Game/AI/gameplay.js|validateGeneratedWorldChanges|validateGameMaster\\w+|validateExactApproved\\w+|validatePregameCanonicalBootstrap
Game/AI/gameMasterPreviewEdit.js|validateGameMasterEditResponse
Game/AI/gameMasterAutoMode.js|validateGameMasterModeSelection
Game/AI/gameMasterRequestCompleteness.js|validateGameMasterRequestedPuppetCompleteness
Game/AI/institutionChatActions.js|institutionChatActionValidationError
Game/AI/nativeWorldDirector.js|validateWorld\\w+|findWorldStorylineAntiStasisIssues
Game/AI/nativeWorldIntegrity.js|validateWorldExplorationAudit
Game/AI/nativeDiplomaticDirector.js|validate\\w+
Game/AI/worldDirection.js|validateScriptedEventBindings
Game/AI/scriptedNativeOutcomes.js|validateAuthoredPoliticalRows
Game/AI/politicalImpactCompleteness.js|\\w+Issue
Game/AI/politicalClaimRepair.js|generatedTransferConflict|officeOverlapError|validateRepairEnvelope
Game/AI/politicalWorldGeneratorCore.js|validate\\w+
Game/AI/politicalWorldV2/stagedActorContract.js|validateStagedActorWire
Game/AI/pregameBootstrapCompiler.js|validatePregameBootstrapCandidateShape|baselineDateError
Game/AI/pregameBootstrapCoverage.js|validatePregameBootstrapCoverage
Game/AI/scenarioPromptWriting.js|validatePromptWriting
Game/AI/campaignChronicle.js|validateCampaignChronicle
runtime/electionSchedule.js|validate\\w+
runtime/politicalActorOps.js|validate\\w+
runtime/politicalWorldGeneration.js|validate\\w+
runtime/projectEngine.js|projectStatTargetIssue
runtime/countryCapabilities.js|validateCountryCapabilityPatch
runtime/countryStatsCalibration.js|validateNativeEconomicCalibration
runtime/statsBackendCalibration.js|initialStatsBackendCalibrationError
runtime/eventAgency.js|eventAgencyStructureReason
runtime/militaryStats.js|\\w+Issue
runtime/foundPeople.js|answerProblem
`.trim().split("\n").map((row) => { const at = row.indexOf("|"); return { file: row.slice(0, at), only: new RegExp(`^(${row.slice(at + 1)})$`), section: "simulationRules", heading: "When its answer can't be used" }; });

// Lines that say one of the four that always hold in other words, beside those of fixed.mjs.
export const ALWAYS = [
  "Their age: 18 or over.",
  "age must be a whole number, 18 or over.",
  "One particular person of that time and place, 18 or over, and not there because of who he is. Where what he asks for is best met by somebody who truly lived then, give them as they were, only what was public, and say real.",
];

// Short sentences of those files that the player sees, or that mark a place in an answer: never told to the AI as a rule.
export const SHOWN = new Set(`[DONE]
[PUSH]
[RECORDS]
[LEDGER]
[APART]
Check the amount or quantity.
Account creation failed.
Unknown manufacturing prerequisite.
Funded. Prototype under development.
Check the registered company name.
Waiting for materials funding.
Insufficient shares.
Fees exceed proceeds.
Issuer unavailable.
Invalid side.
Private block unavailable.
Request a fresh agreement.
Financing review failed.
Project budget recommendation was incomplete.
Political World completeness validation failed.
Chronicle validation failed.
Timeline jump cancelled.
Background task cancelled.
AI task "jumpForward" failed.
The model returned no suggestions.
Invalid GM transport payload.
That war isn't there.
That vote is over.
Unknown gameplay task key: {taskKey}.`.split("\n"));
