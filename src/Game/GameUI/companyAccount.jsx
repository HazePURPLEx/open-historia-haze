/*! Open Historia — a company's own business account, on its card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Add a business bank account too" (HazePURPLEx, 2026-12-14): a company on his Character sheet that keeps its own
// account (runtime/character.js, account: yes) shows here what it holds, the ventures it owns and what they make a
// month (runtime/ventures.js), and its latest lines; Pay yourself and Put money in move money between it and him as
// the Advisor's "business money" lines do, through the same filing, so his Fortune moves with it.

import React, { useMemo, useState } from "react";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { MANAGER_TITLE, OFTEN, TONES, isSocialManager } from "../../runtime/socialManager.js";
import { runsSaid } from "../../runtime/nature/atWork.js";
import { natureSaid } from "../../runtime/nature/index.js";
import { DIRECTOR_ROLES, HELPS_WITH, RATING_USUAL, boostOf, monthInAll, companyProven, companyVentures, directorEffect, directorRoleOf, ratingOf, venturesOwners } from "../../runtime/ventures.js";
import { toYou } from "./household.jsx";
import { dayOf, field as kitField, pill as kitPill, soft } from "./window/kit.js";

const field = { ...kitField, width: "7rem" };
const pill = kitPill();
const selectVentures = (world) => world?.ventures ?? null;
// The roles a director can be given here: a plain Director, the five that help what the company owns (ventures.js
// DIRECTOR_ROLES: "hiring a CEO improves all profit x amount", HazePURPLEx, 2026-12-16), or any other title.
// And a social media manager, who posts on his accounts for him (runtime/socialManager.js).
const ROLE_CHOICES = ["Director", ...Object.values(DIRECTOR_ROLES).map((role) => role.label), MANAGER_TITLE];
const ROLE_HINTS = { CEO: "growth", CMO: "marketing", CFO: "costs", CTO: "releases", COO: "orders", [MANAGER_TITLE]: "posts for you" };
const rated = (role) => Boolean(directorRoleOf(role)) || isSocialManager({ role });
const RATINGS = [1, 2, 3, 4, 5];
// What a title of his own helps with (ventures.js HELPS_WITH), or nothing.
const HELP_CHOICES = Object.entries(DIRECTOR_ROLES).map(([key]) => Object.keys(HELPS_WITH).find((word) => HELPS_WITH[word] === key));
const HelpsChoice = ({ value, onChange, style }) => (
  <select value={value || ""} onChange={(event) => onChange(event.target.value)} aria-label="Helps with" title="What this position helps your businesses with" style={style}>
    <option value="">Helps with nothing</option>
    {HELP_CHOICES.map((word) => <option key={word} value={word}>{`Helps with ${word}`}</option>)}
  </select>
);
// His properties a business is based in (characterScreen.jsx PROPERTY_FIELDS: used by, used as), as one string.
export const selectPremises = (world) => JSON.stringify((Array.isArray(world?.character?.possessions) ? world.character.possessions : [])
  .filter((item) => item?.usedBy).map((item) => ({ name: item.name, location: item.location || "", use: item.use || "", usedBy: item.usedBy })));
const firmName = (value) => String(value ?? "").toLowerCase().replace(/[.,]/g, "").replace(/\b(limited|ltd|plc|inc|llc|co)\b/g, "").replace(/\s+/g, " ").trim();
// Where a business is based: "Head office: Rivington Street, Shoreditch".
export const BasedAt = ({ name, premisesSaid, style }) => {
  const places = JSON.parse(premisesSaid || "[]").filter((item) => firmName(item.usedBy) === firmName(name));
  if (!places.length) return null;
  return <div style={style}>{places.map((item, index) => <span key={`${item.name}-${index}`}>{index ? " · " : ""}{`${item.use || "Based at"}: `}<span data-no-translate>{`${item.name}${item.location ? `, ${item.location}` : ""}`}</span></span>)}</div>;
};
// The people on his cards, for a director chosen from them: one string, so the card draws again only when they change.
const selectPeople = (world) => JSON.stringify((Array.isArray(world?.circle?.people) ? world.circle.people : []).map((person) => String(person?.name || "").trim()).filter(Boolean).slice(0, 200));

// What one director does for what the company owns: their rating (a choice to change it) and its effect, or why it
// does nothing yet (unpaid, no account, or him: the owner adds no bonus as its director).
// What whoever runs it is like does for it (runtime/nature/atWork.js), before he picks them and after.
const Runs = ({ name, role }) => {
  const ceo = directorRoleOf(role) === "ceo" && Boolean(name) && name !== "him" && name !== "__other", like = useRuntimeState("world", (world) => (ceo ? natureSaid(world, { name }, "") : "")), does = useRuntimeState("world", (world) => (ceo ? runsSaid(world, name) : ""));
  return like ? <span style={{ ...soft, display: "block" }}>{like}{does ? `: ${does}` : ""}</span> : null;
};
const DirectorEffect = ({ director, account, locked, rate, help }) => {
  if (isSocialManager(director) && director.name !== "him") {
    const why = !account ? "no account to pay them, so no posts" : !(director.salary > 0) ? "unpaid, so no posts" : "posts for you after every time skip";
    return (
      <span style={soft}>
        {" · "}
        {locked ? `${ratingOf(director.rating)}/5` : (
          <select value={ratingOf(director.rating)} onChange={(event) => rate(event.target.value)} aria-label="How good they are" title="How good they are, 1 to 5" style={{ ...field, fontSize: "0.84rem", padding: "0 0.2rem", width: "3.4rem" }}>
            {RATINGS.map((rating) => <option key={rating} value={rating}>{`${rating}/5`}</option>)}
          </select>
        )}
        {` · ${why}`}
      </span>
    );
  }
  const effect = directorEffect(director);
  const choice = !locked && director.name !== "him" && !directorRoleOf(director.role) && !isSocialManager(director)
    ? <HelpsChoice value={director.helps} onChange={help} style={{ ...field, fontSize: "0.84rem", marginLeft: "0.35rem", padding: "0 0.2rem", width: "auto" }} /> : null;
  if (!effect) return choice;
  const why = director.name === "him" ? "you own it, so no bonus" : !account ? "no account to pay them, so no bonus" : !(director.salary > 0) ? "unpaid, so no bonus" : effect.text;
  return (
    <span style={soft}>
      {choice}
      {" · "}
      {locked || director.name === "him"
        ? `${ratingOf(director.rating)}/5`
        : (
          <select value={ratingOf(director.rating)} onChange={(event) => rate(event.target.value)} aria-label="How good they are" title="How good they are, 1 to 5" style={{ ...field, fontSize: "0.84rem", padding: "0 0.2rem", width: "3.4rem" }}>
            {RATINGS.map((rating) => <option key={rating} value={rating}>{`${rating}/5`}</option>)}
          </select>
        )}
      {` · ${why}`}
    </span>
  );
};

// A social media manager's settings (runtime/socialManager.js): the accounts they run, how often and in what tone. His
// own account, his companies' and his products'; never an identity's. None ticked: their company's and its products'.
const selectAccountsBits = (world) => JSON.stringify({
  companies: (Array.isArray(world?.character?.businesses) ? world.character.businesses : []).filter((b) => b?.name && !b.heldBy && !["closed", "sold"].includes(String(b.status || "").toLowerCase())).map((b) => b.name),
  products: (Array.isArray(world?.ventures?.ventures) ? world.ventures.ventures : []).filter((v) => v?.name && !["idea", "building", "closed"].includes(v.stage)).map((v) => ({ name: v.name, owner: v.owner || "" })),
});
const ManagerSettings = ({ director, company, locked, fileLine }) => {
  const said = useRuntimeState("world", selectAccountsBits);
  const { companies, products } = useMemo(() => JSON.parse(said || "{\"companies\":[],\"products\":[]}"), [said]);
  const choices = [{ value: "him", label: "You" }, ...companies.map((name) => ({ value: name, label: name })), ...products.map((one) => ({ value: one.name, label: one.name }))];
  const fold = (value) => String(value || "").trim().toLowerCase();
  const chosen = Array.isArray(director.posts) && director.posts.length
    ? director.posts
    : [company.name, ...products.filter((one) => fold(one.owner) === fold(company.name)).map((one) => one.name)];
  const on = (value) => chosen.some((one) => fold(one) === fold(value));
  const save = (field, value) => fileLine(`[CHARACTER] business update | name: ${company.name} | director: ${director.name} | ${field}: ${value}`);
  const flip = (value) => { const next = on(value) ? chosen.filter((one) => fold(one) !== fold(value)) : [...chosen, value]; if (next.length) void save("posts on", next.join(", ")); };
  const chip = (active) => ({ ...pill, background: active ? "rgba(96,165,250,0.18)" : "transparent", borderColor: active ? "rgba(96,165,250,0.6)" : "rgba(244,241,234,0.15)", color: active ? "white" : "rgba(244,241,234,0.6)", fontSize: "0.82rem", padding: "0.15rem 0.55rem" });
  return (
    <div data-oh-social-manager="" style={{ borderLeft: "2px solid rgba(96,165,250,0.35)", display: "grid", gap: "0.3rem", margin: "0.15rem 0 0.4rem 0.2rem", paddingLeft: "0.55rem" }}>
      <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.3rem" }}>
        <span style={soft}>Posts on</span>
        {choices.map((one) => (
          <button key={one.value} type="button" aria-pressed={on(one.value)} disabled={locked} onClick={() => flip(one.value)} style={chip(on(one.value))}>
            <span data-no-translate={one.value === "him" ? undefined : ""}>{one.label}</span>
          </button>
        ))}
      </div>
      <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
        <label style={{ ...soft, alignItems: "center", display: "flex", gap: "0.3rem" }}><span>How often</span>
          <select value={director.often || "regular"} disabled={locked} onChange={(event) => void save("often", event.target.value)} style={{ ...field, fontSize: "0.84rem", padding: "0.1rem 0.3rem", width: "auto" }}>
            {Object.entries(OFTEN).map(([key, perWeek]) => <option key={key} value={key}>{`${key[0].toUpperCase()}${key.slice(1)}, about ${perWeek} a week`}</option>)}
          </select>
        </label>
        <label style={{ ...soft, alignItems: "center", display: "flex", gap: "0.3rem" }}><span>Tone</span>
          <select value={director.tone || "professional"} disabled={locked} onChange={(event) => void save("tone", event.target.value)} style={{ ...field, fontSize: "0.84rem", padding: "0.1rem 0.3rem", width: "auto" }}>
            {TONES.map((tone) => <option key={tone} value={tone}>{`${tone[0].toUpperCase()}${tone.slice(1)}`}</option>)}
          </select>
        </label>
      </div>
      <div style={{ ...soft, fontSize: "0.82rem" }}>Their posts go straight out as yours after every time skip. Never your secret identities, your private life, or anything against what you have decided.</div>
    </div>
  );
};

export const CompanyAccount = ({ company, fmt, locked, busy, fileLine, taxRate = 0, date = "" }) => {
  const stored = useRuntimeState("world", selectVentures);
  const owned = useMemo(() => companyVentures(stored, company.name), [stored, company.name]);
  const [amount, setAmount] = useState("");
  const peopleSaid = useRuntimeState("world", selectPeople);
  const people = useMemo(() => JSON.parse(peopleSaid || "[]"), [peopleSaid]);
  const [adding, setAdding] = useState(null);
  const premisesSaid = useRuntimeState("world", selectPremises);
  // What it owns makes, by the sums its money is worked out with, his own part in it too: it said £128 a month other than the page round it.
  const month = useRuntimeState("world", (world) => { const owners = venturesOwners(world, ""); return companyVentures(world?.ventures ?? null, company.name).reduce((sum, venture) => sum + monthInAll(venture, boostOf(venture, owners)), 0); }, company.name);
  // A director's salary being changed ("let the wage for the directors be editable", HazePURPLEx, 2026-12-16):
  // { name, value }, filed as their director line with the new salary.
  const [paying, setPaying] = useState(null);
  // An account he turned off with money left in it shows to pay that out.
  if (!company.account && !(company.bank > 0)) return null;
  const directors = Array.isArray(company.directors) ? company.directors : [];
  const payroll = directors.reduce((sum, director) => sum + (director.salary || 0), 0);
  // The form's values passed in, never read from `adding` here: the React Compiler caches this function by the fields
  // it reads, and read them on every draw while the form was closed and `adding` was null ("can't access property
  // \"other\"", the Wealth tab's crash, HazePURPLEx, 2026-12-15).
  const saveDirector = async (entered) => {
    const draft = entered.role === "__other" ? entered : { ...entered, helps: "" };
    const who = draft.who === "__other" ? String(draft.other || "").trim() : draft.who;
    if (!who) return;
    const role = draft.role === "__other" ? String(draft.otherRole || "").trim() : draft.role;
    const line = `[CHARACTER] business update | name: ${company.name} | director: ${who} | role: ${role || "Director"} | salary: ${Number(draft.salary) || 0}${rated(role) || draft.helps ? ` | rating: ${ratingOf(draft.rating)}` : ""}${!directorRoleOf(role) && draft.helps ? ` | helps: ${draft.helps}` : ""}`;
    if (await fileLine(line)) setAdding(null);
  };
  const savePay = async (draft) => {
    const salary = Math.max(0, Number(draft?.value) || 0);
    if (await fileLine(`[CHARACTER] business update | name: ${company.name} | director: ${draft.name} | salary: ${salary}`)) setPaying(null);
  };
  const sum = Number(amount);
  const ready = !locked && !busy && Number.isFinite(sum) && sum > 0;
  const move = async (way) => {
    const line = `[CHARACTER] business money | name: ${company.name} | amount: ${sum} | ${way === "out" ? "to" : "from"}: him`;
    if (await fileLine(line)) setAmount("");
  };
  return (
    <div style={{ borderTop: "1px solid rgba(244,241,234,0.08)", marginTop: "0.45rem", paddingTop: "0.45rem" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1.1rem" }}>
        <div><div style={soft}>{company.account ? "Business account" : "Left in its closed account"}</div><div style={{ fontWeight: 700 }}>{fmt(company.bank)}</div></div>
        {owned.length > 0 && <div><div style={soft}>What it owns makes, a month</div><div style={{ color: month < 0 ? "#f28b82" : "#86efac", fontWeight: 700 }}>{fmt(month, { signed: true })}</div></div>}
        {/* Its corporation tax a month at this rate (character.js settleTaxes): on what it makes less its directors' pay. */}
        {taxRate > 0 && month - payroll / 12 > 0 && <div><div style={soft}>{`Tax a month (${taxRate}% of its profit)`}</div><div style={{ color: "#f28b82", fontWeight: 700 }}>{fmt(-Math.round(((month - payroll / 12) * taxRate) / 100))}</div></div>}
        {company.taxOwed > 0 && <div><div style={soft}>Tax it could not pay</div><div style={{ color: "#f28b82", fontWeight: 700 }}>{fmt(company.taxOwed)}</div></div>}
      </div>
      {owned.length > 0 && <div style={soft}>Owns: <span data-no-translate>{owned.map((venture) => venture.name).join(", ")}</span></div>}
      {month > 0 && companyProven(owned, date) < 1 && <div style={soft}>Its worth is five years of its profit, and builds up to that over its first year of trading.</div>}
      <BasedAt name={company.name} premisesSaid={premisesSaid} style={soft} />
      {company.account && (
        <div style={{ marginTop: "0.35rem" }}>
          <div style={soft}>{directors.length ? `Directors · salaries ${fmt(payroll)} a year, paid from its account every time skip` : "No directors yet. Add yourself to pay yourself a salary every time skip."}</div>
          {directors.map((director) => (
            <React.Fragment key={director.name}>
            <div style={{ alignItems: "baseline", display: "flex", gap: "0.5rem", fontSize: "0.95rem" }}>
              <span data-no-translate style={{ flex: 1 }}>{director.name === "him" ? "You" : director.name}<span style={soft}> · {director.role}</span>
                <DirectorEffect director={director} account={Boolean(company.account)} locked={locked || busy} rate={(rating) => fileLine(`[CHARACTER] business update | name: ${company.name} | director: ${director.name} | rating: ${rating}`)} help={(word) => fileLine(`[CHARACTER] business update | name: ${company.name} | director: ${director.name} | helps: ${word || "nothing"}`)} />
                {company.account && director.salary > 0 && <Runs name={director.name} role={director.role} />}
              </span>
              {paying?.name === director.name ? (
                <span style={{ alignItems: "center", display: "flex", gap: "0.3rem" }}>
                  <input type="number" min="0" value={paying.value} autoFocus onChange={(event) => setPaying({ name: director.name, value: event.target.value })}
                    onKeyDown={(event) => { if (event.key === "Enter") savePay(paying); if (event.key === "Escape") setPaying(null); }}
                    aria-label="Salary a year" placeholder="Salary a year" style={{ ...field, width: "6.5rem" }} />
                  <button type="button" disabled={busy} style={pill} onClick={() => savePay(paying)}>Save</button>
                  <button type="button" style={{ ...pill, border: "none" }} onClick={() => setPaying(null)}>Cancel</button>
                </span>
              ) : locked ? <span>{director.salary ? `${fmt(director.salary)} a year` : "unpaid"}</span> : (
                <button type="button" title="Change their salary" disabled={busy} style={{ ...pill, border: "none", padding: "0 0.3rem" }} onClick={() => setPaying({ name: director.name, value: String(director.salary || "") })}>
                  {director.salary ? `${fmt(director.salary)} a year` : "unpaid"} ✎
                </button>
              )}
              {!locked && <button type="button" aria-label="Remove director" disabled={busy} style={{ ...pill, border: "none", color: "#f28b82", padding: "0 0.3rem" }} onClick={() => fileLine(`[CHARACTER] business update | name: ${company.name} | remove director: ${director.name}`)}>×</button>}
            </div>
            {isSocialManager(director) && director.name !== "him" ? <ManagerSettings director={director} company={company} locked={locked || busy} fileLine={fileLine} /> : null}
            </React.Fragment>
          ))}
          {!locked && (adding ? (
            <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.3rem" }}>
              <select value={adding.who} onChange={(event) => setAdding({ ...adding, who: event.target.value })} style={{ ...field, width: "10rem" }}>
                <option value="him">You</option>
                {people.map((name) => <option key={name} value={name}>{name}</option>)}
                <option value="__other">Someone else…</option>
              </select>
              {adding.who === "__other" && <input value={adding.other} onChange={(event) => setAdding({ ...adding, other: event.target.value })} placeholder="Name" style={{ ...field, width: "9rem" }} />}
              <select value={adding.role} onChange={(event) => setAdding({ ...adding, role: event.target.value })} aria-label="Role" style={{ ...field, width: "9rem" }}>
                {ROLE_CHOICES.map((role) => <option key={role} value={role}>{ROLE_HINTS[role] ? `${role} (${ROLE_HINTS[role]})` : role}</option>)}
                <option value="__other">Other title…</option>
              </select>
              {adding.role === "__other" && <input value={adding.otherRole} onChange={(event) => setAdding({ ...adding, otherRole: event.target.value })} placeholder="Title" aria-label="Title" style={{ ...field, width: "8rem" }} />}
              {adding.role === "__other" && !rated(adding.otherRole) && <HelpsChoice value={adding.helps} onChange={(helps) => setAdding({ ...adding, helps })} style={{ ...field, width: "auto" }} />}
              {(rated(adding.role) || (adding.role === "__other" && (adding.helps || rated(adding.otherRole)))) && (
                <select value={adding.rating} onChange={(event) => setAdding({ ...adding, rating: event.target.value })} aria-label="How good they are" title="How good they are, 1 to 5" style={{ ...field, width: "5.5rem" }}>
                  {RATINGS.map((rating) => <option key={rating} value={rating}>{`${rating}/5`}</option>)}
                </select>
              )}
              <input type="number" min="0" value={adding.salary} onChange={(event) => setAdding({ ...adding, salary: event.target.value })} placeholder="Salary a year" aria-label="Salary a year" style={field} />
              <button type="button" disabled={busy} style={pill} onClick={() => saveDirector(adding)}>Save</button>
              <Runs name={adding.who} role={adding.role} />
              <button type="button" style={{ ...pill, border: "none" }} onClick={() => setAdding(null)}>Cancel</button>
            </div>
          ) : <button type="button" style={{ ...pill, marginTop: "0.3rem" }} onClick={() => setAdding({ who: directors.some((d) => d.name === "him") ? "__other" : "him", other: "", role: "Director", otherRole: "", helps: "", rating: String(RATING_USUAL), salary: "" })}>+ Add a director</button>)}
        </div>
      )}
      {!locked && (
        <div style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.35rem" }}>
          <input type="number" min="0" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="Amount" aria-label="Amount" style={field} />
          <button type="button" disabled={!ready} style={{ ...pill, opacity: ready ? 1 : 0.5 }} onClick={() => move("out")}>Pay yourself</button>
          {company.account && <button type="button" disabled={!ready} style={{ ...pill, opacity: ready ? 1 : 0.5 }} onClick={() => move("in")}>Put money in</button>}
        </div>
      )}
      {company.books?.length > 0 && (
        <div style={{ marginTop: "0.35rem" }}>
          {company.books.slice(-5).reverse().map((line, index) => (
            <div key={`${line.date}-${index}`} style={{ ...soft, display: "flex", gap: "0.5rem" }}>
              <span style={{ minWidth: "5.5rem" }}>{dayOf(line.date)}</span>
              <span data-no-translate style={{ flex: 1 }}>{toYou(line.text)}</span>
              <span style={{ color: line.amount < 0 ? "#f28b82" : "#86efac" }}>{fmt(line.amount, { signed: true })}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
