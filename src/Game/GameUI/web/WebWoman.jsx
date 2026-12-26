/*! Open Historia — one woman of the Architect's web, beside it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whoever he pressed (docs/integration/the-architect/plan.md): what she is to him, how high and where, all his to say and to change any day;
// how far he is with her; what he has learned; and once she is his, what she does for him. The game never classes her for him.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { ageOn } from "../../../runtime/ages.js";
import { fileCharacterReply, normalizeCharacter } from "../../../runtime/character.js";
import { useRuntimeState } from "../../../runtime/useRuntimeState.js";
import { diffGameDays, formatGameDateReadable } from "../../../runtime/gameDates.js";
import { placeSaid } from "../../../runtime/webShape.js";
import { DOORS, HIS, LEVELS, WORLD, classOf, classed, doesJob, normalizeWeb, offWeb, withClass, withJob, withLearned, womanOf, womenOf } from "../../../runtime/theWeb.js";
import { headOf, mayHead, regionsFor, risesIn, withHead, withoutHead } from "../../../runtime/webWorks.js";
import { askHer, canAsk } from "../../../runtime/onceAMonth.js";
import { thisMonth } from "../../../runtime/webMonth.js";
import { getActiveWorldDirection } from "../../../runtime/gameFeatures.js";
import { comeAlong, foundOutBy, homeOne, husbandTold } from "../../../runtime/onBoard.js";
import { askForScene } from "../sceneOpen.js";
import { Link } from "../window/Link.jsx";
import { SeatOf, mayTakeSeat } from "./TheHouse.jsx";

const Chip = ({ on, own, children, ...rest }) => <button type="button" className="oh-web-chip" aria-pressed={on} data-own={own ? "" : undefined} {...rest}>{children}</button>;
// The steps and what she does, as he reads them.
export const STEP_SAID = Object.freeze(["", "Picked", "Studied", "Close", "Tempted", "Yours", "Inside"]);
const DOES_SAID = { open: "Opens her door", introduce: "Introduces you to somebody", rise: "Goes for the level above", watch: "Watches" };
const LEARNED_SAID = { missing: "What is missing at home", wants: "What she wants", likes: "What she likes", alone: "When she's alone" };
// What each class gives him today. A class that isn't here does nothing yet, and the page says so.
export const GIVES = Object.freeze({
  police: ["", "You're warned a day before a march is broken up or a thing is seized, and nothing is lost there.", "Arrested there, you're out the same day.", "Nobody arrests you in that country, and a warrant there is lost.", "Nobody arrests you anywhere, and no warrant holds."],
  fame: ["", "Your parties draw half as many people again.", "What makes you known counts 10% more.", "What makes you known counts 30% more in place of 10%, and what you launch starts 30% bigger.", "You're as well known abroad as at home."],
  law: ["", "Held there, you're out in half the time.", "What's seized there comes back a week later.", "A contract torn up there is honoured all the same.", "Another country's case against you falls, and its warrant with it."],
  army: ["", "Your army costs 10% less to keep, wherever it is.", "20% less in place of 10%.", "30% less, and soldiers never seize what's yours in that country.", "The friends of a country you attack come a month later."],
  science: ["", "Her lab works for you on what you research with no lab of your own.", "Research there goes 10% faster.", "Research there goes 15% faster in place of 10%.", "Research goes 20% faster everywhere in place of that, and going up on others' rockets costs you nothing."],
  politics: ["", "What you do for a side in a vote counts 10% more there.", "20% more in her whole region.", "30% more in her whole country, and a law you want there is put forward.", "The same in every country."],
  media: ["", "The local press there always says yes to you.", "Papers in her whole region need 5 less of a story to say yes.", "Papers in her whole country need 15 less, and a piece that would have gone badly comes out fair.", "The world's press too."],
  money: ["", "A mortgage there costs you a tenth less in interest.", "Investors pay 10% more for your companies in her whole region.", "They pay 30% more in her whole country.", "10% more again, in every country."],
  business: ["", "Your companies there sell 10% more.", "20% more in her whole region.", "30% more in her whole country.", "Your companies abroad sell 20% more."],
  crime: ["", "That borough is 10% cheaper to take, and your dealers there sell 10% more.", "20% in her whole region.", "30% in her whole country, and the black market there is 30% cheaper.", "The black market is as cheap wherever you are."],
});

function OwnClass({ busy, write, onMade }) {
  const [name, setName] = useState(""), [helps, setHelps] = useState("fame");
  const save = async (event) => { event.preventDefault(); let id = ""; if (await write((world) => { const done = withClass(world, { name, helps }); id = done.id || ""; return done; })) onMade(id); };
  return <form className="oh-web-own" onSubmit={save}>
    <label>Its name<input value={name} maxLength={40} onChange={(event) => setName(event.target.value)} placeholder="Sport" /></label>
    <label>It helps as this does<select value={helps} onChange={(event) => setHelps(event.target.value)}>{Object.entries(DOORS).map(([id, said]) => <option key={id} value={id}>{said}</option>)}</select></label>
    <button type="submit" disabled={busy || !name.trim()}>Make it</button>
  </form>;
}
function Where({ her, busy, write }) {
  const said = placeSaid(her.place), [text, setText] = useState(said);
  return <form className="oh-web-where" onSubmit={(event) => { event.preventDefault(); void write((world) => classed(world, her.id, { place: text })); }}>
    <input aria-label="Where" value={text} maxLength={80} onChange={(event) => setText(event.target.value)} placeholder="Her town, region or country" />
    <button type="submit" disabled={busy || text.trim() === said}>Set</button>
  </form>;
}
function Learned({ her, busy, write }) {
  const [open, setOpen] = useState(false), [draft, setDraft] = useState({}), has = Object.keys(LEARNED_SAID).filter((key) => her.learned[key]);
  const save = async (event) => { event.preventDefault(); if (await write((world) => ({ world: withLearned(world, her.id, draft) }))) setOpen(false); };
  if (open) return <form className="oh-web-learned" onSubmit={save}>{Object.entries(LEARNED_SAID).map(([key, said]) => <label key={key}><span>{said}</span><input value={draft[key] ?? her.learned[key] ?? ""} maxLength={200} onChange={(event) => setDraft({ ...draft, [key]: event.target.value })} /></label>)}
    <span className="oh-web-press"><button type="submit" disabled={busy}>Save</button><button type="button" className="oh-win-quiet" onClick={() => setOpen(false)}>Cancel</button></span></form>;
  return <>{has.length ? has.map((key) => <div className="oh-said" key={key}><span>{LEARNED_SAID[key]}</span><p data-no-translate>{her.learned[key]}</p></div>) : <p>Nothing yet. What you find out about her is what makes it work.</p>}
    <button type="button" className="oh-win-quiet" onClick={() => { setDraft({}); setOpen(true); }}>Write down what you know</button></>;
}

// Somebody who is nobody special, helped up: into which class, and how, in his own words.
function HelpUp({ world, off, onDone }) {
  const [into, setInto] = useState("business"), [how, setHow] = useState(""), all = [...Object.entries(DOORS), ...normalizeWeb(world?.web).classes.map((one) => [one.id, one.name])];
  return <form className="oh-web-own" onSubmit={(event) => { event.preventDefault(); void onDone(into, how); }}>
    <label>Into<select value={into} onChange={(event) => setInto(event.target.value)}>{all.map(([id, said]) => <option key={id} value={id}>{said}</option>)}</select></label>
    <label>How she gets there<input value={how} maxLength={120} onChange={(event) => setHow(event.target.value)} placeholder="I pay for her course" /></label>
    <button type="submit" disabled={off}>Help her up</button>
  </form>;
}
// Something of his that she runs: a director of one of his companies, as on the company's own card.
function Runs({ her, web }) {
  const { world, busy, locked, write } = web, [open, setOpen] = useState(false), [pay, setPay] = useState(""), firms = normalizeCharacter(world?.character).businesses.filter((one) => !["closed", "sold"].includes(one.status)), hers = firms.filter((one) => (one.directors || []).some((each) => each.name === her.name)), others = firms.filter((one) => !hers.includes(one)), [firm, setFirm] = useState("");
  const player = useRuntimeState("game", (game) => String(game?.country ?? "")) || "", save = async (event) => { event.preventDefault(); const name = firm || others[0]?.name; if (await write((now, { date }) => ({ world: fileCharacterReply(now, `[CHARACTER] business update | name: ${name} | director: ${her.name} | role: CEO | salary: ${Math.max(0, Number(pay) || 0)}`, { player, date }).world }))) setOpen(false); };
  if (!firms.length) return null;
  return <>{hers.map((one) => <p key={one.id}>{"She runs"} <Link to={{ kind: "company", name: one.name }}>{one.name}</Link></p>)}
    {!locked && others.length > 0 && (open ? <form className="oh-web-own" onSubmit={save}><label>She runs<select value={firm || others[0].name} onChange={(event) => setFirm(event.target.value)}>{others.map((one) => <option key={one.id} value={one.name} data-no-translate>{one.name}</option>)}</select></label><label>Her pay a year<input type="number" min="0" value={pay} onChange={(event) => setPay(event.target.value)} /></label>{!(others.find((one) => one.name === firm) || others[0]).account && <p>It has no account of its own to pay her from yet.</p>}<button type="submit" disabled={busy}>Let her run it</button></form>
      : <button type="button" className="oh-win-quiet" onClick={() => setOpen(true)}>Let her run something of yours</button>)}</>;
}

// Over a border: in which other country she knows somebody. Empty, and it is her own.
function Abroad({ her, off, onSet }) {
  const [said, setSaid] = useState(her.abroad || "");
  return <form className="oh-web-ask" onSubmit={(event) => { event.preventDefault(); void onSet(said.trim()); }}><label><span>In another country</span><input value={said} maxLength={60} onChange={(event) => setSaid(event.target.value)} placeholder={her.place.country || "Which one?"} /></label><button type="submit" disabled={off || said.trim() === (her.abroad || "")}>Set</button></form>;
}

// Her four jobs, his to ask and to change any day, and whether she speaks for the others where she is (webWorks.js).
function Does({ her, web }) {
  const { world, date, busy, locked, write } = web, off = busy || locked, others = womenOf(world).filter((one) => one.id !== her.id), rises = her.four ? her.class && her.level > 0 && her.level < WORLD : her.job === "rise", days = rises ? Math.max(0, risesIn(world, her.id) - (diffGameDays(her.risen || her.jobSince, date) || 0)) : 0, regions = regionsFor(world, her.id);
  const give = (job, more = {}) => write((now, when) => withJob(now, her.id, job, { ...when, ...more })), region = her.place.province, heads = headOf(world, region)?.id === her.id, [helping, setHelping] = useState(false);
  return <>
    {her.four ? <p>She does all four at once: opens her door, introduces you, rises and watches.</p> : <div className="oh-web-chips">{Object.entries(DOES_SAID).map(([key, said]) => <Chip key={key} on={her.job === key} disabled={off} onClick={() => (key === "rise" && !her.class && her.job !== "rise" ? setHelping(!helping) : give(her.job === key ? "" : key))}>{key === "rise" && !her.class ? "You help her up" : said}</Chip>)}</div>}
    {helping && her.job !== "rise" && <HelpUp world={world} off={off} onDone={async (into, how) => { if (await give("rise", { into, how })) setHelping(false); }} />}
    {doesJob(her, "introduce") && <label className="oh-web-ask"><span>Somebody</span><select disabled={off} value={her.brings || "beside"} onChange={(event) => give("introduce", { brings: event.target.value })}><option value="beside">beside her</option><option value="up">a level up</option>{Object.entries(DOORS).map(([key, said]) => <option key={key} value={key}>{said}</option>)}</select></label>}
    {doesJob(her, "introduce") && <Abroad key={`${her.id}:${her.abroad || ""}`} her={her} off={off} onSet={(abroad) => give("introduce", { brings: her.brings || "beside", abroad })} />}
    {doesJob(her, "watch") && <label className="oh-web-ask"><span>She watches</span><select disabled={off} value={her.watches || ""} onChange={(event) => give("watch", { watches: event.target.value })}><option value="">what is coming your way</option>{others.map((one) => <option key={one.id} value={one.id} data-no-translate>{one.name}</option>)}</select></label>}
    {her.job === "rise" && !her.class && her.into && <p>{"On her way into"} <b>{classOf(world, her.into)?.name}</b>{her.how && <span data-no-translate>: {her.how}</span>}</p>}
    {rises && <p>{days > 0 ? <><span>Days till she is there:</span> <b data-no-translate>{days}</b></> : "She is nearly there."}</p>}
    {regions.length > 0 && <><p>She can speak for the others anywhere:</p><div className="oh-web-chips">{regions.map((one) => { const on = headOf(world, one)?.id === her.id; return <Chip key={one} on={on} disabled={off} onClick={() => write((now) => (on ? { world: withoutHead(now, one) } : withHead(now, her.id, one)))}><span data-no-translate>{one.split("|")[1]}</span></Chip>; })}</div></>}
    {!regions.length && heads && <p>She speaks for the others here.</p>}
    {!regions.length && (heads || mayHead(world, her.id)) && <button type="button" className="oh-win-quiet" disabled={off} onClick={() => write((now) => (heads ? { world: withoutHead(now, region) } : withHead(now, her.id)))}>{heads ? "Let each speak for herself" : "Let her speak for the others here"}</button>}
  </>;
}

// What her open door did for him in the last month, by the game's own sums (webMonth.js), and what he may ask of her once in one (onceAMonth.js).
function Month({ her, web }) {
  const { world, date, player } = web, month = useMemo(() => thisMonth(world, her.id, { date, player }), [world, her.id, date, player]);
  if (!month) return null;
  return <div className="oh-web-month"><b>This month</b>
    {month.idle && !month.favour && <p>{month.idle}</p>}
    {month.rows.map((one) => <p key={`${one.name}:${one.says}`}>{one.name && <><b data-no-translate>{one.name}</b> </>}<span data-no-translate>{one.says}</span></p>)}
    {month.more > 0 && <p><span>And more of the same:</span> <span data-no-translate>{month.more}</span></p>}
    {month.favour && <p><span>You asked her:</span> <span data-no-translate>{month.favour}</span></p>}
  </div>;
}
const ASK_SAID = { police: "Have her clear your name", media: "Have her get a story about you printed", business: "Have her bring you a contract", money: "Have her get you a loan", politics: "Have her speak up for a side", crime: "Have her get you a shipment" };
const ASK_WHAT = { police: "Where", media: "About", business: "For", politics: "For", crime: "Of" };
const sterling = (value) => `£${Math.round(value).toLocaleString("en-GB")}`;
function Ask({ her, web }) {
  const { world, date, player, busy, locked, write } = web, beats = getActiveWorldDirection()?.scriptedEvents, [open, setOpen] = useState(false), [said, setSaid] = useState("");
  const can = useMemo(() => canAsk(world, her.id, { date, player, beats }), [world, her.id, date, player, beats]);
  if (!can || locked) return null;
  if (can.days > 0) return <p className="oh-web-again"><span>Days till you can ask something of her again:</span> <b data-no-translate>{can.days}</b></p>;
  if (can.problem) return <p className="oh-web-again">{can.problem}</p>;
  if (!open) return <button type="button" className="oh-web-chip" onClick={() => setOpen(true)}>{ASK_SAID[can.door]}</button>;
  const pick = can.picks.find((one) => one.id === said) || can.picks[0];
  return <form className="oh-web-own" onSubmit={async (event) => { event.preventDefault(); if (await write((now, when) => askHer(now, her.id, pick.id, { ...when, beats }))) setOpen(false); }}>
    {ASK_WHAT[can.door] && <label>{ASK_WHAT[can.door]}<select value={pick.id} onChange={(event) => setSaid(event.target.value)}>{can.picks.map((one) => <option key={one.id} value={one.id} data-no-translate={one.name ? true : undefined}>{one.name || one.says}</option>)}</select></label>}
    {can.door === "police" && <p>{pick.says}</p>}
    {pick.sum > 0 && <p><b data-no-translate>{sterling(pick.sum)}</b> <span>a month, for six months</span></p>}
    {can.sum > 0 && <p><b data-no-translate>{sterling(can.sum)}</b><span>, paid back over three years. Each month:</span> <b data-no-translate>{sterling(can.month)}</b></p>}
    {can.many > 0 && <p><span>How many:</span> <b data-no-translate>{can.many}</b></p>}
    <span className="oh-web-press"><button type="submit" disabled={busy}>Ask her</button><button type="button" className="oh-win-quiet" onClick={() => setOpen(false)}>Cancel</button></span>
    <p>{can.door === "money" ? "She says yes. Once a month." : "She says yes, and it costs you nothing. Once a month."}</p>
  </form>;
}

// Her husband has found out: a choice of his, and never a loss (onBoard.js).
const HUSBAND_SAID = { lives: ["He lives with it", "He stays, and says nothing."], careful: ["She tells him it's over", "He believes her, and only wonders."], leaves: ["She leaves him", "She is with nobody else then."] };
function Husband({ her, web }) {
  const { world, busy, locked, write } = web, husband = foundOutBy(world, her.id);
  return husband ? <><h4><span data-no-translate>{husband}</span> {"has found out"}</h4><div className="oh-web-chips">{Object.entries(HUSBAND_SAID).map(([key, [said, does]]) => <button type="button" key={key} className="oh-web-chip" title={does} disabled={busy || locked} onClick={() => write((now, when) => husbandTold(now, her.id, key, when))}>{said}</button>)}</div></> : null;
}

// `win`: what he can do to win her, by hand, while she isn't his (WinHer.jsx).
export function WebWoman({ id, web, win = null, onGone = () => {}, named = true }) {
  const { world, date, busy, error, locked, write } = web, her = womanOf(world, id), [making, setMaking] = useState(false), box = useRef(null);
  // (Under or over the drawing, on a narrow screen: brought to where he can see it.)
  useEffect(() => { if (globalThis.matchMedia?.("(max-width: 1100px)").matches) box.current?.scrollIntoView({ block: "start" }); }, [id]);
  if (!her) return null;
  const { card } = her, own = normalizeWeb(world?.web).classes, kind = classOf(world, her.class), gives = kind && her.level ? GIVES[kind.helps] : null, age = ageOn(card.born, date), by = her.by ? womanOf(world, her.by) || homeOne(world, her.by) : null, along = comeAlong(world).filter((one) => one.id !== her.id), brought = womenOf(world).filter((one) => one.by === her.id);
  const set = (what) => write((now) => classed(now, her.id, what));
  return <section className="ohc-card oh-web-her" aria-label={her.name} ref={box}>
    {named && <h3><Link to={{ kind: "person", id: card.id, name: her.name }}>{her.name}</Link></h3>}
    <p className="oh-web-who" data-no-translate>{[age === null ? "" : age, card.role || card.title, card.partner ? `with ${card.partner}` : ""].filter(Boolean).join(" · ")}</p>
    <ol className="oh-web-steps" aria-label={STEP_SAID[her.step]}>{STEP_SAID.slice(1).map((name, at) => <li key={name} data-done={at + 1 <= her.step ? "" : undefined} aria-current={at + 1 === her.step ? "step" : undefined}>{name}</li>)}</ol>
    {error && <p role="alert" className="oh-web-no">{error}</p>}
    {her.step < HIS && <><h4>What you know of her</h4><Learned key={her.id} her={her} busy={busy || locked} write={write} />{win}</>}
    {her.step >= HIS && <Husband her={her} web={web} />}
    {her.step >= HIS && <><h4>What she does for you</h4><Does her={her} web={web} /><Month her={her} web={web} /><Ask key={her.id} her={her} web={web} /><Runs her={her} web={web} /></>}
    {her.step >= HIS && !locked && along.length > 0 && <div className="oh-web-chips">{along.map((one) => <button type="button" key={one.id} className="oh-web-chip" onClick={() => askForScene({ with: [her.name, one.name] })}>{"See her with"} <span data-no-translate>{one.name}</span></button>)}</div>}
    <h4>What is she to you?</h4>
    <div className="oh-web-chips">
      <Chip on={!her.class} disabled={busy || locked} onClick={() => set({ class: "" })}>Nobody special</Chip>
      {Object.entries(DOORS).map(([key, said]) => <Chip key={key} on={her.class === key} disabled={busy || locked} onClick={() => set({ class: key })}>{said}</Chip>)}
      {own.map((one) => <Chip key={one.id} own on={her.class === one.id} disabled={busy || locked} onClick={() => set({ class: one.id })}><span data-no-translate>{one.name}</span></Chip>)}
      {!locked && <Chip own on={making} onClick={() => setMaking(!making)}>+ Your own</Chip>}
    </div>
    {making && <OwnClass busy={busy} write={write} onMade={(made) => { setMaking(false); if (made) void set({ class: made }); }} />}
    <h4>Where?</h4><Where key={`${her.id}:${placeSaid(her.place)}`} her={her} busy={busy || locked} write={write} />
    {her.class && <><h4>How high?</h4><div className="oh-web-chips">{LEVELS.map((said, level) => <Chip key={said} on={her.level === level} disabled={busy || locked} onClick={() => set({ level })}>{said}</Chip>)}</div></>}
    {mayTakeSeat(world, her) && <><h4>Her seat</h4><SeatOf her={her} web={web} /></>}
    {kind && !Object.hasOwn(DOORS, kind.id) && <p>{"This class is one you made. It helps as this does:"} <b>{DOORS[kind.helps]}</b></p>}
    {kind && her.level > 0 && <><h4>What it gives you, once she opens her door</h4>{!gives ? <p>Nothing yet: this one isn't built.</p> : gives.slice(1, her.level + 1).some(Boolean) ? <ul>{gives.slice(1, her.level + 1).filter(Boolean).map((said) => <li key={said}>{said}</li>)}</ul> : <p>Nothing at this level yet.</p>}</>}
    {(by || brought.length > 0) && <><h4>Who brought whom</h4>{by && <p>{"She came through"} <Link to={{ kind: "person", id: by.card.id, name: by.name }}>{by.name}</Link></p>}{brought.map((one) => <p key={one.id}>{"She brought you"} <Link to={{ kind: "person", id: one.card.id, name: one.name }}>{one.name}</Link></p>)}</>}
    <p className="oh-web-foot">{her.on && <span>{"On your web since"} <span data-no-translate>{formatGameDateReadable(her.on, "D MMM YYYY")}</span></span>}{!locked && <button type="button" className="oh-win-quiet" disabled={busy} onClick={async () => { if (await write((now) => ({ world: offWeb(now, her.id) }))) onGone(); }}>Take her off it</button>}</p>
  </section>;
}
