/*! Open Historia — somebody's page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything the game keeps of somebody, on one page: their card, what the household has of them, and what happened (they were an Inner Circle
// page, a Household record and a Personal life form). What was written in two places is shown together, each from where it is kept. For
// somebody he hasn't met: what he knows, what he doesn't yet, and how he could meet them.
import React, { useState } from "react";
import { ageOn } from "../../../runtime/ages.js";
import { keepsBedroom } from "../../../runtime/bedroom.js";
import { ROMANTIC_STAGES, STAGES, atWork, doesOf, neverMet, saysStage, worksForHim } from "../../../runtime/circle.js";
import { formatGameDateReadable } from "../../../runtime/gameDates.js";
import { normalizeHousehold, personLines, personOf, togetherWith, withRecord } from "../../../runtime/household.js";
import { cardRoleOf, peopleListsOf } from "../../../runtime/people.js";
import { hasRecord, leadsTo } from "../../../runtime/peoplePages.js";
import { memoriesOf } from "../../../runtime/phoneLife.js";
import { plansWith } from "../../../runtime/phoneReplies.js";
import { askAdvisor, commandText } from "../../../runtime/quickCommands.js";
import { PersonalLife } from "../PersonalLife.jsx";
import { STAGE_LABEL, STANDING_LABEL, STATUS_LABEL, card as box, field, pill, profileOf, recordOf } from "../circleKit.jsx";
import { RecordForm, Together, toYou } from "../household.jsx";
import { openPlanWith, openTextsWith } from "../personOpen.js";
import { askForScene } from "../sceneOpen.js";
import { Link } from "../window/Link.jsx";
import { Face, Looks, tones } from "./PersonCard.jsx";

const SHOWN = 5;
const day = (date) => formatGameDateReadable(date, "D MMM YYYY") || date;
const LONG = 90;
const Line = ({ name, children }) => (children ? <div><span>{name}</span><b data-no-translate data-long={typeof children === "string" && children.length > LONG ? "" : undefined}>{children}</b></div> : null);
const some = (...said) => said.some(Boolean);

export function PersonPage({ row, colour, world, date, records, texting, commands, busy, locked, onEdit, onAdd, onFollow, follows, postsOf, onRemoved }) {
  const [sure, setSure] = useState(false), [all, setAll] = useState(false), [naming, setNaming] = useState(false);
  const { name, card: person } = row, household = world?.household, profile = profileOf(household, name) || {}, record = recordOf(household, name);
  const age = person ? ageOn(person.born, date) : null, young = age !== null && age < 18, alive = person?.status !== "dead", works = Boolean(person) && worksForHim(person);
  const met = row.part !== "heard", romance = ["talking", "dating", "girlfriend", "wife"].includes(person?.stage);
  const plans = plansWith(world?.schedule, name, date).map((plan) => ({ id: plan.id, say: [formatGameDateReadable(plan.date, "D MMM"), plan.time].filter(Boolean).join(", ") }));
  const leads = leadsTo(world, name, { plans }), happened = [...memoriesOf(world, name)].reverse(), kept = household ? normalizeHousehold(household) : null;
  const own = kept && hasRecord(world, name) ? personOf(kept, name) : null, lines = own ? personLines(kept, own).map(toYou) : [], together = kept ? togetherWith(kept, name) : null;
  const lists = person ? peopleListsOf({ household, phone: world?.phone }, name) : {}, posts = postsOf ? postsOf(name) : null;
  const seen = [person?.lastSeen ? day(person.lastSeen) : "", lists.texts ? `${lists.texts} text${lists.texts === 1 ? "" : "s"}` : "", lists.contact?.number ? "has your number" : "", lists.contact?.card ? "has your black card" : ""].filter(Boolean).join(" · ");
  const past = person && (person.stages.length > 1 || person.stages.some((entry) => entry.date)) ? person.stages.map((entry) => `${STAGE_LABEL[entry.stage]}${entry.date ? ` ${day(entry.date)}` : ""}`).join(" → ") : "";
  const since = person && romance ? person.stages.filter((entry) => entry.stage === person.stage).at(-1)?.date || record?.since || "" : "";
  const text = (more) => openTextsWith({ name, role: person ? cardRoleOf(person) : row.what, ...more }), looks = String(profile.looks || record?.looks || ""), notes = [person?.notes, record?.notes && !String(person?.notes || "").includes(record.notes) ? record.notes : ""].filter(Boolean).join(" ");
  const who = [person ? doesOf(person) : row.what, age === null ? "" : `${/^-?\d+$/.test(person.born) ? "about " : ""}${age}`].filter(Boolean).join(", "), called = row.what ? `${name}, ${row.what},` : name;
  return <div className="oh-who-page" style={tones(colour)} data-oh-circle-page={name}>
    <section className="ohc-card oh-who-hero" aria-label={name}>
      <Face name={name} big />
      <div>
        <div className="oh-who-name"><h3 data-no-translate>{name}</h3><Looks rating={row.looks} word />
          {person && alive && person.status !== "active" ? <span className="oh-win-badge">{STATUS_LABEL[person.status]}</span> : null}</div>
        <p><span data-no-translate>{who}</span>{who ? " · " : ""}<span>{row.tie}</span></p>
        {met && alive && person && neverMet(person) && person.stage ? <p>You've only texted. You haven't met in person yet.</p> : null}
        {alive && <div className="oh-person-press">
          {!met && <button type="button" data-strong="" onClick={() => askAdvisor(`I find a way to meet ${called.replace(/,$/, "")}.`)}>Meet them</button>}
          {!met && <button type="button" onClick={() => askAdvisor(`I look into ${called.replace(/,$/, "")}: who they are, what they want and who they know.`)}>Look into them</button>}
          {!met && posts && <button type="button" onClick={() => onFollow(posts, !follows)}>{follows ? "Stop following them" : "Follow them"}</button>}
          {!locked && (person || met) && (texting
            ? <><button type="button" data-strong={met ? "" : undefined} onClick={() => text()}>Text</button><button type="button" onClick={() => text({ call: true })}>Ring</button></>
            : person ? <button type="button" onClick={() => records.talk(person)}>Talk to</button> : null)}
          {!locked && met && <button type="button" onClick={() => openPlanWith(romance ? { what: `Date with ${name}`, kind: "date", with: name } : { what: `See ${name}`, kind: "social", with: name })}>{romance ? "Plan a date" : "Plan something"}</button>}
          {/* (A scene, for a grown-up he is seeing and has met: runtime/sceneGate.js looks again before it starts.) */}
          {!locked && person && kept && keepsBedroom(kept.bedroom) && romance && !young && !neverMet(person) && <button type="button" onClick={() => askForScene({ with: [name] })}>Start a scene</button>}
          {commands.filter((command) => !texting || command.label !== "Message").map((command) => <button key={command.label} type="button" title={commandText(command, name)} onClick={() => askAdvisor(commandText(command, name))}>{command.label}</button>)}
          {!locked && person && <button type="button" onClick={onEdit}>Edit</button>}
          {!locked && !person && <button type="button" onClick={onAdd}>{met ? "Give them a card" : "Keep a card of them"}</button>}
        </div>}
      </div>
    </section>

    {(looks || row.looks > 0) && <section className="ohc-card"><small>Appearance</small>
      {looks ? <p className="oh-who-text" data-no-translate>{looks}</p> : <p>Nothing is written of how they look yet. Edit adds it.</p>}
    </section>}

    <div className="oh-who-two">
      <div>
        {!met && <section className="ohc-card" style={{ order: 0 }}><small>What you know</small>
          <div className="oh-who-lines">
            <Line name="You've heard">{row.heard}</Line>
            <Line name="Where you'd find them">{person?.where || ""}</Line>
            {posts ? <Line name="On Rostra">{`${posts.followers.toLocaleString("en-GB")} followers`}</Line> : null}
          </div>
        </section>}
        {person && alive && some(person.wants, met) && <section className="ohc-card" style={{ order: 3 }}><small>Wants</small>
          <p className="oh-who-big" data-no-translate={person.wants ? "" : undefined}>{person.wants || "You don't know yet."}</p>
          {person.soFar && <p><span>So far:</span> <span data-no-translate>{person.soFar}</span></p>}
          {person.wants && !person.told && <p>You've worked this out. They haven't said it.</p>}
          {person.wants && <button type="button" className="oh-win-quiet" onClick={() => askAdvisor(`How could I help ${name} get this: ${person.wants}?`)}>How could I help?</button>}
        </section>}
        {leads.length > 0 && <section className="ohc-card" style={{ order: 5 }}><small>Leads to</small>
          <div className="oh-who-lines">{leads.map((one) => <div key={`${one.say}:${one.name}`}><span>{one.say}</span><b><Link to={one.to}>{one.name}</Link></b></div>)}</div>
        </section>}
        {some(person?.species, profile.personality, profile.life, person?.talent, !works && met && person?.where, met && notes) && <section className="ohc-card" style={{ order: 8 }}><small>Who they are</small>
          <div className="oh-who-lines">
            <Line name="Species">{person?.species}</Line>
            <Line name="Personality">{profile.personality}</Line>
            <Line name="Their life">{profile.life}</Line>
            <Line name="What you see in them">{person?.talent}</Line>
            {!works && met && <Line name="Where you'd find them">{person?.where}</Line>}
            <Line name="Notes">{!met && notes === row.heard ? "" : notes}</Line>
          </div>
        </section>}
      </div>
      <div>
        {!met && <section className="ohc-card" style={{ order: 1 }}><small>What you don't know yet</small>
          <div className="oh-who-lines">
            {!person?.wants && <div><span>What they want</span><b data-blank="">?</b></div>}
            {!person?.feels && <div><span>What they think of you</span><b data-blank="">?</b></div>}
            {!profile.likes && <div><span>What they like</span><b data-blank="">?</b></div>}
            {!person?.partner && <div><span>Who they're with</span><b data-blank="">?</b></div>}
          </div>
        </section>}
        {person && some(person.feels, person.loyalty, person.standing) && <section className="ohc-card" style={{ order: 4 }}><small>How they feel</small>
          <p className="oh-who-big" data-no-translate={person.feels ? "" : undefined}>{person.feels || (person.standing ? STANDING_LABEL[person.standing] : "")}</p>
          {person.feels && person.standing ? <p><span>With you:</span> <span>{STANDING_LABEL[person.standing]}</span></p> : null}
          {person.loyalty && <p><span>Loyalty:</span> <span data-no-translate>{person.loyalty}</span></p>}
        </section>}
        {!met && alive && <section className="ohc-card" style={{ order: 2 }}><small>How you could meet</small>
          {leads.filter((one) => one.to.kind === "company").map((one) => <button type="button" className="oh-win-row" key={one.name} onClick={() => askAdvisor(`I ask somebody at ${one.name} to introduce me to ${name}.`)}><span>Somebody at <span data-no-translate>{one.name}</span> introduces you</span></button>)}
          {person?.where && <button type="button" className="oh-win-row" onClick={() => askAdvisor(`I go to where ${name} is, ${person.where}, and introduce myself.`)}><span>Go where they are: <span data-no-translate>{person.where}</span></span></button>}
          {texting && <button type="button" className="oh-win-row" onClick={() => askAdvisor(`I get hold of ${name}'s number.`)}><span>Get their number</span></button>}
          <button type="button" className="oh-win-row" onClick={() => askAdvisor(`I invite ${called.replace(/,$/, "")} to dinner.`)}><span>Invite them to dinner</span></button>
        </section>}
        {person && <section className="ohc-card" style={{ order: 6 }}><small>Between you</small>
          <div className="oh-who-lines">
            <div><span>What they are to you</span><select aria-label="What they are to you" disabled={locked || busy} value={person.stage || ""} onChange={(event) => records.setStage(person, event.target.value)}>
              <option value="">{met ? "Not set" : "Not met yet"}</option>
              {STAGES.filter((stage) => !young || !ROMANTIC_STAGES.includes(stage)).map((stage) => <option key={stage} value={stage}>{STAGE_LABEL[stage]}</option>)}
            </select></div>
            <Line name="Together since">{since ? day(since) : ""}</Line>
            <Line name="How you met">{person.met}</Line>
            <Line name="You and them">{past}</Line>
            <Line name="Between you">{person.relationship && !saysStage(person) ? person.relationship : ""}</Line>
            <Line name="Owes you">{alive ? person.owes : ""}</Line>
            {!young && <Line name="Likes">{profile.likes}</Line>}
            {!young && <Line name="Won't do">{profile.limits}</Line>}
            <Line name="Who they're with">{person.partner}</Line>
            <Line name="Last seen or heard from">{seen}</Line>
          </div>
        </section>}
        {works && some(person.where, person.orders, person.powers, person.deal, person.quiet) && <section className="ohc-card" style={{ order: 7 }}><small>{person.group === "secret" ? "Your secret agent" : "Working for you"}</small>
          <div className="oh-who-lines">
            <Line name="Doing now">{person.where}</Line>
            <Line name="Orders">{person.orders}</Line>
            {person.ordersPeriods > 0 ? <div><span>No result yet after</span><b data-no-translate>{person.ordersPeriods} time skip{person.ordersPeriods > 1 ? "s" : ""}, due next skip</b></div> : null}
            <Line name="Powers or skills">{person.powers}</Line>
            <Line name="The deal">{person.deal}</Line>
          </div>
          {person.quiet && atWork(person) ? <p className="oh-who-note">No word from them in the time skip to <span data-no-translate>{person.quiet}</span>. The next skip is told to answer them first.</p> : null}
        </section>}
        {(person?.hush && record) || record?.foundOut ? <section className="ohc-card" style={{ order: 9 }}><small>Your secret</small>
          <div className="oh-who-lines">
            {person?.hush ? <Line name="Kept from">{record.deceiving || "Everyone"}</Line> : null}
            <Line name="Kept quiet by">{person?.hush ? record.cover : ""}</Line>
            {person?.hush && record.suspicion ? <Line name="Suspicion">{`${record.suspicion} of 100`}</Line> : null}
            <Line name="Found out">{record.foundOut ? [day(record.foundOut), record.foundBy].filter(Boolean).join(": ") : ""}</Line>
          </div>
        </section> : null}
      </div>
    </div>

    {posts && posts.posts.length > 0 && <section className="ohc-card"><small>Lately, on Rostra</small>
      <div className="oh-who-when">{posts.posts.slice(0, SHOWN).map((post) => <div key={post.id} data-no-translate><time>{day(post.date)}</time><span>{post.text}</span></div>)}</div>
    </section>}
    {happened.length > 0 && <section className="ohc-card"><small>What's happened</small>
      <div className="oh-who-when">{(all ? happened : happened.slice(0, SHOWN)).map((one, at) => <div key={`${one.date}${one.text}${at}`} data-no-translate><time>{one.date ? day(one.date) : ""}</time><span>{one.text}</span></div>)}</div>
      {happened.length > SHOWN && <button type="button" className="oh-win-quiet" onClick={() => setAll((was) => !was)}>{all ? "Show fewer" : `Show all ${happened.length}`}</button>}
    </section>}

    {kept && (own || (person?.status === "active" && !locked)) && <section className="ohc-card"><small>Only you see this</small>
      {own && <details><summary>Their private record</summary>
        {lines.map((line) => <p key={line} data-no-translate>{line}</p>)}
        <Together together={together} />
        {[profile.aka ? `Called: ${profile.aka}` : "", profile.band ? `Band: ${profile.band}` : ""].filter(Boolean).map((line) => <p key={line} data-no-translate>{line}</p>)}
        {!locked && (naming ? <RecordForm collection="profiles" initial={own.profile || { name }} busy={busy} onCancel={() => setNaming(false)}
          // (A band or a number he set himself is his: the Advisor never changes it, runtime/household.js.)
          onSave={async (values) => { const mine = { ...(String(values.band ?? "") !== String(own.profile?.band ?? "") ? { bandBy: "you" } : {}), ...(String(values.attraction ?? "") !== String(own.profile?.attraction ?? "") ? { attractionBy: "you" } : {}) }; if (await records.keep((h) => withRecord(h, "profiles", { ...values, ...mine, name: own.profile?.name || name }))) setNaming(false); }} />
          : <button type="button" className="oh-win-quiet" onClick={() => setNaming(true)}>Edit nickname and band</button>)}
        <p>This is what their own chat is shown of their life with you. They never see anyone else's.</p>
      </details>}
      {person?.status === "active" && !locked && <details><summary>Trust, invitations and private reports</summary>
        <PersonalLife only={person.id} world={{ ...world, household: kept, circle: { people: [person] } }} circle={{ people: [person] }} household={kept} date={date} busy={busy} styles={{ field, card: box, pill }} act={(id, action) => records.keep(null, { id, action })} />
      </details>}
    </section>}

    {!locked && person && <div className="oh-who-foot">{sure
      ? <><span>Remove them?</span><button type="button" className="oh-win-quiet" onClick={async () => { setSure(false); if (await records.remove(person)) onRemoved(); }}>Remove</button><button type="button" className="oh-win-quiet" onClick={() => setSure(false)}>Keep</button></>
      : <button type="button" className="oh-win-quiet" onClick={() => setSure(true)}>Remove them from your people</button>}</div>}
  </div>;
}
