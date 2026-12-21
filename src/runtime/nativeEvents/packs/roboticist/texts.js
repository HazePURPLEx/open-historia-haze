/*! Open Historia — native events: Fate: London, Roboticist's card words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What each card says (definitions.js `template`). Every word is the game's own, filled locally from the occurrence's
// facts by cards.js: no model writes or reads any of it. {{slot}} names a fact; a missing fact reads as cards.js's
// fallback ("your project"). A text that differs by one fact is { by: "<fact>", <value>: "…", unknown: "…" }.
//
// The player is always "you": the chosen player's own name and identities come from the save, never from here.
// This constant is collected into the interface catalog (scripts/i18n/extractStrings.mjs: a *_TEXTS constant), so the
// language packs translate it like the rest of the interface, with no model request.

export const ROBOTICIST_EVENT_TEXTS = Object.freeze({
  sensorDrift: {
    title: "An elegant solution",
    body: "{{project}} passes every test except the first lift of the morning. Looking back at the readings, you realise the sensor drifts as the workshop warms up.",
    options: {
      test: { label: "Recalibrate it", hint: "Book a test at your next free workshop session: {{slot}}." },
      review: { label: "Ask a colleague to check it", hint: "Offer {{reviewer}} a look at the readings." },
      defer: { label: "Leave it for now", hint: "Carry on without changing your diary." },
    },
    outcomes: {
      scheduleCalibration: "A cold-start test is in your diary for {{slot}}.",
      offerPeerReview: "You offered {{reviewer}} a look at the readings. It is up to them whether they take it.",
      dismiss: "You left the drift for now. Nothing in your diary changed.",
    },
  },
  coldStart: {
    title: "The cold-start test",
    body: {
      by: "result",
      passed: "The morning test on {{project}} ran clean: the first lift matched the last to the millimetre.",
      failed: "The morning test on {{project}} still shows the drift on the first lift.",
      unknown: "The test on {{project}} is done, but no result has been recorded.",
    },
    options: {
      noted: { label: "Good", hint: "The result stays on the project's record." },
      retest: { label: "Book another test", hint: "At your next free workshop session: {{slot}}." },
      review: { label: "Ask a colleague to check it", hint: "Offer {{reviewer}} a look at the readings." },
    },
    outcomes: {
      dismiss: "The result stays on the project's record.",
      scheduleCalibration: "Another test is in your diary for {{slot}}.",
      offerPeerReview: "You offered {{reviewer}} a look at the readings. It is up to them whether they take it.",
    },
  },
  prototypeAudience: {
    title: "An audience for the prototype",
    body: "{{prototype}} works, and the test record shows it. Who sees it first is your call.",
    options: {
      publicDemo: { label: "Show it publicly", hint: "A public demonstration: people will hear of it." },
      privateViewing: { label: "A private viewing", hint: "Only the people you invite see it." },
      secrecy: { label: "Keep it secret", hint: "Nobody sees it yet." },
    },
    outcomes: {
      schedulePublicDemo: "A public demonstration is in your diary.",
      schedulePrivateViewing: "A private viewing is in your diary. It stays private.",
      keepPrototypeSecret: "{{prototype}} stays secret for now.",
    },
  },
  secondPairOfEyes: {
    title: "A second pair of eyes",
    body: "{{reviewer}} has agreed to look over your readings.",
    options: {
      session: { label: "Go through it together", hint: "Book a session when you are both free." },
      notes: { label: "Ask for written notes", hint: "They send them when they are done." },
      withdraw: { label: "Thank them and withdraw", hint: "You will handle it yourself." },
    },
    outcomes: {
      scheduleFeedbackSession: "A session with {{reviewer}} is in your diary.",
      requestWrittenNotes: "{{reviewer}} will send written notes.",
      withdrawReview: "You thanked {{reviewer}} and kept the work to yourself.",
    },
  },
  overlookedEngineer: {
    title: "The overlooked engineer",
    body: "Something about how {{candidate}} talks through a problem catches your eye: {{skill}}, and nobody has noticed.",
    options: {
      interview: { label: "Offer an interview", hint: "It is up to them whether they come." },
      remember: { label: "Keep them in mind", hint: "A note on their card." },
      pass: { label: "Leave it", hint: "Nothing changes." },
    },
    outcomes: {
      scheduleInterview: "You offered {{candidate}} an interview.",
      noteTalent: "{{candidate}}'s card now notes {{skill}}.",
      dismiss: "You left it. Nothing changed.",
    },
  },
  rivalNotice: {
    title: "A rival takes notice",
    body: "After your demonstration, {{rival}} has asked to see more of your work.",
    options: {
      meet: { label: "Invite them over", hint: "A meeting in your diary, if they accept." },
      watch: { label: "Keep an eye on them", hint: "You follow what they do next." },
      ignore: { label: "Ignore it", hint: "Nothing changes." },
    },
    outcomes: {
      scheduleMeeting: "You invited {{rival}}. It is up to them whether they come.",
      watchContact: "You are keeping an eye on {{rival}}.",
      dismiss: "You ignored it. Nothing changed.",
    },
  },
  fundingIntroduction: {
    title: "A funding introduction",
    body: "{{investor}} saw the demonstration and would like to meet. No money moves unless you agree terms.",
    options: {
      meet: { label: "Meet them", hint: "A meeting in your diary. Nothing is agreed yet." },
      decline: { label: "Not now", hint: "Nothing changes." },
    },
    outcomes: {
      scheduleInvestorMeeting: "A meeting with {{investor}} is in your diary. Nothing is agreed yet.",
      dismiss: "You said not now. Nothing changed.",
    },
  },
  journalistCalls: {
    title: "A journalist calls",
    body: "{{journalist}} from {{outlet}} wants your side of the story.",
    options: {
      interview: { label: "Give an interview", hint: "In your diary, at a time you choose." },
      statement: { label: "Send a written reply", hint: "A short statement on the record." },
      silence: { label: "Say nothing", hint: "They run what they have." },
    },
    outcomes: {
      schedulePressInterview: "An interview with {{outlet}} is in your diary.",
      recordStatement: "Your written reply is on the record with {{outlet}}.",
      dismiss: "You said nothing.",
    },
  },
  familiarFace: {
    title: "A familiar face",
    body: "{{contact}} is at {{venue}} too.",
    options: {
      talk: { label: "Go and say hello", hint: "A conversation, if they want one." },
      wave: { label: "Just nod and carry on", hint: "Nothing changes." },
    },
    outcomes: {
      logConversation: "You talked with {{contact}} at {{venue}}.",
      dismiss: "You nodded and carried on.",
    },
  },
  invitationForTwo: {
    title: "An invitation for two",
    body: "{{contact}} asks if you are free for dinner on {{date}}.",
    options: {
      accept: { label: "Accept", hint: "It goes in both your diaries." },
      reschedule: { label: "Suggest another day", hint: "It is up to them whether it suits." },
      decline: { label: "Decline kindly", hint: "Nothing goes in your diary." },
    },
    outcomes: {
      acceptInvitation: "Dinner with {{contact}} on {{date}} is in your diary.",
      proposeOtherTime: "You suggested another day to {{contact}}.",
      declineInvitation: "You declined, kindly.",
    },
  },
  photoCirculates: {
    title: "A photograph circulates",
    body: "A photo of you as {{identity}} is going round, your face clear in it.",
    options: {
      embrace: { label: "Let it run", hint: "It adds to {{identity}}'s profile." },
      takedown: { label: "Ask for it to be taken down", hint: "Whoever posted it decides." },
      ignore: { label: "Ignore it", hint: "Nothing changes." },
    },
    outcomes: {
      recordPublicity: "The photo adds to {{identity}}'s profile.",
      requestRemoval: "You asked for the photo to be taken down.",
      dismiss: "You ignored it.",
    },
  },
  wrongSilhouette: {
    title: "The wrong silhouette",
    body: "Blurred footage of the Emperor is going round, and people are guessing who it is. Nobody has your name.",
    options: {
      watch: { label: "Have JAX watch the story", hint: "You hear if it goes anywhere." },
      statement: { label: "Speak as the Emperor", hint: "A statement under that name alone." },
      ignore: { label: "Let it run", hint: "Rumours fade." },
    },
    outcomes: {
      watchStory: "JAX is watching the story.",
      recordStatement: "The Emperor's statement is on the record. Your own name stays out of it.",
      dismiss: "You let it run.",
    },
  },
  witnessDetail: {
    title: "A witness recognises a detail",
    body: "{{witness}} has noticed something that links you to what they saw. What they make of it is theirs alone.",
    options: {
      meet: { label: "Meet them", hint: "If they agree to it." },
      watch: { label: "Keep an eye on them", hint: "You follow what they do next." },
      leave: { label: "Leave it", hint: "Nothing changes." },
    },
    outcomes: {
      scheduleMeeting: "You asked {{witness}} to meet. It is up to them.",
      watchContact: "You are keeping an eye on {{witness}}.",
      dismiss: "You left it.",
    },
  },
  dateRemembered: {
    title: "A date you remember",
    body: {
      by: "milestone",
      ukEuReferendum: "In the timeline you came from, Britain voted to leave the European Union on {{date}}.",
      ukNewPrimeMinister: "In the timeline you came from, Theresa May became Prime Minister on {{date}}.",
      unknown: "Something you remember from your own timeline happened on {{date}}.",
    },
    options: {
      diary: { label: "Put it in your diary", hint: "A private reminder only you can see." },
      noted: { label: "Noted", hint: "Nothing changes." },
    },
    outcomes: {
      addDiaryReminder: "A private reminder is in your diary for {{date}}.",
      dismiss: "Noted.",
    },
  },
  differentJuly: {
    title: "A different July",
    body: {
      by: "status",
      matched: "You remember {{remembered}} taking office in July. Here, too, {{current}} leads the government.",
      diverged: "You remember {{remembered}} taking office in July. Here, {{current}} leads the government.",
      unresolved: "You remember {{remembered}} taking office in July. Who leads the government here is not settled yet.",
    },
    options: {
      noted: { label: "Noted", hint: "It stays in your memory alone." },
    },
    outcomes: {
      dismiss: "It stays in your memory alone.",
    },
  },
});
