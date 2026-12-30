/*! Open Historia — Rostra's pages: a post and its replies, stories, profiles, Explore and notifications © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The screens inside Rostra's panel (social.jsx), each drawn from the feed and his own records (runtime/socialFeed.js,
// rostraPeople.js, rostraNetwork.js). Opening any of them asks nothing of the AI: what is here was written by time skips.
import React, { useEffect, useMemo, useState } from "react";

import { BIO_MOST, mainPosts, matchingPosts, ownKey, repliesTo } from "../../runtime/rostraNetwork.js";
import { everyoneOn, isFollowing, profileOf } from "../../runtime/rostraPeople.js";
import { compactCount } from "../../runtime/socialFeed.js";
import { RS } from "./rostraLooks.js";
import { Link } from "./window/Link.jsx";
import { Avatar, BellIcon, CloseIcon, HeartIcon, MailIcon, PersonIcon, PhotoCard, QuoteIcon, ReplyIcon, SearchIcon, ViewsIcon, backBar, flagFor, personButton, pillButton, postDate } from "./rostraParts.jsx";

const { ACCENT, ACCENT_SOFT, ACCENT_EDGE, INK, INK_SOFT, INK_FAINT, LINE, EDGE, WASH, FONT } = RS;
const quiet = { color: INK_FAINT, fontSize: "0.84rem", fontStyle: "italic", lineHeight: 1.5, margin: 0, padding: "1.2rem 1.1rem" };
const label = { color: INK, fontSize: "0.92rem", fontWeight: 900, padding: "0.8rem 1rem 0.35rem" };
const same = (a, b) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();

// A row of tabs, as Home's two are.
export const Tabs = ({ tabs, value, onChange, name }) => (
  <div role="tablist" aria-label={name} style={{ borderBottom: `1px solid ${LINE}`, display: "flex" }}>
    {tabs.map(([key, text]) => (
      <button key={key} type="button" role="tab" aria-selected={value === key} className="oh-tap-row" onClick={() => onChange(key)} style={{ background: "none", border: "none", borderBottom: `2px solid ${value === key ? ACCENT : "transparent"}`, color: value === key ? INK : INK_FAINT, cursor: "pointer", flex: "1 1 0", fontFamily: FONT, fontSize: "0.84rem", fontWeight: value === key ? 800 : 650, minWidth: 0, overflow: "hidden", padding: "0.6rem 0.3rem", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {text}
      </button>
    ))}
  </div>
);

// --- A post and its replies --------------------------------------------------------------------------
export const PostPage = ({ post, posts, onBack, onReply, canPost, renderPost }) => {
  const byId = useMemo(() => new Map(posts.map((entry) => [entry.id, entry])), [posts]);
  const shown = byId.get(post.id) || post;
  // What it answers, from the first on (a thread), never round in a circle.
  const above = [];
  for (let up = byId.get(shown.reply); up && above.length < 12 && !above.includes(up); up = byId.get(up.reply)) above.unshift(up);
  const replies = repliesTo(posts, shown.id);
  return (
    <div data-rostra-post-page="">
      {backBar("Post", onBack)}
      {above.map((entry) => renderPost(entry))}
      {renderPost(shown, { big: true })}
      {canPost && (
        <button type="button" className="oh-tap-row" onClick={() => onReply(shown)} style={{ background: WASH, border: "none", borderBottom: `1px solid ${LINE}`, color: INK_FAINT, cursor: "pointer", fontFamily: FONT, fontSize: "0.86rem", padding: "0.7rem 1rem", textAlign: "left", width: "100%" }}>Write a reply</button>
      )}
      {replies.length ? replies.map((entry) => renderPost(entry)) : <p style={quiet}>No replies yet. They come with time skips.</p>}
    </div>
  );
};

// --- Stories ------------------------------------------------------------------------------------------
// The people with a story up, his own first: each once, with all they have up.
const storyPeople = (stories) => {
  const groups = new Map();
  for (const story of stories) groups.set(story.author, [...(groups.get(story.author) || []), story]);
  return [...groups].map(([author, list]) => ({ author, mine: list[0].kind === "player", list })).sort((a, b) => Number(b.mine) - Number(a.mine));
};
export const StoriesStrip = ({ stories, seen, flags, onOpen, onAdd, canPost }) => {
  const people = storyPeople(stories);
  if (!people.length && !canPost) return null;
  const item = { alignItems: "center", background: "none", border: "none", color: INK_SOFT, cursor: "pointer", display: "flex", flex: "0 0 auto", flexDirection: "column", fontFamily: FONT, fontSize: "0.75rem", gap: "0.3rem", padding: 0, width: "3.9rem" };
  const name = { maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };
  return (
    <div className="rostra-scroll" aria-label="Stories" role="group" style={{ borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.45rem", overflowX: "auto", padding: "0.7rem 0.9rem 0.6rem" }}>
      {canPost && (
        <button type="button" className="oh-tap-row" onClick={onAdd} style={item}>
          <span style={{ alignItems: "center", border: `1.5px dashed ${ACCENT_EDGE}`, borderRadius: "999px", color: ACCENT, display: "flex", fontSize: "1.3rem", height: "3.1rem", justifyContent: "center", width: "3.1rem" }}>+</span>
          <span style={name}>Add story</span>
        </button>
      )}
      {people.map((person) => {
        const fresh = !person.mine && person.list.some((story) => !seen.has(story.id));
        return (
          <button key={person.author} type="button" className="oh-tap-row" onClick={() => onOpen(person.list)} aria-label={`Open ${person.author}'s story`} style={item}>
            <span style={{ border: `2px solid ${fresh ? ACCENT : EDGE}`, borderRadius: "999px", display: "flex", padding: "2px" }}>
              <Avatar name={person.author} flagUrl={person.list[0].as || person.list[0].ven || person.list[0].co ? "" : flagFor(person.list[0].country, flags.custom, flags.polities)} mine={person.mine} size={2.6} />
            </span>
            <span data-no-translate={person.mine ? undefined : ""} style={{ ...name, color: fresh ? INK : INK_FAINT, fontWeight: fresh ? 750 : 600 }}>{person.mine ? "Your story" : person.author.split(" ")[0]}</span>
          </button>
        );
      })}
    </div>
  );
};
// One person's stories, over the whole screen: a press on the right goes on, on the left back, and the last one closes.
export const StoryViewer = ({ stories, flags, onSeen, onClose, onProfile, onReply, canPost }) => {
  const [at, setAt] = useState(0);
  const story = stories[Math.min(at, stories.length - 1)];
  useEffect(() => { if (story) onSeen(story.id); }, [story, onSeen]);
  const go = (step) => { if (at + step >= stories.length) onClose(); else setAt(Math.max(0, at + step)); };
  useEffect(() => {
    const press = (event) => { if (event.key === "Escape") { event.stopPropagation(); onClose(); } };
    window.addEventListener("keydown", press, true);
    return () => window.removeEventListener("keydown", press, true);
  }, [onClose]);
  if (!story) return null;
  const mine = story.kind === "player";
  const side = { background: "none", border: "none", bottom: "4rem", cursor: "pointer", padding: 0, position: "absolute", top: "4.4rem", width: "50%" };
  return (
    <div role="dialog" aria-label={`${story.author}'s story`} style={{ background: "#0b0b0d", bottom: 0, color: "#f4f4f5", display: "flex", flexDirection: "column", left: 0, position: "absolute", right: 0, textShadow: "none", top: 0, zIndex: 5 }}>
      <div style={{ display: "flex", gap: "3px", padding: "0.55rem 0.7rem 0.35rem" }}>
        {stories.map((entry, index) => <span key={entry.id} style={{ background: index <= at ? "#f4f4f5" : "rgba(244,244,245,0.28)", borderRadius: "2px", flex: 1, height: "3px" }} />)}
      </div>
      <div style={{ alignItems: "center", display: "flex", gap: "0.55rem", padding: "0.25rem 0.7rem 0.6rem" }}>
        <button type="button" className="oh-tap" disabled={mine} onClick={() => { onClose(); onProfile({ author: story.author, role: story.role, country: story.country }); }} style={{ ...personButton, alignItems: "center", cursor: mine ? "default" : "pointer", display: "flex", gap: "0.5rem" }}>
          <Avatar name={story.author} flagUrl={story.as || story.ven || story.co ? "" : flagFor(story.country, flags.custom, flags.polities)} mine={mine} size={1.9} />
          <span data-no-translate style={{ fontSize: "0.88rem", fontWeight: 800 }}>{story.author}</span>
        </button>
        <span style={{ color: "rgba(244,244,245,0.62)", fontSize: "0.78rem" }}>{postDate(story.date)}</span>
        <button type="button" className="oh-tap" aria-label="Close the story" onClick={onClose} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", display: "inline-flex", marginLeft: "auto", padding: "0.3rem" }}><CloseIcon /></button>
      </div>
      <div style={{ flex: 1, minHeight: 0, padding: "0 0.5rem" }}>
        {story.photo ? <PhotoCard words={story.photo} tall caption={!story.text} /> : <div style={{ background: "#1f3f66", borderRadius: "14px", height: "100%" }} />}
      </div>
      {story.text && (
        <div style={{ left: 0, padding: "0 1.4rem", pointerEvents: "none", position: "absolute", right: 0, textAlign: "center", top: "44%" }}>
          <span data-no-translate style={{ background: "rgba(8,9,11,0.78)", borderRadius: "10px", boxDecorationBreak: "clone", fontSize: "1rem", fontWeight: 750, lineHeight: 1.7, padding: "0.25rem 0.55rem", WebkitBoxDecorationBreak: "clone" }}>{story.text}</span>
        </div>
      )}
      <button type="button" aria-label="Back" onClick={() => go(-1)} style={{ ...side, left: 0 }} />
      <button type="button" aria-label="Next" onClick={() => go(1)} style={{ ...side, right: 0 }} />
      {story.text && story.photo && <div data-no-translate style={{ color: "rgba(244,244,245,0.62)", fontSize: "0.8rem", fontStyle: "italic", lineHeight: 1.4, padding: "0.5rem 1rem 0" }}>{story.photo}</div>}
      <div style={{ alignItems: "center", display: "flex", fontSize: "0.8rem", gap: "0.8rem", minHeight: "2.2rem", padding: "0.5rem 0.9rem 0.8rem" }}>
        {mine
          ? story.views !== undefined
            ? <span style={{ alignItems: "center", display: "inline-flex", gap: "0.3rem" }}><ViewsIcon /> {`Seen by ${compactCount(story.views)}`}</span>
            : <span style={{ color: "rgba(244,244,245,0.62)" }}>It is up until the next time skip.</span>
          : canPost && <button type="button" className="oh-tap-row" onClick={() => { onClose(); onReply(story); }} style={{ background: "none", border: "1px solid rgba(244,244,245,0.4)", borderRadius: "999px", color: "inherit", cursor: "pointer", flex: 1, fontFamily: FONT, fontSize: "0.82rem", padding: "0.45rem 0.9rem", textAlign: "left" }}>Reply to the story</button>}
      </div>
    </div>
  );
};

// --- Profiles -----------------------------------------------------------------------------------------
const PROFILE_TABS = [["posts", "Posts"], ["replies", "Replies"], ["photos", "Photos"]];
const partOf = (posts, part) => (part === "replies" ? posts.filter((post) => post.reply) : part === "photos" ? posts.filter((post) => post.photo && !post.story) : mainPosts(posts));
const Figure = ({ value, text, one = text }) => <span><strong data-no-translate style={{ color: INK }}>{compactCount(value)}</strong> <span>{value === 1 ? one : text}</span></span>;
const followedLine = (names) => (names.length > 3 ? `${names.slice(0, 3).join(", ")} +${names.length - 3}` : names.join(", "));

// A person's page: who they are, how many follow them, whether they follow him, Follow and Message, and their posts.
// (`now`: them as they are today, not as they last posted: rostraNow.js roleNow.)
const asTheyAre = (person) => person;
export const ProfileView = ({ person, posts, rostra, accounts = [], flags, onBack, onMessage, onFollow, canAct, renderPost, now = asTheyAre }) => {
  const [part, setPart] = useState("posts");
  const profile = profileOf(posts, person.author);
  const country = profile?.country || person.country;
  const { role } = now({ author: person.author, role: profile?.role || person.role, country, reach: profile?.reach || "" });
  const following = isFollowing(rostra, person.author);
  const follows = accounts.filter((account) => account.fans.some((fan) => same(fan, person.author)));
  const shown = partOf(profile?.posts ?? [], part);
  return (
    <div data-rostra-profile="">
      {backBar(person.author, onBack)}
      <div style={{ padding: "0.9rem 1rem" }}>
        <div style={{ alignItems: "flex-start", display: "flex", gap: "0.75rem" }}>
          <Avatar name={person.author} flagUrl={flagFor(country, flags.custom, flags.polities)} size={3.6} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div data-no-translate style={{ color: INK, fontSize: "1rem", fontWeight: 900, overflowWrap: "anywhere" }}><Link to={{ kind: "person", name: person.author, country }}>{person.author}</Link></div>
            {(role || country) && <div data-no-translate style={{ color: INK_FAINT, fontSize: "0.8rem", marginTop: "0.1rem" }}>{[role, country && country !== person.author ? country : ""].filter(Boolean).join(" · ")}</div>}
            <div style={{ color: INK_SOFT, display: "flex", flexWrap: "wrap", fontSize: "0.8rem", gap: "0.15rem 0.8rem", marginTop: "0.4rem" }}>
              {profile && <Figure value={profile.followers} text="Followers" one="Follower" />}
              <Figure value={profile?.posts.filter((post) => !post.story).length ?? 0} text="Posts" one="Post" />
            </div>
            {follows.length > 0 && <div style={{ background: WASH, borderRadius: "5px", color: INK_SOFT, display: "inline-block", fontSize: "0.76rem", marginTop: "0.4rem", padding: "0.12rem 0.4rem" }}>{follows.some((account) => !account.key) ? "Follows you" : <><span>Follows</span> <span data-no-translate>{follows[0].name}</span></>}</div>}
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
          <button type="button" className="oh-tap" disabled={!canAct} aria-pressed={following} onClick={() => onFollow(person, !following)} style={{ ...pillButton(following), opacity: canAct ? 1 : 0.5 }}>
            {following ? "Following" : follows.some((account) => !account.key) ? "Follow back" : "Follow"}
          </button>
          <button type="button" className="oh-tap" disabled={!canAct} onClick={() => onMessage({ author: person.author, role, country })} style={{ ...pillButton(true), alignItems: "center", display: "inline-flex", gap: "0.35rem", opacity: canAct ? 1 : 0.5 }}>
            <MailIcon /> <span>Message</span>
          </button>
        </div>
      </div>
      <Tabs name="Profile" tabs={PROFILE_TABS} value={part} onChange={setPart} />
      {shown.length ? shown.map((post) => renderPost(post)) : <p style={quiet}>{profile ? "Nothing here yet." : "Nothing posted on Rostra yet."}</p>}
    </div>
  );
};

// The accounts he can post from, as chips: himself, his identities, his ventures.
export const AccountChips = ({ accounts, value, onChange, disabled = false }) => (accounts.length < 2 ? null : (
  <div role="radiogroup" aria-label="Account" className="rostra-scroll" style={{ display: "flex", gap: "0.35rem", overflowX: "auto", paddingBottom: "0.15rem" }}>
    {accounts.map((account) => {
      const on = account.key === value;
      return (
        <button key={account.key || "him"} type="button" role="radio" aria-checked={on} disabled={disabled} className="oh-tap-row" onClick={() => onChange(account.key)} style={{ background: on ? ACCENT_SOFT : WASH, border: `1px solid ${on ? ACCENT_EDGE : "transparent"}`, borderRadius: "999px", color: on ? ACCENT : INK_SOFT, cursor: "pointer", flex: "0 0 auto", fontFamily: FONT, fontSize: "0.78rem", fontWeight: 750, padding: "0.25rem 0.65rem" }}>
          <span data-no-translate>{account.name}</span>
        </button>
      );
    })}
  </div>
));

// His own page, for the account picked: its followers, its words about itself, and what it posted, answered and liked.
export const MyProfile = ({ accounts, account, onAccount, posts, isMine, rostra, follows, flag, canAct, onBio, onPerson, renderPost }) => {
  const [part, setPart] = useState("posts");
  const [bio, setBio] = useState(null);
  const own = posts.filter((post) => isMine(post) && ownKey(post) === account.key);
  const byId = useMemo(() => new Map(posts.map((post) => [post.id, post])), [posts]);
  const reposted = account.key ? [] : (rostra?.reposts ?? []).map((id) => byId.get(id)).filter(Boolean).reverse();
  const liked = (rostra?.likes ?? []).map((id) => byId.get(id)).filter(Boolean).reverse();
  const shown = part === "likes" ? liked : part === "reposts" ? reposted : partOf(own, part);
  const tabs = [...PROFILE_TABS, ...(account.key ? [] : [["reposts", "Reposts"], ["likes", "Likes"]])];
  const open = tabs.some(([key]) => key === part) ? part : "posts";
  return (
    <div data-rostra-me="">
      <div style={{ padding: "0.8rem 1rem 0.9rem" }}>
        <AccountChips accounts={accounts} value={account.key} onChange={(key) => { setPart("posts"); setBio(null); onAccount(key); }} />
        <div style={{ alignItems: "flex-start", display: "flex", gap: "0.75rem", marginTop: accounts.length > 1 ? "0.75rem" : 0 }}>
          <Avatar name={account.name} flagUrl={account.key ? "" : flag} mine size={3.6} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div data-no-translate style={{ color: INK, fontSize: "1rem", fontWeight: 900, overflowWrap: "anywhere" }}>{account.ven ? <Link to={{ kind: "company", id: account.ven, name: account.name }}>{account.name}</Link> : account.co ? <Link to={{ kind: "company", of: "company", name: account.name }}>{account.name}</Link> : account.name}</div>
            {account.role && <div data-no-translate style={{ color: INK_FAINT, fontSize: "0.8rem", marginTop: "0.1rem" }}>{account.role}</div>}
            {account.as && <div style={{ color: INK_FAINT, fontSize: "0.78rem", marginTop: "0.1rem" }}>Nobody links this account to you.</div>}
            {bio === null
              ? (account.bio || canAct) && (
                <button type="button" className="oh-tap-row" disabled={!canAct} onClick={() => setBio(account.bio || "")} style={{ ...personButton, color: account.bio ? INK : INK_FAINT, cursor: canAct ? "pointer" : "default", fontSize: "0.86rem", lineHeight: 1.45, marginTop: "0.35rem", overflowWrap: "anywhere" }}>
                  {account.bio ? <span data-no-translate>{account.bio}</span> : account.ven || account.co ? "Write a line about it" : "Write a line about yourself"}
                </button>
              ) : (
                <form onSubmit={(event) => { event.preventDefault(); onBio(account, bio); setBio(null); }} style={{ display: "flex", gap: "0.4rem", marginTop: "0.35rem" }}>
                  <input autoFocus value={bio} maxLength={BIO_MOST} onChange={(event) => setBio(event.target.value)} aria-label="About this account" style={{ background: WASH, border: `1px solid ${EDGE}`, borderRadius: "8px", boxSizing: "border-box", color: INK, flex: 1, fontFamily: FONT, fontSize: "0.84rem", minWidth: 0, padding: "0.35rem 0.5rem" }} />
                  <button type="submit" className="oh-tap" style={pillButton(false)}>Save</button>
                </form>
              )}
            <div style={{ color: INK_SOFT, display: "flex", flexWrap: "wrap", fontSize: "0.8rem", gap: "0.15rem 0.8rem", marginTop: "0.5rem" }}>
              <Figure value={account.followers} text="Followers" one="Follower" />
              {!account.key && <Figure value={follows.length} text="Following" />}
              <Figure value={own.filter((post) => !post.story).length} text="Posts" one="Post" />
            </div>
            {account.fans.length > 0 && <div style={{ color: INK_FAINT, fontSize: "0.8rem", marginTop: "0.4rem" }}><span>Followed by</span> <span data-no-translate style={{ color: INK_SOFT }}>{followedLine([...account.fans].reverse())}</span></div>}
          </div>
        </div>
      </div>
      <Tabs name="Your profile" tabs={tabs} value={open} onChange={setPart} />
      {shown.length ? shown.map((post) => renderPost(post)) : <p style={quiet}>{open === "posts" ? "You have not posted yet." : "Nothing here yet."}</p>}
      {!account.key && open === "posts" && follows.length > 0 && (
        <>
          <div style={label}>Following</div>
          {follows.map((follow) => (
            <button key={follow.author} type="button" className="oh-tap-row" onClick={() => onPerson({ author: follow.author, role: "", country: follow.country })} style={{ ...personButton, borderBottom: `1px solid ${LINE}`, boxSizing: "border-box", color: INK, fontSize: "0.86rem", fontWeight: 700, padding: "0.6rem 1rem", width: "100%" }}><span data-no-translate>{follow.author}</span></button>
          ))}
        </>
      )}
    </div>
  );
};

// --- Explore ------------------------------------------------------------------------------------------
const PersonRow = ({ person, following, flags, canAct, onOpen, onFollow }) => (
  <div style={{ alignItems: "center", borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.65rem", padding: "0.6rem 1rem" }}>
    <button type="button" className="oh-tap-row" onClick={() => onOpen(person)} style={{ ...personButton, alignItems: "center", display: "flex", flex: 1, gap: "0.65rem" }}>
      <Avatar name={person.author} flagUrl={flagFor(person.country, flags.custom, flags.polities)} size={2.1} />
      <span style={{ minWidth: 0 }}>
        <span data-no-translate style={{ color: INK, display: "block", fontSize: "0.88rem", fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{person.author}</span>
        {person.role && <span data-no-translate style={{ color: INK_FAINT, display: "block", fontSize: "0.78rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{person.role}</span>}
      </span>
    </button>
    <button type="button" className="oh-tap" disabled={!canAct} aria-pressed={following} onClick={() => onFollow(person, !following)} style={{ ...pillButton(following), flexShrink: 0, opacity: canAct ? 1 : 0.5 }}>{following ? "Following" : "Follow"}</button>
  </div>
);
// Search over what has been posted and who is on it, what people are talking about, and the people he may know.
export const ExplorePage = ({ posts, rostra, people, flags, canAct, onPerson, onFollow, renderPost, now = asTheyAre }) => {
  const [words, setWords] = useState("");
  const found = useMemo(() => matchingPosts([...posts].reverse(), words), [posts, words]);
  const wanted = words.trim().toLowerCase();
  const everyone = useMemo(() => everyoneOn({ posts, rostra, people, now }), [posts, rostra, people, now]);
  const named = wanted ? everyone.filter((person) => person.author.toLowerCase().includes(wanted)).slice(0, 6) : [];
  const suggested = people.filter((person) => person.knows && !isFollowing(rostra, person.name)).slice(0, 5);
  const trends = rostra?.trends?.list ?? [];
  const row = (person) => <PersonRow key={person.author} person={person} following={isFollowing(rostra, person.author)} flags={flags} canAct={canAct} onOpen={onPerson} onFollow={onFollow} />;
  return (
    <div data-rostra-explore="">
      <div style={{ padding: "0.7rem 1rem 0.5rem", position: "relative" }}>
        <span style={{ color: INK_FAINT, left: "1.65rem", position: "absolute", top: "1.2rem" }}><SearchIcon /></span>
        <input type="search" value={words} onChange={(event) => setWords(event.target.value)} placeholder="Search people and posts" aria-label="Search people and posts" style={{ background: WASH, border: `1px solid ${EDGE}`, borderRadius: "999px", boxSizing: "border-box", color: INK, fontFamily: FONT, fontSize: "0.88rem", padding: "0.55rem 0.9rem 0.55rem 2.4rem", width: "100%" }} />
      </div>
      {wanted ? (
        <>
          {named.map(row)}
          {found.slice(0, 40).map((post) => renderPost(post))}
          {!named.length && !found.length && <p style={quiet}>Nobody and nothing by that name.</p>}
        </>
      ) : (
        <>
          <div style={label}>Trending</div>
          {trends.length ? trends.map((trend, index) => (
            <button key={trend.topic} type="button" className="oh-tap-row" onClick={() => setWords(trend.topic)} style={{ ...personButton, borderBottom: `1px solid ${LINE}`, boxSizing: "border-box", display: "flex", gap: "0.75rem", padding: "0.55rem 1rem", width: "100%" }}>
              <span data-no-translate style={{ color: INK_FAINT, flexShrink: 0, fontSize: "0.84rem", fontWeight: 800, width: "1rem" }}>{index + 1}</span>
              <span style={{ minWidth: 0 }}>
                <span data-no-translate style={{ color: INK, display: "block", fontSize: "0.9rem", fontWeight: 800, overflowWrap: "anywhere" }}>{trend.topic}</span>
                <span style={{ color: INK_FAINT, display: "block", fontSize: "0.78rem" }}>{trend.about && <span data-no-translate>{trend.about}</span>}{trend.about && trend.posts > 0 ? " · " : ""}{trend.posts > 0 ? `${compactCount(trend.posts)} post${trend.posts === 1 ? "" : "s"}` : ""}</span>
              </span>
            </button>
          )) : <p style={quiet}>What people are talking about shows here after the next time skip.</p>}
          {suggested.length > 0 && <div style={label}>People you may know</div>}
          {suggested.map((person) => row({ author: person.name, role: person.role, country: "" }))}
        </>
      )}
    </div>
  );
};

// --- Notifications -----------------------------------------------------------------------------------
const NOTE_ICONS = { like: HeartIcon, follow: PersonIcon, gain: PersonIcon, reply: ReplyIcon, quote: QuoteIcon, mention: BellIcon, big: ViewsIcon, viral: ViewsIcon, backlash: ViewsIcon };
// What happened, said once: the one who did it, and what it was about. `to` the account, where it is not his own name's.
const NoteWords = ({ note, to }) => {
  const who = <strong data-no-translate>{note.who}</strong>;
  const account = to ? <> <span>to</span> <strong data-no-translate>{to}</strong></> : null;
  if (note.kind === "like") return <>{who} <span>liked your post</span></>;
  if (note.kind === "follow") return to ? <>{who} <span>followed</span> <strong data-no-translate>{to}</strong></> : <>{who} <span>followed you</span></>;
  if (note.kind === "reply") return <>{who} <span>replied</span>{account}</>;
  if (note.kind === "quote") return <>{who} <span>quoted your post</span></>;
  if (note.kind === "mention") return <>{who} <span>mentioned you</span></>;
  if (note.kind === "gain") return <><span>{note.count === 1 ? "1 new follower" : `${compactCount(note.count)} new followers`}</span>{to ? <> <span>for</span> <strong data-no-translate>{to}</strong></> : null}</>;
  return <span>{note.kind === "viral" ? `Your post went viral: ${compactCount(note.count)} views` : note.kind === "big" ? `Your post took off: ${compactCount(note.count)} views` : `People turned on your post: ${compactCount(note.count)} views`}</span>;
};
export const NotificationsPage = ({ notes, seen, posts, accounts, onOpen, onPerson }) => {
  const byId = useMemo(() => new Map(posts.map((post) => [post.id, post])), [posts]);
  // What was new as the page opened stays marked while it is open.
  const [from] = useState(seen);
  if (!notes.length) return <p style={quiet}>Nothing yet. Post something, and the answers come with the next time skip.</p>;
  return (
    <div data-rostra-notes="">
      {notes.slice(0, 80).map((note) => {
        const Icon = NOTE_ICONS[note.kind] || BellIcon;
        const post = byId.get(note.post);
        const strong = ["viral", "big"].includes(note.kind);
        // (How many follow him now is only told: there is nothing to open.)
        const leads = Boolean(post || note.who), Row = leads ? "button" : "div";
        return (
          <Row key={`${note.n}:${note.kind}`} {...(leads ? { type: "button", className: "oh-tap-row", onClick: () => (post ? onOpen(post) : onPerson({ author: note.who, role: "", country: "" })) } : {})} style={{ ...personButton, cursor: leads ? "pointer" : "default", background: note.n > from ? ACCENT_SOFT : "none", borderBottom: `1px solid ${LINE}`, boxSizing: "border-box", display: "flex", gap: "0.7rem", padding: "0.65rem 1rem", width: "100%" }}>
            <span style={{ color: strong || note.kind === "like" ? ACCENT : INK_SOFT, flexShrink: 0, paddingTop: "0.1rem" }}><Icon filled={note.kind === "like"} /></span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ color: INK, display: "block", fontSize: "0.86rem", lineHeight: 1.4 }}><NoteWords note={note} to={note.account ? accounts.find((account) => account.key === note.account)?.name || "" : ""} /></span>
              {post && <span data-no-translate style={{ color: INK_FAINT, display: "-webkit-box", fontSize: "0.8rem", lineHeight: 1.4, marginTop: "0.12rem", overflow: "hidden", WebkitBoxOrient: "vertical", WebkitLineClamp: 2 }}>{post.text || post.photo}</span>}
            </span>
            <span style={{ color: INK_FAINT, flexShrink: 0, fontSize: "0.76rem" }}>{postDate(note.date)}</span>
          </Row>
        );
      })}
    </div>
  );
};
