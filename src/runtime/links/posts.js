/*! Open Historia — big moments of his, on Rostra © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the game itself writes there, from the record and never by the AI: a million customers, a borough that is his, a million followers, a war that is over;
// and from the accounts of what is his in space (space/age/posts.js). So many a month for all of it together (rules/numbers.js, "l-posts"), by the calendar and
// not by the skip: in each month the first of them by their day, so that a year in one skip has the same as a year day by day. Marked `space`, as those from
// space are, so that nothing the AI is sent about Rostra has them in it (socialFeed.js spokenPosts). Pure.
import { addGameDays, isGameDate } from "../gameDates.js";
import { customersOf, followersOfHis } from "../growingLife.js";
import { religionsOf } from "../religions/kept.js";
import { ruleNumber } from "../rules/numbers.js";
import { newestPostNumber, normalizeSocialFeed, withSkipPosts } from "../socialFeed.js";
import { spaceMoments, spaceNews } from "../space/age/posts.js";
import { EARNING_STAGES } from "../ventures.js";

const list = (value) => (Array.isArray(value) ? value : []), MILLION = 1e6;
const held = (world) => list(world?.character?.turf).filter((one) => one?.area && one.status !== "lost");
// Passed once and for good: by the most it has ever been (growing.js keeps it), or by how many there were, in a game that has kept none yet.
const passed = (before, after, key, count) => (after?.person?.yours?.most?.[key] || 0) >= 1 && !((before?.person?.yours?.most?.[key] ?? (count(before) >= MILLION ? 1 : 0)) >= 1);
// Or by a press of his on the day the time begins (recordChanges.js counts those as they are made, with what was there before).
const pressed = (after, from, key) => list(after?.recordChanges).some((one) => one?.date === from && !one.undone && one.grew?.most && key in one.grew.most && !(one.grew.most[key] >= 1));
const followersIn = (one) => Object.values(one?.by || {}).reduce((sum, n) => sum + (Number(n) || 0), 0);
// [{ author, role, text, date }] of what came about on the Earth between two worlds. Nobody says whose streets or whose war it is.
// (What he did by a press on the day the time begins is there `before` it already: taken by its day.)
const onEarth = (before, after, from, to) => {
  const all = [], say = (author, role, text, date) => author && all.push({ author, role, text, date: isGameDate(date) && date <= to ? date : to });
  const first = (key, count) => (pressed(after, from, key) ? from : passed(before, after, key, count) ? to : ""), customers = first("known:customers", customersOf), followers = first("known:followers", followersOfHis);
  if (customers) {
    const firm = list(after.ventures?.ventures).filter((one) => EARNING_STAGES.includes(one?.stage) && !one.aiRun).sort((a, b) => (Number(b.audience) || 0) - (Number(a.audience) || 0))[0];
    say(firm?.name, "Company", "One million customers. Thank you, every one of you.", customers);
  }
  if (followers) {
    const all = [...religionsOf(after).founded].sort((a, b) => followersIn(b) - followersIn(a));
    say(all[0]?.name, "Religion", all.length > 1 ? `A million people now follow ${all.slice(0, -1).map(({ name }) => name).join(", ")} or ${all.at(-1).name}.` : "There are a million of us now. Whoever comes next is welcome.", followers);
  }
  const had = new Set(held(before).map(({ area }) => area));
  for (const one of held(after)) { const on = one.stages?.at(-1)?.date; if (!had.has(one.area) || on === from) say(one.name, "Borough", `Everybody in ${one.name} knows it by now: these streets have somebody new to answer to.`, on); }
  const was = new Map(list(before?.wars).map((war) => [war.id, war.status]));
  for (const war of list(after?.wars)) if (war?.status === "ended" && war.name && ((was.has(war.id) && was.get(war.id) !== "ended") || war.endedDate === from)) say("Rostra News", "News", `It is over: ${war.name} has ended.`, war.endedDate);
  return all;
};
const nextMonth = (month) => { const [year, at] = month.split("-").map(Number); return at === 12 ? `${year + 1}-01` : `${year}-${String(at + 1).padStart(2, "0")}`; };

export const gamePosts = (before, after, { from = "", to = "", round = 0 } = {}) => {
  const most = Math.floor(ruleNumber(after, "l-posts")); if (!(most > 0) || !isGameDate(from) || !isGameDate(to) || from >= to) return [];
  const there = normalizeSocialFeed(after?.socialFeed).filter((post) => post.space), out = [];
  const moments = [...onEarth(before, after, from, to).filter((one) => !there.some(({ author, text, date }) => author === one.author && text === one.text && date === one.date)), ...spaceMoments(after, { from, to })].map((one, at) => ({ one, at })).sort((a, b) => (a.one.date < b.one.date ? -1 : a.one.date > b.one.date ? 1 : a.at - b.at)).map(({ one }) => one);
  for (let month = from.slice(0, 7); month <= to.slice(0, 7); month = nextMonth(month)) {
    const had = there.filter((post) => post.date.startsWith(month)), put = [];
    // (One account says one thing in a month.)
    for (const one of moments) if (one.date.startsWith(month) && had.length + put.length < most && ![...had, ...put].some(({ author }) => author === one.author)) put.push(one);
    // (A month that is over and had nothing has its news from up there.)
    const over = `${nextMonth(month)}-01`; if (!had.length && !put.length && from < over && to >= over) put.push(...spaceNews(after, { from: addGameDays(`${month}-01`, -1), to: addGameDays(over, -1) }));
    out.push(...put);
  }
  return out.map((one) => ({ country: "", ...one, round, kind: "voice", space: true }));
};
export const withGamePosts = (before, after, period) => {
  const posts = gamePosts(before, after, period); if (!posts.length) return after;
  const first = newestPostNumber(after?.socialFeed) + 1;
  return { ...after, socialFeed: withSkipPosts(after?.socialFeed, posts.map((one, n) => ({ id: `p${first + n}`, ...one }))) };
};
