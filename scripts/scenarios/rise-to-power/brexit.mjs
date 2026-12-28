// Britain and the European Union after the referendum, as this scenario's calendar has it ("Brexit you can change", HazePURPLEx's yes, 28 December 2026):
// eight votes, each counted on its real day and each hanging on those before it (server/scriptedVotes.js). Left alone they go as they really did. What follows
// one that goes the other way is made up, and so are the second referendum's day and where it begins (52 to 48 is what the polls had in June 2019).
// Figures: jurist.org (8 Feb 2017), irishtimes.com (13 Mar 2019), thejournal.ie (1 Apr 2019), parliament.uk (9 Jan 2020), rnz.co.nz (30 Dec 2020), whatukthinks.org (the polls).
const UK = "United Kingdom", EU = "eu", FIRST = "eu-referendum-2016";
const won = (eventId, outcomeId) => ({ type: "scripted_outcome_selected", eventId, outcomeId });
const inIt = { type: "institution_has_polity", institutionId: EU, polityId: UK };
const down = (stat, size, kind) => ({ stat, way: "down", size, kind }), up = (stat, size, kind, more = {}) => ({ stat, way: "up", size, kind, ...more });
// (What the vote to leave did to the country, votes.js: its lasting parts taken back where it stays, half the slower growth where it stays close, and as much again where it goes without a deal.)
const BACK = [up("stability", "large", "lasts"), up("friends", "medium", "lasts")], HALF = [up("growth", "medium", "heals", { share: 0.5 })], WORSE = [down("growth", "medium", "heals")];
const leaves = (on) => ({ institution: EU, on }), stays = leaves("");

const vote = (id, date, { name, held, opens, of = "MPs", operator = "all", when, text, outcomes }) => ({
  id, date, title: name, text, textMode: "exact", trigger: { mode: "rules", operator, conditions: when, percent: 100 },
  vote: { name, held, country: UK, opens, ...(of ? { of } : {}) }, outcomes: outcomes.map(([outcome, side, weight, title, meant, said, more = {}]) => ({ id: outcome, side, weight, title, means: meant, text: said, ...more })),
});
const ARTICLE = "brexit-article-50", DEAL = "brexit-first-deal", NO_DEAL = "brexit-no-deal", CUSTOMS = "brexit-customs-union", ASK_AGAIN = "brexit-ask-again", SECOND = "brexit-second-referendum", BILL = "brexit-withdrawal-bill", TRADE = "brexit-trade-deal";

