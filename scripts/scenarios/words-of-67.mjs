// The words of 6.6 that no longer fit the game, and what 6.7 says instead (BUGS.md B-32). They are HazePURPLEx's words: he is shown
// each one first. Until he has said yes, roboticist-67.mjs leaves them out unless it is run with --words.
//   where: "top" his top rules (features.worldDirection.priorityRules) · "world" world.simulationRules · "chat" world.chatRules
export const WORDS = [
  { id: "person", where: "top", title: "What you've won is yours",
    now: "4. While he is a person, he has no government, parties or factions beyond himself. His family,",
    instead: "4. He is one person, never a country of the player's own. An office, a party, a movement, an army or a country he leads is his when his records say so. His family,",
    why: "It said you have no party or government, above every other rule. You can win both now." },
  { id: "ladder", where: "world", title: "How far you can climb",
    now: "- The ladder: Person, then Group (a company, movement, organisation or private force). He retains leadership and may delegate operations. He never takes over a country as the player's own: he can still come to lead one as a person, through the story (an election won, an office taken, a coup), and the country stays the world's to run with him at its head. His own records (Character sheet, Household, Inner Circle, Schedule, Science, his own stats) carry on unchanged.",
    instead: "- He stays one person, however high he climbs: a councillor, an MP, a party's leader, a head of government, the face of a movement, the owner of firms in a dozen countries, the commander of an army of his own. His records say which of these he is, and the game counts his votes, his followers, his firms and his wars. A country he leads is still the world's to run, with him at its head.",
    why: "You said you're only ever a citizen, so the step where you become a group goes. The rest says what you can become." },
  { id: "spies", where: "world", title: "When spies come after you",
    now: "As a Group, corporate espionage and rivals' private investigators become possible. Full state espionage applies only to a country, never to a person.",
    instead: "Rivals of his firms can send private investigators and steal trade secrets. Leading a country, marching an army of his own into one, or demanding that one be handed to him gives any intelligence service a real reason.",
    why: "It said no state would ever spy on you. March on Libya or demand Britain, and they would." },
  { id: "prices", where: "world", title: "What things cost",
    now: "a campaign, intelligence service, private army or faction costs tens to hundreds of millions a year; a nation costs billions.",
    instead: "an intelligence service costs tens to hundreds of millions a year. What the game prices itself (a firm for sale, a unit he designs, a campaign, spending in a country) costs what the game says.",
    why: "Your 400 Wolf Pack would cost £3.9 million. The old line would have it argue for hundreds of millions." },
  { id: "wants", where: "world", title: "What people want",
    now: "- Named people pursue ambitions whether he is there or away. Follow a live thread from motive through means to a concrete step. A friend can finish a course, a rival can open a shop, a partner can suggest a trip. Remember declines",
    instead: "- What each person wants is on their card. Follow it from motive through means to a concrete step. Remember declines",
    why: "The game keeps what each person wants now, and tells the story itself." },
  { id: "leaders", where: "world", title: "New leaders",
    now: "2) Heads of State and Government change when events say so (elections, resignations, capture, flight), and a new leader always has a name.",
    instead: "2) A new leader always has a name.",
    why: "The game keeps who leads each country." },
  { id: "bills", where: "chat", title: "Bills",
    now: " Never charge rent or bills twice. Staff paid by ventures are not personal expenses.",
    instead: "",
    why: "The game does the books, and never charges twice." },
  { id: "summary", where: "chat", title: "Said twice",
    now: " Summarise important changes briefly without advancing time yourself.",
    instead: "",
    why: "It says the same a few lines earlier." },
];
export const withWords = (texts) => WORDS.reduce((all, { id, where, now, instead }) => {
  if (all[where].split(now).length !== 2) throw new Error(`6.6 has no such words, or has them twice: ${id}`);
  return { ...all, [where]: all[where].replace(now, () => instead) };
}, texts);
