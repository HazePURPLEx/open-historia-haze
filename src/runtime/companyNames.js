/*! Open Historia — a company, venture or identity of his under a new name © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His businesses are kept by their names wherever one record points at another: who owns a venture, what a company is part of, whose building
// it is, a deal's, the shares given and the price on the market, how it is run, which AI has it, the factory, whose account posted. Giving one
// a new name on its form used to change the one record and leave the rest with a name nobody had, so that a renamed company owned nothing any
// more (found on 2026-12-24, on the Business screen; the Character screen before it did the same). Here every record that points at it goes
// with it. An identity of his is followed the same way: what he holds, the streets he runs, what is credited to him, the movement he is the face of, and
// what he has posted (issue 202: his things stayed with the old name, and the next man of that name had them). Only a field that IS its name is changed, never a name inside what was written, and what was told of it (the recaps, the
// timeline, a ledger's lines) stays as it was told. Pure: runs in bare node.
const oneLine = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => oneLine(value, 100).toLowerCase();
const rowsWith = (rows, change) => (Array.isArray(rows) ? rows.map((row) => (row && typeof row === "object" ? change(row) : row)) : rows);

// Whether a name is taken by another of his companies ("company") or by another venture ("venture"): `id`, the one being named.
export const nameTaken = (world, kind, name, id = "") => list(kind === "venture" ? world?.ventures?.ventures : world?.character?.businesses).some((one) => fold(one?.name) === fold(name) && (!id || one?.id !== id));

// `world` after the record itself has its new name: `kind` "company" or "venture", `id` its own, `from` the name it had.
export const withNameFollowed = (world, { kind, id = "", from, to }) => {
  const was = fold(from), now = oneLine(to, 100);
  if (!world || !was || !now || oneLine(from, 100) === now) return world;
  const company = kind === "company", others = (rows) => list(rows).some((one) => one?.id !== id && fold(one?.name) === was);
  // (Two of one name: what points at that name goes on pointing at the one that keeps it.)
  if (others(company ? world.character?.businesses : world.ventures?.ventures)) return world;
  const heldName = list(world.character?.identities).some((one) => fold(one?.name) === was);
  // (A company and a venture of one name: where a record could mean either, it is the company's, as the game reads it; a deal's `venture`, the venture's.)
  const either = company || !others(world.character?.businesses), sale = company ? !others(world.ventures?.ventures) : true;
  const at = (row, key, may = true) => (may && row[key] !== undefined && typeof row[key] === "string" && fold(row[key]) === was ? { ...row, [key]: now } : row);
  const names = (rows) => (Array.isArray(rows) ? rows.map((name) => (typeof name === "string" && fold(name) === was ? now : name)) : rows);
  let next = { ...world };
  if (next.character) {
    const c = { ...next.character };
    c.businesses = rowsWith(c.businesses, (row) => {
      const moved = at(row, "parent", company);
      return !Array.isArray(moved.directors) ? moved : { ...moved, directors: rowsWith(moved.directors, (one) => (Array.isArray(one.posts) && either ? { ...one, posts: names(one.posts) } : one)) };
    });
    c.possessions = rowsWith(c.possessions, (row) => at(at(at(row, "usedBy", either), "paidBy", company), "heldBy", company && !heldName));
    // (Which of them each of his specialist AIs runs: ais.js.)
    if (Array.isArray(c.ais)) c.ais = rowsWith(c.ais, (one) => (one.job && typeof one.job === "object" ? { ...one, job: at(one.job, company ? "company" : "venture") } : one));
    next.character = c;
  }
  if (next.ventures) {
    const v = { ...next.ventures };
    v.ventures = rowsWith(v.ventures, (row) => at(at(row, "owner", company), "builtOn", !company));
    if (company && v.enterprise?.firms) v.enterprise = { ...v.enterprise, firms: rowsWith(v.enterprise.firms, (firm) => (firm.id === id ? { ...firm, name: now } : firm)) };
    next.ventures = v;
  }
  if (next.deals) {
    const d = { ...next.deals };
    d.deals = rowsWith(d.deals, (row) => at(at(row, "venture", sale), "into", either));
    if (d.press) d.press = rowsWith(d.press, (row) => at(row, "venture", sale));
    if (d.offers) d.offers = rowsWith(d.offers, (row) => at(row, "what", either));
    if (d.seeking && either) d.seeking = names(d.seeking);
    if (company) for (const key of ["floats", "gifts"]) if (d[key]) d[key] = rowsWith(d[key], (row) => at(row, "company"));
    next.deals = d;
  }
  // How it is run, who does its payroll, a search he has ordered for it, a watch on its money (advisorOrders: companyDesk.js, commitments.js,
  // advisorEmployment.js), each a row with its `company`.
  if (company && next.advisorOrders) next.advisorOrders = Object.fromEntries(Object.entries(next.advisorOrders).map(([key, rows]) => [key, rowsWith(rows, (row) => { const moved = at(row, "company"); return moved.previous?.company ? { ...moved, previous: at(moved.previous, "company") } : moved; })]));
  // Its own Rostra account, with the followers it has and what it has posted (a venture's goes by its id).
  const keyOf = (name) => `co:${fold(name)}`;
  if (company && Array.isArray(next.rostra?.accounts)) next.rostra = { ...next.rostra, accounts: next.rostra.accounts.filter((account) => account?.key !== keyOf(now) || keyOf(now) === keyOf(from)).map((account) => (account?.key === keyOf(from) ? { ...account, key: keyOf(now) } : account)) };
  if (company && Array.isArray(next.socialFeed)) next.socialFeed = rowsWith(next.socialFeed, (post) => (post.co && fold(post.co) === was ? { ...at(post, "author"), co: now } : post));
  if (!company && Array.isArray(next.socialFeed)) next.socialFeed = rowsWith(next.socialFeed, (post) => (post.ven === id ? at(post, "author") : post));
  return next;
};

// The same of one of his identities.
export const withIdentityFollowed = (world, { id = "", from, to }) => {
  const was = fold(from), now = oneLine(to, 100), sheet = world?.character;
  if (!sheet || !was || !now || oneLine(from, 100) === now) return world;
  // (Another of that name keeps what points at it.)
  if (list(sheet.identities).some((one) => one?.id !== id && fold(one?.name) === was)) return world;
  const at = (key) => (row) => (typeof row[key] === "string" && fold(row[key]) === was ? { ...row, [key]: now } : row), c = { ...sheet };
  for (const [part, key] of [["businesses", "heldBy"], ["possessions", "heldBy"], ["turf", "runBy"], ["gifts", "credit"], ["movements", "face"]]) if (Array.isArray(c[part])) c[part] = rowsWith(c[part], at(key));
  // (A venture owned by a company of the very same name is the company's.)
  const company = list(sheet.businesses).some((one) => fold(one?.name) === was), { ventures } = world;
  return { ...world, character: c,
    ...(!company && Array.isArray(ventures?.ventures) ? { ventures: { ...ventures, ventures: rowsWith(ventures.ventures, at("owner")) } } : {}),
    ...(id && Array.isArray(world.socialFeed) ? { socialFeed: rowsWith(world.socialFeed, (post) => (post.as && post.asId === id ? { ...at("author")(post), as: now } : post)) } : {}) };
};

// Every company, venture and identity of his that has another name in `after` than it had in `before` (the same record, by its id), followed.
export const withNamesFollowed = (before, after) => {
  let next = after;
  for (const [kind, rowsOf] of [["company", (world) => world?.character?.businesses], ["venture", (world) => world?.ventures?.ventures]]) {
    const had = new Map(list(rowsOf(before)).filter((one) => one?.id).map((one) => [one.id, one.name]));
    for (const one of list(rowsOf(after))) if (one?.id && had.has(one.id) && oneLine(had.get(one.id), 100) !== oneLine(one.name, 100)) next = withNameFollowed(next, { kind, id: one.id, from: had.get(one.id), to: one.name });
  }
  const men = (world) => list(world?.character?.identities).filter((one) => one?.id), named = new Map(men(before).map((one) => [one.id, one.name]));
  for (const { id, name } of men(after)) if (named.has(id)) next = withIdentityFollowed(next, { id, from: named.get(id), to: name });
  return next;
};