export const BREXIT = [
  vote(ARTICLE, "2017-02-08", {
    name: "Start leaving the EU", held: "the vote on Article 50", opens: "2017-01-26", when: [won(FIRST, "Leave"), inIt], text: "MPs vote on whether the government may tell the European Union that Britain is leaving.",
    outcomes: [
      ["starts", "For", 494, "MPs agree to start leaving the EU", "The two years to leave begin on 29 March 2017.", "MPs vote by {For} to {Against} to let the government begin. The letter goes to Brussels on 29 March 2017, and from then there are two years to agree how Britain leaves."],
      ["never-starts", "Against", 122, "MPs refuse to start leaving the EU", "Britain stays in the European Union.", "MPs vote by {Against} to {For} not to let the government begin. No letter goes to Brussels, and Britain stays in the European Union.", { leaves: stays, moves: BACK }],
    ],
  }),
  vote(DEAL, "2019-01-15", {
    name: "The government's EU deal", held: "the vote on the deal with the European Union", opens: "2018-11-25", when: [won(ARTICLE, "starts"), inIt], text: "MPs vote on the deal the government has made for leaving the European Union.",
    outcomes: [
      ["passes", "For", 202, "MPs accept the EU deal", "Britain leaves with the deal on 29 March 2019.", "MPs vote for the government's deal by {For} to {Against}. Britain leaves the European Union with it on 29 March 2019.", { leaves: leaves("2019-03-29") }],
      ["falls", "Against", 432, "MPs throw out the EU deal", "Britain still leaves on 29 March, and nobody knows how.", "MPs vote against the government's deal by {Against} to {For}. The day Britain is to leave, 29 March 2019, is ten weeks away, and nobody knows how."],
    ],
  }),
  vote(NO_DEAL, "2019-03-13", {
    name: "Rule out leaving without a deal", held: "the vote on leaving without a deal", opens: "2019-02-26", when: [won(DEAL, "falls"), inIt], text: "MPs vote on whether to rule out leaving the European Union without a deal.",
    outcomes: [
      ["ruled-out", "For", 312, "MPs rule out leaving the EU without a deal", "Parliament goes on looking for a deal.", "MPs vote by {For} to {Against} that Britain is not to leave without a deal. The day it leaves is put off, and Parliament looks for another way."],
      ["no-deal", "Against", 308, "Britain is to leave the EU without a deal", "Britain leaves on 29 March without one.", "MPs vote by {Against} to {For} not to rule it out. Nothing is agreed, and Britain leaves the European Union without a deal on 29 March 2019.", { leaves: leaves("2019-03-29"), moves: WORSE }],
    ],
  }),
  vote(CUSTOMS, "2019-04-01", {
    name: "Leave, but keep the customs union", held: "the vote on a customs union", opens: "2019-03-14", when: [won(NO_DEAL, "ruled-out"), inIt], text: "MPs vote on leaving the European Union but staying in a customs union with it.",
    outcomes: [
      ["close", "For", 273, "MPs choose to stay close to the EU", "Britain leaves on 22 May 2019, but stays close.", "MPs vote by {For} to {Against} to leave the European Union and keep a customs union with it. Britain leaves on 22 May 2019.", { leaves: leaves("2019-05-22"), moves: HALF }],
      ["refused", "Against", 276, "MPs refuse a customs union with the EU", "Parliament goes on looking.", "MPs vote by {Against} to {For} against leaving with a customs union."],
    ],
  }),
  vote(ASK_AGAIN, "2019-04-01", {
    name: "Ask the country again", held: "the vote on a second referendum", opens: "2019-03-14", when: [won(NO_DEAL, "ruled-out"), won(CUSTOMS, "refused"), inIt], text: "MPs vote on asking the country about the European Union a second time.",
    outcomes: [
      ["asked", "For", 280, "The country is to vote on the EU again", "Britain votes again on 17 October 2019.", "MPs vote by {For} to {Against} for a second referendum. Britain votes on 17 October 2019, and stays in the European Union until then.", { leaves: stays }],
      ["refused", "Against", 292, "MPs refuse a second referendum", "The first vote stands.", "MPs vote by {Against} to {For} against asking the country again."],
    ],
  }),
  vote(SECOND, "2019-10-17", {
    name: "Second EU referendum", held: "the second referendum on the European Union", opens: "2019-04-02", of: "", when: [won(ASK_AGAIN, "asked"), inIt], text: "The country votes on the European Union a second time.",
    outcomes: [
      ["remain", "Remain", 52, "Britain votes to stay in the EU after all", "Britain stays in the European Union.", "Remain wins the second referendum with {Remain} to {Leave}. Britain stays in the European Union.", { leaves: stays, moves: BACK }],
      ["leave", "Leave", 48, "Britain votes to leave the EU again", "Britain leaves on 31 October 2019 without a deal.", "Leave wins the second referendum with {Leave} to {Remain}. Nobody waits any longer for a deal: Britain leaves the European Union on 31 October 2019 without one.", { leaves: leaves("2019-10-31"), moves: WORSE }],
    ],
  }),
  vote(BILL, "2020-01-09", {
    name: "The bill to leave the EU", held: "the vote on the bill to leave the European Union", opens: "2019-12-19", when: [won(NO_DEAL, "ruled-out"), won(CUSTOMS, "refused"), won(ASK_AGAIN, "refused"), inIt], text: "MPs vote on the bill that takes Britain out of the European Union with the new deal.",
    outcomes: [
      ["passes", "For", 330, "MPs pass the bill to leave the EU", "Britain leaves with a deal on 31 January 2020.", "MPs pass the bill by {For} to {Against}. Britain leaves the European Union with a deal on 31 January 2020, and has until the end of the year to agree on trade.", { leaves: leaves("2020-01-31") }],
      ["falls", "Against", 231, "MPs throw out the bill to leave the EU", "Britain leaves on 31 January 2020 without a deal.", "MPs throw out the bill by {Against} to {For}. No deal is left, and Britain leaves the European Union without one on 31 January 2020.", { leaves: leaves("2020-01-31"), moves: WORSE }],
    ],
  }),
  vote(TRADE, "2020-12-30", {
    name: "The trade deal with the EU", held: "the vote on the trade deal with the European Union", opens: "2020-12-24", operator: "any", when: [won(BILL, "passes"), won(DEAL, "passes")], text: "MPs vote on the trade deal with the European Union.",
    outcomes: [
      ["passes", "For", 521, "MPs pass the trade deal with the EU", "Trade goes on under the deal from 1 January 2021.", "MPs pass the trade deal with the European Union by {For} to {Against}. It holds from 1 January 2021."],
      ["falls", "Against", 73, "MPs throw out the trade deal with the EU", "No deal on trade from 1 January 2021.", "MPs throw out the trade deal by {Against} to {For}. From 1 January 2021 Britain trades with the European Union with no deal at all.", { moves: WORSE }],
    ],
  }),
];
