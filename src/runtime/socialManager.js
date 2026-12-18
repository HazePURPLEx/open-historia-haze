/*! Open Historia — his social media manager: who runs which of his Rostra accounts, and the posts they write © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "is there anyway to add a social media manager as a position that posts on say selectable accounts for you"; "let it be
// automaticaly and i shouldnt need to approve that defeats the purpose and just about company and personal accounts"
// (HazePURPLEx, 2026-12-18).
//
// A manager is one of a company's directors, under the title "Social media manager" (or one plainly the same), paid from
// its account like any other: unpaid, or at a company with no account, they post nothing. On their director record:
//
//   posts   the accounts they run, by name: "him" for his own, a company of his, or a product of his. Never one of his
//           secret identities, whatever is written there: whoever ran it would know it was him. None set: their company's
//           own account and its products'.
//   often   quiet, regular (none set) or busy
//   tone    professional (none set), bold, funny or warm
//
// The posts are written by the request that writes Rostra after each time skip (rostraLife.js, AI/gameplay.js
// refreshRostraAfterSkip), at no request of their own, and go straight out as his: nothing waits for him. The next one
// says how each went, as for his own, judged by how good the manager is. Pure.
import { MANAGER_OFTEN, normalizeCharacter } from "./character.js";
export { managerFields } from "./character.js";
import { normalizeVentures } from "./ventures.js";

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 200).toLowerCase();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);

export const MANAGER_TITLE = "Social media manager";
// The titles that are the job, exactly as written (case and spacing aside).
const TITLES = new Set(["social media manager", "social media", "head of social media", "social media director", "social manager", "community manager", "head of social"]);
export const isSocialManager = (director) => TITLES.has(fold(director?.role).replace(/\s+/g, " "));
export const OFTEN = MANAGER_OFTEN; // posts a week, each manager
export { MANAGER_TONES as TONES } from "./character.js";
export const MANAGER_POSTS_MOST = 20;

// The accounts a manager may run: his own, each company of his, each product of his that is out. `accounts` are
// rostraLife.js rostraAccounts (his own first); identities' never.
export const runnable = (accounts) => list(accounts).filter((account) => !account.as);
const companyAccountOf = (accounts, name) => list(accounts).find((account) => account.co && same(account.co, name)) || null;

// Each paid manager at a company of his with an account, and the accounts they run: [{ name, rating, company, often,
// tone, accounts: [account] }]. `player`: his name, which a director record may hold for him.
export const managersOf = (world, accounts, { player = "" } = {}) => {
  const c = normalizeCharacter(world?.character);
  const ventures = normalizeVentures(world?.ventures).ventures;
  const mine = runnable(accounts);
  return c.businesses.filter((b) => b.account && !b.heldBy && !["closed", "sold"].includes(b.status)).flatMap((b) => list(b.directors)
    .filter((d) => isSocialManager(d) && d.name !== "him" && !same(d.name, player) && Number(d.salary) > 0)
    .map((d) => {
      const named = list(d.posts);
      const chosen = named.length
        ? named.map((name) => (name === "him" ? mine[0] : mine.find((account) => same(account.name, name)))).filter(Boolean)
        : [companyAccountOf(mine, b.name), ...mine.filter((account) => account.ven && ventures.some((v) => v.id === account.ven && same(v.owner, b.name)))].filter(Boolean);
      return { name: d.name, rating: Number(d.rating) >= 1 && Number(d.rating) <= 5 ? Math.round(Number(d.rating)) : 3, company: b.name, often: d.often || "regular", tone: d.tone || "professional", accounts: [...new Map(chosen.map((account) => [account.key, account])).values()] };
    })
    .filter((m) => m.accounts.length));
};

// How many posts each writes in a period of `days`.
export const postsFor = (manager, days = 7) => Math.max(1, Math.min(MANAGER_POSTS_MOST, Math.round((OFTEN[manager.often] || OFTEN.regular) * Math.max(1, Number(days) || 7) / 7)));

// What the Rostra request is told of them. `decisions`: what he has settled (deals.js), which they never go against.
// i18n-ignore: the model's instructions, never shown.
export const managerRules = (managers, { me = "", days = 7, decisions = [] } = {}) => {
  if (!list(managers).length) return "";
  const said = (account) => `${account.name}${account.key === "" ? " (his own account: they write as him, in his voice)" : account.co ? " (his company's official account)" : account.ven ? " (the official account of a product of his)" : ""}`;
  return [
    `His social media ${managers.length === 1 ? "manager posts" : "managers post"} for him. Write managerPosts: the posts they put out in this period, from the accounts each runs, straight out as his, with nobody asking him. Each: account (the exact name of one of the accounts below), date (YYYY-MM-DD inside the period), text (as the account would put it), photo (what it shows, or empty), story (true for one up for a day), reply (the id of a post it answers, or empty), about (the exact name of a product of his it is about, or empty).`,
    ...managers.map((m) => `  • ${m.name}, ${m.company}'s social media manager, ${m.rating}/5 (${m.rating >= 4 ? "very good at it" : m.rating <= 2 ? "not much good at it" : "decent at it"}): about ${postsFor(m, days)} posts, ${m.tone} in tone, on ${m.accounts.map(said).join("; ")}.`),
    "  • What they post about is what is public: what his companies make, launches, releases and new features, milestones, what the press has said of him, events he goes to, and plain replies to people who answered his posts. A post may be a photo of what they make.",
    `  • Never anything private or secret of ${me || "his"}: no secret identities, no powers, no ring or JAX, nothing of the women in his life, his family or his grief, nothing illegal. Never an offer, a deal, a figure or a date that is not already true. Never a direct message.`,
    list(decisions).length ? `  • What he has settled stands, and no post goes against it: ${list(decisions).map((d) => oneLine(d?.what ?? d, 200)).join("; ")}.` : "",
  ].filter(Boolean).join("\n");
};

// The request's managerPosts, as posts to put out: [{ account, text, date, photo, story, reply, about, manager }] for
// withPlayerPost, only from accounts a manager runs, dated inside the period, no more than they were asked for.
export const readManagerPosts = (raw, managers, { from = "", to = "", ventures = [] } = {}) => {
  const owner = new Map();
  for (const m of list(managers)) for (const account of m.accounts) if (!owner.has(fold(account.name))) owner.set(fold(account.name), { account, manager: m.name });
  const most = Math.min(MANAGER_POSTS_MOST, list(managers).reduce((sum, m) => sum + postsFor(m, 30), 0));
  const inside = (date) => /^\d{4}-\d{2}-\d{2}$/.test(String(date)) && (!from || String(date) >= from) && (!to || String(date) <= to);
  const out = [];
  for (const entry of list(raw)) {
    if (out.length >= most) break;
    const found = owner.get(fold(entry?.account));
    const text = oneLine(entry?.text, 600);
    if (!found || (!text && !oneLine(entry?.photo, 300))) continue;
    const product = list(ventures).find((v) => same(v.name, entry?.about));
    out.push({ account: found.account, manager: found.manager, text, date: inside(entry?.date) ? String(entry.date) : to, photo: oneLine(entry?.photo, 300), story: entry?.story === true, reply: oneLine(entry?.reply, 20), about: product?.id || "" });
  }
  return out.sort((a, b) => String(a.date).localeCompare(String(b.date)));
};
