/*! Open Historia — the Inner Circle's form for one person © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything kept of someone, each thing asked once ("With all the differnce options under each, how many of them are
// actually useful?", HazePURPLEx, 2026-12-16). What only some people have is asked only of them: orders and a deal of
// one who works for him, the secret's own boxes of a secret girlfriend, a species of one who is not human. A box no
// longer asked (how things stand between them) still shows where it was filled in, so nothing written is hidden.
// The card (runtime/circle.js) keeps most of it; her looks and who she is are her profile's, and a girlfriend's secret
// her girlfriend record's (runtime/household.js): circle.jsx writes each where it belongs.

import React, { useState } from "react";
import { ageOn, childByCard, isAgeless, normalizeBorn } from "../../runtime/ages.js";
import { CIRCLE_STATUSES, ROMANTIC_STAGES, STAGES, STANDINGS, doesOf, knowsAge } from "../../runtime/circle.js";
import { HEIGHT } from "../../runtime/appearance.js";
import { FIGURE_LISTS, HAIR } from "../../runtime/firstLook.js";
import { canRateLooks } from "../../runtime/household.js";
import { drawnAs, hasOwnLook } from "../../runtime/lookAlone.js";
import { useMade } from "../../runtime/makerKeep.js";
import { MARK_LABEL } from "../../runtime/marks.js";
import { portraitIn } from "../../runtime/personPhotos.js";
import { WANT_MOST } from "../../runtime/wants.js";
import { DateInput } from "./dateInput.jsx";
import { unstaged } from "./people/model.js";
import { RaceChoice } from "./raceTag.jsx";
import { LOOKS_LABEL, STAGE_LABEL, STANDING_LABEL, STATUS_LABEL, field, pill, profileOf, recordOf, soft } from "./circleKit.jsx";

// Their age from what the form says: a date or a year, or an age typed as it is. NaN where it says none.
const ageTyped = (born, gameDate) => (/^\d{1,3}$/.test(String(born ?? "").trim()) ? Number(born) : ageOn(normalizeBorn(born), gameDate) ?? NaN);

// What the form opens with, for a person on the cards or a new one.
const draftOf = (person, household) => {
  const profile = profileOf(household, person.name) || {};
  const record = recordOf(household, person.name) || {};
  const does = doesOf(person);
  return {
    ...person,
    does, doesWas: does,
    works: person.group === "circle" || person.group === "secret" ? person.group : "",
    notHuman: Boolean(person.species) || isAgeless(person),
    // Loyalty is how they see him, said once: an old card's is carried into it.
    feels: [person.feels, person.loyalty].filter(Boolean).join("; "),
    looks10: String(Number(profile.attraction) || ""), appearance: String(profile.looks || record.looks || ""),
    personality: profile.personality || "", life: profile.life || "", likes: profile.likes || "", limits: profile.limits || "",
    togetherSince: record.since || "", secret: record.secret === true, deceiving: record.deceiving || "", cover: record.cover || "", suspicion: record.suspicion || 0, foundOut: record.foundOut || "", foundBy: record.foundBy || "",
  };
};

const Box = ({ label, wide = false, children }) => (
  <label style={{ ...soft, alignContent: "start", display: "grid", gap: "0.15rem", gridColumn: wide ? "1 / -1" : "auto" }}><span>{label}</span>{children}</label>
);
const Part = ({ title, children }) => (
  <fieldset style={{ border: "none", display: "grid", gap: "0.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))", margin: 0, minWidth: 0, padding: 0 }}>
    <legend style={{ color: "#f4f1ea", fontSize: "0.88rem", fontWeight: 700, marginBottom: "0.35rem", padding: 0 }}>{title}</legend>
    {children}
  </fieldset>
);

// How they are described, as choices: for the look they begin with, and no more (runtime/firstLook.js). `who`: which of the two they are
// drawn as, "" where nothing says; then the hair of both is there.
const FigureChoices = ({ figure, who, saved, onChange }) => {
  const now = figure || {}, put = (key) => (event) => onChange({ ...now, [key]: event.target.value });
  const options = (rows) => rows.map(({ key, label }) => <option key={key || "classic"} value={key}>{label}</option>);
  const pick = (key, label, inside) => <Box label={label}><select value={now[key] || ""} onChange={put(key)} style={field}><option value="">Not chosen</option>{inside}</select></Box>;
  const both = [...HAIR.her, ...HAIR.him.filter((one) => !HAIR.her.some((hers) => hers.key === one.key))];
  return <Part title="Their figure">
    <span style={{ ...soft, gridColumn: "1 / -1" }}>{saved ? "You have saved a look for them, and it stays as it is. These are for somebody you haven't made a look for." : "What they look like in 3D until you save a look for them. The AI isn't told."}</span>
    <Box label="Height (cm)"><input type="number" inputMode="numeric" min={HEIGHT.min} max={HEIGHT.max} value={now.height || ""} placeholder="Not chosen" onChange={put("height")} style={field} /></Box>
    {pick("build", "Build", options(FIGURE_LISTS.build))}
    {pick("eyes", "Eyes", options(FIGURE_LISTS.eyes))}
    {pick("hair", "Hair", options(who ? HAIR[who] : both))}
    {pick("hairColour", "Hair colour", options(FIGURE_LISTS.hairColour))}
  </Part>;
};

export const PersonForm = ({ person, busy, gameDate = "", household = null, onSave, onCancel }) => {
  const [draft, setDraft] = useState(() => draftOf(person, household));
  // `hidden`: how old they are is written, and he doesn't know them well enough yet to be told (runtime/circle.js knowsAge): he sees their mark.
  const ageless = isAgeless(person) && !person.born, hidden = Boolean(person.id && person.born) && !knowsAge(person);
  const young = ageTyped(draft.born, gameDate) < 18 || childByCard(draft), age = draft.grown === "adult" && !draft.born ? 18 : ageTyped(draft.born, gameDate);
  const rateable = !young && canRateLooks(household, draft.name, age);
  const set = (key) => (event) => { const value = event.target.value; setDraft((was) => ({ ...was, [key]: value })); };
  const check = (key) => (event) => { const on = event.target.checked; setDraft((was) => ({ ...was, [key]: on })); };
  const text = (key, most) => <input value={draft[key] || ""} maxLength={most} onChange={set(key)} style={field} />;
  const area = (key, most, rows = 2, placeholder = "") => <textarea rows={rows} maxLength={most} value={draft[key] || ""} onChange={set(key)} placeholder={placeholder} style={{ ...field, resize: "vertical" }} />;
  const tick = (key, label) => <label style={{ ...soft, alignItems: "center", display: "flex", gap: "0.4rem", gridColumn: "1 / -1" }}><input type="checkbox" checked={draft[key] === true} onChange={check(key)} /><span>{label}</span></label>;
  const together = draft.stage === "girlfriend" || draft.stage === "wife";
  const ready = String(draft.name || "").trim() && !busy;
  const made = useMade("people"), portraits = useMade("portraits"), was = person.name || draft.name, saved = hasOwnLook(made, was) || Boolean(portraitIn(portraits, was));
  const hers = together || ["talking", "dating"].includes(draft.stage) || Boolean(recordOf(household, was));
  return (
    <form onSubmit={(event) => { event.preventDefault(); if (ready) onSave(draft); }} style={{ display: "grid", gap: "1rem" }} data-oh-circle-form="">
      <Part title="Who they are">
        <Box label="Name">{text("name", 60)}</Box>
        {/* What they are, said where nothing says it yet, and for good where they are a child; an age is his to add or not. (Somebody ageless has none to
            type; one an age has been written of all the same has the box.) */}
        {ageless || hidden ? <div style={{ ...soft, alignContent: "start", display: "grid", gap: "0.15rem" }}><span>Age</span><b style={{ color: "#f4f1ea", padding: "0.35rem 0" }}>{MARK_LABEL[ageless ? "ageless" : young ? "child" : "adult"]}</b>{hidden && <span>You'll learn how old they are as you get to know them.</span>}</div> : <>
          {!draft.born && <Box label="Adult or child"><select value={draft.grown || ""} onChange={set("grown")} disabled={Boolean(person.id && person.grown)} style={field}><option value="">Not said</option><option value="adult">Adult</option><option value="child">Child</option></select></Box>}
          <Box label="Age, if you know it (or the date or year they were born)">{/* (`bornTyped`: he has typed an age, if only the one that is there: people/usePeople.js save.) */}<input value={draft.born || ""} maxLength={20} onChange={(event) => { const born = event.target.value; setDraft((was) => ({ ...was, born, bornTyped: true })); }} style={field} /></Box>
        </>}
        <Box label="Family from (a country)">{text("origin", 60)}</Box>
        <Box label="What they do" wide>{text("does", 200)}</Box>
        {!draft.works && <Box label="Where you'd find them" wide>{text("where", 240)}</Box>}
        {!isAgeless(person) && tick("notHuman", "Not human")}
        {draft.notHuman && <RaceChoice value={draft.species || ""} box={Box} onChange={(species) => setDraft((was) => ({ ...was, species }))} />}
      </Part>
      <Part title="You and them">
        <Box label="What they are to you">
          <select value={draft.stage || ""} onChange={set("stage")} style={field}>
            <option value="">{unstaged({ group: draft.works })}</option>
            {STAGES.filter((stage) => !young || !ROMANTIC_STAGES.includes(stage)).map((stage) => <option key={stage} value={stage}>{STAGE_LABEL[stage]}</option>)}
          </select>
        </Box>
        <Box label="How you get on">
          <select value={draft.standing || ""} onChange={set("standing")} style={field}>
            <option value="">Not set</option>
            {STANDINGS.map((standing) => <option key={standing} value={standing}>{STANDING_LABEL[standing]}</option>)}
          </select>
        </Box>
        <Box label="How they see you, and why" wide>{area("feels", 240)}</Box>
        <Box label="How you met" wide>{text("met", 240)}</Box>
        {person.relationship && <Box label="Between you, in a few words" wide>{text("relationship", 60)}</Box>}
        <Box label="Who they're with (a name, and how it stands)" wide>{text("partner", 160)}</Box>
        <Box label="Their parents (names, with a comma between)" wide>{text("parents", 160)}</Box>
        {together && <Box label="Together since"><DateInput value={draft.togetherSince} fill={!draft.togetherSince} onChange={(togetherSince) => setDraft((was) => ({ ...was, togetherSince }))} style={field} /></Box>}
        {draft.stage === "girlfriend" && tick("secret", "Keep it secret")}
        {draft.stage === "girlfriend" && draft.secret && <>
          <Box label="Kept from (everyone, or who)">{text("deceiving", 200)}</Box>
          <Box label="How you keep it quiet">{text("cover", 200)}</Box>
          <Box label="Suspicion (0 to 100)"><input type="number" min={0} max={100} value={draft.suspicion} onChange={set("suspicion")} style={field} /></Box>
          <Box label="Found out on"><DateInput value={draft.foundOut} onChange={(foundOut) => setDraft((was) => ({ ...was, foundOut }))} style={field} /></Box>
          <Box label="Found out by (who, how)" wide>{text("foundBy", 200)}</Box>
        </>}
      </Part>
      <Part title="What they want">
        {draft.noWants !== true && <>
          <Box label="What they're after, for themselves" wide>{text("wants", WANT_MOST.wants)}</Box>
          {draft.wants && <Box label="How it stands so far" wide>{text("soFar", WANT_MOST.soFar)}</Box>}
        </>}
        <Box label="What they owe you" wide>{text("owes", WANT_MOST.owes)}</Box>
        {tick("noWants", "They want nothing for themselves")}
      </Part>
      <Part title="What they're like">
        {!young && <Box label="Appearance (the AI reads this and never changes it)" wide>{area("appearance", 900, 3, "Face, hair, eyes, height, build, how they dress")}</Box>}
        {rateable && (
          <Box label="Attractiveness">
            <select value={draft.looks10} onChange={set("looks10")} title="One you set is yours: the Advisor never changes it" style={field}>
              <option value="">Not set</option>
              {Object.keys(LOOKS_LABEL).map((number) => <option key={number} value={number}>{number} {LOOKS_LABEL[number]}</option>)}
            </select>
          </Box>
        )}
        <Box label="Personality (how the AI plays them)" wide>{area("personality", 400)}</Box>
        <Box label="Their life (work, home, family)" wide>{area("life", 400)}</Box>
        {!young && <Box label="What they like" wide>{area("likes", 300)}</Box>}
        {!young && <Box label="What they won't do" wide>{area("limits", 300)}</Box>}
      </Part>
      {!young && <FigureChoices figure={draft.figure} who={drawnAs(made, was, { hers })} saved={saved} onChange={(figure) => setDraft((now) => ({ ...now, figure }))} />}
      <Part title="Working for you">
        <Box label="Do they work for you?">
          <select value={draft.works} onChange={set("works")} style={field}>
            <option value="">No</option>
            <option value="circle">Yes, one of your own</option>
            <option value="secret">Yes, as a Secret Agent</option>
          </select>
        </Box>
        {draft.works && <>
          <Box label="What they're doing now, and where" wide>{text("where", 240)}</Box>
          <Box label="Standing orders (what they do without being asked)" wide>{area("orders", 400)}</Box>
          <Box label="Powers or skills" wide>{area("powers", 400)}</Box>
        </>}
        {draft.works === "secret" && <Box label="The deal (what they do for you, and what you give them)" wide>{area("deal", 400)}</Box>}
      </Part>
      <Part title="The rest">
        <Box label="Status">
          <select value={draft.status || "active"} onChange={set("status")} style={field}>
            {CIRCLE_STATUSES.map((status) => <option key={status} value={status}>{STATUS_LABEL[status]}</option>)}
          </select>
        </Box>
        <Box label="Notes" wide>{area("notes", 800, 3)}</Box>
      </Part>
      <div style={{ display: "flex", gap: "0.4rem", justifyContent: "flex-end" }}>
        <button type="button" onClick={onCancel} style={pill()}>Cancel</button>
        <button type="submit" disabled={!ready} style={{ ...pill(true), opacity: ready ? 1 : 0.5 }}>Save</button>
      </div>
    </form>
  );
};
