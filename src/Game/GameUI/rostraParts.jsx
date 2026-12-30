/*! Open Historia — Rostra's pieces: its marks, faces, photos and posts © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What every screen of Rostra is drawn with (social.jsx the panel, rostraPages.jsx its pages): the small marks, a
// person's face, a photo, a quoted post, a poll, and a post with what can be done with it.
import React, { memo, useEffect, useState } from "react";

import { bundledFlagUrl, flagImageUrlFromGid } from "../../runtime/countryFlags.js";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { buildPolityIdentityIndex } from "../../runtime/polityIdentity.js";
import { resolvePolityFlag } from "../../runtime/polityFlags.js";
import { seededLuck } from "../../runtime/rostraNetwork.js";
import { compactCount, countryShown, pollWinner, postEngagement } from "../../runtime/socialFeed.js";
import { getWorldStateSnapshot } from "../Map/useWorldState.js";
import { PhotoOr } from "./people/FacePhoto.jsx";
import { RS } from "./rostraLooks.js";

const { ACCENT, ACCENT_SOFT, ACCENT_EDGE, ACCENT_BAR, ON_ACCENT, INK, INK_SOFT, INK_FAINT, LINE, EDGE, WASH, WASH_FAINT, AVATAR, SCREEN, FONT } = RS;
const stroke = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };


export const QuoteIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" strokeWidth="1.8" {...stroke}>
    <path d="M7 7h4v4c0 2.5-1.3 4-4 5" />
    <path d="M14 7h4v4c0 2.5-1.3 4-4 5" />
  </svg>
);
export const RepostIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" strokeWidth="1.8" {...stroke}>
    <path d="M17 3l3 3-3 3" />
    <path d="M4 12V9a3 3 0 0 1 3-3h13" />
    <path d="M7 21l-3-3 3-3" />
    <path d="M20 12v3a3 3 0 0 1-3 3H4" />
  </svg>
);
export const HeartIcon = ({ filled = false }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" strokeWidth="1.8" {...stroke} fill={filled ? "currentColor" : "none"}>
    <path d="M20.5 5.8a5 5 0 0 0-7.1 0L12 7.2l-1.4-1.4a5 5 0 0 0-7.1 7.1L12 21.4l8.5-8.5a5 5 0 0 0 0-7.1z" />
  </svg>
);
export const CloseIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" strokeWidth="2.2" {...stroke}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
// A fountain pen's nib, point down to the left, its slit and breather hole,
// and the grip above it: write a post (the owner, after a picture of one:
// "make it use the fountain pen icon that the image used").
export const PenIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" strokeWidth="1.7" {...stroke}>
    <path d="M3 21l3.4-9.4 3.8-1.8 4 4-1.8 3.8z" />
    <path d="M10.2 9.8l4.6-4.6a1.4 1.4 0 0 1 2 0l2 2a1.4 1.4 0 0 1 0 2l-4.6 4.6" />
    <path d="M3 21l5.6-5.6" />
    <circle cx="10" cy="14" r="1.4" />
  </svg>
);
// Three bars: a poll.
export const PollIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" strokeWidth="1.9" {...stroke}>
    <path d="M4 6h11" />
    <path d="M4 12h16" />
    <path d="M4 18h7" />
  </svg>
);

// The tab bar's: the feed, a search for any place, what answers them, their own.
export const HomeIcon = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" strokeWidth="1.8" {...stroke}>
    <path d="M4 10.5L12 4l8 6.5V20h-5.5v-5.5h-5V20H4z" />
  </svg>
);
export const SearchIcon = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" strokeWidth="1.8" {...stroke}>
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4.5-4.5" />
  </svg>
);
export const BellIcon = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" strokeWidth="1.8" {...stroke}>
    <path d="M18 9a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" />
    <path d="M13.7 21a2 2 0 0 1-3.4 0" />
  </svg>
);
export const MailIcon = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" strokeWidth="1.8" {...stroke}>
    <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
    <path d="M3.8 7l8.2 6 8.2-6" />
  </svg>
);
export const BackIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="2" {...stroke}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);
export const PersonIcon = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" strokeWidth="1.8" {...stroke}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 21c.8-4.2 3.3-6.3 7.5-6.3s6.7 2.1 7.5 6.3" />
  </svg>
);

// The top of a phone's screen: the time (here, the game's day), the island, and
export const ReplyIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" strokeWidth="1.9" {...stroke}><path d="M21 11.5a8.4 8.4 0 0 1-12.2 7.5L3 21l2-5.6A8.4 8.4 0 1 1 21 11.5z" /></svg>
);
export const ViewsIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" strokeWidth="1.9" {...stroke}><path d="M4 20V11" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M21 20H3" /></svg>
);
export const PhotoIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="1.9" {...stroke}><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="1.8" /><path d="M4 18l5.5-4.5 3.5 2.6 3-2.6 4.5 4" /></svg>
);
export const StoryIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" strokeWidth="1.9" {...stroke}><circle cx="12" cy="12" r="9" strokeDasharray="4.2 3" /><path d="M12 8.5v7M8.5 12h7" /></svg>
);
export const TickIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" strokeWidth="2.6" {...stroke}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);

// --- Who wrote it ---------------------------------------------------------------

export const initials = (name) => {
  const words = String(name ?? "").trim().split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return letters.map((word) => Array.from(word)[0] ?? "").join("").toUpperCase() || "?";
};

// A polity's flag by the precedence every flag in the game follows (see
// resolvePolityFlag in polityFlags.js): custom uploaded flag, polity record flag,
// map-ref GADM/ISO base flag, or stock national flag.
//
// Resolved once a name for each world, with one identity index for all the
// names: building that index reads every region's owner, and a feed draws a
// flag for every post.
const flagCache = new WeakMap();
const resolvedFlag = (name, customFlags) => {
  const world = getWorldStateSnapshot();
  if (!world || typeof world !== "object") return "";
  let entry = flagCache.get(world);
  if (!entry || entry.flags !== customFlags) {
    entry = { flags: customFlags, index: null, names: new Map() };
    flagCache.set(world, entry);
  }
  if (!entry.names.has(name)) {
    entry.index ??= buildPolityIdentityIndex(world);
    entry.names.set(name, resolvePolityFlag({ polity: name, world, flags: customFlags || {}, identityIndex: entry.index })?.imageUrl || "");
  }
  return entry.names.get(name);
};
export const flagFor = (country, customFlags, polities) => {
  const name = String(country ?? "").trim();
  if (!name) return "";
  const resolved = resolvedFlag(name, customFlags);
  if (resolved) return resolved;
  const key = polities?.[name]
    ? name
    : Object.keys(polities ?? {}).find((entry) => String(polities[entry]?.name ?? "").trim().toLowerCase() === name.toLowerCase()) || name;
  return customFlags?.[key] || customFlags?.[name] || polities?.[key]?.flag || flagImageUrlFromGid(key) || flagImageUrlFromGid(name) || "";
};

export const Avatar = ({ name, flagUrl, mine, size = 2.4 }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [flagUrl]);
  return (
    <span aria-hidden="true" style={{ flexShrink: 0, height: `${size}rem`, position: "relative", width: `${size}rem` }}>
      <span className="rostra-avatar-face" style={{
        alignItems: "center",
        background: mine ? ACCENT_SOFT : AVATAR,
        border: `1px solid ${mine ? ACCENT_EDGE : EDGE}`,
        borderRadius: "999px",
        color: mine ? ACCENT : INK_SOFT,
        display: "flex",
        fontSize: `${size * 0.34}rem`,
        fontWeight: 800,
        height: "100%",
        justifyContent: "center",
        letterSpacing: "0.02em",
        width: "100%",
      }}
      >
        <PhotoOr name={name}>{initials(name)}</PhotoOr>
      </span>
      {flagUrl && !failed && (
        <img
          alt=""
          className="rostra-flag"
          src={bundledFlagUrl(flagUrl)}
          onError={() => setFailed(true)}
          style={{
            border: `1.5px solid ${SCREEN}`,
            borderRadius: "3px",
            bottom: "-0.12rem",
            height: `${size * 0.36}rem`,
            objectFit: "cover",
            position: "absolute",
            right: "-0.2rem",
            width: `${size * 0.52}rem`,
          }}
        />
      )}
    </span>
  );
};

export const postDate = (date) => formatGameDateReadable(date, "D MMM YYYY") || "";

// The quoted post, embedded under the one that quotes it.
export const QuotedPost = ({ post, gone, flags, onOpen = null }) => {
  if (gone || !post) {
    return (
      <div style={{ border: `1px solid ${LINE}`, borderRadius: "10px", color: INK_FAINT, fontSize: "0.8rem", fontStyle: "italic", marginTop: "0.55rem", padding: "0.55rem 0.7rem" }}>
        This post is no longer available.
      </div>
    );
  }
  return (
    <div role={onOpen ? "button" : undefined} tabIndex={onOpen ? 0 : undefined} onClick={onOpen ? () => onOpen(post) : undefined} onKeyDown={onOpen ? (event) => { if (event.key === "Enter") onOpen(post); } : undefined} style={{ border: `1px solid ${EDGE}`, borderRadius: "10px", cursor: onOpen ? "pointer" : "default", marginTop: "0.55rem", padding: "0.55rem 0.7rem" }}>
      <div style={{ alignItems: "center", display: "flex", gap: "0.45rem", minWidth: 0 }}>
        <Avatar name={post.author} flagUrl={post.as || post.ven || post.co ? "" : flagFor(post.country, flags.custom, flags.polities)} mine={post.kind === "player"} size={1.3} />
        <span data-no-translate style={{ color: INK, fontSize: "0.82rem", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{post.author}</span>
        {post.role && <span data-no-translate style={{ color: INK_FAINT, fontSize: "0.78rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{post.role}</span>}
        <span style={{ color: INK_FAINT, flexShrink: 0, fontSize: "0.78rem", marginLeft: "auto" }}>{postDate(post.date)}</span>
      </div>
      <div data-no-translate style={{ color: INK_SOFT, display: "-webkit-box", fontSize: "0.84rem", lineHeight: 1.45, marginTop: "0.3rem", overflow: "hidden", WebkitBoxOrient: "vertical", WebkitLineClamp: 4, whiteSpace: "pre-wrap" }}>
        {post.text || post.photo}
      </div>
    </div>
  );
};
// A photo, told in words and drawn as a picture of no particular place: flat shapes whose colours and lie come from the
// words, so the same photo always looks the same, with what it shows written across its foot. No AI draws it.
const PHOTO_TONES = Object.freeze([
  ["#27485a", "#e9b872", "#1b3340", "#3c6b7c"], ["#5b3a2e", "#f0c987", "#3d261e", "#8a5a44"], ["#24503f", "#f2e3a1", "#173529", "#3f7a61"],
  ["#4a4f57", "#e8e4da", "#2e3238", "#6d747f"], ["#7a3434", "#f3c5a5", "#4f2020", "#a65151"], ["#1f3f66", "#cfe3f1", "#142a45", "#356296"],
  ["#6b5a22", "#fff0b8", "#463b15", "#94803a"], ["#2f5d62", "#f6d6ad", "#1d3c40", "#4d8b91"],
]);
const PhotoArt = ({ words, tall = false }) => {
  // (The key first: the hash spreads what comes early far more than its last letters.)
  const at = (key) => seededLuck(`${key}:${words}`);
  const [sky, sun, near, far] = PHOTO_TONES[Math.floor(at("tone") * PHOTO_TONES.length)];
  const x = 16 + at("x") * 128;
  const high = 34 + at("y") * 22;
  const a = 62 + at("a") * 16;
  const b = 70 + at("b") * 18;
  // Upright, for a story: the same light over a tall sky, ridge behind ridge down to the foot.
  if (tall) return (
    <svg aria-hidden="true" className="rostra-photo-art" viewBox="0 0 90 150" preserveAspectRatio="xMidYMid slice" style={{ display: "block", height: "100%", width: "100%" }}>
      <rect width="90" height="150" fill={sky} />
      <circle cx={20 + at("x") * 50} cy={34 + at("y") * 22} r={9 + at("r") * 7} fill={sun} />
      {at("kind") < 0.5
        ? <>{[0, 1, 2].map((n) => <path key={n} d={`M0 ${82 + n * 18} Q ${18 + at(`c${n}`) * 24} ${64 + n * 18} 48 ${84 + n * 18} T 90 ${78 + n * 18} V150 H0Z`} fill={n === 1 ? sky : n ? near : far} />)}</>
        : <>{[0, 1, 2, 3, 4].map((n) => { const up = 44 + at(`h${n}`) * 46; return <rect key={n} x={n * 19 - 2 + at(`p${n}`) * 3} y={132 - up} width={15 + at(`w${n}`) * 6} height={up + 18} fill={n % 2 ? far : near} />; })}{[0, 1, 2, 3, 4, 5, 6, 7].map((n) => <rect key={`l${n}`} x={6 + at(`lx${n}`) * 76} y={96 + at(`ly${n}`) * 34} width="2.4" height="3.2" fill={sun} />)}<rect y="132" width="90" height="18" fill={near} /></>}
    </svg>
  );
  return (
    <svg aria-hidden="true" className="rostra-photo-art" viewBox="0 0 160 110" preserveAspectRatio="xMidYMid slice" style={{ display: "block", height: "100%", width: "100%" }}>
      <rect width="160" height="110" fill={sky} />
      <circle cx={x} cy={high} r={9 + at("r") * 9} fill={sun} />
      {at("kind") < 0.5
        ? <><path d={`M0 ${a} Q 40 ${a - 22} 82 ${a + 4} T 160 ${a - 6} V110 H0Z`} fill={far} /><path d={`M0 ${b + 8} Q 50 ${b - 12} 100 ${b + 10} T 160 ${b} V110 H0Z`} fill={near} /></>
        : <>{[0, 1, 2, 3, 4, 5].map((n) => { const tall = 24 + at(`h${n}`) * 40; return <rect key={n} x={n * 27 + at(`p${n}`) * 5} y={96 - tall} width={18 + at(`w${n}`) * 8} height={tall + 14} fill={n % 2 ? far : near} />; })}<rect y="92" width="160" height="18" fill={near} /></>}
    </svg>
  );
};
export const PhotoCard = ({ words, tall = false, caption = true }) => (
  <figure className="rostra-photo" style={{ aspectRatio: tall ? undefined : "16 / 11", border: `1px solid ${EDGE}`, borderRadius: "14px", height: tall ? "100%" : undefined, margin: tall ? 0 : "0.55rem 0 0", overflow: "hidden", position: "relative" }}>
    <PhotoArt words={words} tall={tall} />
    {caption && (
      <figcaption data-no-translate style={{ background: "rgba(8,9,11,0.74)", bottom: 0, color: "#f4f4f5", fontSize: "0.8rem", left: 0, lineHeight: 1.4, padding: "0.45rem 0.65rem", position: "absolute", right: 0 }}>{words}</figcaption>
    )}
  </figure>
);

// A poll under its question: the choices while the public votes (until the next
// time skip), then each choice's share as a bar, the winner ticked, how many
// voted, and what the public said. The choices are the player's own words and
// the consensus the model's, already in the player's language.
export const PollCard = ({ poll }) => {
  const results = poll?.results;
  const winner = pollWinner(poll);
  const votes = results?.votes ? Number(results.votes).toLocaleString() : "";
  return (
    <div style={{ background: WASH_FAINT, border: `1px solid ${EDGE}`, borderRadius: "12px", marginTop: "0.6rem", padding: "0.6rem 0.65rem 0.55rem" }}>
      <div style={{ display: "grid", gap: "0.38rem" }}>
        {poll.choices.map((choice, index) => {
          const share = results ? results.shares[index] ?? 0 : null;
          const won = index === winner;
          return results ? (
            <div key={choice} style={{ background: WASH, borderRadius: "8px", overflow: "hidden", position: "relative" }}>
              <div aria-hidden="true" style={{ background: won ? ACCENT_BAR : EDGE, bottom: 0, left: 0, position: "absolute", top: 0, width: `${share}%` }} />
              <div style={{ alignItems: "center", display: "flex", gap: "0.5rem", justifyContent: "space-between", padding: "0.42rem 0.6rem", position: "relative" }}>
                <span data-no-translate style={{ color: INK, fontSize: "0.86rem", fontWeight: won ? 800 : 600, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {won ? `✓ ${choice}` : choice}
                </span>
                <span data-no-translate style={{ color: won ? ACCENT : INK_SOFT, flexShrink: 0, fontSize: "0.84rem", fontWeight: 800 }}>{`${share}%`}</span>
              </div>
            </div>
          ) : (
            <div key={choice} data-no-translate style={{ border: `1px solid ${ACCENT_EDGE}`, borderRadius: "8px", color: INK, fontSize: "0.86rem", fontWeight: 650, padding: "0.4rem 0.6rem" }}>
              {choice}
            </div>
          );
        })}
      </div>
      <div style={{ alignItems: "center", color: INK_FAINT, display: "flex", fontSize: "0.78rem", gap: "0.5rem", justifyContent: "space-between", marginTop: "0.45rem" }}>
        {results ? (
          <>
            <span>{votes ? `${votes} vote${votes === "1" ? "" : "s"}` : ""}</span>
            <span>Final results</span>
          </>
        ) : (
          <span>The public votes until the next time skip.</span>
        )}
      </div>
      {results?.consensus && (
        <div style={{ background: WASH_FAINT, border: `1px solid ${LINE}`, borderRadius: "8px", color: INK_SOFT, fontSize: "0.8rem", lineHeight: 1.45, marginTop: "0.5rem", padding: "0.45rem 0.55rem" }}>
          <strong style={{ color: INK }}>Public consensus:</strong>{" "}
          <span data-no-translate>{results.consensus}</span>
        </div>
      )}
    </div>
  );
};
// --- A post -------------------------------------------------------------------------

// A person's name and face open their profile (rostraPages.jsx ProfileView), but the player's own.
export const personButton = { background: "none", border: "none", color: "inherit", cursor: "pointer", font: "inherit", margin: 0, minWidth: 0, padding: 0, textAlign: "left" };
const actionStyle = (on, able) => ({ alignItems: "center", background: "none", border: "none", color: on ? ACCENT : INK_FAINT, cursor: able ? "pointer" : "default", display: "inline-flex", fontFamily: "inherit", fontSize: "0.8rem", gap: "0.28rem", padding: "0.1rem 0" });
const Action = ({ icon, count, label, on = false, able = true, onClick }) => (
  <button type="button" className="oh-tap rostra-action" aria-label={label} title={label} aria-pressed={on || undefined} disabled={!able} onClick={(event) => { event.stopPropagation(); onClick?.(); }} style={{ ...actionStyle(on, able), opacity: able ? 1 : 0.75 }}>
    {icon}
    <span data-no-translate>{count > 0 ? compactCount(count) : ""}</span>
  </button>
);
export const bylineOf = (post) => [post.role, countryShown(post)].filter(Boolean).join(" · ");
// What can be done with a post: `on` the panel's handlers { reply, quote, repost, like, open, profile }, `liked` and
// `reposted` his own, `replies` how many are kept. Under one of his that no skip has passed over, only that it waits.
export const PostCard = memo(({ post, feed, round, flags, mine, on, canPost, canAct, liked, reposted, replies = 0, answering = "", big = false }) => {
  const engagement = postEngagement(post, feed, round);
  const waiting = mine && engagement.views === undefined && Number(round) <= Number(post.round);
  const opens = Boolean(on.profile) && !mine;
  const open = (event) => { event.stopPropagation(); on.profile?.({ author: post.author, role: post.role, country: post.country }); };
  const flag = post.as || post.ven || post.co ? "" : flagFor(post.country, flags.custom, flags.polities);
  const nameStyle = { color: INK, fontSize: big ? "1rem" : "0.9rem", fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };
  const byline = bylineOf(post);
  return (
    <article className="rostra-post" data-post={post.id} style={{ borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.65rem", padding: "0.8rem 1rem" }}>
      {opens ? (
        <button type="button" className="oh-tap" onClick={open} aria-label={`Open ${post.author}'s profile`} style={{ ...personButton, alignSelf: "flex-start", display: "flex", flexShrink: 0 }}>
          <Avatar name={post.author} flagUrl={flag} mine={mine} />
        </button>
      ) : <Avatar name={post.author} flagUrl={flag} mine={mine} />}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ alignItems: "baseline", display: "flex", gap: "0.4rem", minWidth: 0 }}>
          {opens ? (
            <button type="button" className="rostra-author-link" onClick={open} style={{ ...personButton, ...nameStyle }}>
              <span data-no-translate className="rostra-author">{post.author}</span>
            </button>
          ) : <span data-no-translate className="rostra-author" style={nameStyle}>{post.author}</span>}
          {mine && (
            <span style={{ background: ACCENT_SOFT, border: `1px solid ${ACCENT_EDGE}`, borderRadius: "999px", color: ACCENT, flexShrink: 0, fontSize: "0.72rem", fontWeight: 800, letterSpacing: "0.06em", padding: "0.05rem 0.4rem", textTransform: "uppercase" }}>
              You
            </span>
          )}
          <span style={{ color: INK_FAINT, flexShrink: 0, fontSize: "0.78rem", marginLeft: "auto" }}>{postDate(post.date)}</span>
        </div>
        {/* Put out by his social media manager (runtime/socialManager.js), not typed by him. */}
        {mine && post.manager ? <div style={{ color: INK_FAINT, fontSize: "0.76rem", marginTop: "0.05rem" }}>{"Put out by "}<span data-no-translate>{post.manager}</span>{", your social media manager"}</div> : null}
        {(byline || post.poll) && (
          <div className="rostra-byline" style={{ alignItems: "center", color: INK_FAINT, display: "flex", fontSize: "0.78rem", gap: "0.35rem", marginTop: "0.05rem", minWidth: 0 }}>
            {/* A poll says so under its author's name, as such apps have it. */}
            {post.poll && (
              <span style={{ background: ACCENT_SOFT, border: `1px solid ${ACCENT_EDGE}`, borderRadius: "5px", color: ACCENT, flexShrink: 0, fontSize: "0.75rem", fontWeight: 800, padding: "0 0.3rem" }}>
                Poll
              </span>
            )}
            <span data-no-translate style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{byline}</span>
          </div>
        )}
        {answering && (
          <div style={{ color: INK_FAINT, fontSize: "0.78rem", marginTop: "0.15rem" }}>
            <span>Replying to</span> <span data-no-translate style={{ color: ACCENT }}>{answering}</span>
          </div>
        )}
        {/* The words open the post and its replies. */}
        <div
          role={on.open && !big ? "button" : undefined}
          tabIndex={on.open && !big ? 0 : undefined}
          aria-label={on.open && !big ? `Open the post by ${post.author}` : undefined}
          onClick={on.open && !big ? () => on.open(post) : undefined}
          onKeyDown={on.open && !big ? (event) => { if (event.key === "Enter") on.open(post); } : undefined}
          style={{ cursor: on.open && !big ? "pointer" : "default" }}
        >
          {post.text && (
            <div data-no-translate className="rostra-text" style={{ color: INK, fontSize: big ? "1.05rem" : "0.9rem", lineHeight: 1.5, marginTop: "0.35rem", overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}>
              {post.text}
            </div>
          )}
          {post.photo && <PhotoCard words={post.photo} />}
        </div>
        {post.poll && <PollCard poll={post.poll} />}
        {post.quote && <QuotedPost post={post.quoted} gone={post.quoteGone || !post.quoted} flags={flags} onOpen={on.open} />}
        {big && post.likedBy?.length > 0 && (
          <div style={{ color: INK_SOFT, fontSize: "0.8rem", marginTop: "0.6rem" }}><span>Liked by</span> <strong data-no-translate style={{ color: INK }}>{post.likedBy.join(", ")}</strong></div>
        )}
        {big && mine && post.users > 0 && (
          <div style={{ color: ACCENT, fontSize: "0.8rem", fontWeight: 700, marginTop: "0.3rem" }}>{`Brought ${compactCount(post.users)} people to your venture`}</div>
        )}
        {waiting ? (
          <div style={{ color: INK_FAINT, fontSize: "0.78rem", fontStyle: "italic", marginTop: "0.55rem" }}>The world answers with the next time skip.</div>
        ) : (
          <div style={{ alignItems: "center", display: "flex", gap: "0.5rem", justifyContent: "space-between", marginTop: "0.5rem", maxWidth: "23rem" }}>
            {on.reply && <Action icon={<ReplyIcon />} count={Math.max(replies, Math.round(engagement.likes * 0.012))} label={canPost ? "Reply" : "You can post again once the time skip has ended."} able={canPost} onClick={() => on.reply(post)} />}
            <Action icon={<QuoteIcon />} count={engagement.quotes} label={canPost ? "Quote this post" : "You can post again once the time skip has ended."} able={canPost} onClick={() => on.quote(post)} />
            <Action icon={<RepostIcon />} count={engagement.reposts + (reposted ? 1 : 0)} label={reposted ? "Take back the repost" : "Repost"} on={reposted} able={canAct && !mine} onClick={() => on.repost(post, !reposted)} />
            <Action icon={<HeartIcon filled={liked} />} count={engagement.likes + (liked ? 1 : 0)} label={liked ? "Unlike" : "Like"} on={liked} able={canAct && !mine} onClick={() => on.like(post, !liked)} />
            {engagement.views !== undefined && <span title="Views" style={{ ...actionStyle(false, false) }}><ViewsIcon /><span data-no-translate>{compactCount(engagement.views)}</span></span>}
          </div>
        )}
      </div>
    </article>
  );
});


export const backBar = (label, onBack) => (
  <div style={{ alignItems: "center", borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.5rem", padding: "0.5rem 0.75rem" }}>
    <button type="button" className="oh-tap rostra-btn" onClick={onBack} aria-label="Back" style={{ alignItems: "center", background: WASH, border: "none", borderRadius: "999px", color: INK_SOFT, cursor: "pointer", display: "inline-flex", height: "1.9rem", justifyContent: "center", padding: 0, width: "1.9rem" }}>
      <BackIcon />
    </button>
    <span data-no-translate style={{ color: INK, fontSize: "0.92rem", fontWeight: 800, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
  </div>
);
export const pillButton = (on) => ({
  background: on ? "transparent" : ACCENT,
  border: `1px solid ${on ? EDGE : ACCENT}`,
  borderRadius: "999px",
  color: on ? INK : ON_ACCENT,
  cursor: "pointer",
  fontFamily: FONT,
  fontSize: "0.8rem",
  fontWeight: 800,
  padding: "0.35rem 0.95rem",
});

