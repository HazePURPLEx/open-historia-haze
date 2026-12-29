/*! Open Historia — who rules each people of the sky, and what topples them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One row for each people whose government goes by the year: the Kessari's hundred shares, the Velune's lamps, the marriage of the Naiun, and so on. (The Liss and the Hurn have
// files of their own, councilLiss.js and throneHurn.js.) governments.js asks these rows, and knows no people by name.
//
// How a people stands on a day is never kept: it is worked out from the first year (o-young-year), by dice that are the same each time, and from what the player has done with
// them, `deeds: [{ on, what, voice, many }]` in their row of age.others. So a year in one skip and in 365 is the same, met or not.
//
//   way       how a yes comes about: "one" (whoever rules), "most" (more than half by weight), "all" (every one of them), "sum" (what it all adds up to), "sign" (always, for pay), "none"
//   days      until they answer          kept   what a treaty is worth afterwards: "stands", "person" (gone with whoever signed it), "year", "half"
//   begin()   how it stood in the first year
//   year(state, dice, n, y)     what a year does by itself. `dice(...words)`: 0 to 1. `n(id)`: a number of the rules page, "o-<people>-<id>"
//   deed(state, row, dice, n)   what something the player did changes
//   who(state)                  who rules: { id, name }
//   voices(state, n)            who has a say: [{ id, name, under, weight }]
//   says(state, n)              how it stands, in sentences
//   does(state, n, about)       what the player can do: [{ id, voice, label, price, says, no, most, needs, mood, marks, years }]
//
// Every number is on the Rules & AI page (rules/numbers.js SPACE_OTHERS). Nothing is told to the AI. Pure.
const YOU = "you", many = (value) => value.toLocaleString("en-GB"), M = 1e6, clamp = (value) => Math.max(0, Math.min(100, value));
const topOf = (all, now) => Object.keys(all).reduce((best, id) => (all[id] > all[best] ? id : best), now), yearOf = (date) => Number(date.slice(0, 4));

// --- The Kessari: a hundred shares, all for sale. Whoever holds the most sits in the chair ------------------------------------------------------------------------------------
const LENDERS = Object.freeze({ ozhara: "Ozhara", gorzhun: "Gorzhun", ruzhan: "Ruzhan", you: "You" }), KEPT_BACK = 5;
const chair = (state) => { const { small: _small, ...all } = state.shares; return { ...state, top: topOf(all, state.top) }; };
const kessari = {
  way: "one", days: 0, kept: "stands",
  begin: () => ({ shares: { ozhara: 34, gorzhun: 22, ruzhan: 9, small: 35, you: 0 }, top: "ozhara", clans: "" }),
  year: (state, dice, n) => {
    const ids = ["ozhara", "gorzhun", "ruzhan", "small"], from = ids[Math.floor(dice("from") * 4)], to = ids[Math.floor(dice("to") * 4)], moved = from === to ? 0 : Math.min(Math.round(dice("many") * n("swing")), Math.max(0, state.shares[from] - KEPT_BACK));
    return moved ? chair({ ...state, shares: { ...state.shares, [from]: state.shares[from] - moved, [to]: state.shares[to] + moved } }) : state;
  },
  deed: (state, { what, voice, many: some, on }) => {
    if (what === "share") { const got = Math.min(some, state.shares[voice] || 0); return chair({ ...state, shares: { ...state.shares, [voice]: state.shares[voice] - got, you: state.shares.you + got } }); }
    if (what === "clans") return { ...state, clans: on }; if (what === "clans-off") return { ...state, clans: "" };
    if (what === "roads") { const lost = Math.ceil(state.shares[state.top] / 2); return chair({ ...state, clans: on, shares: { ...state.shares, [state.top]: state.shares[state.top] - lost, small: state.shares.small + lost } }); }
    return state;
  },
  who: ({ top }) => ({ id: top, name: LENDERS[top] }),
  voices: ({ shares }) => [["ozhara", "Ozhara", "Lends to everybody"], ["gorzhun", "Gorzhun", "Owns the black market"], ["ruzhan", "Ruzhan", "Comes when a loan is late"], ["small", "The small lenders", ""], ["you", "You", ""]].filter(([id]) => id !== YOU || shares.you).map(([id, name, under]) => ({ id, name, under: `${many(shares[id])} of 100 shares${under ? `. ${under}` : ""}`, weight: shares[id] })),
  says: ({ top, shares, clans }) => [top === YOU ? "The chair is yours: you hold the most shares, and whatever you ask of them they do." : `${LENDERS[top]} holds the most shares, and so sits in the chair.`, `Whoever has the most rules them. ${shares.you ? `You have ${many(shares.you)}.` : "You have none yet."}`, ...(clans ? ["The clans of the desert have your word. Every road to the city runs through their land."] : [])],
  does: (state, n, { date }) => {
    // (The first costs so much, and each one more than the last.)
    const { shares, clans, top } = state, price = (some) => M * (some * n("share") + n("share-more") * (some * shares.you + (some * (some - 1)) / 2)), long = n("clans"), due = clans && `${yearOf(clans) + long}${clans.slice(4)}`;
    return [...["ozhara", "gorzhun", "ruzhan", "small"].map((voice) => ({ id: "share", voice, label: "Buy shares", price, most: shares[voice], says: "Each costs more than the one before. They are yours for good." })),
      clans ? { id: "clans-off", label: "Take back your word to the clans", says: "" } : { id: "clans", label: "Give the desert clans your word", says: `Keep it for ${long} years, and they close the roads with you when you ask.` },
      ...(clans ? [{ id: "roads", label: "Close the roads with the clans", says: "Whoever has the chair loses half their shares to the small lenders.", no: due > date ? { from: due } : top === YOU ? "The chair is yours." : "" }] : [])];
  },
};

// --- The Velune: whoever shines brightest. They fly to the best news --------------------------------------------------------------------------------------------------------------
const LAMPS = Object.freeze({ seraphel: "Seraphel", harbour: "The lamp of the harbour", towers: "The lamp of the towers", gardens: "The lamp of the gardens" });
const asHundred = (lamps) => { const all = Object.values(lamps).reduce((sum, one) => sum + one, 0); return Object.fromEntries(Object.entries(lamps).map(([id, one]) => [id, (one * 100) / all])); }, lit = (state, lamps) => ({ ...state, lamps, top: topOf(lamps, state.top) });
const velune = {
  way: "one", days: 1, kept: "year",
  begin: () => ({ lamps: { seraphel: 38, harbour: 22, towers: 20, gardens: 20 }, top: "seraphel", lie: "", shut: 0 }),
  year: (state, dice, n, y) => {
    const lamps = Object.fromEntries(Object.entries(state.lamps).map(([id, one]) => [id, Math.max(4, one + (dice("wings", id) - 0.5) * 2 * n("swing"))])), out = state.lie && dice("lie") * 100 < n("lie-found"), next = { ...state, lie: "", shut: out ? y + n("shut") : state.shut };
    if (out) lamps[state.lie] /= 4; return lit(next, asHundred(lamps));
  },
  deed: (state, { what, voice }, _dice, n) => (what === "news" || what === "story" ? lit({ ...state, lie: what === "story" ? voice : state.lie }, asHundred({ ...state.lamps, [voice]: state.lamps[voice] + n(what) })) : state),
  who: ({ top }) => ({ id: top, name: LAMPS[top] }),
  voices: ({ lamps }) => Object.keys(LAMPS).map((id) => ({ id, name: LAMPS[id], under: `${many(Math.round(lamps[id]))} of every 100 fly to it`, weight: lamps[id] })),
  says: ({ top, shut }, n, { date }) => [`Most of them fly to ${LAMPS[top].replace(/^The /, "the ")} now, and what is said there is what they do.`, "They follow light, and to them news is light. What they promise holds for a year.", ...(shut > yearOf(date) ? [`You sold them a story that wasn't true. Nobody comes near you until ${shut}.`] : [])],
  does: ({ shut }, n, { date, news }) => { const away = shut > yearOf(date) ? `Nobody comes near you until ${shut}.` : ""; return Object.keys(LAMPS).flatMap((voice) => [
    { id: "news", voice, yearly: true, label: "Bring your news here", says: `Something you really did this year. ${n("news")} more of every 100 fly to it, and there they think ${n("liked")} points better of you for ${n("years")} years.`, marks: [voice], kind: "news", mood: n("liked"), years: n("years"), no: away || (news ? "" : "Nothing has happened to you in a year.") },
    { id: "story", voice, yearly: true, label: "Sell a story that isn't true", says: `${n("story")} more of every 100 fly to it. In ${n("lie-found")} of 100 cases they find out within the year, and stay away from you for ${n("shut")} years.`, no: away },
  ]); },
};

// --- The Naiun: a marriage. A promise of one of the two is half a promise ----------------------------------------------------------------------------------------------------------------
const naiun = {
  way: "all", days: 10, kept: "half",
  begin: () => ({ bond: 80, split: 0, mends: 0 }),
  year: (state, dice, n, y) => { if (state.split) return state; const bond = clamp(state.bond + (80 - state.bond) * 0.12 + (dice("bond") - 0.5) * 2 * n("swing")); return bond < n("splits") ? { ...state, bond, split: y, mends: 0 } : { ...state, bond }; },
  deed: (state, { what, on }, _dice, n) => {
    if (what === "alone" && !state.split) { const bond = clamp(state.bond - n("alone")); return { ...state, bond, ...(bond < n("splits") ? { split: yearOf(on), mends: 0 } : {}) }; }
    if (what === "mend" && state.split) return state.mends + 1 >= n("mends") ? { bond: 50, split: 0, mends: 0 } : { ...state, mends: state.mends + 1 }; return state;
  },
  who: () => ({ id: "both", name: "Oressa and Othraun" }),
  voices: () => [{ id: "oressa", name: "Empress Oressa", under: "The city and the reef", weight: 1 }, { id: "othraun", name: "Emperor Othraun", under: "The ice and the trench", weight: 1 }],
  says: ({ bond, split }, n) => (split ? [`Since ${split} the sea is two states: hers above, his below.`, "Neither speaks for the other, and you deal with each alone."] : [`Their marriage ended the last war in the sea. The bond between them: ${many(Math.round(bond))} of 100. Under ${n("splits")} the sea splits in two.`, "Both have to say yes."]),
  does: ({ split, mends }, n) => [
    { id: "both", yearly: true, label: "A present for both", price: () => M * n("gift"), says: `Both think ${n("liked")} points better of you for ${n("years")} years.`, marks: ["oressa", "othraun"], kind: "both", mood: n("liked"), years: n("years") },
    { id: "dive", voice: "othraun", yearly: true, label: "Go down to him", says: `It counts that you came: ${n("liked")} points for ${n("years")} years.`, marks: ["othraun"], kind: "dive", mood: n("liked"), years: n("years") },
    { id: "sister", voice: "othraun", yearly: true, label: "Talk to his elder sister", says: `He listens to her: ${n("sister")} points for ${n("years")} years.`, marks: ["othraun"], kind: "sister", mood: n("sister"), years: n("years") },
    ...(split ? [{ id: "mend", yearly: true, label: "Bring the two together", says: `It takes ${n("mends")} years of talks. ${many(mends)} are done.` }] : ["oressa", "othraun"].map((voice) => ({ id: "alone", voice, yearly: true, asks: voice, label: `Settle a treaty with ${voice === "oressa" ? "her" : "him"} alone`, says: `Only ${voice === "oressa" ? "she" : "he"} has to say yes. It costs the bond ${n("alone")} points.` }))),
  ],
};

// --- The green Liss: a queen for as long as the wood is well -----------------------------------------------------------------------------------------------------------------------------
const QUEENS = Object.freeze({ thaleira: "Thaleira", sylwen: "Sylwen" }), otherQueen = (who) => (who === "thaleira" ? "sylwen" : "thaleira");
const green = {
  way: "one", days: 1, kept: "stands",
  begin: () => ({ who: "thaleira", ill: 0, helped: "" }),
  // (A blight lasts for a year. By the end of it whoever has healed the wood is its queen.)
  year: (state, dice, n, y) => { const next = state.ill ? { who: state.helped || (dice("heal") * 100 < n("heals") ? state.who : otherQueen(state.who)), ill: 0, helped: "" } : state; return !state.ill && dice("blight") * 100 < n("blight") ? { ...next, ill: y } : next; },
  deed: (state, { what, voice }) => (what === "heal" && state.ill ? { ...state, helped: voice } : state),
  who: ({ who }) => ({ id: who, name: QUEENS[who] }),
  voices: ({ who, ill }) => [{ id: who, name: QUEENS[who], under: ill ? "The wood is ill" : "The wood is well", weight: 1 }, ...(ill ? [{ id: otherQueen(who), name: QUEENS[otherQueen(who)], under: "Says she can heal it", weight: 0 }] : [])],
  says: ({ who, ill, helped }) => [`${QUEENS[who]} decides alone. Whoever heals the wood when it is ill is its queen.`, ...(ill ? [`A blight is in the wood. By the end of ${ill} it is healed, by her or by ${QUEENS[otherQueen(who)]}.${helped ? ` You help ${QUEENS[helped]}.` : ""}`] : [])],
  does: ({ ill, helped, who }, n, { seeds }) => [
    { id: "seeds", voice: who, yearly: true, label: "Bring her living seeds", ware: "seeds", says: `One load. She thinks ${n("liked")} points better of you for ${n("years")} years.`, no: seeds >= 1 ? "" : "You have no living seeds. Each world you make green gives them.", mood: n("liked"), years: n("years"), kind: "seeds" },
    ...(ill ? [who, otherQueen(who)].map((voice) => ({ id: "heal", voice, label: `Help ${QUEENS[voice]} heal it`, price: () => M * n("help"), says: "Whoever you help is queen when the year is over.", no: helped === voice ? "You do already." : "", mood: n("liked"), years: n("years"), kind: "healed" })) : []),
  ],
};

// --- The violet Liss: a captain for as long as the ships follow ---------------------------------------------------------------------------------------------------------------------------
const violet = {
  way: "most", days: 1, kept: "person",
  begin: () => ({ failed: 0, chose: 0, tip: false }),
  // (Nobody but Nyvaren can be shown as their captain yet. So when they choose again, they choose him.)
  year: (state, dice, n, y) => { const failed = state.tip || dice("raid") * 100 < n("fails") ? state.failed + 1 : 0; return failed >= n("lost") ? { failed: 0, chose: y, tip: false } : { ...state, failed, tip: false }; },
  deed: (state, { what }) => (what === "tip" ? { ...state, tip: true } : state),
  who: () => ({ id: "nyvaren", name: "Nyvaren" }),
  voices: () => [{ id: "nyvaren", name: "Nyvaren", under: "6 ships", weight: 6 }, { id: "captain-1", name: "The captain of the grey ships", under: "4 ships", weight: 4 }, { id: "captain-2", name: "The captain of the far watch", under: "4 ships", weight: 4 }, { id: "captain-3", name: "The captain without a flag", under: "4 ships", weight: 4 }],
  says: ({ failed, chose }, n) => ["They have no land and no law, only ships. Nyvaren leads because the other captains fly behind him.", failed ? `${many(failed)} ${failed === 1 ? "raid" : "raids"} of his failed, one after the other. After ${n("lost")} the captains choose again.` : "His last raid went well.", ...(chose ? [`In ${chose} the captains chose again, and chose him.`] : [])],
  does: ({ tip }, n) => [
    { id: "port", yearly: true, label: "Let them hide in a port of yours", says: `Every captain thinks ${n("liked")} points better of you for ${n("years")} years.`, mood: n("liked"), years: n("years"), kind: "port" },
    { id: "tip", yearly: true, label: "Warn whoever they raid next", says: "Their next raid fails. They don't learn who it was.", no: tip ? "You have." : "" },
  ],
};

// --- The Ordin: no ruler, only a sum -----------------------------------------------------------------------------------------------------------------------------------------------------------
const MEANT = Object.freeze({ city: "their makers' empty city", living: "the living", memory: "the memory of their makers" });
const ordin = {
  way: "sum", days: 0, kept: "stands",
  begin: () => ({ relics: 0, meant: "" }), year: (state) => state,
  deed: (state, { what }) => (what === "relic" ? { ...state, relics: state.relics + 1 } : what.startsWith("meant-") ? { ...state, meant: what.slice(6) } : state),
  who: () => ({ id: "sum", name: "The Sum" }),
  voices: () => [{ id: "sum", name: "The Sum", under: "What every machine of theirs adds up to", weight: 1 }],
  says: ({ relics, meant }, n) => ["Nobody rules them. The same facts always give the same answer, and Sovra tells you what it is.", relics ? `You brought back ${many(relics)} ${relics === 1 ? "relic" : "relics"} of their makers.` : "A relic of their makers, brought back, is a fact that counts for you.", ...(meant ? [`You told them that what they keep safe is ${MEANT[meant]}.`] : relics >= n("asks") ? ["They ask you the one thing they never solved. Their last order was: keep it safe until we come back. What is \"it\"?"] : [])],
  does: ({ relics, meant }, n, { relic }) => [
    { id: "relic", label: "Bring a relic back", relic: true, says: `${n("relic")} points for good.`, no: relic ? "" : "You have no relic that isn't on show. Your people dig them up round some of the far stars.", mood: n("relic"), kind: "relic" },
    ...(relics >= n("asks") && !meant ? Object.keys(MEANT).map((one) => ({ id: `meant-${one}`, label: `Say it is ${MEANT[one]}`, says: `${n("meant")} points for good.`, mood: n("meant"), kind: "meant" })) : []),
  ],
};

// --- The Ennu: all of them, or nobody ---------------------------------------------------------------------------------------------------------------------------------------------------------------
const ennu = {
  way: "seen", days: 0, kept: "stands", never: ["war"],
  begin: () => ({ seen: 0 }), year: (state) => state, deed: (state, { what }) => (what === "show" ? { seen: state.seen + 1 } : state),
  who: () => ({ id: "all", name: "All of them" }),
  voices: ({ seen }, n) => [{ id: "all", name: "All of them", under: `They have seen ${many(Math.min(seen, n("things")))} of ${n("things")} things`, weight: 1 }],
  says: (_state, n) => ["No leader, no vote and no state. Once a day they stand still and share what each has seen. What all of them have seen is their law.", `They say yes once they have seen ${n("things")} things of yours, one a year, and never take it back.`],
  does: ({ seen }, n) => [{ id: "show", yearly: true, label: "Let one of them watch you for a day", says: "What one sees, all of them see, for good.", no: seen >= n("things") ? "They have seen enough." : "" }],
};

// --- The Orrukai: the contract is the state -----------------------------------------------------------------------------------------------------------------------------------------------------------
const orrukai = {
  way: "sign", days: 0, kept: "stands", begin: () => ({}), year: (state) => state, deed: (state) => state,
  who: () => ({ id: "book", name: "The book of contracts" }), voices: () => [{ id: "book", name: "The book of contracts", under: "Whoever signs in it is bound", weight: 1 }],
  says: () => ["Their world is gone. They live in companies for hire, and the only law is what somebody has signed.", "They sign with anybody, on the same day."], does: () => [],
};

// --- The Ouranth: the one who is awake -----------------------------------------------------------------------------------------------------------------------------------------------------------------
const ouranth = {
  way: "gifts", days: 365, kept: "stands", never: ["war", "trade"],
  begin: () => ({ gifts: 0, watch: 1, since: 0 }), year: (state, _dice, n, y) => (state.since && y - state.since >= n("watch") ? { ...state, watch: state.watch + 1, since: y } : state.since ? state : { ...state, since: y }),
  deed: (state, { what }) => (what === "gift" ? { ...state, gifts: state.gifts + 1 } : state),
  who: () => ({ id: "watch", name: "Whoever has the watch" }), voices: ({ gifts }, n) => [{ id: "watch", name: "The one who is awake", under: `${many(Math.min(gifts, n("gifts")))} of ${n("gifts")} gifts remembered`, weight: 1 }],
  says: ({ since }, n) => ["They all sleep but one, who speaks for everybody. Mostly they ignore you.", `The watch changes every ${n("watch")} years. This one began in ${since}. A gift is remembered by the next as well.`],
  does: ({ gifts }, n) => [{ id: "gift", yearly: true, label: "Leave a gift", price: () => M * n("gift"), says: `Once ${n("gifts")} are remembered, they answer a question of yours with yes, after a year.`, no: gifts >= n("gifts") ? "They remember enough of them." : "" }],
};

// --- The Thrum: nobody decides ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const thrum = {
  way: "none", days: 0, kept: "", begin: () => ({}), year: (state) => state, deed: (state) => state,
  who: () => ({ id: "queen", name: "The queen" }), voices: () => [], says: () => ["One mind and one hunger. Nobody decides, so nobody can be asked, paid, scared or turned."], does: () => [],
};
export const RULED = Object.freeze({ kessari, ennu, green, violet, velune, naiun, ordin, thrum, orrukai, ouranth });
