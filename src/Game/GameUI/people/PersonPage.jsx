/*! Open Historia — somebody's page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one place everything of somebody is read and changed: who they are with what he can do, what they want, how they feel, what they lead
// to, what is between them, and what has happened. Till 2026-12-24 it was two pages of the Inner Circle and the Household; each thing is still
// kept where it was (runtime/circle.js, household.js, personalLife.js), and what two records both have of them stands side by side, each as
// it is kept. A page of somebody he hasn't met yet says what he could know, and what he doesn't yet.
import React, { useMemo, useState } from "react";
import { affairsOf } from "../../../runtime/affairs.js";
import { ageNow, atLeast, childByCard } from "../../../runtime/ages.js";
import { keepsBedroom } from "../../../runtime/bedroom.js";
import { ROMANTIC_STAGES, STAGES, atWork, knowsAge, neverMet, saysStage, worksForHim } from "../../../runtime/circle.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { arrangementPeople, canRateLooks, personLines, personOf, togetherWith, withRecord } from "../../../runtime/household.js";
import { cardRoleOf, peopleListsOf } from "../../../runtime/people.js";
import { keepsPerson } from "../../../runtime/person.js";
import { lifeOf } from "../../../runtime/personalLife.js";
import { askAdvisor, commandText } from "../../../runtime/quickCommands.js";
import { isFollowing, withFollow } from "../../../runtime/rostraPeople.js";
import { MARK_LABEL, markShown } from "../../../runtime/marks.js";
import { RaceTag, useRace } from "../raceTag.jsx";
import { sceneGate } from "../../../runtime/sceneGate.js";
import { PLAN_WITH } from "../../../runtime/schedule.js";
import { mix } from "../../PoliticalMap/paint.js";
import { AffairsTab } from "../affairsTab.jsx";
import { Expecting } from "../expecting.jsx";
import { LOOKS_LABEL, STAGE_LABEL, STANDING_LABEL, STATUS_LABEL, looksBadge, profileOf, recordOf } from "../circleKit.jsx";
import { RecordForm, RecordList, Together, toYou } from "../household.jsx";
import { PersonalLife } from "../PersonalLife.jsx";
import { lookFor } from "../../../runtime/lookAlone.js";
import { kindOf } from "../../../runtime/talk/where.js";
import { EditLook } from "../editLook.jsx";
import { openPlanWith, openTextsWith } from "../personOpen.js";
import { askForEvening } from "../evening/eveningOpen.js";
import { card as cardLook, field, pill } from "../window/kit.js";
import { Link } from "../window/Link.jsx";
import { herSentence } from "../../../runtime/mirrors.js";
import { HerSentence } from "../herSentence.jsx";
import { LastNight } from "./LastNight.jsx";
import { OnYourWeb } from "../web/OnYourWeb.jsx";
import { ofYou } from "./text.js";
import { FacePick, PhotoOr } from "./FacePhoto.jsx";
import { unstaged, leadsTo, onlyTexted, pastWith, tieOf, togetherSince } from "./model.js";
import { Belief } from "./Belief.jsx";

const FEW = 6;
// What goes in his Advisor's box, for him to send or change: an Action like any other.
export const meetWords = (name, job = "") => `I find a way to meet ${[name, job].filter(Boolean).join(", ")}.`;
export const lookWords = (name, job = "") => `I look into ${[name, job].filter(Boolean).join(", ")}: who they are, who they know and what they're after.`;
const day = (date) => formatGameDateReadable(date, "D MMM YYYY") || date;
export const initials = (name) => String(name).replace(/\b(Dame|Sir|Lord|Lady|Dr|Prince|King|Queen|Sheikh)\b\.?/g, "").trim().split(/\s+/).map((word) => word[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
export const Face = ({ name, colour, big = false }) => <span className="oh-face" data-big={big ? "" : undefined} aria-hidden="true" style={{ background: mix(colour, "#12171c", 0.74), borderColor: colour }}><PhotoOr name={name}>{initials(name)}</PhotoOr></span>;

// `at`: which it is from the top, on a phone, where the two columns are one.
export const Card = ({ title, at = 9, children }) => <section className="ohc-card" aria-label={title} style={{ order: at }}><small>{title}</small>{children}</section>;
export const Row = ({ label, children }) => (children ? <div className="pol-line"><span>{label}</span><b data-no-translate>{children}</b></div> : null);
// A longer thing said of them: its name, then the words, the width of the card.
export const Said = ({ label, children }) => (children ? <div className="oh-said"><span>{label}</span><p data-no-translate>{children}</p></div> : null);
const Fold = ({ title, children }) => { const [open, setOpen] = useState(false); return <details className="ohc-card oh-fold" style={{ order: 20 }} open={open} onToggle={(event) => setOpen(event.currentTarget.open)}><summary>{title}</summary>{open && children}</details>; };

export function LeadsTo({ rows }) {
  if (!rows.length) return null;
  return <Card title="Leads to" at={3}>{rows.map((row, at) => <div className="pol-line" key={`${row.label}:${row.text}:${at}`}><span>{row.label}</span><b><Link to={row.to}>{row.text}</Link>{row.rest && <em data-no-translate>{row.rest}</em>}</b></div>)}</Card>;
}
// How he could get to somebody he hasn't met: `meet`, a way in, and whoever he knows that leads to them.
export const WaysIn = ({ meet = "", knows }) => <Card title="How you could meet" at={4}>
  <Said label="A way in">{meet}</Said>
  {knows.map((each) => <div className="pol-line" key={each.name}><span>Through</span><b><Link to={{ kind: "person", name: each.name }}>{each.name}</Link>{each.how && <em data-no-translate>{each.how}</em>}</b></div>)}
  {!meet && !knows.length && <p>Through nobody you know, yet.</p>}
</Card>;
// The top of anybody's page: who they are, and what he can do.
export const LOOKS_BIG = Object.freeze({ fontSize: "0.95rem", fontWeight: 800, letterSpacing: 0, padding: "0.12rem 0.65rem", textTransform: "none" });
// `mark`: Adult, Child or Ageless, on their name (runtime/marks.js). `race`: what they are, beside it (runtime/raceTags.js). `looks`: how they look, in words, and `rating`, right under the name. `photo`: a person's page, where he can put a photo of his own on it.
export function Hero({ one, line, mark = "", race = null, looks = "", rating = 0, photo = false, children }) {
  return <section className="ohc-card oh-person-hero" aria-label={one.name} style={{ "--party": one.colour, "--light": mix(one.colour, "#ffffff", 0.45) }}>
    {photo ? <FacePick name={one.name}><Face name={one.name} colour={one.colour} big /></FacePick> : <Face name={one.name} colour={one.colour} big />}
    <div><h3><span data-no-translate>{one.name}</span>{" "}{MARK_LABEL[mark] && <em className="oh-mark" data-mark={mark}>{MARK_LABEL[mark]}</em>}{" "}<RaceTag race={race} /></h3><p className="oh-person-who" data-no-translate>{line}</p>
      {(looks || rating > 0) && <p className="oh-person-look">{rating > 0 && <span style={{ ...looksBadge(rating), ...LOOKS_BIG }} aria-label={`Attractiveness ${rating} out of 10: ${LOOKS_LABEL[rating]}`}>{rating} {LOOKS_LABEL[rating]}</span>}{looks && <span data-no-translate>{looks}</span>}</p>}{children}</div>
  </section>;
}
export function Past({ rows, title = "What's happened" }) {
  const [all, setAll] = useState(false);
  if (!rows.length) return null;
  return <Card title={title} at={12}>
    {(all ? rows : rows.slice(0, FEW)).map((row, at) => <div className="oh-person-lately" key={`${row.date}:${at}`} data-no-translate><time>{row.date ? day(row.date) : "—"}</time><span>{toYou(row.text)}</span></div>)}
    {rows.length > FEW && <button type="button" className="oh-win-quiet" onClick={() => setAll(!all)}>{all ? "Show fewer" : <><span>Show all</span> <span data-no-translate>{rows.length}</span></>}</button>}
  </Card>;
}
// Following them on Rostra, his phone's network (runtime/rostraPeople.js).
export function FollowButton({ world, name, country = "", busy, write }) {
  const on = isFollowing(world?.rostra, name);
  return <button type="button" aria-pressed={on} disabled={busy} onClick={() => write((read) => ({ ...read, rostra: withFollow(read?.rostra, { author: name, country }, !on) }))}>{on ? "Following" : "Follow them"}</button>;
}

export function PersonPage({ one, world, date, player, people, commands, texting, at, knows = [], meet = "", onEdit, onGone }) {
  const [sure, setSure] = useState(false), [naming, setNaming] = useState(false);
  const { card, name } = one, { busy, locked, home } = people, household = people.household;
  const kept = useMemo(() => personOf(household, name), [household, name]), profile = profileOf(household, name) || {}, record = recordOf(household, name) || one.record;
  const died = card?.status === "dead", age = card ? ageNow(card, (died && card.died) || date) : null, mark = useMemo(() => markShown(world, name, date), [world, name, date]), young = mark === "child" || childByCard(card) || (age !== null && age < 18), works = Boolean(card) && worksForHim(card), alive = !one.gone;
  const race = useRace(card, { world, date });
  const stage = card?.stage || one.stage, romance = ["talking", "dating", "girlfriend", "wife"].includes(stage), unmet = one.place === "new";
  const rating = card && canRateLooks(household, name, atLeast(card, date)) ? Number(profile.attraction) || 0 : 0;
  const together = togetherWith(household, name), lines = personLines(household, kept).map(toYou);
  const lists = peopleListsOf(world, name), affair = affairsOf(household).filter(({ lover }) => lover.name.toLowerCase() === name.toLowerCase());
  const agreed = household.arrangements.filter((arrangement) => arrangementPeople(household, arrangement).some((who) => who.toLowerCase() === name.toLowerCase()));
  const private_ = card ? lifeOf(household, card) : null, rows = leadsTo(world, one, { date, at }), past = pastWith(world, one);
  const since = togetherSince(one, record);
  const line = [one.job, toYou(one.tie || tieOf(card)), age === null || !knowsAge(card) || (died && !card.died) ? "" : `${/^-?\d+$/.test(card.born) ? "about " : ""}${age}`].filter(Boolean).join(" · ");
  const text = () => openTextsWith({ name, role: card ? cardRoleOf(card) : "" });
  const look = useMemo(() => lookFor(world, name, date), [world, name, date]);
  const contact = household.contacts.find((entry) => entry.name.toLowerCase() === name.toLowerCase());
  const notes = [card?.notes || contact?.notes, record?.notes && !String(card?.notes || "").includes(record.notes) ? record.notes : ""].filter(Boolean).join(" ");
  return <div className="oh-person-page">
    <Hero one={one} line={line} mark={mark} race={race} photo looks={profile.looks || record?.looks || ""} rating={rating}>
      {alive && <div className="oh-person-press">
        {unmet && !locked && <button type="button" data-strong="" onClick={() => askAdvisor(meetWords(name, one.job))}>Meet them</button>}
        {!locked && texting && <button type="button" data-strong={unmet ? undefined : ""} onClick={text}>Text</button>}
        {!locked && texting && !unmet && <button type="button" onClick={() => openTextsWith({ name, role: card ? cardRoleOf(card) : "", call: true })}>Ring</button>}
        {!locked && !texting && card && <button type="button" data-strong="" onClick={() => people.talk(card)}>Talk to</button>}
        {!locked && !unmet && <button type="button" onClick={() => openPlanWith(romance ? { what: PLAN_WITH.date(name), kind: "date", with: name } : { what: PLAN_WITH.see(name), kind: "social", with: name })}>Plan something</button>}
        {unmet && <button type="button" onClick={() => askAdvisor(lookWords(name, one.job))}>Look into them</button>}
        {unmet && !locked && texting && <FollowButton world={world} name={name} busy={busy} write={people.write} />}
        {!locked && look.shown && <EditLook name={card?.name || name} you={player} hers={romance || Boolean(record || kept.lover || herSentence(world, name))} ready={look.ready} why={look.why} world={world} date={date} born={look.born} origin={look.origin} portrait={look.portrait} />}
        {/* An evening with them, for a grown-up friend or somebody he is seeing, once he has met them (runtime/talk/evening.js checks again before it starts). */}
        {!locked && !young && one.stage !== "enemy" && (card ? !neverMet(card) && Boolean(kindOf(card) !== "known" || romance || recordOf(household, name) || kept.lover || kept.log) : Boolean(record || kept.lover || kept.log)) && <button type="button" onClick={() => askForEvening({ with: name })}>Spend the evening</button>}
        {/* (A scenario's own Message button only wrote the same text through the Advisor: Text does it.) */}
        {commands.filter((command) => !texting || command.label !== "Message").map((command) => <button type="button" key={command.label} title={commandText(command, name)} onClick={() => askAdvisor(commandText(command, name))}>{command.label}</button>)}
      </div>}
    </Hero>
    <div className="oh-person-two">
      <div>
        {card && (card.wants || card.owes || card.soFar) && alive && <Card title={card.wants ? "Wants" : "Owes you"} at={1}>
          {card.wants && <p className="oh-person-want" data-no-translate>{card.wants}</p>}
          {card.soFar && <p><span>So far:</span> <span data-no-translate>{card.soFar}</span></p>}
          {card.wants && !card.told && <p>You've worked this out. They haven't said it.</p>}
          {card.wants ? <Row label="Owes you">{card.owes}</Row> : card.owes && <p className="oh-person-want" data-no-translate>{card.owes}</p>}
        </Card>}
        {alive && herSentence(world, name) && <Card title="What she knows you by" at={1}><HerSentence name={name} sentence={herSentence(world, name)} role={card ? cardRoleOf(card) : ""} button={pill(true)} /></Card>}
        {unmet && notes && <Card title="What you know" at={1}><p className="oh-person-want" data-no-translate>{ofYou(notes)}</p></Card>}
        <LeadsTo rows={rows} />
        {/* (Nothing where there is none: people.css.) */}
        <Card title="Children with you" at={4}><Expecting mother={name} /></Card>
        {unmet && <WaysIn meet={meet} knows={knows} />}
        {works && <Card title={!alive ? "Passed away" : card.group === "secret" ? "Your secret agent" : "Working for you"} at={5}>
          <Row label="They are">{STATUS_LABEL[card.status]}</Row>
          <Said label={alive ? "Doing now" : "Where"}>{card.where}</Said>
          <Said label="Orders">{card.orders ? `${card.orders}${card.ordersPeriods > 0 ? ` (no result yet after ${card.ordersPeriods} time skip${card.ordersPeriods > 1 ? "s" : ""}: due next skip)` : ""}` : ""}</Said>
          {/* Only for one still at work: a retired, missing or captured one owes no word (review, 2026-12-10). */}
          {card.quiet && atWork(card) ? <p className="oh-person-warn">No word from them in the time skip to <span data-no-translate>{card.quiet}</span>. The next skip is told to answer them first.</p> : null}
          <Said label="Powers or skills">{card.powers}</Said>
          <Said label="The deal">{card.deal}</Said>
        </Card>}
        <Card title="Who they are" at={6}>
          {!works && card && card.status !== "active" && <Row label="They are">{STATUS_LABEL[card.status]}</Row>}
          <Row label="Species">{card?.species}</Row>
          <Belief name={card?.name || name} />
          <Said label="Personality">{profile.personality}</Said>
          <Said label="Their life">{profile.life}</Said>
          {!works && <Said label="Where you'd find them">{card?.where}</Said>}
          {!unmet && <Said label="Notes">{ofYou(notes)}</Said>}
          {!notes && !card?.where && !profile.looks && !profile.personality && !profile.life && !record?.looks && !one.job && <p>Nothing written down about them yet.</p>}
          <Row label="Also known as">{profile.aka}</Row>
          {!young && <Row label="Band">{profile.band}</Row>}
          {!locked && <div className="oh-person-press">
            {card && <button type="button" onClick={onEdit}>Edit</button>}
            <button type="button" onClick={() => setNaming(!naming)}>{young ? "Nickname" : "Nickname and band"}</button>
            {card && (sure ? <><span>Remove them?</span><button type="button" data-danger="" onClick={async () => { setSure(false); await people.remove(card); onGone(); }}>Remove</button><button type="button" onClick={() => setSure(false)}>Keep</button></>
              : <button type="button" data-danger="" onClick={() => setSure(true)}>Remove</button>)}
          </div>}
          {naming && <RecordForm collection="profiles" without={young ? ["band"] : []} initial={kept.profile || { name }} busy={busy} onCancel={() => setNaming(false)} onSave={async (values) => {
            // A band he set himself is his: the Advisor never changes it (runtime/household.js).
            const mine = String(values.band ?? "") !== String(kept.profile?.band ?? "") ? { bandBy: "you" } : {};
            if (await home((h) => withRecord(h, "profiles", { ...values, ...mine, name: kept.profile?.name || name }))) setNaming(false);
          }} />}
        </Card>
      </div>
      <div>
        {card && (card.feels || card.standing || card.loyalty || card.talent) && <Card title="How they feel" at={2}>
          {card.feels && <p className="oh-person-want" data-no-translate>{card.feels}</p>}
          <Row label="Gets on with you">{STANDING_LABEL[card.standing]}</Row>
          <Row label="Loyalty">{card.loyalty}</Row>
          <Said label="What you see in them">{card.talent}</Said>
        </Card>}
        {unmet && <Card title="What you don't know yet" at={2}>
          {!card.wants && <Row label="What they want">?</Row>}
          {!card.feels && <Row label="What they'd think of you">?</Row>}
          {!card.talent && <Row label="What they're really good at">?</Row>}
        </Card>}
        <Card title="Between you" at={4}>
          {card && <div className="pol-line"><label htmlFor="oh-what-they-are">What they are to you</label>
            <select id="oh-what-they-are" disabled={locked || busy} value={card.stage || ""} onChange={(event) => people.stage(card, event.target.value)} style={{ ...field, width: "auto" }}>
              <option value="">{unstaged(card)}</option>
              {STAGES.filter((each) => !young || !ROMANTIC_STAGES.includes(each)).map((each) => <option key={each} value={each}>{STAGE_LABEL[each]}</option>)}
            </select></div>}
          <Row label={romance && stage !== "talking" ? "Together since" : "Since"}>{since && day(since)}</Row>
          {onlyTexted(one) && <p>You've only texted. You haven't met in person yet.</p>}
          <Row label="How things are">{card?.relationship && !saysStage(card) ? card.relationship : ""}</Row>
          <Said label="How you met">{card?.met || contact?.met}</Said>
          <Said label="What you've been">{card && (card.stages.length > 1 || card.stages.some((entry) => entry.date)) ? card.stages.map((entry) => `${STAGE_LABEL[entry.stage]}${entry.date ? ` ${day(entry.date)}` : ""}`).join(" → ") : ""}</Said>
          {!young && <Said label="Likes">{profile.likes}</Said>}
          {!young && <Said label="Won't do">{profile.limits}</Said>}
          <Row label="Kept from">{record?.secret ? record.deceiving || "everyone" : ""}</Row>
          <Row label="Kept quiet by">{record?.secret ? record.cover : ""}</Row>
          <Row label="Suspicion">{record?.secret && record.suspicion ? `${record.suspicion} of 100` : ""}</Row>
          <Row label="Found out">{record?.foundOut ? [day(record.foundOut), record.foundBy].filter(Boolean).join(": ") : ""}</Row>
          <Row label="Last seen or heard from">{one.seen && !unmet ? day(one.seen) : ""}</Row>
          <Row label="On your phone">{[lists.texts ? `${lists.texts} text${lists.texts === 1 ? "" : "s"}` : "", contact?.number ? "Has your number" : ""].filter(Boolean).join(" · ")}</Row>
          {!locked && alive && (contact?.card || (!unmet && !young)) && <div className="pol-line"><span>Your black card</span><button type="button" className="oh-win-quiet" disabled={busy} onClick={() => home((h) => withRecord(h, "contacts", { ...(contact || { name }), card: !contact?.card }))}>{contact?.card ? "Take it back" : "Give them one"}</button></div>}
        </Card>
        {(together || agreed.length > 0) && <Card title="Your nights" at={7}>
          <Together together={together} profile={null} />
          {together && keepsBedroom(household.bedroom) && sceneGate(world, [name], { date }).ok && <LastNight world={world} name={name} profile={kept.profile} rating={rating} date={date} />}
          {agreed.length > 0 && <><p>Agreed between you: each time skip logs the nights these cover.</p><RecordList collection="arrangements" records={agreed} household={household} locked={locked} busy={busy} write={home} empty="" adding={false} /></>}
        </Card>}
        {alive && !young && keepsPerson(world) && <OnYourWeb name={card?.name || name} />}
        {affair.length > 0 && <Card title="The affair" at={8}><AffairsTab household={household} only={name} date={date} locked={locked} busy={busy} write={home} /></Card>}
      </div>
    </div>
    <Past rows={past} />
    {card && alive && !locked && card.status === "active" && <Fold title={`You and ${name}: invitations, what you know, your marks`}><PersonalLife only={card} world={world} circle={people.circle} household={household} date={date} busy={busy} styles={{ field, card: cardLook, pill }} act={people.personal} /></Fold>}
    {lines.length > 0 && <Fold title={`What ${name} knows of you two, in their own chat`}>{lines.map((each) => <p key={each} data-no-translate>{each}</p>)}<p>Nobody sees anyone else's.</p></Fold>}
  </div>;
}
