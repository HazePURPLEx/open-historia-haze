// What the pretend AI of skip.mjs answers, by MODE.
export const busy = ({ from, to, world, prompt }) => {
  const id = (prompt.match(/a-\d{13}/) || [])[0], mode = process.env.MODE;
  const ev = (o) => ({ date: to, importance: "major", kind: "you", tags: [], playerRelated: true, ...o });
  const op = (op, args) => ({ op, polityKey: "United Kingdom", argsJson: JSON.stringify(args) });
  if (mode === "found") return { events: [ev({ title: "The Privy Council sits for the first time", description: "Rowan Marsh sets up The Privy Council in London, led by Ada Lowe.", impacts: { actionIds: [id] } })], characterUpdates: ["government add | name: The Privy Council | kind: council | head: Ada Lowe"] };
  if (mode === "gov") return { events: [ev({ title: "The Privy Council orders an inquiry into the ports", importance: "minor", kind: "world", countries: ["United Kingdom"], description: "The Privy Council orders an inquiry into the ports, and The Treasury opens its doors in Whitehall.", impacts: {} })], characterUpdates: ["government update | name: The Privy Council | deed: ordered an inquiry into the ports", "government update | name: The Treasury | status: active"] };
  if (mode === "build") return { events: [ev({ title: "Rowan's workshop opens by the Thames", builds: true, description: "The Marsh Robot Works opens in London, built just as he planned it.", impacts: { actionIds: [id], markerOps: [{ op: "build", name: "Marsh Robot Works", kind: "factory", owner: "United Kingdom", at: "near London", note: "His workshop" }] } })] };
  if (mode === "party") return { events: [ev({ title: "The Harbour Party is founded", politicalClaims: "United Kingdom~parties,party-leadership", description: "The Harbour Party is founded in London, with Ada Lowe as its leader and a fifth of voters behind it.", impacts: { actionIds: [id], politicalActorOps: [
    op("create-party", { party: { id: "harbour-party", name: "Harbour Party", ideology: "Social liberalism", publicDescription: "A party of the port towns", publicPriorities: ["Ports"], publicForeignPolicy: ["Open trade"] } }),
    op("set-party-support", { partyId: "harbour-party", percent: 20 }),
    op("set-party-leader", { partyId: "harbour-party", leader: { name: "Ada Lowe" } }),
    op("update-party", { partyId: "harbour-party", patch: { publicDescription: "A party of the port towns and the rivers" } })] } })] };
  const letter = (country, msg) => ({ title: `A word from ${country}`, countries: [country], speaker: country, openingMessage: msg });
  return { events: [ev({ title: "France takes an interest in his robots", importance: "minor", description: "The French embassy in London asks after his work and writes to him.", impacts: { createdChats: [letter("France", "Mr Marsh, we have heard of your robots and would like to talk.")] } })],
    ...(mode === "both" ? { diplomaticOutreach: [letter("Spain", "Good day. Might we visit your workshop?")] } : {}) };
};
