/*! Open Historia — his phone's Contacts and Memories © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everyone on his cards by what they are to him, each opening a card of their own: how they get on, how they met, their
// next plan together, and what he can do from there. Memories is him and one person over time (phoneLife.js memoriesIn).
// Their full page is the Inner Circle's (circle.jsx), which changes it.
import React, { useEffect, useMemo, useState } from "react";
import { expectingOf } from "../../runtime/expecting.js";
import { canRateLooks } from "../../runtime/household.js";
import { atLeast } from "../../runtime/ages.js";
import { markLabel } from "../../runtime/marks.js";
import { useRace } from "./raceTag.jsx";
import { formatGameDateReadable } from "../../runtime/gameDates.js";
import { shortDay } from "./shortDay.js";
import { doesOf, findPerson } from "../../runtime/circle.js";
import { plansWith } from "../../runtime/phoneReplies.js";
import { dayWord, memoriesIn, noNumberOf } from "../../runtime/phoneLife.js";
import { robotTexting, roleOfRobot } from "../../runtime/robotPeople.js";
import { jobText, talkersOf } from "../../runtime/workers.js";
import { whenInDay } from "../../runtime/schedule.js";
import { LOOKS_LABEL, STAGE_LABEL, STAGE_TONE, STANDING_LABEL, STANDING_TONE, badge, looksBadge, profileOf } from "./circleKit.jsx";
import { toYou } from "./household.jsx";
import { openPersonPage } from "./personOpen.js";
import { Link } from "./window/Link.jsx";
import { Act, AppBar, Avatar, Empty, FONT, INK, INK_FAINT, INK_SOFT, INPUT, LINE, Scroll, Section } from "./phoneKit.jsx";

const STAGE_ORDER = [["Wives", "wife"], ["Girlfriends", "girlfriend"], ["Dating", "dating"], ["Talking", "talking"], ["Family and friends", "family", "friend"]];
const groupsOf = (circle, household, world) => {
  const at = (...stages) => circle.people.filter((person) => stages.includes(person.stage));
  const rest = circle.people.filter((person) => !person.stage || person.stage === "met" || person.stage === "known");
  const carded = new Set(circle.people.map((person) => person.name.toLowerCase()));
  return [
    ...STAGE_ORDER.map(([title, ...stages]) => [title, at(...stages)]),
    ["Inner circle", rest.filter((person) => person.group === "circle")],
    ["Secret", rest.filter((person) => person.group === "secret")],
    ["People", rest.filter((person) => person.group === "people" && !noNumberOf(world, person))],
    ["Exes", at("ex")],
    ["Others", [...household.brides, ...household.girlfriends, ...household.contacts].filter((person) => !carded.has(person.name.toLowerCase())).map((person) => ({ name: person.name, title: person.job || person.met || "" }))],
    // (His robots with a voice: runtime/workers.js.)
    ["Robots", talkersOf(world?.character).filter((robot) => robotTexting(world, robot.name)).map((robot) => ({ name: robot.name, title: jobText(robot.job), role: roleOfRobot(robot) }))],
  ].filter(([, people]) => people.length);
};
const PersonRow = ({ person, right = null, onOpen }) => (
  <div style={{ alignItems: "center", borderBottom: `1px solid ${LINE}`, display: "flex", gap: "0.6rem", padding: "0.5rem 0.95rem" }}>
    <button type="button" className="oh-tap-row" onClick={onOpen} style={{ alignItems: "center", background: "none", border: "none", color: INK, cursor: "pointer", display: "flex", flex: 1, fontFamily: FONT, gap: "0.6rem", minWidth: 0, padding: 0, textAlign: "left" }}>
      <Avatar name={person.name} size={2.2} />
      <span style={{ display: "flex", flex: 1, flexDirection: "column", minWidth: 0 }}>
        <span data-no-translate style={{ fontSize: "0.82rem", fontWeight: 700 }}>{person.name}</span>
        {(person.title || person.role) && <span data-no-translate style={{ color: INK_FAINT, fontSize: "0.75rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{toYou(person.title || person.role)}</span>}
      </span>
    </button>
    {right}
  </div>
);
const TextButton = ({ name, onClick }) => (
  <button type="button" className="oh-tap" onClick={onClick} aria-label={`Text ${name}`} title="Text"
    style={{ alignItems: "center", background: "#16a34a", border: "none", borderRadius: 999, color: "white", cursor: "pointer", display: "inline-flex", height: "1.9rem", justifyContent: "center", width: "1.9rem" }}>
    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v10H10l-4.5 3.5V15.5H4z" fill="currentColor" /></svg>
  </button>
);
// `theirs`: words about them alone, where "his" is somebody else's than the player's.
const Told = ({ label, theirs = false, children }) => (children ? (
  <div style={{ borderBottom: `1px solid ${LINE}`, padding: "0.55rem 0.95rem" }}>
    <div style={{ color: INK_FAINT, fontSize: "0.75rem" }}>{label}</div>
    <div data-no-translate style={{ color: INK, fontSize: "0.8rem", lineHeight: 1.45, marginTop: "0.1rem" }}>{theirs ? children : toYou(children)}</div>
  </div>
) : null);
const planText = (plan, today) => [plan.what, [dayWord(plan.date, today) || shortDay(plan.date), whenInDay(plan)].filter(Boolean).join(", "), plan.where && !plan.what.toLowerCase().includes(plan.where.toLowerCase()) ? plan.where : ""].filter(Boolean).join(" · ");

const ContactCard = ({ person, world, today, onBack, onMessage, onCall, onGift, onMemories, fullPage }) => {
  const alive = person.status !== "dead";
  const next = plansWith(world.schedule, person.name, today)[0];
  const profile = profileOf(world.household, person.name) || {};
  const mark = markLabel(world, person.name, today), looks = Number(profile.attraction) > 0 && canRateLooks(world.household, person.name, atLeast(person, today)) ? Number(profile.attraction) : 0;
  const race = useRace(person, { world, date: today });
  const carrying = useMemo(() => expectingOf(world, today, { mother: person.name }).pregnancies[0] || null, [world, today, person.name]);
  return (
    <>
      <AppBar title="Contact" onHome={onBack} back="Contacts" />
      <Scroll>
        <div style={{ alignItems: "center", display: "flex", flexDirection: "column", gap: "0.35rem", padding: "0.8rem 0.95rem", textAlign: "center" }}>
          <Avatar name={person.name} size={4} />
          <div data-no-translate style={{ color: INK, fontSize: "1.05rem", fontWeight: 800 }}>{person.name}</div>
          <div data-no-translate style={{ color: INK_SOFT, fontSize: "0.75rem" }}>{doesOf(person)}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem", justifyContent: "center" }}>
            {!alive && <span style={badge("#fca5a5")}>Passed away</span>}
            {mark && <span style={badge(INK_SOFT)}>{mark}</span>}
            {race && <span data-no-translate style={{ ...badge(race.light), overflowWrap: "anywhere", whiteSpace: "normal" }}>{race.name}</span>}
            {looks > 0 && <span style={looksBadge(looks)} aria-label={`Attractiveness ${looks} out of 10`}><span data-no-translate>{looks}</span> {LOOKS_LABEL[looks]}</span>}
            {person.stage && <span style={badge(STAGE_TONE[person.stage])}>{STAGE_LABEL[person.stage]}</span>}
            {person.standing && <span style={badge(STANDING_TONE[person.standing])}>{STANDING_LABEL[person.standing]}</span>}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", justifyContent: "center", marginTop: "0.4rem" }}>
            {alive && <Act tone="#16a34a" onClick={() => onMessage(person)}>Text</Act>}
            {alive && onCall && <Act quiet onClick={() => onCall(person)}>Call</Act>}
            {alive && <Act quiet onClick={() => onGift(person)}>Gift</Act>}
            <Act quiet onClick={() => onMemories(person)}>Memories</Act>
          </div>
        </div>
        {alive && <Told label="What they want">{person.wants}</Told>}
        {alive && carrying && <Told label="Your child">{[carrying.week === null ? "On the way" : `Week ${carrying.week} of 40`, carrying.due && `due ${formatGameDateReadable(carrying.due)}`, carrying.expecting].filter(Boolean).join(", ")}</Told>}
        <Told label="Next plan together">{next ? planText(next, today) : ""}</Told>
        <Told label="How they see you">{person.feels}</Told>
        <Told label="How you met">{person.met}</Told>
        <Told label="Who they're with" theirs>{person.partner}</Told>
        <Told label="Appearance" theirs>{profile.looks}</Told>
        {fullPage && person.id && <div style={{ padding: "0.8rem 0.95rem", textAlign: "center" }}><Act quiet onClick={() => openPersonPage(person.name)}>Open their full page</Act></div>}
      </Scroll>
    </>
  );
};

export const ContactsApp = ({ world, household, circle, today, start = "", fullPage = false, onMessage, onCall = null, onGift, onMemories, onHome, onReading = null }) => {
  const [find, setFind] = useState("");
  const [open, setOpen] = useState(start);
  // (Whose card is open, for a Back to it.)
  useEffect(() => { onReading?.(open || ""); }, [open, onReading]);
  const person = open ? findPerson(circle, open, { loose: false }) : null;
  if (person) return <ContactCard person={person} world={world} today={today} fullPage={fullPage} onBack={() => setOpen("")} onMessage={onMessage} onCall={onCall} onGift={onGift} onMemories={onMemories} />;
  const wanted = find.trim().toLocaleLowerCase();
  const shown = groupsOf(circle, household, world).map(([title, people]) => [title, people.filter((entry) => !wanted || entry.name.toLocaleLowerCase().includes(wanted))]).filter(([, people]) => people.length);
  return (
    <>
      <AppBar title="Contacts" onHome={onHome} />
      <div style={{ padding: "0.5rem 0.8rem" }}><input value={find} onChange={(event) => setFind(event.target.value)} placeholder="Search" aria-label="Search contacts" style={{ ...INPUT, border: "none" }} /></div>
      <Scroll>
        {!shown.length && <Empty>{wanted ? "Nobody by that name." : "Nobody yet. People you meet are added as the story goes."}</Empty>}
        {shown.map(([title, people]) => (
          <Section key={title} title={title}>
            {people.map((entry) => <PersonRow key={entry.name} person={entry} onOpen={() => (entry.id ? setOpen(entry.name) : onMessage(entry))}
              right={entry.status === "dead" ? <span style={{ color: INK_FAINT, fontSize: "0.75rem" }}>Passed away</span> : <TextButton name={entry.name} onClick={() => onMessage(entry)} />} />)}
          </Section>
        ))}
      </Scroll>
    </>
  );
};

const KIND_TONE = { met: "#86efac", stage: "#f9a8d4", gift: "#fbbf24", plan: "#60a5fa", text: "#4ade80", deed: "rgba(255,255,255,0.45)", chronicle: "#fb7185" };
export const MemoriesApp = ({ world, circle, start = "", onHome, onReading = null }) => {
  const [open, setOpen] = useState(start);
  useEffect(() => { onReading?.(open || ""); }, [open, onReading]);
  const kept = useMemo(() => {
    const rowsOf = memoriesIn(world);
    return circle.people.map((person) => ({ person, rows: rowsOf(person.name) })).filter(({ person, rows }) => rows.length && (person.stage || person.group !== "people"));
  }, [world, circle]);
  const chosen = open ? kept.find(({ person }) => person.name === open) : null;
  if (open) {
    return (
      <>
        <AppBar title="Memories" onHome={() => setOpen("")} back="Everyone" />
        <Scroll>
          <div style={{ color: INK, fontSize: "1rem", fontWeight: 800, padding: "0.8rem 0.95rem 0.3rem" }}><Link to={{ kind: "person", name: open }}>{open}</Link></div>
          {!chosen && <Empty>Nothing yet.</Empty>}
          <div style={{ padding: "0.3rem 0.95rem 1rem" }}>
            {chosen?.rows.map((row, index) => (
              <div key={`${row.date}${row.text}`} style={{ display: "flex", gap: "0.7rem" }}>
                <span aria-hidden="true" style={{ alignItems: "center", display: "flex", flexDirection: "column" }}>
                  <span style={{ background: KIND_TONE[row.kind], borderRadius: 999, flex: "0 0 auto", height: "0.6rem", marginTop: "0.25rem", width: "0.6rem" }} />
                  {index < chosen.rows.length - 1 && <span style={{ background: LINE, flex: 1, width: "2px" }} />}
                </span>
                <span data-no-translate style={{ flex: 1, paddingBottom: "0.85rem" }}>
                  {row.date && <span style={{ color: INK_FAINT, display: "block", fontSize: "0.75rem" }}>{formatGameDateReadable(row.date, "D MMMM YYYY")}</span>}
                  <span style={{ color: INK, display: "block", fontSize: "0.8rem", lineHeight: 1.45 }}>{toYou(row.text)}</span>
                </span>
              </div>
            ))}
          </div>
        </Scroll>
      </>
    );
  }
  return (
    <>
      <AppBar title="Memories" onHome={onHome} />
      <Scroll>
        {!kept.length && <Empty>Nothing yet. How you met, first dates, gifts and big moments show up here as they happen.</Empty>}
        {[...kept].sort((a, b) => b.rows.length - a.rows.length).map(({ person, rows }) => (
          <PersonRow key={person.name} person={{ ...person, title: toYou(rows.at(-1).text) }} onOpen={() => setOpen(person.name)} right={<span data-no-translate style={{ color: INK_FAINT, fontSize: "0.75rem" }}>{rows.length}</span>} />
        ))}
      </Scroll>
    </>
  );
};
