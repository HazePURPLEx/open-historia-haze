/*! Open Historia: a game's records under the id it has here © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A game's records name the game they belong to (`campaignId`): its restore points, its home politics, its event
// cards and the receipts of what they did. An imported game, a copy and a game moved from the website can get
// another id than the one they were played under, and every record that still named the old one was then refused as
// another campaign's: Undo said "The last turn has no restore point." under a count of six, and home politics stood
// still. So the records move with the game.
//
// Only a record naming `from` is moved. One that names a third game was never this game's, and stays refused.
//
// Pure, with no node imports: the web build bundles it too.
export const movedCampaign = (value, from, to) => {
  if (!from || !to || from === to) return value;
  // An event card's id, and a receipt's key, begin with the campaign: ["<id>","card",…], one after another in a chain.
  const [was, now] = [`[${JSON.stringify(from)},`, `[${JSON.stringify(to)},`];
  const text = (said) => (said.startsWith(was) ? said.replaceAll(was, now) : said);
  const walk = (part, key) => {
    if (typeof part === "string") return key === "campaignId" && part === from ? to : text(part);
    if (!part || typeof part !== "object") return part;
    if (Array.isArray(part)) {
      let next = null;
      for (let i = 0; i < part.length; i += 1) {
        const one = walk(part[i], "");
        if (one !== part[i]) (next ??= [...part])[i] = one;
      }
      return next ?? part;
    }
    let next = null;
    for (const name of Object.keys(part)) {
      const one = walk(part[name], name);
      if (one !== part[name]) (next ??= { ...part })[name] = one;
    }
    return next ?? part;
  };
  return walk(value, "");
};
